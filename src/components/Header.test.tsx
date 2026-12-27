import { render, screen, userEvent } from "../test/test-utils";
import { Header } from "./Header";

describe("Header", () => {
  it("immediately adds a countdown timer when clicking the plus button", async () => {
    const mock = vi.fn();
    render(<Header addTimer={mock} />);

    await userEvent.click(
      screen.getByRole("button", { name: "header.menu.timer.title" }),
    );

    expect(mock).toHaveBeenCalledWith("countdown");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not duplicate light and dark options in the theme menu", () => {
    const { container } = render(<Header addTimer={vi.fn()} />);

    expect(container.querySelectorAll('[data-set-theme="light"]')).toHaveLength(
      1,
    );
    expect(container.querySelectorAll('[data-set-theme="dark"]')).toHaveLength(
      1,
    );
  });

  it("closes the theme menu on Escape, outside click, and theme selection", async () => {
    const { container } = render(
      <div>
        <Header addTimer={vi.fn()} />
        <button type="button">Outside target</button>
      </div>,
    );

    const details = container.querySelector("details.timer-theme");
    const summary = details?.querySelector("summary");
    expect(details).not.toBeNull();
    expect(summary).not.toBeNull();

    // Open and close with Escape (restoring focus to summary)
    await userEvent.click(summary as HTMLElement);
    expect(details).toHaveAttribute("open");
    await userEvent.keyboard("{Escape}");
    expect(details).not.toHaveAttribute("open");
    expect(summary).toHaveFocus();

    // Open and close with outside click
    await userEvent.click(summary as HTMLElement);
    expect(details).toHaveAttribute("open");
    await userEvent.click(
      screen.getByRole("button", { name: "Outside target" }),
    );
    expect(details).not.toHaveAttribute("open");

    // Open and close when selecting a theme
    await userEvent.click(summary as HTMLElement);
    expect(details).toHaveAttribute("open");
    await userEvent.click(screen.getByRole("button", { name: "winter" }));
    expect(details).not.toHaveAttribute("open");
  });
});
