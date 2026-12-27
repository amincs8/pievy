import { isObject } from "@pievy/types";

/**
 * Returns the sorted keys of a object.
 *
 * If the value is not a object, returns an empty array.
 *
 * @param value - The object to get sorted keys from.
 * @returns An alphabetically sorted array of the object's own enumerable property names.
 */
export function sortKeys(value: object): string[] {
  if (isObject(value)) {
    return Object.keys(value).sort();
  }

  return [];
}
