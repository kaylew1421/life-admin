export type TaskCategory =
  | "Appointments"
  | "Bills"
  | "Home"
  | "Kids"
  | "Health"
  | "Work"
  | "Other";

export type Task = {
  id: string; // uuid-like string
  title: string;

  // Dates stored as ISO strings so they survive AsyncStorage reliably.
  dueDateISO?: string;

  // Reminder
  reminderEnabled: boolean;
  reminderAtISO?: string; // ISO datetime when reminder should fire
  notificationId?: string; // <-- ADD THIS LINE

  // Status
  completed: boolean;
  completedAtISO?: string;

  // Metadata
  category: TaskCategory;
  notes?: string;

  createdAtISO: string;
  updatedAtISO: string;
};
