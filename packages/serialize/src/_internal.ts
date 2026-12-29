import { getSerializer } from "./core";
import type { Serializer } from "./types";

/** Finds the serializer registered for a value's prototype chain.
 *
 * @param value - The object whose serializer should be found, or `null`.
 * @returns The matching serializer, including the built-in object fallback.
 */
export function _findSerializer(value: object | null): Serializer {
  if (value === null) {
    return getSerializer("null")!;
  }

  let prototype = Object.getPrototypeOf(value);

  while (prototype !== null) {
    const serializer = getSerializer(prototype)!;
    if (serializer) return serializer;
    prototype = Object.getPrototypeOf(prototype);
  }

  return getSerializer("object")!;
}

/** Splits a string at its first separator, if present.
 *
 * @param value - The string to split.
 * @param sep - The separator to find.
 * @returns The prefix and, when found, the suffix after the separator.
 */
export function _splitFirst(
  value: string,
  sep: string,
): { first: string; second?: string | undefined } {
  const index = value.indexOf(sep);

  return index === -1
    ? {
        first: value,
      }
    : { first: value.slice(0, index), second: value.slice(index + 1) };
}

/** Encodes UTF-8 text as unpadded Base64URL.
 *
 * @param value - The text to encode.
 * @returns Base64URL text with `-` and `_` substitutions and no padding.
 */
export function _encode(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

/** Decodes unpadded or padded Base64URL into UTF-8 text.
 *
 * @param value - The Base64URL text to decode.
 * @returns The decoded UTF-8 text.
 */
export function _decode(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));

  return new TextDecoder().decode(bytes);
}
