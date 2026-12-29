import { describe, expect, it } from "vitest";

import { STRING_FORMAT } from "../formats";
import { serialize } from "./serialize";
import { getSerializer, getSerializerBySymbol, registerSerializer } from "./serializer";

describe("@pievy/serialize: serialize", () => {
  it("primary values", () => {
    expect(serialize(undefined, STRING_FORMAT)).toBe("U");

    expect(serialize(0, STRING_FORMAT)).toBe("n:0");
    expect(serialize(1000, STRING_FORMAT)).toBe("n:1000");

    expect(serialize(true, STRING_FORMAT)).toBe("b:1");
    expect(serialize(false, STRING_FORMAT)).toBe("b:0");

    expect(serialize("", STRING_FORMAT)).toBe("s:0");
    expect(serialize("string", STRING_FORMAT)).toBe("s:6/string");
    expect(serialize("a;b", STRING_FORMAT)).toBe("s:3/a\\;b");

    expect(serialize(1n, STRING_FORMAT)).toBe("i:1");
    expect(serialize(BigInt("12345"), STRING_FORMAT)).toBe("i:12345");

    expect(serialize(Symbol(), STRING_FORMAT)).toBe("y");
    expect(serialize(Symbol("name"), STRING_FORMAT)).toBe("y:d/name");
    expect(serialize(Symbol.for("test"), STRING_FORMAT)).toBe("y:k/test");

    expect(serialize(function () {}, STRING_FORMAT)).toBe("f:(function() {})");
    expect(serialize(() => 12, STRING_FORMAT)).toBe("f:(() => 12)");
  });

  it("Arrays", () => {
    expect(serialize([], STRING_FORMAT)).toBe("a:0[]");
    expect(serialize([1, 2, 3], STRING_FORMAT)).toBe("a:3[n:1;n:2;n:3]");
    expect(serialize([1, 2, {}], STRING_FORMAT)).toBe("a:3[n:1;n:2;o:0{}]");
    expect(serialize([1, 2, { foo: "bar" }], STRING_FORMAT)).toBe(
      "a:3[n:1;n:2;o:1{s:3/foo;s:3/bar}]",
    );
  });

  it("Plain Objects", () => {
    expect(serialize(null, STRING_FORMAT)).toBe("N");
    expect(serialize({}, STRING_FORMAT)).toBe("o:0{}");
    expect(serialize({ foo: "bar" }, STRING_FORMAT)).toBe("o:1{s:3/foo;s:3/bar}");
    // oxlint-disable-next-line sort-keys
    expect(serialize({ foo2: "value", foo: 1 }, STRING_FORMAT)).toBe(
      "o:2{s:3/foo;n:1;s:4/foo2;s:5/value}",
    );
    // oxlint-disable-next-line sort-keys
    expect(serialize({ foo: true, a: {} }, STRING_FORMAT)).toBe("o:2{s:1/a;o:0{};s:3/foo;b:1}");
  });

  it("Maps", () => {
    expect(serialize(new Map(), STRING_FORMAT)).toBe("m:0{}");
    expect(serialize(new Map([["foo", "bar"]]), STRING_FORMAT)).toBe("m:1{s:3/foo;s:3/bar}");
    expect(
      serialize(
        new Map([
          ["foo", 1],
          ["foo2", 2],
        ]),
        STRING_FORMAT,
      ),
    ).toBe("m:2{s:3/foo;n:1;s:4/foo2;n:2}");
    expect(
      serialize(
        new Map<string, string | number>([
          ["foo", "0"],
          ["foo2", 2],
        ]),
        STRING_FORMAT,
      ),
    ).toBe("m:2{s:3/foo;s:1/0;s:4/foo2;n:2}");
  });

  it("Sets", () => {
    expect(serialize(new Set(), STRING_FORMAT)).toBe("u:0{}");
    expect(serialize(new Set([1, 2, 3, 4]), STRING_FORMAT)).toBe("u:4{n:1;n:2;n:3;n:4}");
    expect(serialize(new Set([1, 2, 3, {}]), STRING_FORMAT)).toBe("u:4{n:1;n:2;n:3;o:0{}}");
  });

  it("Date Objects", () => {
    const date = new Date();
    expect(serialize(date, STRING_FORMAT)).toBe(`d:${date.getTime()}`);
  });

  it("RegExp and Error values", () => {
    const regexp = new RegExp("a;b", "gi");
    const serializedRegexp = serialize(regexp, STRING_FORMAT);

    expect(serialize(/a+b/gi, STRING_FORMAT)).toBe("r:a+b/gi");
    expect(serializedRegexp).toBe("r:a\\;b/gi");
    expect(serialize(new TypeError("bad: detail"), STRING_FORMAT)).toBe("e:TypeError/bad: detail");
  });

  it("Typed Arrays", () => {
    const numbers = new Uint8Array([1, 2]);
    const bigints = new BigInt64Array([1n, 2n]);

    expect(serialize(numbers, STRING_FORMAT)).toBe("u8:[1;2]");
    expect(serialize(bigints, STRING_FORMAT)).toBe("b64:[1;2]");

    class CustomUint8Array extends Uint8Array {}
    const subclass = new CustomUint8Array([3, 4]);
    const serializedSubclass = serialize(subclass, STRING_FORMAT);
    expect(serializedSubclass).toBe("u8:[3;4]");
  });

  it("Built-in subclasses", () => {
    class NumberList extends Array<number> {}
    class StringMap extends Map<string, number> {}
    class NumberSet extends Set<number> {}
    class CustomDate extends Date {}

    const list = new NumberList(1, 2);
    const map = new StringMap([["key", 3]]);
    const set = new NumberSet([4, 5]);
    const date = new CustomDate(123);

    expect(serialize(list, STRING_FORMAT)).toBe("a:2[n:1;n:2]");
    expect(serialize(map, STRING_FORMAT)).toBe("m:1{s:3/key;n:3}");
    expect(serialize(set, STRING_FORMAT)).toBe("u:2{n:4;n:5}");
    expect(serialize(date, STRING_FORMAT)).toBe("d:123");
  });

  it("custom serializers can be registered by prototype", () => {
    class Point {
      constructor(readonly x: number) {}
    }

    registerSerializer(Point.prototype, {
      devalue: (value: string) => ({
        value: new Point(Number(value)),
      }),
      symbol: "p",
      value: (value: Point) => value.x.toString(),
    });

    expect(getSerializer(Point.prototype)).toBe(getSerializerBySymbol("p"));

    expect(serialize(new Point(7), STRING_FORMAT)).toBe("p:7");
  });
});
