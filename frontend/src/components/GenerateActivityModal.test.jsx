import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GenerateActivityModal from "./GenerateActivityModal";
import api, { generateActivity } from "../services/api";
import { errorToast, successToast } from "../utils/toast";

vi.mock("../services/api", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    generateActivity: vi.fn(),
    default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
  };
});

vi.mock("../utils/toast", () => ({
  infoToast: vi.fn(),
  errorToast: vi.fn(),
  successToast: vi.fn(),
}));

const generated = {
  id: "temp-id",
  title: "Sock puppets",
  description: "Make puppets and tell a story.",
  materials: ["old socks", "buttons"],
  ageRange: "4-6",
  type: "AI",
};

function setup(props = {}) {
  const onClose = vi.fn();
  const onSaved = vi.fn();
  render(<GenerateActivityModal isOpen onClose={onClose} onSaved={onSaved} {...props} />);
  return { onClose, onSaved, user: userEvent.setup() };
}

const generate = (user) => user.click(screen.getByRole("button", { name: /^Generate/ }));

describe("GenerateActivityModal", () => {
  it("renders nothing when closed", () => {
    const { container } = render(<GenerateActivityModal isOpen={false} onClose={() => {}} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("is a labelled dialog that closes with Escape", async () => {
    const { onClose, user } = setup();

    expect(screen.getByRole("dialog", { name: /Generate Activity with AI/ })).toBeInTheDocument();
    expect(screen.getByLabelText("Age range")).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("cannot be closed with Escape while an activity is being generated", async () => {
    generateActivity.mockReturnValue(new Promise(() => {})); // never answers
    const { onClose, user } = setup();
    await user.selectOptions(screen.getByRole("combobox"), "4-6");
    await generate(user);

    expect(screen.getByText(/Generating your activity/)).toBeInTheDocument();
    await user.keyboard("{Escape}");

    expect(onClose).not.toHaveBeenCalled();
  });

  it("requires an age range before calling the API", async () => {
    const { user } = setup();

    await generate(user);

    expect(screen.getByText(/Select an age range/)).toBeInTheDocument();
    expect(generateActivity).not.toHaveBeenCalled();
  });

  it("sends the age range and the optional suggestion, then shows the result", async () => {
    generateActivity.mockResolvedValue(generated);
    const { user } = setup();

    await user.selectOptions(screen.getByRole("combobox"), "4-6");
    await user.type(screen.getByPlaceholderText(/something calm/), "only paper");
    await generate(user);

    expect(generateActivity).toHaveBeenCalledWith({ ageRange: "4-6", userDescription: "only paper" });
    expect(await screen.findByText("Sock puppets")).toBeInTheDocument();
    expect(screen.getByText("old socks")).toBeInTheDocument();
    expect(screen.getByText("buttons")).toBeInTheDocument();
    expect(screen.getByText("Ages 4-6")).toBeInTheDocument();
  });

  it("shows the error message when generation fails", async () => {
    generateActivity.mockRejectedValue(new Error("AI generation limit reached."));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { user } = setup();

    await user.selectOptions(screen.getByRole("combobox"), "4-6");
    await generate(user);

    expect(await screen.findByText("AI generation limit reached.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Save activity/ })).not.toBeInTheDocument();
  });

  it("saves the generated activity once and refreshes the list", async () => {
    generateActivity.mockResolvedValue(generated);
    api.post.mockResolvedValue({ data: { id: "99" } });
    const { onSaved, user } = setup();
    await user.selectOptions(screen.getByRole("combobox"), "4-6");
    await generate(user);

    await user.click(await screen.findByRole("button", { name: /Save activity/ }));

    expect(api.post).toHaveBeenCalledWith("/activities/ai", {
      title: "Sock puppets",
      description: "Make puppets and tell a story.",
      materials: ["old socks", "buttons"],
      ageRange: "4-6",
    });
    expect(successToast).toHaveBeenCalled();
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Saved" })).toBeDisabled();
  });

  it("lets the user retry when saving fails", async () => {
    generateActivity.mockResolvedValue(generated);
    api.post.mockRejectedValue({ response: { data: { message: "description: too long" } } });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { onSaved, user } = setup();
    await user.selectOptions(screen.getByRole("combobox"), "4-6");
    await generate(user);

    await user.click(await screen.findByRole("button", { name: /Save activity/ }));

    expect(errorToast).toHaveBeenCalledWith("description: too long");
    expect(onSaved).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Save activity/ })).toBeEnabled();
  });
});
