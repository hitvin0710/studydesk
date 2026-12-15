const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

export interface HealthResponse {
  status: string;
  application: string;
  version: string;
}

export interface Semester {
  id: number;
  name: string;
  academic_year: string;
  term: string | null;
  is_active: boolean;
}

export interface Subject {
  id: number;
  semester_id: number;
  code: string;
  name: string;
  credits: number;
  color: string | null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.detail ?? `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return request<HealthResponse>("/api/v1/health", { signal });
}

export function listSemesters(signal?: AbortSignal): Promise<Semester[]> {
  return request<Semester[]>("/api/v1/semesters", { signal });
}

export function listSubjects(signal?: AbortSignal): Promise<Subject[]> {
  return request<Subject[]>("/api/v1/subjects", { signal });
}

export function createSemester(payload: {
  name: string;
  academic_year: string;
  term?: string;
}): Promise<Semester> {
  return request<Semester>("/api/v1/semesters", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createSubject(payload: {
  semester_id: number;
  code: string;
  name: string;
  credits: number;
}): Promise<Subject> {
  return request<Subject>("/api/v1/subjects", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
