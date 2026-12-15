import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "./App";
vi.mock("./services/api", () => ({ getHealth: vi.fn().mockResolvedValue({ status: "healthy", application: "StudyDesk", version: "0.1.0" }) }));
describe("StudyDesk dashboard", () => {
  it("renders the workspace overview", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /make every study session/i })).toBeInTheDocument();
    expect(screen.getByText("System status")).toBeInTheDocument();
  });
});
