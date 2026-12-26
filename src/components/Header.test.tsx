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
});
