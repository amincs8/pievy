import type { AnyFunction, Nullable } from "@pievy/types";

import type { Serializer } from "../types";
import { _splitFirst } from "../_internal";

/** Escapes payload delimiters before they are written to the string format.
 *
 * @param value - The unescaped payload.
 * @returns The payload with backslashes and semicolons escaped.
 */
function _escapePayload(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;");
}
/** Restores delimiters escaped by {@link _escapePayload}.
 *
 * @param value - The escaped payload.
 * @returns The payload with supported escape sequences restored.
 */
function _unescapePayload(value: string) {
  return value.replace(/\\([\\;])/g, "$1");
}

/** Converts typed array elements to a bracketed, semicolon-separated payload.
 *
 * @param value - The typed array to encode.
 * @returns A bracketed payload containing each element's string representation.
 */
function _valueTypedArray(value: any) {
  return `[${Array.from(value, (item) => (Object.is(item, -0) ? "-0" : String(item))).join(";")}]`;
}

/** Splits a typed array payload into element strings for typed-array constructors.
 *
 * @param value - The bracketed typed array payload.
 * @returns The payload's semicolon-separated element strings.
 */
function _devalueTypedArray(value: string) {
  return Array.from(value.replace(/\[|\]/g, "").split(";"));
}

/** Registry of built-in serializers keyed by primitive type or prototype. */
const _serializer = new Map<any, Serializer>([
  [
    "bigint",
    {
      devalue: (value: string) => ({ value: BigInt(value) }),
      symbol: "i",
      value: (value: bigint) => value.toString(),
    },
  ],
  [
    "boolean",
    {
      devalue: (value: string) => ({ value: value === "1" }),
      symbol: "b",
      value: (value: boolean) => (value ? "1" : "0"),
    },
  ],
  [
    "function",
    {
      devalue: (value: string) => ({ value: new Function(`return ${value}`)() }),
      symbol: "f",
      value: (value: AnyFunction) => `(${value.toString()})`,
    },
  ],
  [
    "null",
    {
      devalue: (_: string) => null,
      symbol: "N",
      value: (_: null) => undefined,
    },
  ],
  [
    "number",
    {
      devalue: (value: string) => ({ value: Number(value) }),
      symbol: "n",
      value: (value: number) => value.toString(),
    },
  ],
  [
    "object",
    {
      devalue: (value: string) => {
        const match = value.match(/(^\d+){(.*)}$/);

        if (match === null || match[1] === "0") {
          return { value: {} };
        }

        const devalueResult: Record<string, unknown> = {};

        return {
          result: devalueResult,
          source: match[2],
          update: (() => {
            let lastKey = "";
            let index = 0;

            return (val) => {
              if (index % 2 === 0) {
                lastKey = val;
              } else {
                devalueResult[lastKey] = val;
              }
              ++index;
            };
          })(),
        };
      },
      iterator: (value: object) =>
        Object.entries(value)
          .sort((a, b) => {
            return a[0].localeCompare(b[0]);
          })
          [Symbol.iterator](),
      symbol: "o",
      value: (value: string, length: number) => `${length}{${value}}`,
    },
  ],
  [
    "string",
    {
      devalue: (value: string) => {
        const { second = "" } = _splitFirst(value, "/");

        return { value: _unescapePayload(second) };
      },
      symbol: "s",
      value: (value: string) =>
        value.length > 0 ? `${value.length}/${_escapePayload(value)}` : "0",
    },
  ],
  [
    "symbol",
    {
      devalue: (value: string) => {
        const [type, des] = value.split("/");
        return { value: type === "k" ? Symbol.for(des!) : Symbol(des) };
      },
      symbol: "y",
      value: (value: symbol) => {
        const key = Symbol.keyFor(value);
        const des = value.description;

        return key !== undefined ? `k/${key}` : des !== undefined ? `d/${des}` : "";
      },
    },
  ],
  [
    "undefined",
    {
      devalue: (_: string) => undefined,
      symbol: "U",
      value: (_: undefined) => undefined,
    },
  ],
  [
    Date.prototype,
    {
      devalue: (value: string) => ({
        value: new Date(Number(value)),
      }),
      symbol: "d",
      value: (value: Date) => value.getTime().toString(),
    },
  ],
  [
    RegExp.prototype,
    {
      devalue: (value: string) => {
        const { first, second } = _splitFirst(_unescapePayload(value), "/");

        return {
          value: new RegExp(first, second),
        };
      },
      symbol: "r",
      value: (value: RegExp) => _escapePayload(`${value.source}/${value.flags}`),
    },
  ],
  [
    Error.prototype,
    {
      devalue: (value: string) => {
        const { first, second } = _splitFirst(_unescapePayload(value), "/");
        const error = new Error(second);

        error.name = first;

        return { value: error };
      },
      symbol: "e",
      value: (value: Error) => _escapePayload(`${value.name}/${value.message}`),
    },
  ],
  [
    Int8Array.prototype,
    {
      devalue: (value: string) => {
        return {
          value: Int8Array.from(_devalueTypedArray(value)),
        };
      },
      symbol: "i8",
      value: _valueTypedArray,
    },
  ],
  [
    Uint8Array.prototype,
    {
      devalue: (value: string) => {
        return {
          value: Uint8Array.from(_devalueTypedArray(value)),
        };
      },
      symbol: "u8",
      value: _valueTypedArray,
    },
  ],
  [
    Uint8ClampedArray.prototype,
    {
      devalue: (value: string) => {
        return {
          value: Uint8ClampedArray.from(_devalueTypedArray(value)),
        };
      },
      symbol: "u8c",
      value: _valueTypedArray,
    },
  ],
  [
    Int16Array.prototype,
    {
      devalue: (value: string) => {
        return {
          value: Int16Array.from(_devalueTypedArray(value)),
        };
      },
      symbol: "i16",
      value: _valueTypedArray,
    },
  ],
  [
    Uint16Array.prototype,
    {
      devalue: (value: string) => {
        return {
          value: Uint16Array.from(_devalueTypedArray(value)),
        };
      },
      symbol: "u16",
      value: _valueTypedArray,
    },
  ],
  [
    Int32Array.prototype,
    {
      devalue: (value: string) => {
        return {
          value: Int32Array.from(_devalueTypedArray(value)),
        };
      },
      symbol: "i32",
      value: _valueTypedArray,
    },
  ],
  [
    Uint32Array.prototype,
    {
      devalue: (value: string) => {
        return {
          value: Uint32Array.from(_devalueTypedArray(value)),
        };
      },
      symbol: "u32",
      value: _valueTypedArray,
    },
  ],
  [
    Float32Array.prototype,
    {
      devalue: (value: string) => {
        return {
          value: Float32Array.from(_devalueTypedArray(value)),
        };
      },
      symbol: "f32",
      value: _valueTypedArray,
    },
  ],
  [
    Float64Array.prototype,
    {
      devalue: (value: string) => {
        return {
          value: Float64Array.from(_devalueTypedArray(value)),
        };
      },
      symbol: "f64",
      value: _valueTypedArray,
    },
  ],
  [
    BigInt64Array.prototype,
    {
      devalue: (value: string) => {
        return {
          value: BigInt64Array.from(_devalueTypedArray(value)),
        };
      },
      symbol: "b64",
      value: _valueTypedArray,
    },
  ],
  [
    BigUint64Array.prototype,
    {
      devalue: (value: string) => {
        return {
          value: BigUint64Array.from(_devalueTypedArray(value)),
        };
      },
      symbol: "bu64",
      value: _valueTypedArray,
    },
  ],
  [
    Array.prototype,
    {
      devalue: (value: string) => {
        const match = value.match(/(^\d+)\[(.*)\]$/);

        if (match === null || match[1] === "0") {
          return { value: [] };
        }

        const devalueResult: unknown[] = [];

        return {
          result: devalueResult,
          source: match[2],
          update: (v) => {
            devalueResult.push(v);
          },
        };
      },
      ignoreKey: true,
      iterator: (value: any[]) => value.entries(),
      symbol: "a",
      value: (value: any[], length: number) => `${length}[${value}]`,
    },
  ],
  [
    Map.prototype,
    {
      devalue: (value: string) => {
        const match = value.match(/(^\d+)\{(.*)\}$/);

        if (match === null || match[1] === "0") {
          return { value: new Map() };
        }

        const devalueResult = new Map();

        return {
          result: devalueResult,
          source: match[2],
          update: (() => {
            let lastKey = "";
            let index = 0;

            return (val) => {
              if (index % 2 === 0) {
                lastKey = val;
              } else {
                devalueResult.set(lastKey, val);
              }
              ++index;
            };
          })(),
        };
      },
      iterator: (value: Map<any, any>) => value.entries(),
      symbol: "m",
      value: (value: string, length: number) => `${length}{${value}}`,
    },
  ],
  [
    Set.prototype,
    {
      devalue: (value: string) => {
        const match = value.match(/(^\d+)\{(.*)\}$/);

        if (match === null || match[1] === "0") {
          return { value: new Set() };
        }

        const devalueResult = new Set();

        return {
          result: devalueResult,
          source: match[2],
          update: (v) => {
            devalueResult.add(v);
          },
        };
      },
      ignoreKey: true,
      iterator: (value: Set<any>) => value.entries(),
      symbol: "u",
      value: (value: string, length: number) => `${length}{${value}}`,
    },
  ],
]);

