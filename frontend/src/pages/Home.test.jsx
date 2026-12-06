import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Home from "./Home";
import api from "../services/api";
import { errorToast, infoToast } from "../utils/toast";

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
};
const puppets = {
  id: "2",
  title: "Sock puppets",
  description: "Make puppets and tell a story.",
  materials: ["socks", "buttons"],
  ageRange: "8-10",
};

function renderHome() {
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );
  return userEvent.setup();
}

describe("Home", () => {
  beforeEach(() => {
    api.get.mockResolvedValue({ data: [boats, puppets] });
  });

  it("shows the activities returned by the API, each once", async () => {
    renderHome();

    expect(await screen.findAllByText("Paper boats")).toHaveLength(1);
    expect(screen.getAllByText("Sock puppets")).toHaveLength(1);
    expect(api.get).toHaveBeenCalledWith("/activities");
    expect(screen.getByText(/Materials: paper, water/)).toBeInTheDocument();
    expect(screen.getByText(/Age range: 4-6 years/)).toBeInTheDocument();
  });

  it("links each card to its detail page", async () => {
    renderHome();

    const link = (await screen.findByText("Paper boats")).closest("a");

    expect(link).toHaveAttribute("href", "/activities/1");
  });

  it("filters by title", async () => {
    const user = renderHome();
    await screen.findByText("Paper boats");

    await user.type(screen.getByPlaceholderText("Filter by title..."), "sock");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(screen.queryByText("Paper boats")).not.toBeInTheDocument();
    expect(screen.getByText("Sock puppets")).toBeInTheDocument();
  });

  it("filters by material", async () => {
    const user = renderHome();
    await screen.findByText("Paper boats");

    await user.type(screen.getByPlaceholderText("Filter by material..."), "water");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(screen.getByText("Paper boats")).toBeInTheDocument();
    expect(screen.queryByText("Sock puppets")).not.toBeInTheDocument();
  });

  it("filters by overlapping age range", async () => {
    const user = renderHome();
    await screen.findByText("Paper boats");

    await user.selectOptions(screen.getByRole("combobox"), "4-6");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(screen.getByText("Paper boats")).toBeInTheDocument();
    expect(screen.queryByText("Sock puppets")).not.toBeInTheDocument();
  });

  it("tells the user when nothing matches and restores the list on Clear", async () => {
    const user = renderHome();
    await screen.findByText("Paper boats");

    await user.type(screen.getByPlaceholderText("Filter by title..."), "zzz");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(screen.getByText("No activities found.")).toBeInTheDocument();
    expect(infoToast).toHaveBeenCalledWith("No activities found with these filters.");

    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(screen.getByText("Paper boats")).toBeInTheDocument();
    expect(screen.getByText("Sock puppets")).toBeInTheDocument();
  });

  it("shows an error with a retry button when the API call fails", async () => {
    api.get.mockRejectedValueOnce(new Error("Network Error"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const user = renderHome();

    expect(await screen.findByText(/Could not load the activities/)).toBeInTheDocument();
    expect(errorToast).toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Paper boats")).toBeInTheDocument();
    expect(screen.queryByText(/Could not load the activities/)).not.toBeInTheDocument();
    expect(api.get).toHaveBeenCalledTimes(2);
  });

  it("invites the user to add an activity when there are none yet", async () => {
    api.get.mockResolvedValue({ data: [] });

    renderHome();

    expect(await screen.findByText(/No activities yet/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Add an activity" })).toHaveAttribute("href", "/new");
  });

  it("explains that the server may be waking up when loading takes long", async () => {
    vi.useFakeTimers();
    try {
      api.get.mockReturnValue(new Promise(() => {})); // never answers
      render(
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      );

      expect(screen.getByText("Loading activities...")).toBeInTheDocument();
      expect(screen.queryByText(/waking up/)).not.toBeInTheDocument();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(4000);
      });

      expect(screen.getByText(/waking up/)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
