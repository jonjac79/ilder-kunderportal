import { sql } from "@vercel/postgres";
import type { CustomerProject } from "@/types";

// Initialize database tables (Auth.js tables + custom tables)
export async function initializeDatabase() {
  // Auth.js required tables
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255),
      email VARCHAR(255) UNIQUE,
      "emailVerified" TIMESTAMPTZ,
      image TEXT
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS accounts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      "userId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type VARCHAR(255) NOT NULL,
      provider VARCHAR(255) NOT NULL,
      "providerAccountId" VARCHAR(255) NOT NULL,
      refresh_token TEXT,
      access_token TEXT,
      expires_at BIGINT,
      token_type VARCHAR(255),
      scope VARCHAR(255),
      id_token TEXT,
      session_state VARCHAR(255)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS sessions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      "sessionToken" VARCHAR(255) NOT NULL UNIQUE,
      "userId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires TIMESTAMPTZ NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS verification_token (
      identifier VARCHAR(255) NOT NULL,
      token VARCHAR(255) NOT NULL,
      expires TIMESTAMPTZ NOT NULL,
      PRIMARY KEY (identifier, token)
    )
  `;

  // Custom tables for customer projects
  await sql`
    CREATE TABLE IF NOT EXISTS customer_projects (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      customer_email VARCHAR(255) NOT NULL,
      customer_name VARCHAR(255),
      linear_project_id VARCHAR(255),
      linear_team_id VARCHAR(255),
      busy_project_id VARCHAR(255),
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_customer_projects_email
    ON customer_projects(customer_email)
  `;
}

export async function getCustomerProjectsByEmail(
  email: string
): Promise<CustomerProject[]> {
  const result = await sql`
    SELECT
      id,
      customer_email as "customerEmail",
      customer_name as "customerName",
      linear_project_id as "linearProjectId",
      linear_team_id as "linearTeamId",
      busy_project_id as "busyProjectId",
      created_at as "createdAt",
      updated_at as "updatedAt"
    FROM customer_projects
    WHERE customer_email = ${email}
  `;

  return result.rows as unknown as CustomerProject[];
}

export async function getCustomerProjectById(
  projectId: string,
  customerEmail: string
): Promise<CustomerProject | null> {
  const result = await sql`
    SELECT
      id,
      customer_email as "customerEmail",
      customer_name as "customerName",
      linear_project_id as "linearProjectId",
      linear_team_id as "linearTeamId",
      busy_project_id as "busyProjectId",
      created_at as "createdAt",
      updated_at as "updatedAt"
    FROM customer_projects
    WHERE id = ${projectId} AND customer_email = ${customerEmail}
  `;

  return (result.rows[0] as unknown as CustomerProject) || null;
}

export async function createCustomerProject(
  data: Omit<CustomerProject, "id" | "createdAt" | "updatedAt" | "customerId">
): Promise<CustomerProject> {
  const result = await sql`
    INSERT INTO customer_projects (
      customer_email,
      customer_name,
      linear_project_id,
      linear_team_id,
      busy_project_id
    ) VALUES (
      ${data.customerEmail},
      ${data.customerName},
      ${data.linearProjectId || null},
      ${data.linearTeamId || null},
      ${data.busyProjectId || null}
    )
    RETURNING
      id,
      customer_email as "customerEmail",
      customer_name as "customerName",
      linear_project_id as "linearProjectId",
      linear_team_id as "linearTeamId",
      busy_project_id as "busyProjectId",
      created_at as "createdAt",
      updated_at as "updatedAt"
  `;

  return result.rows[0] as unknown as CustomerProject;
}
