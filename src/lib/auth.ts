import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Admin allowlist from env until roles live in the database (User.role = ADMIN).
function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

// Call at the top of every admin page layout and every admin server action.
export async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (!email) redirect("/login");
  if (!adminEmails().includes(email)) redirect("/login?error=not-admin");
  return email;
}
