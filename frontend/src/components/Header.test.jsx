import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Header from "./Header";
import api from "../services/api";
import { errorToast, infoToast } from "../utils/toast";

vi.mock("../services/api", async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, default: { get: vi.fn() } };
});

vi.mock("../utils/toast", () => ({
  infoToast: vi.fn(),
  errorToast: vi.fn(),
  successToast: vi.fn(),
}));

function setup(onGenerate = vi.fn()) {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Header onGenerate={onGenerate} />
      <Routes>
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/new" element={<p>New page</p>} />
        <Route path="/activities/:id" element={<p>Detail page</p>} />
      </Routes>
    </MemoryRouter>
  );
  return { onGenerate, user: userEvent.setup() };
}

describe("Header", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("links to the main pages and the project repository", () => {
    setup();

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Add Activity" })).toHaveAttribute("href", "/new");
    expect(screen.getByRole("link", { name: "Project on GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/pitercoding/brincadeiras"
    );
  });

  it("opens the AI dialog through the callback", async () => {
    const { onGenerate, user } = setup();

    await user.click(screen.getByRole("button", { name: /Generate with AI/ }));

    expect(onGenerate).toHaveBeenCalledTimes(1);
  });

  it("opens a random activity on Surprise me", async () => {
    api.get.mockResolvedValue({ data: [{ id: "7" }] });
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: /Surprise me/ }));

    expect(await screen.findByText("Detail page")).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith("/activities");
  });

  it("explains when there is nothing to pick", async () => {
    api.get.mockResolvedValue({ data: [] });
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: /Surprise me/ }));

    await waitFor(() => expect(infoToast).toHaveBeenCalled());
    expect(screen.getByText("Home page")).toBeInTheDocument();
  });

  it("shows an error when the activities cannot be loaded", async () => {
    api.get.mockRejectedValue(new Error("Network Error"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: /Surprise me/ }));

    await waitFor(() => expect(errorToast).toHaveBeenCalled());
    expect(screen.getByText("Home page")).toBeInTheDocument();
  });

  it("toggles the mobile menu and closes it with Escape", async () => {
    const { user } = setup();
    const toggle = screen.getByRole("button", { name: "Menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  });
});
