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


export interface Unit {
  id: number;
  subject_id: number;
  title: string;
  position: number;
  description: string | null;
}

export interface Topic {
  id: number;
  unit_id: number;
  title: string;
  position: number;
  description: string | null;
  status: "not_started" | "in_progress" | "completed";
}

export function listUnits(subjectId: number, signal?: AbortSignal): Promise<Unit[]> {
  return request<Unit[]>(`/api/v1/units?subject_id=${subjectId}`, { signal });
}

export function createUnit(payload: {
  subject_id: number;
  title: string;
  position: number;
  description?: string;
}): Promise<Unit> {
  return request<Unit>("/api/v1/units", { method: "POST", body: JSON.stringify(payload) });
}

export function listTopics(unitId: number, signal?: AbortSignal): Promise<Topic[]> {
  return request<Topic[]>(`/api/v1/topics?unit_id=${unitId}`, { signal });
}

export function createTopic(payload: {
  unit_id: number;
  title: string;
  position: number;
  description?: string;
}): Promise<Topic> {
  return request<Topic>("/api/v1/topics", { method: "POST", body: JSON.stringify(payload) });
}

export function updateTopic(topicId: number, payload: { status: Topic["status"] }): Promise<Topic> {
  return request<Topic>(`/api/v1/topics/${topicId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export interface DocumentSummary {
  id: number;
  original_filename: string;
  content_type: string;
  size_bytes: number;
  sha256: string;
  page_count: number;
  created_at: string;
}

export interface DocumentPage {
  id: number;
  page_number: number;
  text: string;
}

export interface DocumentDetail extends DocumentSummary {
  pages: DocumentPage[];
}

export function listDocuments(signal?: AbortSignal): Promise<DocumentSummary[]> {
  return request<DocumentSummary[]>("/api/v1/documents", { signal });
}

export function getDocument(documentId: number, signal?: AbortSignal): Promise<DocumentDetail> {
  return request<DocumentDetail>(`/api/v1/documents/${documentId}`, { signal });
}

export async function uploadDocument(file: File): Promise<DocumentSummary> {
  const form = new FormData();
  form.append("file", file);
  const response = await fetch(`${API_BASE_URL}/api/v1/documents`, { method: "POST", body: form });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.detail ?? `Upload failed (${response.status})`);
  }
  return (await response.json()) as DocumentSummary;
}

export function deleteDocument(documentId: number): Promise<void> {
  return request<void>(`/api/v1/documents/${documentId}`, { method: "DELETE" });
}

export interface OllamaModel {
  name: string;
  modified_at: string | null;
  size: number | null;
  digest: string | null;
  details: {
    family: string | null;
    parameter_size: string | null;
    quantization_level: string | null;
  } | null;
}

export interface OllamaStatus {
  available: boolean;
  base_url: string;
  model_count: number;
  models: OllamaModel[];
  error: string | null;
}

export function getOllamaStatus(signal?: AbortSignal): Promise<OllamaStatus> {
  return request<OllamaStatus>("/api/v1/ai/ollama/status", { signal });
}
