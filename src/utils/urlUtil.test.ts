import { getTimerFromUrl } from "./urlUtil";

describe("getTimerFromUrl", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const url = "https://example.com";

  it("should parse root-domain timer paths", () => {
    for (const [path, expected] of [
      ["/6", { hours: 0, minutes: 6, seconds: 0 }],
      ["/4:30", { hours: 0, minutes: 4, seconds: 30 }],
      ["/1:00:00", { hours: 1, minutes: 0, seconds: 0 }],
    ] as const) {
      vi.spyOn(window, "location", "get").mockReturnValue({
        href: `${url}${path}`,
      } as Window["location"]);
      expect(getTimerFromUrl()).toStrictEqual(expected);
      vi.restoreAllMocks();
    }
  });

  it("should continue to parse timer paths with the legacy prefix", () => {
    vi.spyOn(window, "location", "get").mockReturnValue({
      href: `${url}/timer/6`,
    } as Window["location"]);
    expect(getTimerFromUrl()).toStrictEqual({ hours: 0, minutes: 6, seconds: 0 });
  });

  it("should return the timer value from the url (1)", () => {
    vi.spyOn(window, "location", "get").mockReturnValue({
      href: `${url}/1`,
    } as Window["location"]);
    const timer = getTimerFromUrl();
    expect(timer).toStrictEqual({ hours: 0, minutes: 1, seconds: 0 });
  });

  it("should return the timer value from the url (01)", () => {
    vi.spyOn(window, "location", "get").mockReturnValue({
      href: `${url}/01`,
    } as Window["location"]);
    const timer = getTimerFromUrl();
    expect(timer).toStrictEqual({ hours: 0, minutes: 1, seconds: 0 });
  });

  it("should return the timer value from the url (1:12)", () => {
    vi.spyOn(window, "location", "get").mockReturnValue({
      href: `${url}/1:12`,
    } as Window["location"]);
    const timer = getTimerFromUrl();
    expect(timer).toStrictEqual({ hours: 0, minutes: 1, seconds: 12 });
  });

  it("should return the timer value from the url (01:12)", () => {
    vi.spyOn(window, "location", "get").mockReturnValue({
      href: `${url}/01:12`,
    } as Window["location"]);
    const timer = getTimerFromUrl();
    expect(timer).toStrictEqual({ hours: 0, minutes: 1, seconds: 12 });
  });

  it("should return the timer value from the url (02:01:12)", () => {
    vi.spyOn(window, "location", "get").mockReturnValue({
      href: `${url}/02:01:12`,
    } as Window["location"]);
    const timer = getTimerFromUrl();
    expect(timer).toStrictEqual({ hours: 2, minutes: 1, seconds: 12 });
  });

  it("should return the timer value from the url (02:1:12)", () => {
    vi.spyOn(window, "location", "get").mockReturnValue({
      href: `${url}/02:1:12`,
    } as Window["location"]);
    const timer = getTimerFromUrl();
    expect(timer).toStrictEqual({ hours: 2, minutes: 1, seconds: 12 });
  });

  it("should return the timer value from the url (none)", () => {
    vi.spyOn(window, "location", "get").mockReturnValue({
      href: url,
    } as Window["location"]);
    const timer = getTimerFromUrl();
    expect(timer).toStrictEqual(null);
  });

  it("should return the timer value from the url (invalid value)", () => {
    vi.spyOn(window, "location", "get").mockReturnValue({
      href: `${url}/abc`,
    } as Window["location"]);
    const timer = getTimerFromUrl();
    expect(timer).toStrictEqual(null);
  });
});
