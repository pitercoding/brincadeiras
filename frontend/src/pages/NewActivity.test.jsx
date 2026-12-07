import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import NewActivity from "./NewActivity";
import api from "../services/api";
import { errorToast, successToast } from "../utils/toast";

vi.mock("../services/api", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
  };
});

vi.mock("../utils/toast", () => ({
  errorToast: vi.fn(),
  successToast: vi.fn(),
  infoToast: vi.fn(),
}));

function setup() {
  render(
    <MemoryRouter initialEntries={["/new"]}>
      <Routes>
        <Route path="/" element={<p>home page</p>} />
        <Route path="/new" element={<NewActivity />} />
      </Routes>
    </MemoryRouter>
  );
  return userEvent.setup();
}

async function fillForm(user, { title, description, materials, ageRange }) {
  if (title) await user.type(screen.getByPlaceholderText("Title"), title);
  if (description) await user.type(screen.getByPlaceholderText("Description"), description);
  if (materials) {
    await user.type(screen.getByPlaceholderText("Materials (comma separated)"), materials);
  }
  if (ageRange) await user.selectOptions(screen.getByRole("combobox"), ageRange);
}

const submit = (user) => user.click(screen.getByRole("button", { name: "Create Activity" }));

describe("NewActivity", () => {
  it("asks for the title first and does not call the API", async () => {
    const user = setup();

    await submit(user);

    expect(errorToast).toHaveBeenCalledWith(expect.stringContaining("title"));
    expect(api.post).not.toHaveBeenCalled();
  });

  it("asks for the age range when it is missing", async () => {
    const user = setup();

    await fillForm(user, { title: "Paper boats", description: "Fold paper", materials: "paper" });
    await submit(user);

    expect(errorToast).toHaveBeenCalledWith(expect.stringContaining("age range"));
    expect(api.post).not.toHaveBeenCalled();
  });

  it("creates the activity with cleaned-up data and goes back to the list", async () => {
    api.post.mockResolvedValue({ data: { id: "1" } });
    const user = setup();

    await fillForm(user, {
      title: "  Paper boats ",
      description: "Fold paper and race the boats.",
      materials: " paper , ,water ",
      ageRange: "4-6",
    });
    await submit(user);

    expect(api.post).toHaveBeenCalledWith("/activities", {
      title: "Paper boats",
      description: "Fold paper and race the boats.",
      materials: ["paper", "water"],
      ageRange: "4-6",
    });
    expect(successToast).toHaveBeenCalled();
    expect(await screen.findByText("home page")).toBeInTheDocument();
  });

  it("shows the backend message and stays on the form when saving fails", async () => {
    api.post.mockRejectedValue({ response: { data: { message: "title: size must be between 3 and 100" } } });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const user = setup();

    await fillForm(user, {
      title: "Paper boats",
      description: "Fold paper and race the boats.",
      materials: "paper",
      ageRange: "4-6",
    });
    await submit(user);

    expect(errorToast).toHaveBeenCalledWith("title: size must be between 3 and 100");
    expect(screen.getByRole("heading", { name: "New Activity" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create Activity" })).toBeEnabled();
  });
});
