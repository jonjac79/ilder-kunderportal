import { createClient } from "@/lib/supabase/server";
import type { CustomerProject } from "@/types";

export async function getCustomerProjectsByEmail(
  email: string
): Promise<CustomerProject[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("customer_projects")
    .select("*")
    .eq("customer_email", email);

  if (error) {
    console.error("Error fetching customer projects:", error);
    return [];
  }

  return (data || []).map(mapDbToCustomerProject);
}

export async function getCustomerProjectById(
  projectId: string,
  customerEmail: string
): Promise<CustomerProject | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("customer_projects")
    .select("*")
    .eq("id", projectId)
    .eq("customer_email", customerEmail)
    .single();

  if (error || !data) {
    return null;
  }

  return mapDbToCustomerProject(data);
}

export async function createCustomerProject(
  data: Omit<CustomerProject, "id" | "createdAt" | "updatedAt">
): Promise<CustomerProject | null> {
  const supabase = await createClient();

  const { data: result, error } = await supabase
    .from("customer_projects")
    .insert({
      customer_email: data.customerEmail,
      customer_name: data.customerName,
      linear_project_id: data.linearProjectId || null,
      linear_team_id: data.linearTeamId || null,
      busy_project_id: data.busyProjectId || null,
    })
    .select()
    .single();

  if (error || !result) {
    console.error("Error creating customer project:", error);
    return null;
  }

  return mapDbToCustomerProject(result);
}

// Helper function to map database row to CustomerProject type
function mapDbToCustomerProject(row: Record<string, unknown>): CustomerProject {
  return {
    id: row.id as string,
    customerEmail: row.customer_email as string,
    customerName: row.customer_name as string,
    linearProjectId: row.linear_project_id as string | undefined,
    linearTeamId: row.linear_team_id as string | undefined,
    busyProjectId: row.busy_project_id as string | undefined,
    createdAt: new Date(row.created_at as string),
    updatedAt: new Date(row.updated_at as string),
  };
}
