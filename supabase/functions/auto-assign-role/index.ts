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

    const { user_id, email } = await req.json();

    if (!user_id || !email) {
      console.error("Missing user_id or email");
      return new Response(
        JSON.stringify({ error: "Missing user_id or email" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Processing role assignment for user ${user_id} with email ${email}`);

    const newRole = determineRole(email);

    if (!newRole) {
      console.log(`No special role pattern found for ${email}, keeping default 'parent' role`);
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Default parent role assigned",
          role: "parent"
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
        .select("id")
        .limit(1);

      if (groups && groups.length > 0) {
        const { error: linkError } = await supabaseAdmin
          .from("teacher_groups")
          .insert({ teacher_id: user_id, group_id: groups[0].id, is_primary: true });
        
        if (!linkError) {
          console.log(`Linked teacher ${user_id} to group ${groups[0].id}`);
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
        details: { email, assigned_role: newRole, pattern_matched: true }
      });

    console.log(`Successfully assigned role '${newRole}' to user ${user_id}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Role '${newRole}' assigned successfully`,
        role: newRole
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
