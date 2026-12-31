import type { TimerValue } from "../types/TimerValue";

/**
 * The function `getTimerFromUrl` parses the URL and returns a TimerValue object if the URL contains a
 * valid timer value, otherwise it returns null.
 * @returns The function `getTimerFromUrl` returns a value of type `TimerValue` or `null`.
 */
export const getTimerFromUrl = (): TimerValue | null => {
  const path = new URL(window.location.href).pathname.replace(/\/$/, "");
  const url = path.split("/").at(-1);
  if (url) {
    // paramが0埋めあり2桁の数字のとき
    if (url.match(/^[0-9]{1,2}$/)) {
      return {
        hours: 0,
        minutes: Number.parseInt(url, 10),
        seconds: 0,
      };
    }
    // paramが22:22の形式のとき
    if (url.match(/^[0-9]{1,2}:[0-9]{1,2}$/)) {
      const [minutes, seconds] = url.split(":");
      return {
        hours: 0,
        minutes: Number.parseInt(minutes, 10),
        seconds: Number.parseInt(seconds, 10),
      };
    }
    // paramが22:22:22の形式のとき
    if (url.match(/^[0-9]{1,2}:[0-9]{1,2}:[0-9]{1,2}$/)) {
      const [hours, minutes, seconds] = url.split(":");
      return {
        hours: Number.parseInt(hours, 10),
        minutes: Number.parseInt(minutes, 10),
        seconds: Number.parseInt(seconds, 10),
      };
    }
  }
  return null;
};
