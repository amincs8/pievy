import { every } from "@pievy/collections";
import { isIterable } from "@pievy/types";

/**
 * Merges multiple `HeadersInit` values into a single `Headers` object.
 *
 * Accepts objects, arrays of key-value pairs, or other `HeadersInit` types.
 * Later values override earlier ones for the same header name.
 *
 * @param headers - One or more `HeadersInit` values to merge.
 * @returns A new `Headers` object with all headers combined.
 */
export function mergeHeaders(...headers: HeadersInit[]): Headers {
  const result = new Headers();

  every(headers, (header) => {
    every(
      // oxlint-disable-next-line typescript/no-explicit-any
      header as any,
      isIterable(header)
        ? (value: [string, string]) => {
            result.set(value[0], value[1]);
          }
        : (value: string, key: string) => {
            result.set(key, value);
          },
    );
  });

  return result;
}
