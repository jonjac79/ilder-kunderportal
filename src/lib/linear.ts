import { GraphQLClient, gql } from "graphql-request";
import type { LinearIssue, LinearProject } from "@/types";

const LINEAR_API_URL = "https://api.linear.app/graphql";

function getClient() {
  const apiKey = process.env.LINEAR_API_KEY;
  if (!apiKey) {
    throw new Error("LINEAR_API_KEY is not configured");
  }

  return new GraphQLClient(LINEAR_API_URL, {
    headers: {
      Authorization: apiKey,
    },
  });
}

export async function getProjectIssues(
  projectId: string
): Promise<LinearIssue[]> {
  const client = getClient();

  const query = gql`
    query ProjectIssues($projectId: String!) {
      project(id: $projectId) {
        issues {
          nodes {
            id
            title
            description
            state {
              id
              name
              color
              type
            }
            priority
            priorityLabel
            createdAt
            updatedAt
            dueDate
            estimate
            labels {
              nodes {
                id
                name
                color
              }
            }
          }
        }
      }
    }
  `;

  const data = await client.request<{
    project: { issues: { nodes: LinearIssue[] } };
  }>(query, { projectId });

  return data.project.issues.nodes;
}

export async function getTeamIssues(teamId: string): Promise<LinearIssue[]> {
  const client = getClient();

  const query = gql`
    query TeamIssues($teamId: String!) {
      team(id: $teamId) {
        issues {
          nodes {
            id
            title
            description
            state {
              id
              name
              color
              type
            }
            priority
            priorityLabel
            createdAt
            updatedAt
            dueDate
            estimate
            labels {
              nodes {
                id
                name
                color
              }
            }
          }
        }
      }
    }
  `;

  const data = await client.request<{
    team: { issues: { nodes: LinearIssue[] } };
  }>(query, { teamId });

  return data.team.issues.nodes;
}

export async function getProject(projectId: string): Promise<LinearProject> {
  const client = getClient();

  const query = gql`
    query Project($projectId: String!) {
      project(id: $projectId) {
        id
        name
        description
        state
        progress
        startDate
        targetDate
      }
    }
  `;

  const data = await client.request<{ project: LinearProject }>(query, {
    projectId,
  });

  return data.project;
}
