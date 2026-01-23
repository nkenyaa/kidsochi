import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    if (!resendApiKey) {
      console.error("RESEND_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "Email service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const resend = new Resend(resendApiKey);

    // Calculate the time window for expiring invitations (23-25 hours from now)
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowStart = new Date(tomorrow.getTime() - 60 * 60 * 1000); // -1 hour buffer
    const tomorrowEnd = new Date(tomorrow.getTime() + 60 * 60 * 1000); // +1 hour buffer

    console.log(`Checking for invitations expiring between ${tomorrowStart.toISOString()} and ${tomorrowEnd.toISOString()}`);

    // Find pending invitations that expire within the next 23-25 hours
    const { data: expiringInvitations, error: fetchError } = await supabase
      .from("parent_invitations")
      .select(`
        id,
        email,
        child_id,
        token,
        expires_at,
        created_at
      `)
      .eq("status", "pending")
      .gte("expires_at", tomorrowStart.toISOString())
      .lte("expires_at", tomorrowEnd.toISOString());

    if (fetchError) {
      console.error("Error fetching expiring invitations:", fetchError);
      return new Response(
        JSON.stringify({ error: "Failed to fetch invitations" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!expiringInvitations || expiringInvitations.length === 0) {
      console.log("No expiring invitations found");
      return new Response(
        JSON.stringify({ success: true, message: "No expiring invitations", count: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Found ${expiringInvitations.length} expiring invitations`);

    // Get child names for all invitations
    const childIds = [...new Set(expiringInvitations.map(i => i.child_id))];
    const { data: children } = await supabase
      .from("children")
      .select("id, full_name")
      .in("id", childIds);

    const childMap: Record<string, string> = {};
    children?.forEach(c => {
      childMap[c.id] = c.full_name;
    });

    const appUrl = Deno.env.get("APP_URL") || "https://kidsochi.lovable.app";
    let sentCount = 0;
    let errorCount = 0;

    // Send reminder emails
    for (const invitation of expiringInvitations) {
      const childName = childMap[invitation.child_id] || "вашего ребёнка";
      const registrationUrl = `${appUrl}/auth?invite=${invitation.token}`;
      const expiresAt = new Date(invitation.expires_at);
      const expiresFormatted = expiresAt.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      });

      try {
        const { error: emailError } = await resend.emails.send({
          from: "Детский сад <onboarding@resend.dev>",
          to: [invitation.email],
          subject: `⏰ Напоминание: приглашение истекает завтра - ${childName}`,
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                <h1 style="color: white; margin: 0; font-size: 24px;">⏰ Срок приглашения истекает</h1>
              </div>
              
              <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
                <p style="font-size: 16px;">Здравствуйте!</p>
                
                <p style="font-size: 16px;">Напоминаем, что ваше приглашение для регистрации в личном кабинете родителя для ребёнка <strong>${childName}</strong> истекает <strong>${expiresFormatted}</strong>.</p>
                
                <p style="font-size: 16px;">После регистрации вы получите доступ к:</p>
                <ul style="font-size: 14px; color: #555;">
                  <li>📅 Расписанию занятий</li>
                  <li>📚 Домашним заданиям</li>
                  <li>📸 Фотоальбомам группы</li>
                  <li>💬 Чату с воспитателями</li>
                </ul>
                
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${registrationUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                    Зарегистрироваться сейчас
                  </a>
                </div>
                
                <p style="font-size: 12px; color: #888; text-align: center;">Если срок истечёт, вы можете запросить новое приглашение у администрации.</p>
              </div>
              
              <div style="text-align: center; margin-top: 20px; color: #888; font-size: 12px;">
                <p>С уважением,<br>Команда детского сада</p>
              </div>
            </body>
            </html>
          `,
        });

        if (emailError) {
          console.error(`Error sending reminder to ${invitation.email}:`, emailError);
          errorCount++;
        } else {
          console.log(`Reminder sent to ${invitation.email}`);
          sentCount++;
        }
      } catch (error) {
        console.error(`Failed to send reminder to ${invitation.email}:`, error);
        errorCount++;
      }
    }

    // Log the action
    await supabase
      .from("audit_log")
      .insert({
        action: "invitation_reminders_sent",
        entity_type: "system",
        details: { 
          total_expiring: expiringInvitations.length,
          sent: sentCount,
          errors: errorCount,
          run_at: now.toISOString()
        }
      });

    console.log(`Reminder job completed: ${sentCount} sent, ${errorCount} errors`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Sent ${sentCount} reminders`,
        total: expiringInvitations.length,
        sent: sentCount,
        errors: errorCount
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in invitation-reminders:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
