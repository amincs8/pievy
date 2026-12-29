import { describe, expect, it } from "vitest";

import { STRING_FORMAT } from "../formats";
import { deserialize } from "./deserialize";
import { serialize } from "./serialize";

describe("@pievy/serialize: deserialize", () => {
  it("primary values", () => {
    expect(deserialize(serialize(undefined, STRING_FORMAT), STRING_FORMAT)).toBe(undefined);
    expect(deserialize(serialize(null, STRING_FORMAT), STRING_FORMAT)).toBe(null);
    expect(deserialize(serialize(0, STRING_FORMAT), STRING_FORMAT)).toBe(0);
    expect(deserialize(serialize(1000, STRING_FORMAT), STRING_FORMAT)).toBe(1000);
    expect(deserialize(serialize(true, STRING_FORMAT), STRING_FORMAT)).toBe(true);
    expect(deserialize(serialize(false, STRING_FORMAT), STRING_FORMAT)).toBe(false);
    expect(deserialize(serialize("", STRING_FORMAT), STRING_FORMAT)).toBe("");
    expect(deserialize(serialize("a;b", STRING_FORMAT), STRING_FORMAT)).toBe("a;b");
    expect(deserialize(serialize(12345n, STRING_FORMAT), STRING_FORMAT)).toBe(12345n);
    // expect()

    const symbol = Symbol();
    const symbolG = Symbol.for("G");
    const symbolDes = Symbol("Des");

    expect(
      deserialize<symbol, string>(serialize(symbol, STRING_FORMAT), STRING_FORMAT)!.description,
    ).toBe(undefined);
    expect(deserialize<symbol, string>(serialize(symbolG, STRING_FORMAT), STRING_FORMAT)).toBe(
      symbolG,
    );
    expect(
      deserialize<symbol, string>(serialize(symbolDes, STRING_FORMAT), STRING_FORMAT)!.description,
    ).toBe(symbolDes.description);
  });

  it("Arrays", () => {
    expect(deserialize(serialize([], STRING_FORMAT), STRING_FORMAT)).toEqual([]);
    expect(deserialize(serialize([1, "two", null], STRING_FORMAT), STRING_FORMAT)).toEqual([
      1,
      "two",
      null,
    ]);
    expect(deserialize(serialize([1, "two", [3, 4]], STRING_FORMAT), STRING_FORMAT)).toEqual([
      1,
      "two",
      [3, 4],
    ]);
  });

  it("Plain Objects", () => {
    expect(deserialize(serialize({}, STRING_FORMAT), STRING_FORMAT)).toEqual({});
    expect(
      deserialize(
        serialize(
          {
            arr: [1, 2, 3, {}],
            count: 2,
            foo: "bar",
          },
          STRING_FORMAT,
        ),
        STRING_FORMAT,
      ),
    ).toEqual({
      arr: [1, 2, 3, {}],
      count: 2,
      foo: "bar",
    });
  });

  it("Maps", () => {
    const map1 = new Map();
    const map2 = new Map([["foo", "bar"]]);
    const map3 = new Map<string, string | number>([
      ["foo", "0"],
      ["foo2", 2],
    ]);

    expect(deserialize(serialize(map1, STRING_FORMAT), STRING_FORMAT)).toEqual(map1);
    expect(deserialize(serialize(map2, STRING_FORMAT), STRING_FORMAT)).toEqual(map2);
    expect(deserialize(serialize(map3, STRING_FORMAT), STRING_FORMAT)).toEqual(map3);
  });

  it("Sets", () => {
    const set1 = new Set();
    const set2 = new Set([1, 2, 3, 4]);
    const set3 = new Set([1, 2, 3, { a: 12 }]);

    expect(deserialize(serialize(set1, STRING_FORMAT), STRING_FORMAT)).toEqual(set1);
    expect(deserialize(serialize(set2, STRING_FORMAT), STRING_FORMAT)).toEqual(set2);
    expect(deserialize(serialize(set3, STRING_FORMAT), STRING_FORMAT)).toEqual(set3);
  });

  it("date, regexp", () => {
    const date = new Date(123456);

    expect(deserialize(serialize(date, STRING_FORMAT), STRING_FORMAT)).toEqual(date);
    expect(deserialize(serialize(/a+b/gi, STRING_FORMAT), STRING_FORMAT)).toEqual(/a+b/gi);
    expect(deserialize(serialize(/a+b/gi, STRING_FORMAT), STRING_FORMAT)).toEqual(/a+b/gi);
  });

  it("errors", () => {
    const error = new Error("Message");
    const typeError = new TypeError("Message");

    const expectedError = deserialize<Error, string>(serialize(error, STRING_FORMAT), STRING_FORMAT)!;
    const expectedTypeError = deserialize<Error, string>(
      serialize(typeError, STRING_FORMAT),
      STRING_FORMAT,
    )!;

    expect({
      mesage: expectedError.message,
      name: expectedError.name,
    }).toMatchObject({
      mesage: error.message,
      name: error.name,
    });
    expect({
      mesage: expectedTypeError.message,
      name: expectedTypeError.name,
    }).toEqual({
      mesage: typeError.message,
      name: typeError.name,
    });
  });

  it("typed arrays", () => {
    const i8 = new Int8Array([1, 2, 255]);
    const u8 = new Uint8Array([1, 2, 255]);
    const u8c = new Uint8ClampedArray([1, 2, 255]);
    const i16 = new Int16Array([1, 2, 255]);
    const u16 = new Uint16Array([1, 2, 255]);
    const i32 = new Int32Array([1, 2, 255]);
    const u32 = new Uint32Array([1, 2, 255]);
    const f32 = new Float32Array([1, 2, 255]);
    const f64 = new Float64Array([1, 2, 255]);
    const bi64 = new BigInt64Array([1n, 2n, 255n]);
    const bu64 = new BigUint64Array([1n, 2n, 255n]);

    expect(deserialize(serialize(i8, STRING_FORMAT), STRING_FORMAT)).toEqual(i8);
    expect(deserialize(serialize(u8, STRING_FORMAT), STRING_FORMAT)).toEqual(u8);
    expect(deserialize(serialize(u8c, STRING_FORMAT), STRING_FORMAT)).toEqual(u8c);
    expect(deserialize(serialize(i16, STRING_FORMAT), STRING_FORMAT)).toEqual(i16);
    expect(deserialize(serialize(u16, STRING_FORMAT), STRING_FORMAT)).toEqual(u16);
    expect(deserialize(serialize(i32, STRING_FORMAT), STRING_FORMAT)).toEqual(i32);
    expect(deserialize(serialize(u32, STRING_FORMAT), STRING_FORMAT)).toEqual(u32);
    expect(deserialize(serialize(f32, STRING_FORMAT), STRING_FORMAT)).toEqual(f32);
    expect(deserialize(serialize(f64, STRING_FORMAT), STRING_FORMAT)).toEqual(f64);
    expect(deserialize(serialize(bi64, STRING_FORMAT), STRING_FORMAT)).toEqual(bi64);
    expect(deserialize(serialize(bu64, STRING_FORMAT), STRING_FORMAT)).toEqual(bu64);
  });
});
