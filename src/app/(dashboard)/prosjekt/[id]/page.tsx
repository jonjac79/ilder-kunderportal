import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCustomerProjectById } from "@/lib/db";
import { getProjectIssues, getTeamIssues, getProject } from "@/lib/linear";
import { getCurrentMonthSummary } from "@/lib/busy";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { LinearIssue } from "@/types";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

function IssueCard({ issue }: { issue: LinearIssue }) {
  return (
    <div className="flex items-center gap-3 p-3 border rounded-lg">
      <div
        className="w-3 h-3 rounded-full"
        style={{ backgroundColor: issue.state.color }}
      />
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{issue.title}</p>
        <p className="text-sm text-muted-foreground">{issue.state.name}</p>
      </div>
      {issue.priorityLabel && (
        <span className="text-xs bg-muted px-2 py-1 rounded">
          {issue.priorityLabel}
        </span>
      )}
    </div>
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user?.email) {
    redirect("/login");
  }

  const customerProject = await getCustomerProjectById(id, user.email);

  if (!customerProject) {
    notFound();
  }

  // Fetch Linear data
  let linearProject = null;
  let issues: LinearIssue[] = [];

  if (customerProject.linearProjectId) {
    try {
      linearProject = await getProject(customerProject.linearProjectId);
      issues = await getProjectIssues(customerProject.linearProjectId);
    } catch {
      // Linear API not configured or project not found
    }
  } else if (customerProject.linearTeamId) {
    try {
      issues = await getTeamIssues(customerProject.linearTeamId);
    } catch {
      // Linear API not configured or team not found
    }
  }

  // Fetch Busy data
  let monthlySummary = null;
  if (customerProject.busyProjectId) {
    try {
      monthlySummary = await getCurrentMonthSummary(
        customerProject.busyProjectId
      );
    } catch {
      // Busy API not configured or project not found
    }
  }

  // Group issues by state type
  const groupedIssues = issues.reduce(
    (acc, issue) => {
      const type = issue.state.type || "other";
      if (!acc[type]) acc[type] = [];
      acc[type].push(issue);
      return acc;
    },
    {} as Record<string, LinearIssue[]>
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          {customerProject.customerName || "Prosjekt"}
        </h2>
        {linearProject && (
          <p className="text-muted-foreground">{linearProject.description}</p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Timer/Kostnader denne måneden */}
        {monthlySummary && (
          <Card>
            <CardHeader>
              <CardTitle>Timer denne måneden</CardTitle>
              <CardDescription>
                Oversikt over påløpte timer og kostnader
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-2xl font-bold">
                    {monthlySummary.totalHours.toFixed(1)}
                  </p>
                  <p className="text-sm text-muted-foreground">Timer totalt</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {monthlySummary.billableHours.toFixed(1)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Fakturerbare timer
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-2xl font-bold">
                    {new Intl.NumberFormat("nb-NO", {
                      style: "currency",
                      currency: "NOK",
                    }).format(monthlySummary.totalCost)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Estimert kostnad
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Prosjektframgang */}
        {linearProject && (
          <Card>
            <CardHeader>
              <CardTitle>Prosjektstatus</CardTitle>
              <CardDescription>Framgang og milepæler</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Framgang</span>
                    <span>{Math.round(linearProject.progress * 100)}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${linearProject.progress * 100}%` }}
                    />
                  </div>
                </div>
                {linearProject.targetDate && (
                  <p className="text-sm text-muted-foreground">
                    Måldato:{" "}
                    {new Date(linearProject.targetDate).toLocaleDateString(
                      "nb-NO"
                    )}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Issues */}
      {issues.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-xl font-semibold">Oppgaver</h3>

          <div className="grid gap-6 md:grid-cols-3">
            {/* In Progress */}
            {groupedIssues["started"] && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Under arbeid</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {groupedIssues["started"].map((issue) => (
                    <IssueCard key={issue.id} issue={issue} />
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Backlog */}
            {groupedIssues["backlog"] && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Backlog</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {groupedIssues["backlog"].slice(0, 5).map((issue) => (
                    <IssueCard key={issue.id} issue={issue} />
                  ))}
                  {groupedIssues["backlog"].length > 5 && (
                    <p className="text-sm text-muted-foreground text-center pt-2">
                      +{groupedIssues["backlog"].length - 5} flere
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Completed */}
            {groupedIssues["completed"] && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Fullført</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {groupedIssues["completed"].slice(0, 5).map((issue) => (
                    <IssueCard key={issue.id} issue={issue} />
                  ))}
                  {groupedIssues["completed"].length > 5 && (
                    <p className="text-sm text-muted-foreground text-center pt-2">
                      +{groupedIssues["completed"].length - 5} flere
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {issues.length === 0 && !monthlySummary && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">
              Ingen data tilgjengelig for dette prosjektet ennå.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
