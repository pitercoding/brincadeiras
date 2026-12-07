import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ActivityFilter from "./ActivityFilter";

function setup(filters = { search: "", ageRange: "" }) {
  const onChange = vi.fn();
  render(<ActivityFilter filters={filters} onChange={onChange} />);
  return { onChange, user: userEvent.setup() };
}

describe("ActivityFilter", () => {
  it("reports the typed search text", async () => {
    const { onChange, user } = setup();

    await user.type(screen.getByRole("searchbox"), "b");

    expect(onChange).toHaveBeenCalledWith({ search: "b", ageRange: "" });
  });

  it("offers one chip per age range plus All ages", () => {
    setup();

    expect(screen.getByRole("button", { name: "All ages" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "4-6 years" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "10-14 years" })).toBeInTheDocument();
  });

  it("selects an age range keeping the current search", async () => {
    const { onChange, user } = setup({ search: "boat", ageRange: "" });

    await user.click(screen.getByRole("button", { name: "4-6 years" }));

    expect(onChange).toHaveBeenCalledWith({ search: "boat", ageRange: "4-6" });
  });

  it("marks the selected chip as pressed", () => {
    setup({ search: "", ageRange: "4-6" });

    expect(screen.getByRole("button", { name: "4-6 years" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "All ages" })).toHaveAttribute("aria-pressed", "false");
  });

  it("shows Clear filters only when a filter is active and resets both fields", async () => {
    const { onChange, user } = setup({ search: "boat", ageRange: "4-6" });

    await user.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(onChange).toHaveBeenCalledWith({ search: "", ageRange: "" });
  });

  it("hides Clear filters when nothing is filtered", () => {
    setup();

    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  });
});
