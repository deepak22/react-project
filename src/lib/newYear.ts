export interface NewYearInfo {
  /** The New Year being celebrated / counted down to. */
  year: number;
  /** True during January: the new year has already begun. */
  celebrating: boolean;
  /** Milliseconds until 1 January 00:00 (local time); 0 while celebrating. */
  msLeft: number;
}

export function getNewYearInfo(now: Date): NewYearInfo {
  const current = now.getFullYear();
  if (now.getMonth() === 0) {
    return { year: current, celebrating: true, msLeft: 0 };
  }
  const target = new Date(current + 1, 0, 1);
  return {
    year: current + 1,
    celebrating: false,
    msLeft: Math.max(0, target.getTime() - now.getTime()),
  };
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function splitDuration(ms: number): CountdownParts {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
