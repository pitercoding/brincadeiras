import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ActivityDetail from "./ActivityDetail";
import api, { ADMIN_KEY_STORAGE } from "../services/api";
import { errorToast, successToast } from "../utils/toast";

vi.mock("../services/api", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
  };
});

vi.mock("../utils/toast", () => ({
  infoToast: vi.fn(),
  errorToast: vi.fn(),
  successToast: vi.fn(),
}));

const boats = {
  id: "1",
  title: "Paper boats",
  description: "Fold paper and race the boats.",
  materials: ["paper", "water"],
  ageRange: "4-6",
  type: "MANUAL",
};

function renderDetail() {
  render(
    <MemoryRouter initialEntries={["/activities/1"]}>
      <Routes>
        <Route path="/" element={<p>home page</p>} />
        <Route path="/activities/:id" element={<ActivityDetail />} />
      </Routes>
    </MemoryRouter>
  );
  return userEvent.setup();
}

async function startEditing(user) {
  await user.click(await screen.findByRole("button", { name: /Edit/ }));
}

describe("ActivityDetail", () => {
  beforeEach(() => {
    api.get.mockResolvedValue({ data: boats });
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("loads and shows the activity", async () => {
    renderDetail();

    expect(await screen.findByRole("heading", { name: "Paper boats" })).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith("/activities/1");
    expect(screen.getByText("paper")).toBeInTheDocument();
    expect(screen.getByText("water")).toBeInTheDocument();
    expect(screen.getByText(/Age range: 4-6 years/)).toBeInTheDocument();
  });

  it("shows a not found message when the activity cannot be loaded", async () => {
    api.get.mockRejectedValue({ response: { status: 404 } });

    renderDetail();

    expect(await screen.findByText("Activity not found.")).toBeInTheDocument();
    expect(errorToast).toHaveBeenCalled();
  });

  it("offers a retry when the activity fails to load for another reason", async () => {
    api.get.mockRejectedValueOnce(new Error("Network Error"));
    const user = renderDetail();

    expect(await screen.findByText(/Could not load the activity\. Check your connection/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to activities" })).toHaveAttribute("href", "/");

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByRole("heading", { name: "Paper boats" })).toBeInTheDocument();
  });

  it("edits the age range with a select limited to the known ranges", async () => {
    api.put.mockResolvedValue({ data: { ...boats, ageRange: "8-10" } });
    const user = renderDetail();
    await startEditing(user);

    const select = screen.getByRole("combobox", { name: "Age range" });
    expect(select).toHaveValue("4-6");
    await user.selectOptions(select, "8-10");
    await user.click(screen.getByRole("button", { name: /Save/ }));

    expect(api.put).toHaveBeenCalledWith("/activities/1", expect.objectContaining({ ageRange: "8-10" }));
  });

  it("keeps an unknown existing age range selectable instead of changing it", async () => {
    api.get.mockResolvedValue({ data: { ...boats, ageRange: "3-5" } });
    const user = renderDetail();
    await startEditing(user);

    expect(screen.getByRole("combobox", { name: "Age range" })).toHaveValue("3-5");
  });

  it("does not save when the title is empty", async () => {
    const user = renderDetail();
    await startEditing(user);

    await user.clear(screen.getByPlaceholderText("Title"));
    await user.click(screen.getByRole("button", { name: /Save/ }));

    expect(errorToast).toHaveBeenCalledWith(expect.stringContaining("title"));
    expect(api.put).not.toHaveBeenCalled();
  });

  it("saves the edited activity and remembers the admin key for the session", async () => {
    api.put.mockResolvedValue({ data: { ...boats, title: "Big paper boats" } });
    const user = renderDetail();
    await startEditing(user);

    await user.clear(screen.getByPlaceholderText("Title"));
    await user.type(screen.getByPlaceholderText("Title"), "Big paper boats");
    await user.type(screen.getByPlaceholderText("Admin key"), "my-key");
    await user.click(screen.getByRole("button", { name: /Save/ }));

    expect(api.put).toHaveBeenCalledWith(
      "/activities/1",
      expect.objectContaining({ title: "Big paper boats", materials: ["paper", "water"], ageRange: "4-6" })
    );
    expect(sessionStorage.getItem(ADMIN_KEY_STORAGE)).toBe("my-key");
    expect(successToast).toHaveBeenCalled();
    expect(await screen.findByRole("heading", { name: "Big paper boats" })).toBeInTheDocument();
  });

  it("explains a missing or wrong admin key when the API answers 401", async () => {
    api.put.mockRejectedValue({ response: { status: 401 } });
    const user = renderDetail();
    await startEditing(user);

    await user.click(screen.getByRole("button", { name: /Save/ }));

    expect(errorToast).toHaveBeenCalledWith(expect.stringContaining("Admin key"));
  });

  it("asks for confirmation before deleting, then goes back to the list", async () => {
    api.delete.mockResolvedValue({});
    const user = renderDetail();

    await user.click(await screen.findByRole("button", { name: /Delete/ }));
    expect(api.delete).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Yes, delete" }));

    expect(api.delete).toHaveBeenCalledWith("/activities/1");
    expect(await screen.findByText("home page")).toBeInTheDocument();
  });

  it("keeps the activity when the delete is cancelled", async () => {
    const user = renderDetail();

    await user.click(await screen.findByRole("button", { name: /Delete/ }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(api.delete).not.toHaveBeenCalled();
    expect(screen.queryByText("Do you really want to delete this activity?")).not.toBeInTheDocument();
  });

  it("shows the confirmation as a labelled dialog that closes with Escape", async () => {
    const user = renderDetail();

    await user.click(await screen.findByRole("button", { name: /Delete/ }));

    expect(
      screen.getByRole("dialog", { name: "Do you really want to delete this activity?" })
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(api.delete).not.toHaveBeenCalled();
  });

  it("explains a missing admin key when delete answers 401 and stays on the page", async () => {
    api.delete.mockRejectedValue({ response: { status: 401 } });
    const user = renderDetail();

    await user.click(await screen.findByRole("button", { name: /Delete/ }));
    await user.click(screen.getByRole("button", { name: "Yes, delete" }));

    expect(errorToast).toHaveBeenCalledWith(expect.stringContaining("Admin key"));
    expect(screen.getByRole("heading", { name: "Paper boats" })).toBeInTheDocument();
  });
});
