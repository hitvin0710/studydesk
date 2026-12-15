import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

const api = vi.hoisted(() => ({
  getHealth: vi.fn(), getOllamaStatus: vi.fn(), listSemesters: vi.fn(), listSubjects: vi.fn(),
  createSemester: vi.fn(), createSubject: vi.fn(), listUnits: vi.fn(),
  createUnit: vi.fn(), listTopics: vi.fn(), createTopic: vi.fn(), updateTopic: vi.fn(),
  listDocuments: vi.fn(), uploadDocument: vi.fn(), getDocument: vi.fn(), deleteDocument: vi.fn(),
  listStudyTasks: vi.fn(), getMasteryAnalytics: vi.fn(),
  listNotes: vi.fn(), listDueRevisions: vi.fn(), getConceptGraph: vi.fn(),
  createNote: vi.fn(), createRevisionItem: vi.fn(), reviewRevisionItem: vi.fn(),
  getMistakeAnalytics: vi.fn(), getRecommendedQuestions: vi.fn(),
}));

vi.mock("./services/api", () => api);

afterEach(() => cleanup());

describe("StudyDesk academic workspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.getHealth.mockResolvedValue({ status: "healthy", application: "StudyDesk", version: "0.1.0" });
    api.getOllamaStatus.mockResolvedValue({ available: false, base_url: "http://127.0.0.1:11434", model_count: 0, models: [], error: "Ollama is offline." });
    api.listSemesters.mockResolvedValue([]);
    api.listSubjects.mockResolvedValue([]);
    api.listUnits.mockResolvedValue([]);
    api.listTopics.mockResolvedValue([]);
    api.listDocuments.mockResolvedValue([]);
    api.listStudyTasks.mockResolvedValue([]);
    api.getMasteryAnalytics.mockResolvedValue({ topics: [], method: "test" });
    api.listNotes.mockResolvedValue([]);
    api.listDueRevisions.mockResolvedValue([]);
    api.getConceptGraph.mockResolvedValue({ nodes: [], edges: [] });
    api.getMistakeAnalytics.mockResolvedValue({ total_attempts: 0, mistakes: [] });
    api.getRecommendedQuestions.mockResolvedValue([]);
  });

  it("renders the workspace overview and backend status", async () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /your academic workspace/i })).toBeInTheDocument();
    await waitFor(() => expect(document.querySelector(".connection i")).toHaveClass("online"));
  });

  it("creates a semester and then allows adding a subject", async () => {
    api.createSemester.mockResolvedValue({ id: 7, name: "Semester 4", academic_year: "2026-27", term: null, is_active: false });
    api.createSubject.mockResolvedValue({ id: 11, semester_id: 7, code: "CS401", name: "Operating Systems", credits: 4, color: null });
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: /add semester/i })[0]);
    fireEvent.change(screen.getByLabelText("Semester name"), { target: { value: "Semester 4" } });
    fireEvent.change(screen.getByLabelText("Academic year"), { target: { value: "2026-27" } });
    const semesterForm = screen.getByLabelText("Semester name").closest("form");
    expect(semesterForm).not.toBeNull();
    fireEvent.submit(semesterForm!);
    await waitFor(() => expect(api.createSemester).toHaveBeenCalledWith({ name: "Semester 4", academic_year: "2026-27" }));
    await waitFor(() => expect(screen.getByLabelText("Semester")).toHaveValue("7"));
    fireEvent.click(screen.getByRole("button", { name: /add subject/i }));
    fireEvent.change(screen.getByLabelText("Subject code"), { target: { value: "CS401" } });
    fireEvent.change(screen.getByLabelText("Subject name"), { target: { value: "Operating Systems" } });
    fireEvent.change(screen.getByLabelText("Credits"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Save subject" }));
    await waitFor(() => expect(screen.getByText("Operating Systems")).toBeInTheDocument());
    expect(api.createSubject).toHaveBeenCalledWith({ semester_id: 7, code: "CS401", name: "Operating Systems", credits: 4 });\n    fireEvent.click(screen.getByRole("button", { name: /library/i }));\n    expect(await screen.findByRole("button", { name: /operating systems/i })).toBeInTheDocument();\n    expect(screen.getByText(/this rack is empty/i)).toBeInTheDocument();
  });

  it("builds a unit, adds topics, and saves topic progress", async () => {
    api.listSemesters.mockResolvedValue([{ id: 1, name: "Semester 1", academic_year: "2026-27", term: null, is_active: true }]);
    api.listSubjects.mockResolvedValue([{ id: 2, semester_id: 1, code: "CS101", name: "Foundations", credits: 3, color: null }]);
    api.createUnit.mockResolvedValue({ id: 3, subject_id: 2, title: "Unit 1 — Logic", position: 1, description: null });
    api.createTopic.mockResolvedValue({ id: 4, unit_id: 3, title: "Propositions", position: 1, description: null, status: "not_started" });
    api.updateTopic.mockResolvedValue({ id: 4, unit_id: 3, title: "Propositions", position: 1, description: null, status: "completed" });

    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: /subjects/i })[0]);
    fireEvent.click(await screen.findByRole("button", { name: /foundations/i }));
    fireEvent.click(await screen.findByRole("button", { name: /add unit/i }));
    fireEvent.change(screen.getByLabelText("Unit title"), { target: { value: "Unit 1 — Logic" } });
    fireEvent.click(screen.getByRole("button", { name: "Save unit" }));
    await waitFor(() => expect(api.createUnit).toHaveBeenCalledWith({ subject_id: 2, title: "Unit 1 — Logic", position: 1 }));
    fireEvent.click(await screen.findByRole("button", { name: "＋ Add topic" }));
    fireEvent.change(screen.getByLabelText("Topic title"), { target: { value: "Propositions" } });
    fireEvent.click(screen.getByRole("button", { name: "Save topic" }));
    const status = await screen.findByLabelText("Status for Propositions");
    fireEvent.change(status, { target: { value: "completed" } });
    await waitFor(() => expect(api.updateTopic).toHaveBeenCalledWith(4, { status: "completed" }));
  });
});
