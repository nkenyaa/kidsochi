import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface InvitationRequest {
  email: string;
  child_id: string;
  child_name?: string;
  resend_invitation_id?: string; // For resending existing invitation
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    if (!resendApiKey) {
      console.error("RESEND_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "Email service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify the user is authenticated and has permission
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "No authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error("Auth error:", authError);
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if user is staff (admin, master, or teacher)
    const { data: isStaff } = await supabase.rpc("is_staff", { _user_id: user.id });
    const { data: isMaster } = await supabase.rpc("is_master", { _user_id: user.id });
    
    if (!isStaff && !isMaster) {
      return new Response(
        JSON.stringify({ error: "Only staff can send invitations" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { email, child_id, child_name, resend_invitation_id }: InvitationRequest = await req.json();

    // Use service role for admin operations
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    let invitationEmail = email;
    let invitationChildId = child_id;
    let invitationId: string;
    let invitationToken: string;
    let childFullName = child_name;

    // Check if this is a resend request
    if (resend_invitation_id) {
      console.log(`Resending invitation ${resend_invitation_id}`);
      
      // Get existing invitation
      const { data: existingInvitation, error: fetchError } = await supabaseAdmin
        .from("parent_invitations")
        .select("*")
        .eq("id", resend_invitation_id)
        .single();

      if (fetchError || !existingInvitation) {
        return new Response(
          JSON.stringify({ error: "Invitation not found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (existingInvitation.status === "accepted") {
        return new Response(
          JSON.stringify({ error: "Cannot resend accepted invitation" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Generate new token and extend expiry
      const newToken = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
      const newExpiry = new Date();
      newExpiry.setDate(newExpiry.getDate() + 7);

      const { error: updateError } = await supabaseAdmin
        .from("parent_invitations")
        .update({
          token: newToken,
          expires_at: newExpiry.toISOString(),
          status: "pending",
          invited_by: user.id,
        })
        .eq("id", resend_invitation_id);

      if (updateError) {
        console.error("Error updating invitation:", updateError);
        return new Response(
          JSON.stringify({ error: "Failed to update invitation" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      invitationEmail = existingInvitation.email;
      invitationChildId = existingInvitation.child_id;
      invitationId = existingInvitation.id;
      invitationToken = newToken;

      // Get child name
      const { data: child } = await supabaseAdmin
        .from("children")
        .select("full_name")
        .eq("id", invitationChildId)
        .single();
      childFullName = child?.full_name || "вашего ребёнка";

    } else {
      // New invitation
      if (!email || !child_id) {
        return new Response(
          JSON.stringify({ error: "Email and child_id are required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log(`Creating new invitation for ${email} to child ${child_id}`);

      // Get child info if not provided
      if (!childFullName) {
        const { data: child } = await supabaseAdmin
          .from("children")
          .select("full_name")
          .eq("id", child_id)
          .single();
        childFullName = child?.full_name || "вашего ребёнка";
      }

      // Create invitation record
      const { data: invitation, error: inviteError } = await supabaseAdmin
        .from("parent_invitations")
        .insert({
          email: email.toLowerCase(),
          child_id,
          invited_by: user.id,
        })
        .select()
        .single();

      if (inviteError) {
        console.error("Error creating invitation:", inviteError);
        return new Response(
          JSON.stringify({ error: "Failed to create invitation", details: inviteError.message }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      invitationId = invitation.id;
      invitationToken = invitation.token;
    }

    console.log(`Invitation ready with token: ${invitationToken}`);

    // Get inviter's name
    const { data: inviterProfile } = await supabaseAdmin
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .single();

    const inviterName = inviterProfile?.full_name || "Администратор";

    // Send email via Resend
    const resend = new Resend(resendApiKey);
    
    // Build the registration URL with invitation token
    const appUrl = Deno.env.get("APP_URL") || "https://kidsochi.lovable.app";
    const registrationUrl = `${appUrl}/auth?invite=${invitationToken}`;

    const { error: emailError } = await resend.emails.send({
      from: "Детский сад <onboarding@resend.dev>",
      to: [invitationEmail],
      subject: `Приглашение в личный кабинет родителя - ${childFullName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">🎓 Приглашение в личный кабинет</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px;">Здравствуйте!</p>
            
            <p style="font-size: 16px;">${inviterName} приглашает вас зарегистрироваться в личном кабинете родителя для ребёнка <strong>${childFullName}</strong>.</p>
            
            <p style="font-size: 16px;">После регистрации вы получите доступ к:</p>
            <ul style="font-size: 14px; color: #555;">
              <li>📅 Расписанию занятий</li>
              <li>📚 Домашним заданиям</li>
              <li>📸 Фотоальбомам группы</li>
              <li>💬 Чату с воспитателями</li>
              <li>📢 Новостям и объявлениям</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${registrationUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                Зарегистрироваться
              </a>
            </div>
            
            <p style="font-size: 12px; color: #888;">Ссылка действительна 7 дней. Если вы не ожидали это письмо, просто проигнорируйте его.</p>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #888; font-size: 12px;">
            <p>С уважением,<br>Команда детского сада</p>
          </div>
        </body>
        </html>
      `,
    });

    if (emailError) {
      console.error("Error sending email:", emailError);
      return new Response(
        JSON.stringify({ 
          error: "Invitation created but email failed to send",
          details: emailError.message,
          invitation_id: invitationId
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Invitation email sent to ${invitationEmail}`);

    // Log the action
    await supabaseAdmin
      .from("audit_log")
      .insert({
        user_id: user.id,
        action: resend_invitation_id ? "parent_invitation_resent" : "parent_invitation_sent",
        entity_type: "parent_invitations",
        entity_id: invitationId,
        details: { email: invitationEmail, child_id: invitationChildId, child_name: childFullName }
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: resend_invitation_id ? "Invitation resent successfully" : "Invitation sent successfully",
        invitation_id: invitationId
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in send-invitation:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
