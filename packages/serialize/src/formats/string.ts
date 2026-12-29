import { isNil } from "@pievy/types";

import type { SerializerFormat } from "../types";
import { _splitFirst } from "../_internal";

/** Separates serialized parts in the string representation. */
const _SEPARATOR = ";";
/** Separates a serializer symbol from its payload. */
const _KEY_VALUE_SEPARATOR = ":";

/** Parses one symbol and payload pair from the string representation.
 *
 * @param part - A single serialized part.
 * @returns The serializer symbol and optional payload.
 */
function _parsePart(part: string): { value: string | undefined; symbol: string } {
  const { first, second } = _splitFirst(part, _KEY_VALUE_SEPARATOR);

  return { symbol: first, value: second };
}

/** Tracks nested structures so separators inside them are not treated as boundaries. */
const _IGNORE_CHARS: Record<string, number> = {
  "(": 1,
  ")": -1,
  "[": 1,
  "]": -1,
  "{": 1,
  "}": -1,
};

/** A readable string format for serialized values. */
export const STRING_FORMAT: SerializerFormat<string> = {
  createInitialValue: () => "",
  deserialize: function* (source: string) {
    let end = 0;
    let ignore = 0;
    let backslashes = 0;

    for (let index = 0; index < source.length; ++index) {
      const char = source[index]!;
      if (char === _SEPARATOR && ignore === 0 && backslashes % 2 === 0) {
        yield _parsePart(source.slice(end, index));
        end = index + 1;
      }

      if (char === "\\") {
        ++backslashes;
      } else {
        backslashes = 0;
      }

      ignore += _IGNORE_CHARS[char] ?? 0;
    }

    if (end < source.length) {
      yield _parsePart(source.slice(end));
    }
  },
  serialize: (value: string | undefined, symbol: string, result: string) => {
    const val =
      isNil(value) || value.length === 0
        ? ""
        : `${symbol.length > 0 ? _KEY_VALUE_SEPARATOR : ""}${value}`;
    const prefix = result.length > 0 ? `${result}${_SEPARATOR}` : "";
    return `${prefix}${symbol}${val}`;
  },
};
