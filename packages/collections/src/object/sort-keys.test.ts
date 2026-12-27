import { describe, expect, it } from "vitest";

import { sortKeys } from "./sort-keys";

describe("@pievy/collections: sortKeys", () => {
  it("returns sorted keys for plain object", () => {
    expect(sortKeys({ a: 2, b: 1, c: 3 })).toEqual(["a", "b", "c"]);
  });

  it("returns empty array for non-plain objects", () => {
    expect(sortKeys(null as unknown as object)).toEqual([]);
    expect(sortKeys(undefined as unknown as object)).toEqual([]);
    expect(sortKeys("string" as unknown as object)).toEqual([]);
    expect(sortKeys(123 as unknown as object)).toEqual([]);
    expect(sortKeys([])).toEqual([]);
    expect(sortKeys(new Map())).toEqual([]);
    expect(sortKeys(new Set())).toEqual([]);
    expect(sortKeys(new Date())).toEqual([]);
  });

  it("returns empty array for empty object", () => {
    expect(sortKeys({})).toEqual([]);
  });

  it("handles object with numeric keys", () => {
    expect(sortKeys({ "1": "a", "2": "b" })).toEqual(["1", "2"]);
  });

  it("handles object with mixed keys", () => {
    expect(sortKeys({ a: 2, m: 3, z: 1 })).toEqual(["a", "m", "z"]);
  });

  it("does not include inherited properties", () => {
    const proto = { inherited: "value" };
    const obj = Object.create(proto);
    obj.own = "value";
    expect(sortKeys(obj)).toEqual(["own"]);
  });
});
