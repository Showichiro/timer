import { atom } from "jotai";
import { useState } from "react";
import { render, screen, userEvent } from "../test/test-utils";
import { EditSheet } from "./EditSheet";

describe("EditSheet accessibility", () => {
  it("moves focus into the dialog, traps Tab navigation, and restores focus on close", async () => {
    const titleAtom = atom("Speech");
    const onChangeValue = vi.fn();

    const Harness = () => {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Open edit
          </button>
          {open && (
            <EditSheet
              titleAtom={titleAtom}
              defaultValues={{ hours: 0, minutes: 6, seconds: 0 }}
              type="countdown"
              onChangeValue={onChangeValue}
              onClose={() => setOpen(false)}
              onDelete={vi.fn()}
            />
          )}
        </div>
      );
    };

    render(<Harness />);

    const trigger = screen.getByRole("button", { name: "Open edit" });
    await userEvent.click(trigger);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    const closeButtons = screen.getAllByRole("button", {
      name: "timer.action.close",
    });
    const headerCloseButton = closeButtons.find(
      (btn) => btn.getAttribute("tabindex") !== "-1",
    );
    expect(headerCloseButton).toBeDefined();

    // Initial focus lands on the dialog container rather than the close button
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(headerCloseButton).not.toHaveFocus();

    // Tab moves focus to the first interactive element (close button)
    await userEvent.keyboard("{Tab}");
    expect(headerCloseButton).toHaveFocus();

    // Shift+Tab from first focusable wraps to the last focusable (delete button)
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(
      screen.getByRole("button", { name: "timer.action.delete" }),
    ).toHaveFocus();

    // Tab from last focusable wraps back to the close button
    await userEvent.keyboard("{Tab}");
    expect(headerCloseButton).toHaveFocus();

    // Escape closes the dialog and restores focus to the trigger button
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
