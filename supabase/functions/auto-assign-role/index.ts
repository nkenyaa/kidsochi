import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RoleAssignment {
  pattern: string;
  role: "master" | "admin" | "teacher" | "student";
}

// Email patterns for automatic role assignment
// Default is 'parent' - handled by the existing trigger
const rolePatterns: RoleAssignment[] = [
  { pattern: "master", role: "master" },
  { pattern: "admin", role: "admin" },
  { pattern: "teacher", role: "teacher" },
  { pattern: "воспитатель", role: "teacher" },
  { pattern: "student", role: "student" },
  { pattern: "ученик", role: "student" },
];

// Check if email matches parent pattern (for auto-linking children)
function isParentPattern(email: string): boolean {
  const lowerEmail = email.toLowerCase();
  return lowerEmail.includes("parent") || lowerEmail.includes("родитель");
}

function determineRole(email: string): "master" | "admin" | "teacher" | "student" | null {
  const lowerEmail = email.toLowerCase();
  
  for (const { pattern, role } of rolePatterns) {
    if (lowerEmail.includes(pattern.toLowerCase())) {
      return role;
    }
  }
  
  return null; // Keep default 'parent' role
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    // Use service role key for admin operations
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    const { user_id, email, skip_child_linking, invitation_token } = await req.json();

    if (!user_id || !email) {
      console.error("Missing user_id or email");
      return new Response(
        JSON.stringify({ error: "Missing user_id or email" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Processing role assignment for user ${user_id} with email ${email}`);
    console.log(`Options: skip_child_linking=${skip_child_linking}, invitation_token=${invitation_token ? 'provided' : 'none'}`);

    // Check if user registered via invitation
    let linkedViaInvitation = false;
    if (invitation_token) {
      const { data: invitation, error: inviteError } = await supabaseAdmin
        .from("parent_invitations")
        .select("id, child_id, status, expires_at")
        .eq("token", invitation_token)
        .eq("status", "pending")
        .single();

      if (invitation && !inviteError) {
        // Check if invitation is not expired
        const expiresAt = new Date(invitation.expires_at);
        if (expiresAt > new Date()) {
          // Link parent to child from invitation
          const { error: linkError } = await supabaseAdmin
            .from("parent_children")
            .insert({
              parent_id: user_id,
              child_id: invitation.child_id,
              relationship: "parent"
            });

          if (!linkError) {
            // Update invitation status
            await supabaseAdmin
              .from("parent_invitations")
              .update({
                status: "accepted",
                accepted_at: new Date().toISOString(),
                accepted_by: user_id
              })
              .eq("id", invitation.id);

            linkedViaInvitation = true;
            console.log(`Linked user ${user_id} to child ${invitation.child_id} via invitation`);
          } else {
            console.error("Failed to link via invitation:", linkError.message);
          }
        } else {
          console.log("Invitation expired");
        }
      }
    }

     const newRole = determineRole(email);
    const linkedChildren: string[] = [];
    let linkedGroup: string | null = null;

    // Skip auto-linking if requested (user will select children manually) or already linked via invitation
    const shouldLinkChildren = !newRole && isParentPattern(email) && !skip_child_linking && !linkedViaInvitation;
    console.log(`isParentPattern: ${isParentPattern(email)}, newRole: ${newRole}, skip: ${skip_child_linking}, viaInvite: ${linkedViaInvitation}, shouldLink: ${shouldLinkChildren}`);
    
    if (shouldLinkChildren) {
      // Get 2 random children that don't have many parents yet
      const { data: availableChildren, error: childError } = await supabaseAdmin
        .from("children")
        .select("id, full_name")
        .limit(2);
      
      console.log(`Found ${availableChildren?.length || 0} children, error: ${childError?.message || 'none'}`);

      if (availableChildren && availableChildren.length > 0) {
        for (const child of availableChildren) {
          const { error: linkError } = await supabaseAdmin
            .from("parent_children")
            .insert({ 
              parent_id: user_id, 
              child_id: child.id, 
              relationship: "parent" 
            });
          
          if (!linkError) {
            linkedChildren.push(child.full_name);
            console.log(`Linked parent ${user_id} to child ${child.full_name}`);
          } else {
            console.error(`Failed to link parent ${user_id} to child ${child.id}: ${linkError.message}`);
          }
        }
      }
    }

    // === NOTIFY ADMINS ABOUT NEW REGISTRATION ===
    const { data: adminRoles } = await supabaseAdmin
      .from("user_roles")
      .select("user_id")
      .in("role", ["admin", "master"]);

    if (adminRoles && adminRoles.length > 0) {
      const adminIds = [...new Set(adminRoles.map(r => r.user_id))];
      const roleToShow = newRole || "parent";
      const roleLabels: Record<string, string> = {
        parent: "Родитель",
        teacher: "Воспитатель",
        admin: "Администратор",
        master: "Мастер",
        student: "Ученик"
      };

      const notifications = adminIds.map(adminId => ({
        user_id: adminId,
        title: "Новая регистрация",
        body: `${email} зарегистрирован как ${roleLabels[roleToShow] || roleToShow}`,
        type: "user_registered",
        data: { 
          user_id, 
          email, 
          role: roleToShow,
          linked_children: linkedChildren,
          linked_via_invitation: linkedViaInvitation
        }
      }));

      const { error: notifyError } = await supabaseAdmin
        .from("notifications")
        .insert(notifications);

      if (notifyError) {
        console.error("Failed to notify admins:", notifyError.message);
      } else {
        console.log(`Notified ${adminIds.length} admins about new registration`);
      }
    }

    if (!newRole) {
      console.log(`No special role pattern found for ${email}, keeping default 'parent' role`);
      
      // Log the action
      await supabaseAdmin
        .from("audit_log")
        .insert({
          user_id,
          action: linkedViaInvitation ? "invitation_accepted" : (linkedChildren.length > 0 ? "auto_parent_link" : "user_registered"),
          entity_type: "user_roles",
          entity_id: user_id,
          details: { email, linked_children: linkedChildren, linked_via_invitation: linkedViaInvitation }
        });
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Default parent role assigned",
          role: "parent",
          linkedChildren,
          linkedViaInvitation
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Detected role '${newRole}' for email pattern in ${email}`);

    // Remove the default 'parent' role since a different role is assigned
    const { error: deleteError } = await supabaseAdmin
      .from("user_roles")
      .delete()
      .eq("user_id", user_id)
      .eq("role", "parent");

    if (deleteError) {
      console.error("Error removing default parent role:", deleteError);
    }

    // Insert the new role
    const { error: insertError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id, role: newRole });

    if (insertError) {
      // Check if it's a duplicate key error (role already exists)
      if (insertError.code === "23505") {
        console.log(`Role '${newRole}' already exists for user ${user_id}`);
      } else {
        console.error("Error inserting role:", insertError);
        return new Response(
          JSON.stringify({ error: "Failed to assign role", details: insertError.message }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // If it's a teacher, also link to first available group
    if (newRole === "teacher") {
      const { data: groups } = await supabaseAdmin
        .from("groups")
        .select("id, name")
        .limit(1);

      if (groups && groups.length > 0) {
        const { error: linkError } = await supabaseAdmin
          .from("teacher_groups")
          .insert({ teacher_id: user_id, group_id: groups[0].id, is_primary: true });
        
        if (!linkError) {
          linkedGroup = groups[0].name;
          console.log(`Linked teacher ${user_id} to group ${groups[0].name}`);
        }
      }
    }

    // Log the action
    await supabaseAdmin
      .from("audit_log")
      .insert({
        user_id,
        action: "auto_role_assign",
        entity_type: "user_roles",
        entity_id: user_id,
        details: { 
          email, 
          assigned_role: newRole, 
          pattern_matched: true,
          linked_group: linkedGroup
        }
      });

    console.log(`Successfully assigned role '${newRole}' to user ${user_id}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Role '${newRole}' assigned successfully`,
        role: newRole,
        linkedGroup
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in auto-assign-role:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
