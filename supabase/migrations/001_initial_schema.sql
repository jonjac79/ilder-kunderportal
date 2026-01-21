-- Customer Projects table
-- Maps customers (by email) to their Linear and Busy projects
CREATE TABLE IF NOT EXISTS customer_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_email VARCHAR(255) NOT NULL,
  customer_name VARCHAR(255),
  linear_project_id VARCHAR(255),
  linear_team_id VARCHAR(255),
  busy_project_id VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster lookups by email
CREATE INDEX IF NOT EXISTS idx_customer_projects_email
ON customer_projects(customer_email);

-- Enable Row Level Security
ALTER TABLE customer_projects ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only read their own projects
CREATE POLICY "Users can read own projects" ON customer_projects
  FOR SELECT
  USING (auth.jwt() ->> 'email' = customer_email);

-- Policy: Only service role can insert/update/delete
CREATE POLICY "Service role can manage projects" ON customer_projects
  FOR ALL
  USING (auth.role() = 'service_role');
