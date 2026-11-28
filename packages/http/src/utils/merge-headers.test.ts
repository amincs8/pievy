import { describe, expect, it } from "vitest";

import { mergeHeaders } from "./merge-headers";

describe("@pievy/http: mergeHeaders", () => {
  it("merges plain objects", () => {
    const result = mergeHeaders({ a: "1" }, { b: "2" });
    expect(result.get("a")).toBe("1");
    expect(result.get("b")).toBe("2");
  });

  it("merges arrays of key-value pairs", () => {
    const result = mergeHeaders([["a", "1"]], [["b", "2"]]);
    expect(result.get("a")).toBe("1");
    expect(result.get("b")).toBe("2");
  });

  it("merges Headers objects", () => {
    const h1 = new Headers({ a: "1" });
    const h2 = new Headers({ b: "2" });
    const result = mergeHeaders(h1, h2);
    expect(result.get("a")).toBe("1");
    expect(result.get("b")).toBe("2");
  });

  it("later values override earlier ones", () => {
    const result = mergeHeaders({ a: "1" }, { a: "2" });
    expect(result.get("a")).toBe("2");
  });

  it("handles mixed input types", () => {
    const result = mergeHeaders({ a: "1" }, [["b", "2"]], new Headers({ c: "3" }));
    expect(result.get("a")).toBe("1");
    expect(result.get("b")).toBe("2");
    expect(result.get("c")).toBe("3");
  });

  it("returns empty Headers when no arguments", () => {
    const result = mergeHeaders();
    expect([...result]).toEqual([]);
  });

  it("handles empty objects and arrays", () => {
    const result = mergeHeaders({}, [], new Headers());
    expect([...result]).toEqual([]);
  });

  it("handles single input", () => {
    const result1 = mergeHeaders({ a: "1" });
    const result2 = mergeHeaders([["b", "2"]]);
    const result3 = mergeHeaders(new Headers({ c: "3" }));
    expect([...result1]).toEqual([["a", "1"]]);
    expect([...result2]).toEqual([["b", "2"]]);
    expect([...result3]).toEqual([["c", "3"]]);
  });
});
