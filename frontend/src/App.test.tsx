import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

const api = vi.hoisted(() => ({
  getHealth: vi.fn(), getOllamaStatus: vi.fn(), listSemesters: vi.fn(), createSemester: vi.fn(),
  listSubjects: vi.fn(), createSubject: vi.fn(), listDocuments: vi.fn(),
  listQuestions: vi.fn(), listUnits: vi.fn(), listTopics: vi.fn(),
  uploadDocument: vi.fn(), getDocument: vi.fn(), deleteDocument: vi.fn(),
  createManualQuestion: vi.fn(), createUnit: vi.fn(), createTopic: vi.fn(),
  updateTopic: vi.fn(), listDsaPracticeProgress: vi.fn(), saveDsaPracticeProgress: vi.fn(),
}));

vi.mock("./services/api", () => api);
afterEach(() => cleanup());
let nextSeedId = 100;

describe("Simple 2-2 StudyDesk", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    nextSeedId = 100;
    api.getHealth.mockResolvedValue({ status: "healthy" });
    api.getOllamaStatus.mockResolvedValue({ models: [] });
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
    api.listDsaPracticeProgress.mockResolvedValue([]);
    api.saveDsaPracticeProgress.mockResolvedValue({});
    api.createUnit.mockImplementation(async (payload: { subject_id: number; title: string; position: number; description?: string }) => ({ id: nextSeedId++, ...payload }));
    api.createTopic.mockImplementation(async (payload: { unit_id: number; title: string; position: number }) => ({ id: Math.floor(Math.random() * 100000) + 1, ...payload }));
  });

  it("opens to the four fixed 2-2 subjects", async () => {
    render(<App />);
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /My subjects/i }));
    expect(await screen.findByRole("heading", { name: "My subjects" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /CS F241.*Microprocessing & Interfacing/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /CS F212.*Database Systems/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /CS F211.*Data Structures & Algorithms/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /BITS F225.*Environmental Studies/i })).toBeInTheDocument();
    await waitFor(() => expect(api.createSubject).toHaveBeenCalledTimes(4));
  });

  it("opens a subject and shows its current sections", async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /My subjects/i }));
    fireEvent.click(await screen.findByRole("button", { name: /CS F212.*Database Systems/i }));
    expect(await screen.findByRole("heading", { name: "Database Systems" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Question bank" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Notes" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Syllabus" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Analytics" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Resources" })).not.toBeInTheDocument();
  });

  it("exposes the DSA mastery, exam and visualizer workspaces", async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /My subjects/i }));
    fireEvent.click(await screen.findByRole("button", { name: /CS F211.*Data Structures & Algorithms/i }));
    expect(await screen.findByRole("heading", { name: "Data Structures & Algorithms" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mastery Tracker" }));
    expect(screen.getByRole("heading", { name: "DSA mastery tracker" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Exam Simulator" }));
    expect(screen.getByRole("heading", { name: "DSA exam simulator" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Algorithm Visualizer" }));
    expect(screen.getByRole("heading", { name: "Interactive algorithm visualizer" })).toBeInTheDocument();
  });
});
