import type { BusyTimeEntry, BusyMonthlySummary } from "@/types";

const BUSY_API_URL = "https://api.busy.no";

function getHeaders() {
  const apiKey = process.env.BUSY_API_KEY;
  if (!apiKey) {
    throw new Error("BUSY_API_KEY is not configured");
  }

  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
}

export async function getProjectTimeEntries(
  projectId: string,
  startDate: string,
  endDate: string
): Promise<BusyTimeEntry[]> {
  const params = new URLSearchParams({
    projectId,
    startDate,
    endDate,
  });

  const response = await fetch(
    `${BUSY_API_URL}/v1/time-entries?${params.toString()}`,
    {
      headers: getHeaders(),
    }
  );

  if (!response.ok) {
    throw new Error(`Busy API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.timeEntries || data;
}

export async function getMonthlyProjectSummary(
  projectId: string,
  year: number,
  month: number
): Promise<BusyMonthlySummary> {
  // Calculate start and end of month
  const startDate = new Date(year, month - 1, 1).toISOString().split("T")[0];
  const endDate = new Date(year, month, 0).toISOString().split("T")[0];

  const entries = await getProjectTimeEntries(projectId, startDate, endDate);

  // Calculate summary
  const totalHours = entries.reduce((sum, entry) => sum + entry.hours, 0);
  const billableEntries = entries.filter((entry) => entry.billable);
  const billableHours = billableEntries.reduce(
    (sum, entry) => sum + entry.hours,
    0
  );

  // Calculate cost based on hourly rates
  const totalCost = billableEntries.reduce((sum, entry) => {
    const rate = entry.hourlyRate || 0;
    return sum + entry.hours * rate;
  }, 0);

  return {
    totalHours,
    billableHours,
    totalCost,
    entries,
  };
}

export async function getCurrentMonthSummary(
  projectId: string
): Promise<BusyMonthlySummary> {
  const now = new Date();
  return getMonthlyProjectSummary(projectId, now.getFullYear(), now.getMonth() + 1);
}
