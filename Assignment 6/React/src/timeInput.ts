import { MAX_DURATION, timeToMinutes } from './availability';

export interface TimeInput {
  nowTime: string;
  startTime: string;
  endTime: string;
  endOfDay: boolean;
}

type DurationInput = Pick<TimeInput, 'nowTime' | 'startTime'> & {
  durationMinutes: string;
};

export type TimeInputResult =
  | { ok: true; times: { now: number; start: number; end: number } }
  | { ok: false; reason: string };

/** Parse form values without React state or booking-policy decisions. */
export function parseTimeInput(input: TimeInput | DurationInput): TimeInputResult {
  const { nowTime, startTime } = input;
  const missing: string[] = [];
  if (!nowTime) missing.push('Please enter the current time.');
  if (!startTime) missing.push('Please enter a start time.');
  if ('durationMinutes' in input) {
    if (!input.durationMinutes.trim()) missing.push('Please enter a duration.');
  } else if (!input.endOfDay && !input.endTime) {
    missing.push('Please enter an end time.');
  }
  if (missing.length > 0) {
    return { ok: false, reason: missing.join(' ') };
  }

  const now = timeToMinutes(nowTime);
  const start = timeToMinutes(startTime);
  if (Number.isNaN(now) || Number.isNaN(start)) {
    return { ok: false, reason: 'Please enter valid times in HH:MM format.' };
  }

  if ('durationMinutes' in input) {
    const durationText = input.durationMinutes.trim();
    const duration = Number(durationText);
    if (!/^[0-9]+$/.test(durationText) || duration < 1 || duration > MAX_DURATION) {
      return { ok: false, reason: `Duration must be a whole number from 1 to ${MAX_DURATION} minutes.` };
    }
    return { ok: true, times: { now, start, end: start + duration } };
  }

  const end = input.endOfDay ? 1440 : timeToMinutes(input.endTime);
  if (Number.isNaN(end)) {
    return { ok: false, reason: 'Please enter valid times in HH:MM format.' };
  }
  return { ok: true, times: { now, start, end } };
}
