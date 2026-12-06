import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "./Modal";

function renderModal(onClose = vi.fn()) {
  return {
    onClose,
    ...render(
      <Modal titleId="title" className="modal" onClose={onClose}>
        <h2 id="title">Sample title</h2>
        <button>Inside</button>
      </Modal>
    ),
  };
}

describe("Modal", () => {
  it("is a modal dialog named by its title", () => {
    renderModal();

    const dialog = screen.getByRole("dialog", { name: "Sample title" });

    expect(dialog).toHaveAttribute("aria-modal", "true");
  });

  it("moves focus into the dialog when it opens", () => {
    renderModal();

    expect(screen.getByRole("dialog")).toHaveFocus();
  });

  it("calls onClose when Escape is pressed", async () => {
    const { onClose } = renderModal();

    await userEvent.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("ignores other keys", async () => {
    const { onClose } = renderModal();

    await userEvent.keyboard("a{Enter}");

    expect(onClose).not.toHaveBeenCalled();
  });

  it("gives focus back to the element that opened it", () => {
    const opener = document.createElement("button");
    document.body.appendChild(opener);
    opener.focus();

    const { unmount } = renderModal();
    expect(screen.getByRole("dialog")).toHaveFocus();

    unmount();

    expect(opener).toHaveFocus();
    opener.remove();
  });
});
