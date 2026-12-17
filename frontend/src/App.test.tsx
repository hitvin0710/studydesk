import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

const api = vi.hoisted(() => ({
  getHealth: vi.fn(), listSemesters: vi.fn(), createSemester: vi.fn(),
  listSubjects: vi.fn(), createSubject: vi.fn(), listDocuments: vi.fn(),
  listQuestions: vi.fn(), listUnits: vi.fn(), listTopics: vi.fn(),
  uploadDocument: vi.fn(), getDocument: vi.fn(), deleteDocument: vi.fn(),
  createManualQuestion: vi.fn(), createUnit: vi.fn(), createTopic: vi.fn(),
  updateTopic: vi.fn(),
}));

vi.mock("./services/api", () => api);
afterEach(() => cleanup());

describe("Simple 2-2 StudyDesk", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.getHealth.mockResolvedValue({ status: "healthy" });
    api.listSemesters.mockResolvedValue([]);
    api.createSemester.mockResolvedValue({ id: 1, name: "Semester 2-2", academic_year: "2026-27" });
    api.listSubjects.mockResolvedValue([]);
    api.createSubject.mockImplementation(async (payload: { semester_id: number; code: string; name: string; credits: number }) => ({
      id: ["CS F241", "CS F212", "CS F211", "BITS F225"].indexOf(payload.code) + 1,
      ...payload, color: null,
    }));
    api.listDocuments.mockResolvedValue([]);
    api.listQuestions.mockResolvedValue([]);
    api.listUnits.mockResolvedValue([]);
    api.listTopics.mockResolvedValue([]);
  });

  it("opens to the four fixed 2-2 subjects", async () => {
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Your subjects" })).toBeInTheDocument();
    expect(screen.getByText("Microprocessing & Interfacing")).toBeInTheDocument();
    expect(screen.getByText("Database Systems")).toBeInTheDocument();
    expect(screen.getByText("Data Structures & Algorithms")).toBeInTheDocument();
    expect(screen.getByText("Environmental Studies")).toBeInTheDocument();
    await waitFor(() => expect(api.createSubject).toHaveBeenCalledTimes(4));
  });

  it("opens a subject and shows its simple sections", async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /CS F212 database systems/i }));
    expect(await screen.findByRole("heading", { name: "Database Systems" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Resources" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Custom questions" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Analytics" })).toBeInTheDocument();
  });

  it("saves a manually written question without invoking AI", async () => {
    api.createManualQuestion.mockResolvedValue({
      id: 44, subject_id: 1, topic_id: null, prompt: "Explain 8086 segmentation.",
      answer_key: "Memory is divided into segments.", marks: 5, question_type: "short",
      mode: "manual", difficulty: "medium", options: null, explanation: null, rubric: null,
      source_refs: [], created_at: "2026-12-17T00:00:00Z",
    });
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /CS F241 microprocessing/i }));
    fireEvent.click(await screen.findByRole("button", { name: "Custom questions" }));
    fireEvent.change(screen.getByLabelText("Question"), { target: { value: "Explain 8086 segmentation." } });
    fireEvent.change(screen.getByLabelText("Marks"), { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: "Save question" }));
    await waitFor(() => expect(api.createManualQuestion).toHaveBeenCalledWith({
      subject_id: 1, topic_id: undefined, prompt: "Explain 8086 segmentation.",
      answer_key: undefined, marks: 5, question_type: "short",
    }));
    expect(await screen.findByText("Explain 8086 segmentation.")).toBeInTheDocument();
  });
});
