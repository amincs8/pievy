import { isFunction, isNil } from "@pievy/types";

import type { SerializerFormat } from "../types";
import { getSerializer } from "./serializer";
import { _findSerializer } from "../_internal";

/** Serializes a value without applying the format's final encoding step.
 *
 * @typeParam Output - The output type produced by the format.
 * @param value - The value to serialize.
 * @param format - The format used to represent the value.
 * @returns The serialized representation before final encoding.
 */
export function _serialize<Output>(value: unknown, format: SerializerFormat<Output>): Output {
  let result: Output = format.createInitialValue();

  if (typeof value === "object") {
    const serializer = _findSerializer(value);

    if (isFunction(serializer.iterator)) {
      let innerResult = format.createInitialValue();
      let length = 0;

      for (const item of serializer.iterator(value)) {
        ++length;

        if (serializer.ignoreKey !== true) {
          innerResult = format.serialize(
            isFunction(serializer.key) ? serializer.key(item[0]) : _serialize(item[0], format),
            "",
            innerResult,
          );
        }

        innerResult = format.serialize(_serialize(item[1], format), "", innerResult);
      }

      result = format.serialize(serializer!.value(innerResult, length), serializer!.symbol, result);
    } else {
      result = format.serialize(serializer!.value(value), serializer!.symbol, result);
    }
  } else {
    const serializer = getSerializer(typeof value);
    if (!isNil(serializer)) {
      result = format.serialize(serializer!.value(value), serializer!.symbol, result);
    }
  }

  return result;
}

/** Serializes a JavaScript value using the provided output format.
 *
 * Built-in values and registered custom serializers are supported. Collection
 * contents are serialized recursively.
 *
 * @typeParam Output - The output type produced by the format.
 * @param value - The value to serialize.
 * @param format - The format used to represent the value.
 * @returns The serialized representation.
 */
export function serialize<Output>(value: unknown, format: SerializerFormat<Output>): Output {
  const result = _serialize(value, format);

  return isFunction(format.encode) ? format.encode(result) : result;
}
