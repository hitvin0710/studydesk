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
    signal: init?.signal ?? AbortSignal.timeout(12000),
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
  subject_id: number | null;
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

export async function uploadDocument(file: File, subjectId: number): Promise<DocumentSummary> {
  const form = new FormData();
  form.append("file", file);
  form.append("subject_id", String(subjectId));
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

export interface DocumentIndexResult { document_id: number; chunks_created: number; embedding_model: string; }
export function indexDocument(documentId: number): Promise<DocumentIndexResult> {
  return request<DocumentIndexResult>(`/api/v1/documents/${documentId}/index`, { method: "POST" });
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


export interface StudyQuestion {
  id: number;
  subject_id: number | null;
  topic_id: number | null;
  question_type: string;
  mode: string;
  difficulty: string;
  marks: number;
  prompt: string;
  options: { label: string; text: string }[] | null;
  answer_key: unknown;
  explanation: string | null;
  rubric: unknown;
  source_refs: { document_id: number; document_name: string; page_number: number }[];
  created_at: string;
}

export interface QuestionAttempt {
  id: number;
  question_id: number;
  response: unknown;
  score: number;
  max_score: number;
  feedback: string | null;
  mistake_tags: string[];
  created_at: string;
}

export interface StudyTask {
  id: number;
  title: string;
  description: string | null;
  subject_id: number | null;
  topic_id: number | null;
  due_date: string | null;
  estimated_minutes: number;
  priority: string;
  status: string;
  created_at: string;
}

export interface TutorResult {
  answer: string;
  citations: { document_id: number; document_name: string; page_number: number; excerpt: string }[];
  model: string;
  grounded: boolean;
}

export function chatWithTutor(payload: { query: string; model: string; subject_id?: number; top_k?: number }): Promise<TutorResult> {
  return request<TutorResult>("/api/v1/ai/tutor/chat", { method: "POST", body: JSON.stringify(payload) });
}

export interface WeeklyStudyReport { report: string; model: string; generated_at: string; days_analyzed: number; }
export function generateWeeklyStudyReport(payload: { model: string; metrics: Record<string, unknown> }): Promise<WeeklyStudyReport> {
  return request<WeeklyStudyReport>("/api/v1/ai/study-report", { method: "POST", body: JSON.stringify(payload) });
}

export function generateQuestions(payload: {
  subject_id?: number; topic_id?: number; topic: string; question_type: string;
  difficulty: string; count: number; marks: number; mode: string; model: string;
}): Promise<StudyQuestion[]> {
  return request<StudyQuestion[]>("/api/v1/ai/questions/generate", { method: "POST", body: JSON.stringify(payload) });
}

export function listQuestions(signal?: AbortSignal, subjectId?: number): Promise<StudyQuestion[]> {
  return request<StudyQuestion[]>(`/api/v1/questions${subjectId ? `?subject_id=${subjectId}` : ""}`, { signal });
}

export function createManualQuestion(payload: { subject_id: number; topic_id?: number; prompt: string; answer_key?: string; marks: number; question_type: string }): Promise<StudyQuestion> {
  return request<StudyQuestion>("/api/v1/questions/manual", { method: "POST", body: JSON.stringify(payload) });
}

export function submitQuestionAttempt(questionId: number, response: unknown): Promise<QuestionAttempt> {
  return request<QuestionAttempt>(`/api/v1/questions/${questionId}/attempts`, {
    method: "POST", body: JSON.stringify({ response }),
  });
}

export function evaluateWrittenAnswer(payload: { question_id: number; answer: string; model: string }): Promise<QuestionAttempt> {
  return request<QuestionAttempt>("/api/v1/evaluation/typed", { method: "POST", body: JSON.stringify(payload) });
}

export function generateExam(payload: { question_count: number; total_marks: number; subject_id?: number; difficulty?: string }): Promise<{ title: string; total_marks: number; questions: StudyQuestion[] }> {
  return request("/api/v1/exams/generate", { method: "POST", body: JSON.stringify(payload) });
}

export function createStudyTask(payload: { title: string; estimated_minutes: number; priority: string; due_date?: string; subject_id?: number; topic_id?: number }): Promise<StudyTask> {
  return request<StudyTask>("/api/v1/planner/tasks", { method: "POST", body: JSON.stringify(payload) });
}

export function listStudyTasks(signal?: AbortSignal, subjectId?: number): Promise<StudyTask[]> {
  return request<StudyTask[]>(`/api/v1/planner/tasks${subjectId ? `?subject_id=${subjectId}` : ""}`, { signal });
}

export function updateStudyTask(taskId: number, status: string): Promise<StudyTask> {
  return request<StudyTask>(`/api/v1/planner/tasks/${taskId}`, { method: "PATCH", body: JSON.stringify({ status }) });
}

export interface NextActionRecommendation {
  kind: "task" | "revision" | "practice";
  title: string;
  subject: string;
  reason: string;
  duration_minutes: number;
  task_id: number | null;
  topic_id: number | null;
  due_date: string | null;
  priority: string;
  score: number;
  source: string;
}
export interface NextActionResponse {
  recommendation: NextActionRecommendation | null;
  alternatives: NextActionRecommendation[];
  signals: {
    pending_tasks: number;
    due_revisions: number;
    topics_with_attempts: number;
    weakest_topics: { topic_id: number; topic: string; subject: string; attempts: number; accuracy_percent: number }[];
    recurring_mistakes: { tag: string; occurrences: number }[];
  };
  basis: string;
  generated_at: string;
}
export function getNextBestAction(signal?: AbortSignal): Promise<NextActionResponse> {
  return request<NextActionResponse>("/api/v1/recommendations/next-action", { signal });
}

export function getMasteryAnalytics(signal?: AbortSignal, subjectId?: number): Promise<{ topics: { topic_id: number; attempts: number; accuracy_percent: number }[]; method: string }> {
  return request(`/api/v1/analytics/mastery${subjectId ? `?subject_id=${subjectId}` : ""}`, { signal });
}

export interface GeneratedNotes {
  title: string;
  content: string;
  source_pages: { document_id: number; document_name: string; page_number: number }[];
  style: string;
  truncated: boolean;
}
export function generateAiNotes(payload: {
  document_ids: number[];
  model: string;
  style: "concise" | "detailed" | "exam_focused";
  instructions?: string;
  subject_id?: number;
}): Promise<GeneratedNotes> {
  return request<GeneratedNotes>("/api/v1/ai/notes/generate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function generateFormulaSheet(payload: { topic: string; model: string; subject_id?: number }): Promise<{ topic: string; content: string; source_pages: { document: string; page: number }[] }> {
  return request("/api/v1/formula-sheets/generate", { method: "POST", body: JSON.stringify(payload) });
}

export function generateVivaTurn(payload: { query: string; model: string; subject_id?: number; top_k?: number }): Promise<{ question: string; citations: { document: string; page: number }[]; note: string }> {
  return request("/api/v1/viva/turn", { method: "POST", body: JSON.stringify(payload) });
}

export function analyzePyq(payload: { document_id: number; topic_names: string[]; subject_id?: number }): Promise<{ document_name: string; analysis_method: string; topics: { topic: string; keyword_occurrences: number; pages_mentioned: number[] }[]; caveat: string }> {
  return request("/api/v1/exams/pyq/analyze", { method: "POST", body: JSON.stringify(payload) });
}


export interface StudyNote {
  id: number; title: string; content: string; subject_id: number | null;
  topic_id: number | null; tags: string[]; created_at: string; updated_at: string;
}
export interface RevisionItem {
  id: number; topic_id: number; due_at: string; interval_days: number;
  ease_factor: number; repetitions: number; last_reviewed_at: string | null; last_quality: number | null;
}
export interface ConceptGraph {
  nodes: { id: number; title: string; description: string | null; topic_id: number | null }[];
  edges: { id: number; source: number; target: number; relation: string }[];
}
export function listNotes(signal?: AbortSignal, subjectId?: number): Promise<StudyNote[]> {
  return request<StudyNote[]>(`/api/v1/notes${subjectId ? `?subject_id=${subjectId}` : ""}`, { signal });
}
export function createNote(payload: { title: string; content: string; tags?: string[]; subject_id?: number; topic_id?: number }): Promise<StudyNote> {
  return request<StudyNote>("/api/v1/notes", { method: "POST", body: JSON.stringify(payload) });
}
export function listDueRevisions(signal?: AbortSignal, subjectId?: number): Promise<RevisionItem[]> {
  return request<RevisionItem[]>(`/api/v1/revision/due${subjectId ? `?subject_id=${subjectId}` : ""}`, { signal });
}
export function createRevisionItem(topicId: number): Promise<RevisionItem> {
  return request<RevisionItem>("/api/v1/revision/items", { method: "POST", body: JSON.stringify({ topic_id: topicId }) });
}
export function reviewRevisionItem(itemId: number, quality: number): Promise<RevisionItem> {
  return request<RevisionItem>(`/api/v1/revision/items/${itemId}/review`, { method: "POST", body: JSON.stringify({ quality }) });
}
export function getConceptGraph(signal?: AbortSignal, subjectId?: number): Promise<ConceptGraph> {
  return request<ConceptGraph>(`/api/v1/analytics/knowledge-graph${subjectId ? `?subject_id=${subjectId}` : ""}`, { signal });
}
export function createConcept(payload: { title: string; description?: string; topic_id?: number }): Promise<{ id: number; title: string }> {
  return request("/api/v1/concepts", { method: "POST", body: JSON.stringify(payload) });
}
export function createConceptLink(payload: { source_id: number; target_id: number; relation: string }): Promise<{ id: number }> {
  return request("/api/v1/concept-links", { method: "POST", body: JSON.stringify(payload) });
}

export interface MistakeAnalytics {
  total_attempts: number;
  mistakes: { tag: string; occurrences: number; question_ids: number[] }[];
}
export function getMistakeAnalytics(signal?: AbortSignal, subjectId?: number): Promise<MistakeAnalytics> {
  return request<MistakeAnalytics>(`/api/v1/analytics/mistakes${subjectId ? `?subject_id=${subjectId}` : ""}`, { signal });
}
export function getRecommendedQuestions(signal?: AbortSignal, subjectId?: number): Promise<StudyQuestion[]> {
  return request<StudyQuestion[]>(`/api/v1/recommendations/questions${subjectId ? `?subject_id=${subjectId}` : ""}`, { signal });
}

export async function streamQuestionSolution(
  payload: {
    question: string;
    expected_answer?: string;
    explanation?: string;
    student_answer?: string;
    subject?: string;
    model: string;
  },
  onToken: (token: string) => void,
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/v1/ai/question-solution`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.detail ?? `Request failed (${response.status})`);
  }
  if (!response.body) throw new Error("This browser does not support streamed responses.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      if (chunk) onToken(chunk);
    }
    const finalChunk = decoder.decode();
    if (finalChunk) onToken(finalChunk);
  } finally {
    reader.releaseLock();
  }
}


/** Notify the local backend when the StudyDesk browser session is closing. */
export function closeStudyDeskSession(): void {
  void fetch(`${API_BASE_URL}/api/v1/ai/ollama/session/close`, {
    method: "POST",
    keepalive: true,
  }).catch(() => {
    // The browser may already be shutting down; no user-facing action is needed.
  });
}

export interface DsaRunResult {
  stdout: string;
  stderr: string;
  exit_code: number | null;
  timed_out: boolean;
  duration_ms: number;
}
export function runDsaCode(payload: { language: "c"; code: string; stdin: string }): Promise<DsaRunResult> {
  return request<DsaRunResult>("/api/v1/dsa-arena/run", { method: "POST", body: JSON.stringify(payload) });
}


export interface DsaJudgeResult {
  verdict: "Accepted" | "Wrong Answer" | "Compilation Error" | "Runtime Error" | "Time Limit Exceeded";
  passed: number;
  total: number;
  duration_ms: number;
  message: string;
}
export function submitDsaSolution(payload: { problem_id: string; code: string }): Promise<DsaJudgeResult> {
  return request<DsaJudgeResult>("/api/v1/dsa-arena/submit", { method: "POST", body: JSON.stringify(payload) });
}

export interface DsaPracticeProgress {
  problem_id: string;
  topic_id: string;
  title: string;
  platform: "LeetCode" | "Codeforces";
  difficulty: "Easy" | "Medium" | "Hard";
  completed: boolean;
  updated_at: string;
}
export function listDsaPracticeProgress(signal?: AbortSignal): Promise<DsaPracticeProgress[]> {
  return request<DsaPracticeProgress[]>("/api/v1/dsa-arena/progress", { signal });
}
export function saveDsaPracticeProgress(payload: Omit<DsaPracticeProgress, "updated_at">): Promise<DsaPracticeProgress> {
  return request<DsaPracticeProgress>("/api/v1/dsa-arena/progress", {
    method: "PUT", body: JSON.stringify(payload),
  });
}


export interface DsaJudgeCoverage {
  supported_problem_ids: string[];
  supported_count: number;
  status: "partial" | "complete";
}
export interface DsaSubmissionRecord {
  id: number;
  problem_id: string;
  verdict: string;
  passed: number;
  total: number;
  duration_ms: number;
  created_at: string;
}
export function getDsaJudgeCoverage(signal?: AbortSignal): Promise<DsaJudgeCoverage> {
  return request<DsaJudgeCoverage>("/api/v1/dsa-arena/coverage", { signal });
}
export function listDsaSubmissions(signal?: AbortSignal): Promise<DsaSubmissionRecord[]> {
  return request<DsaSubmissionRecord[]>("/api/v1/dsa-arena/submissions?limit=20", { signal });
}
