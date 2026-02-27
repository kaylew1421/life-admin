import { STORAGE_KEYS } from "./keys";
import { loadJSON, saveJSON } from "./storage";
import type { Task, TaskCategory } from "../types/models";

type TaskStore = {
  tasks: Task[];
};

const EMPTY_STORE: TaskStore = { tasks: [] };

function nowISO() {
  return new Date().toISOString();
}

// Simple id generator (fine for MVP)
function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function getAllTasks(): Promise<Task[]> {
  const store = await loadJSON<TaskStore>(STORAGE_KEYS.TASKS, EMPTY_STORE);
  return store.tasks;
}

export async function saveAllTasks(tasks: Task[]): Promise<void> {
  await saveJSON<TaskStore>(STORAGE_KEYS.TASKS, { tasks });
}

export async function getTaskById(taskId: string): Promise<Task | null> {
  const tasks = await getAllTasks();
  return tasks.find((t) => t.id === taskId) ?? null;
}

export async function createTask(input: {
  title: string;
  category?: TaskCategory;
  dueDateISO?: string;
  reminderEnabled?: boolean;
  reminderAtISO?: string;
  notificationId?: string;
  notes?: string;
}): Promise<Task> {
  const tasks = await getAllTasks();

  const task: Task = {
    id: makeId(),
    title: input.title.trim(),
    category: input.category ?? "Other",
    dueDateISO: input.dueDateISO,

    reminderEnabled: input.reminderEnabled ?? false,
    reminderAtISO: input.reminderAtISO,
    notificationId: input.notificationId,

    completed: false,
    createdAtISO: nowISO(),
    updatedAtISO: nowISO(),
    notes: input.notes,
  };

  const next = [task, ...tasks];
  await saveAllTasks(next);
  return task;
}

export async function updateTask(
  taskId: string,
  patch: Partial<Task>
): Promise<Task | null> {
  const tasks = await getAllTasks();
  const idx = tasks.findIndex((t) => t.id === taskId);
  if (idx === -1) return null;

  const updated: Task = {
    ...tasks[idx],
    ...patch,
    updatedAtISO: nowISO(),
  };

  const next = [...tasks];
  next[idx] = updated;
  await saveAllTasks(next);
  return updated;
}

export async function deleteTask(taskId: string): Promise<boolean> {
  const tasks = await getAllTasks();
  const next = tasks.filter((t) => t.id !== taskId);
  if (next.length === tasks.length) return false;

  await saveAllTasks(next);
  return true;
}

export async function toggleComplete(taskId: string): Promise<Task | null> {
  const tasks = await getAllTasks();
  const idx = tasks.findIndex((t) => t.id === taskId);
  if (idx === -1) return null;

  const isCompleted = !tasks[idx].completed;

  return updateTask(taskId, {
    completed: isCompleted,
    completedAtISO: isCompleted ? nowISO() : undefined,
  });
}
