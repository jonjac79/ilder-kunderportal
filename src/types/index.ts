// Linear types
export interface LinearIssue {
  id: string;
  title: string;
  description?: string;
  state: {
    id: string;
    name: string;
    color: string;
    type: string;
  };
  priority: number;
  priorityLabel: string;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  estimate?: number;
  labels: {
    nodes: Array<{
      id: string;
      name: string;
      color: string;
    }>;
  };
}

export interface LinearProject {
  id: string;
  name: string;
  description?: string;
  state: string;
  progress: number;
  startDate?: string;
  targetDate?: string;
}

// Busy types
export interface BusyTimeEntry {
  id: string;
  date: string;
  hours: number;
  description?: string;
  projectId: string;
  userId: string;
  userName?: string;
  billable: boolean;
  hourlyRate?: number;
}

export interface BusyProject {
  id: string;
  name: string;
  clientId: string;
}

export interface BusyMonthlySummary {
  totalHours: number;
  billableHours: number;
  totalCost: number;
  entries: BusyTimeEntry[];
}

// Customer/Project mapping
export interface CustomerProject {
  id: string;
  customerEmail: string;
  customerName: string;
  linearProjectId?: string;
  linearTeamId?: string;
  busyProjectId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Auth types
export interface User {
  id: string;
  email: string;
  name?: string;
  customerProjects: CustomerProject[];
}
