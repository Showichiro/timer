import { atom } from "jotai";
import { render, screen, userEvent } from "../test/test-utils";
import { CardTitle } from "./CardTitle";
import { CountDownCardBody } from "./CountDownCardBody";

describe("native timer controls", () => {
  it("opens time editing with Enter and does not invoke disabled reset", async () => {
    const edit = vi.fn();
    const reset = vi.fn();
    render(
      <CountDownCardBody
        currentValues={{ hours: 0, minutes: 1, seconds: 2 }}
        defaultValues={{ hours: 0, minutes: 1, seconds: 2 }}
        isExpired={false}
        isRunning={false}
        isEditing={false}
        isVisible:start
        isVisible:resume={false}
        disabled:start={false}
        disabled:resume
        disabled:pause
        disabled:reset
        onClick:count={edit}
        onClick:start={vi.fn()}
        onClick:resume={vi.fn()}
        onClick:pause={vi.fn()}
        onClick:reset={reset}
        onClick:editCancel={vi.fn()}
        onClick:editConfirm={vi.fn()}
      />,
    );
    screen.getByRole("button", { name: "timer.action.edit" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(edit).toHaveBeenCalledOnce();
    expect(
      screen.queryByRole("button", { name: "timer.action.pause" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "timer.action.reset" }),
    );
    expect(reset).not.toHaveBeenCalled();
  });

  it("locks time editing and shows pause as the unified primary action while running", async () => {
    const edit = vi.fn();
    const pause = vi.fn();
    render(
      <CountDownCardBody
        currentValues={{ hours: 0, minutes: 1, seconds: 2 }}
        defaultValues={{ hours: 0, minutes: 1, seconds: 2 }}
        isExpired={false}
        isRunning
        isEditing={false}
        isVisible:start={false}
        isVisible:resume
        disabled:start
        disabled:resume
        disabled:pause={false}
        disabled:reset={false}
        onClick:count={edit}
        onClick:start={vi.fn()}
        onClick:resume={vi.fn()}
        onClick:pause={pause}
        onClick:reset={vi.fn()}
        onClick:editCancel={vi.fn()}
        onClick:editConfirm={vi.fn()}
      />,
    );
    const editButton = screen.getByRole("button", {
      name: "timer.action.editLocked",
    });
    expect(editButton).toBeDisabled();
    await userEvent.click(editButton);
    expect(edit).not.toHaveBeenCalled();

    await userEvent.click(
      screen.getByRole("button", { name: "timer.action.pause" }),
    );
    expect(pause).toHaveBeenCalledOnce();
  });

  it("requires two-step confirmation before resetting", async () => {
    const reset = vi.fn();
    render(
      <CountDownCardBody
        currentValues={{ hours: 0, minutes: 0, seconds: 45 }}
        defaultValues={{ hours: 0, minutes: 1, seconds: 0 }}
        isExpired={false}
        isRunning={false}
        isEditing={false}
        isVisible:start={false}
        isVisible:resume
        disabled:start={false}
        disabled:resume={false}
        disabled:pause
        disabled:reset={false}
        onClick:count={vi.fn()}
        onClick:start={vi.fn()}
        onClick:resume={vi.fn()}
        onClick:pause={vi.fn()}
        onClick:reset={reset}
        onClick:editCancel={vi.fn()}
        onClick:editConfirm={vi.fn()}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "timer.action.reset" }),
    );
    expect(reset).not.toHaveBeenCalled();
    await userEvent.click(
      screen.getByRole("button", { name: "timer.action.resetConfirm" }),
    );
    expect(reset).toHaveBeenCalledOnce();
  });

  it("keeps the delete action accessible by name and keyboard with two-step guard", async () => {
    const remove = vi.fn();
    render(<CardTitle titleAtom={atom("tea")} onClick:deleteButton={remove} />);
    screen.getByRole("button", { name: "delete timer" }).focus();
    await userEvent.keyboard(" ");
    expect(remove).not.toHaveBeenCalled();
    const confirmButton = screen.getByRole("button", {
      name: "timer.action.deleteConfirm",
    });
    confirmButton.focus();
    await userEvent.keyboard(" ");
    expect(remove).toHaveBeenCalledOnce();
  });
});
