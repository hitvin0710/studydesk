import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

const api = vi.hoisted(() => ({
  getHealth: vi.fn(),
  listSemesters: vi.fn(),
  listSubjects: vi.fn(),
  createSemester: vi.fn(),
  createSubject: vi.fn(),
}));

vi.mock("./services/api", () => api);

describe("StudyDesk academic workspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.getHealth.mockResolvedValue({ status: "healthy", application: "StudyDesk", version: "0.1.0" });
    api.listSemesters.mockResolvedValue([]);
    api.listSubjects.mockResolvedValue([]);
  });

  it("renders the workspace overview and backend status", async () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /make every study session/i })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("Connected · v0.1.0")).toBeInTheDocument());
  });

  it("creates a semester and then allows adding a subject", async () => {
    api.createSemester.mockResolvedValue({
      id: 7, name: "Semester 4", academic_year: "2026-27", term: null, is_active: false,
    });
    api.createSubject.mockResolvedValue({
      id: 11, semester_id: 7, code: "CS401", name: "Operating Systems", credits: 4, color: null,
    });

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /add a semester/i }));
    fireEvent.change(screen.getByLabelText("Semester name"), { target: { value: "Semester 4" } });
    fireEvent.change(screen.getByLabelText("Academic year"), { target: { value: "2026-27" } });
    fireEvent.click(screen.getByRole("button", { name: "Save semester" }));

    await waitFor(() => expect(screen.getByText("Semester 4 · 2026-27")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /add subject/i }));
    fireEvent.change(screen.getByLabelText("Subject code"), { target: { value: "CS401" } });
    fireEvent.change(screen.getByLabelText("Subject name"), { target: { value: "Operating Systems" } });
    fireEvent.change(screen.getByLabelText("Credits"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Save subject" }));

    await waitFor(() => expect(screen.getByText("Operating Systems")).toBeInTheDocument());
    expect(api.createSubject).toHaveBeenCalledWith({
      semester_id: 7, code: "CS401", name: "Operating Systems", credits: 4,
    });
  });
});
