import { isNonEmptyString, isNumber, isPositive } from "@pievy/types";

import type { Duration, DurationUnit } from "../types";

const _UNITS: Record<DurationUnit, number> = {
  day: 24 * 60 * 60 * 1000,
  hr: 60 * 60 * 1000,
  min: 60 * 1000,
  ms: 1,
  sec: 1000,
};

/**
 * Converts a {@link Duration} value to a number of milliseconds.
 *
 * - Numbers are returned as-is if positive, otherwise 0.
 * - Strings are parsed for the first numeric sequence (assumed to be milliseconds).
 * - Other values return 0.
 *
 * @param value - A duration number or string.
 * @returns The duration in milliseconds.
 */
export function _durationToNumber(value: Duration): number {
  if (isNumber(value)) {
    return isPositive(value) ? value : 0;
  }

  if (isNonEmptyString(value)) {
    const match = value.match(/(\d+)(ms|sec|min|hr|day)/);

    if (match !== null) {
      return Number(match[1]) * (_UNITS[match[2] as DurationUnit] ?? 0) || 0;
    }
  }

  return 0;
}
