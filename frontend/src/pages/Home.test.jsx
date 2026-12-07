import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Home from "./Home";
import api from "../services/api";
import { errorToast } from "../utils/toast";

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
    expect(screen.getByText("paper")).toBeInTheDocument();
    expect(screen.getByText("Ages 4-6")).toBeInTheDocument();
    expect(screen.getByText("Showing 2 of 2 activities")).toBeInTheDocument();
  });

  it("links each card to its detail page", async () => {
    renderHome();

    const link = (await screen.findByText("Paper boats")).closest("a");

    expect(link).toHaveAttribute("href", "/activities/1");
  });

  it("colours each card by its age range", async () => {
    renderHome();

    const link = (await screen.findByText("Paper boats")).closest("a");

    expect(link).toHaveClass("age-4-6");
  });

  it("shows at most three materials and counts the rest", async () => {
    api.get.mockResolvedValue({
      data: [{ ...boats, materials: ["paper", "water", "glue", "tape", "paint"] }],
    });

    renderHome();

    expect(await screen.findByText("glue")).toBeInTheDocument();
    expect(screen.queryByText("tape")).not.toBeInTheDocument();
    expect(screen.getByText("+2 more")).toBeInTheDocument();
  });

  it("filters by title while typing", async () => {
    const user = renderHome();
    await screen.findByText("Paper boats");

    await user.type(screen.getByRole("searchbox"), "sock");

    expect(screen.queryByText("Paper boats")).not.toBeInTheDocument();
    expect(screen.getByText("Sock puppets")).toBeInTheDocument();
    expect(screen.getByText("Showing 1 of 1 activities")).toBeInTheDocument();
  });

  it("finds activities by material", async () => {
    const user = renderHome();
    await screen.findByText("Paper boats");

    await user.type(screen.getByRole("searchbox"), "water");

    expect(screen.getByText("Paper boats")).toBeInTheDocument();
    expect(screen.queryByText("Sock puppets")).not.toBeInTheDocument();
  });

  it("filters by overlapping age range with the chips", async () => {
    const user = renderHome();
    await screen.findByText("Paper boats");

    await user.click(screen.getByRole("button", { name: "4-6 years" }));

    expect(screen.getByText("Paper boats")).toBeInTheDocument();
    expect(screen.queryByText("Sock puppets")).not.toBeInTheDocument();
  });

  it("tells the user when nothing matches and restores the list on Clear filters", async () => {
    const user = renderHome();
    await screen.findByText("Paper boats");

    await user.type(screen.getByRole("searchbox"), "zzz");

    expect(screen.getByText("No activities found.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(screen.getByText("Paper boats")).toBeInTheDocument();
    expect(screen.getByText("Sock puppets")).toBeInTheDocument();
  });

  it("shows only AI generated activities with the AI chip", async () => {
    api.get.mockResolvedValue({ data: [boats, { ...puppets, type: "AI" }] });
    const user = renderHome();
    await screen.findByText("Paper boats");

    await user.click(screen.getByRole("button", { name: "AI generated" }));

    expect(screen.queryByText("Paper boats")).not.toBeInTheDocument();
    expect(screen.getByText("Sock puppets")).toBeInTheDocument();
    expect(screen.getByText("Showing 1 of 1 activities")).toBeInTheDocument();
  });

  it("badges AI generated cards only", async () => {
    api.get.mockResolvedValue({ data: [boats, { ...puppets, type: "AI" }] });
    renderHome();
    await screen.findByText("Paper boats");

    expect(screen.getAllByText("AI", { selector: ".ai-badge" })).toHaveLength(1);
  });

  it("reveals the activities in pages with Show more", async () => {
    const many = Array.from({ length: 30 }, (_, i) => ({
      ...boats,
      id: String(i),
      title: `Game ${i}`,
    }));
    api.get.mockResolvedValue({ data: many });
    const user = renderHome();
    await screen.findByText("Game 0");

    expect(screen.getByText("Game 11")).toBeInTheDocument();
    expect(screen.queryByText("Game 12")).not.toBeInTheDocument();
    expect(screen.getByText("Showing 12 of 30 activities")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show more (18 left)" }));
    await user.click(screen.getByRole("button", { name: "Show more (6 left)" }));

    expect(screen.getByText("Showing 30 of 30 activities")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Show more/ })).not.toBeInTheDocument();
  });

  it("goes back to the first page when a filter changes", async () => {
    const many = Array.from({ length: 30 }, (_, i) => ({
      ...boats,
      id: String(i),
      title: `Game ${i}`,
    }));
    api.get.mockResolvedValue({ data: many });
    const user = renderHome();
    await screen.findByText("Game 0");
    await user.click(screen.getByRole("button", { name: /Show more/ }));

    await user.type(screen.getByRole("searchbox"), "Game");

    expect(screen.getByText("Showing 12 of 30 activities")).toBeInTheDocument();
  });

  it("opens the AI dialog from the hero button", async () => {
    const onGenerate = vi.fn();
    render(
      <MemoryRouter>
        <Home onGenerate={onGenerate} />
      </MemoryRouter>
    );
    await screen.findByText("Paper boats");

    await userEvent.click(screen.getByRole("button", { name: /Generate an activity with AI/ }));

    expect(onGenerate).toHaveBeenCalledTimes(1);
  });

  it("reloads the list when refreshKey changes", async () => {
    const { rerender } = render(
      <MemoryRouter>
        <Home refreshKey={0} />
      </MemoryRouter>
    );
    await screen.findByText("Paper boats");

    rerender(
      <MemoryRouter>
        <Home refreshKey={1} />
      </MemoryRouter>
    );

    await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2));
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
