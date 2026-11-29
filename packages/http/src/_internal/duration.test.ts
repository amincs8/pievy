import { describe, expect, it } from "vitest";

import type { Duration } from "../types";
import { _durationToNumber } from "./duration";

describe("@pievy/http: _durationToNumber", () => {
  it("returns positive numbers as-is", () => {
    expect(_durationToNumber(100)).toBe(100);
    expect(_durationToNumber(5000)).toBe(5000);
  });

  it("returns 0 for zero or negative numbers", () => {
    expect(_durationToNumber(0)).toBe(0);
    expect(_durationToNumber(-1)).toBe(0);
    expect(_durationToNumber(-100)).toBe(0);
  });

  it("parses numeric strings", () => {
    expect(_durationToNumber("100ms")).toBe(100);
    expect(_durationToNumber("5000ms")).toBe(5000);
    expect(_durationToNumber("250hr")).toBe(250 * 60 * 60 * 1000);
  });

  it("returns 0 for non-numeric strings", () => {
    expect(_durationToNumber("no numbers" as Duration)).toBe(0);
    expect(_durationToNumber("" as Duration)).toBe(0);
  });

  it("returns 0 for non-string, non-number values", () => {
    expect(_durationToNumber(null as unknown as Duration)).toBe(0);
    expect(_durationToNumber(undefined as unknown as Duration)).toBe(0);
    expect(_durationToNumber({} as unknown as Duration)).toBe(0);
    expect(_durationToNumber([] as unknown as Duration)).toBe(0);
  });
});
