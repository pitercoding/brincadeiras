import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ActivityFilter from "./ActivityFilter";

function setup(filters = { search: "", ageRange: "", aiOnly: false }) {
  const onChange = vi.fn();
  render(<ActivityFilter filters={filters} onChange={onChange} />);
  return { onChange, user: userEvent.setup() };
}

describe("ActivityFilter", () => {
  it("reports the typed search text", async () => {
    const { onChange, user } = setup();

    await user.type(screen.getByRole("searchbox"), "b");

    expect(onChange).toHaveBeenCalledWith({ search: "b", ageRange: "", aiOnly: false });
  });

  it("offers one chip per age range plus All ages", () => {
    setup();

    expect(screen.getByRole("button", { name: "All ages" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "4-6 years" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "10-14 years" })).toBeInTheDocument();
  });

  it("selects an age range keeping the current search", async () => {
    const { onChange, user } = setup({ search: "boat", ageRange: "", aiOnly: false });

    await user.click(screen.getByRole("button", { name: "4-6 years" }));

    expect(onChange).toHaveBeenCalledWith({ search: "boat", ageRange: "4-6", aiOnly: false });
  });

  it("marks the selected chip as pressed", () => {
    setup({ search: "", ageRange: "4-6", aiOnly: false });

    expect(screen.getByRole("button", { name: "4-6 years" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "All ages" })).toHaveAttribute("aria-pressed", "false");
  });

  it("shows Clear filters only when a filter is active and resets every field", async () => {
    const { onChange, user } = setup({ search: "boat", ageRange: "4-6", aiOnly: true });

    await user.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(onChange).toHaveBeenCalledWith({ search: "", ageRange: "", aiOnly: false });
  });

  it("toggles the AI generated chip keeping the other filters", async () => {
    const { onChange, user } = setup({ search: "boat", ageRange: "4-6", aiOnly: false });

    await user.click(screen.getByRole("button", { name: "AI generated" }));

    expect(onChange).toHaveBeenCalledWith({ search: "boat", ageRange: "4-6", aiOnly: true });
  });

  it("marks the AI generated chip as pressed and turns it off on a second click", async () => {
    const { onChange, user } = setup({ search: "", ageRange: "", aiOnly: true });

    const chip = screen.getByRole("button", { name: "AI generated" });
    expect(chip).toHaveAttribute("aria-pressed", "true");

    await user.click(chip);

    expect(onChange).toHaveBeenCalledWith({ search: "", ageRange: "", aiOnly: false });
  });

  it("hides Clear filters when nothing is filtered", () => {
    setup();

    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  });
});
