import { act, render, screen } from "../test/test-utils";
import { useSound } from "./useSound";

const Sound = ({ muted = false }: { muted?: boolean }) => {
  const { audio, control } = useSound("/timer/clickSound.mp3", muted);
  return (
    <>
      {audio}
      <button type="button" onClick={control.play}>
        play
      </button>
      <button type="button" onClick={control.unlock}>
        unlock
      </button>
      <button type="button" onClick={control.stop}>
        stop
      </button>
    </>
  );
};

describe("useSound", () => {
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("restarts the native sound on repeated clicks", () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue();
    const { container } = render(<Sound />);
    const audio = container.querySelector("audio") as HTMLAudioElement;
    audio.currentTime = 2;
    act(() => screen.getByRole("button", { name: "play" }).click());
    expect(audio.currentTime).toBe(0);
    expect(play).toHaveBeenCalledOnce();
    audio.currentTime = 1;
    act(() => screen.getByRole("button", { name: "play" }).click());
    expect(audio.currentTime).toBe(0);
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("handles rejected browser playback without an unhandled rejection", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(
      new Error("blocked"),
    );
    render(<Sound />);
    await act(async () =>
      screen.getByRole("button", { name: "play" }).click(),
    );
  });

  it("skips audible play while muted", () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue();
    render(<Sound muted />);
    act(() => screen.getByRole("button", { name: "play" }).click());
    expect(play).not.toHaveBeenCalled();
  });

  it("silently unlocks media during a user gesture for later async play", async () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue();
    const pause = vi.mocked(HTMLMediaElement.prototype.pause);
    const { container } = render(<Sound />);
    const audio = container.querySelector("audio") as HTMLAudioElement;

    await act(async () => {
      screen.getByRole("button", { name: "unlock" }).click();
    });

    expect(play).toHaveBeenCalledOnce();
    expect(pause).toHaveBeenCalled();
    expect(audio.muted).toBe(false);
    expect(audio.currentTime).toBe(0);

    play.mockClear();
    act(() => screen.getByRole("button", { name: "play" }).click());
    expect(play).toHaveBeenCalledOnce();
    expect(audio.muted).toBe(false);
  });
});
