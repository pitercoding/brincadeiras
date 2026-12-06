import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ActivityFilter from "./ActivityFilter";
import { infoToast } from "../utils/toast";

vi.mock("../utils/toast", () => ({
  infoToast: vi.fn(),
  errorToast: vi.fn(),
  successToast: vi.fn(),
}));

function setup() {
  const onFilter = vi.fn();
  const onClear = vi.fn();
  render(<ActivityFilter onFilter={onFilter} onClear={onClear} />);
  return { onFilter, onClear, user: userEvent.setup() };
}

describe("ActivityFilter", () => {
  it("sends the typed filters when Apply is clicked", async () => {
    const { onFilter, user } = setup();

    await user.selectOptions(screen.getByRole("combobox"), "4-6");
    await user.type(screen.getByPlaceholderText("Filter by title..."), "boat");
    await user.type(screen.getByPlaceholderText("Filter by material..."), "paper");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(onFilter).toHaveBeenCalledWith({
      search: "boat",
      ageRange: "4-6",
      material: "paper",
    });
  });

  it("applies the filters when Enter is pressed in a text field", async () => {
    const { onFilter, user } = setup();

    await user.type(screen.getByPlaceholderText("Filter by title..."), "boat{Enter}");

    expect(onFilter).toHaveBeenCalledWith({ search: "boat", ageRange: "", material: "" });
  });

  it("warns when applying without any filter", async () => {
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(infoToast).toHaveBeenCalled();
  });

  it("clears the fields and notifies the parent", async () => {
    const { onClear, user } = setup();
    const title = screen.getByPlaceholderText("Filter by title...");
    await user.type(title, "boat");

    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(title).toHaveValue("");
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