/** Maps serialized symbols back to their serializer registry keys. */
const _serializerBySymbol: Record<string, any> = {
  N: "null",
  U: "undefined",
  a: Array.prototype,
  b: "boolean",
  b64: BigInt64Array.prototype,
  bu64: BigUint64Array.prototype,
  d: Date.prototype,
  e: Error.prototype,
  f32: Float32Array.prototype,
  f64: Float64Array.prototype,
  i: "bigint",
  i16: Int16Array.prototype,
  i32: Int32Array.prototype,
  i8: Int8Array.prototype,
  m: Map.prototype,
  n: "number",
  o: "object",
  r: RegExp.prototype,
  s: "string",
  u: Set.prototype,
  u16: Uint16Array.prototype,
  u32: Uint32Array.prototype,
  u8: Uint8Array.prototype,
  u8c: Uint8ClampedArray.prototype,
  y: "symbol",
};

/** Registers or replaces the serializer associated with a type or prototype.
 *
 * @param type - A primitive type name or object prototype used to identify values.
 * @param serializer - The serializer implementation to register.
 * @throws {@link Error} If the existing serializer is marked as non-overridable.
 */
export function registerSerializer(type: string | object, serializer: Serializer) {
  const ser = _serializer.get(type) || null;

  if (ser === null || ser.overridable !== false) {
    _serializer.set(type, {
      ...ser,
      ...serializer,
    });

    const newSer = _serializer.get(type)!;
    _serializerBySymbol[newSer.symbol] = type;
  } else {
    throw new Error(`${type} cannot be overridden.`);
  }
}

/** Returns the serializer registered for a type or prototype.
 *
 * @param type - A primitive type name or object prototype.
 * @returns The matching serializer, or `null` when none is registered.
 */
export function getSerializer(type: string | object): Nullable<Serializer> {
  return _serializer.get(type) || null;
}

/** Returns the serializer registered for a serialized symbol.
 *
 * @param symbol - The marker used by serialized values.
 * @returns The matching serializer, or `null` when none is registered.
 */
export function getSerializerBySymbol(symbol: string): Nullable<Serializer> {
  return _serializerBySymbol[symbol] ? getSerializer(_serializerBySymbol[symbol]) : null;
}
