import { atom, type PrimitiveAtom } from "jotai";
import { useState } from "react";
import { render, screen, userEvent } from "../test/test-utils";
import type { TimerValue } from "../types/TimerValue";
import { EditSheet } from "./EditSheet";

const EditSheetHarness = ({
  titleAtom,
  onChangeValue,
}: {
  titleAtom: PrimitiveAtom<string>;
  onChangeValue: (value: TimerValue) => void;
}) => {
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

describe("EditSheet accessibility", () => {
  it("moves focus into the dialog, traps Tab navigation, and restores focus on close", async () => {
    const titleAtom = atom("Speech");
    const onChangeValue = vi.fn();

    render(
      <EditSheetHarness titleAtom={titleAtom} onChangeValue={onChangeValue} />,
    );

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

  it("renders debate speech presets in 6m, 3m, 4m, 2m order and auto-saves changes immediately", async () => {
    const titleAtom = atom("Speech");
    const onChangeValue = vi.fn();

    render(
      <EditSheet
        titleAtom={titleAtom}
        defaultValues={{ hours: 0, minutes: 0, seconds: 0 }}
        type="countdown"
        onChangeValue={onChangeValue}
        onClose={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("combobox")).toHaveLength(3);

    const presetButtons = ["6m", "3m", "4m", "2m"].map((label) =>
      screen.getByRole("button", { name: label }),
    );
    for (let i = 0; i < presetButtons.length - 1; i++) {
      expect(
        presetButtons[i].compareDocumentPosition(presetButtons[i + 1]) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }

    await userEvent.click(screen.getByRole("button", { name: "4m" }));
    expect(onChangeValue).toHaveBeenLastCalledWith({
      hours: 0,
      minutes: 4,
      seconds: 0,
    });

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "timer.unit.seconds" }),
      "30",
    );
    expect(onChangeValue).toHaveBeenLastCalledWith({
      hours: 0,
      minutes: 4,
      seconds: 30,
    });
  });
});
