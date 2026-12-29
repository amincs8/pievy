import { isFunction, isNil, isObject, type AnyFunction } from "@pievy/types";

import type { SerializerFormat } from "../types";
import { _findSerializer } from "../_internal";
import { getSerializerBySymbol } from "./serializer";

/** Parses serialized parts recursively and sends reconstructed values to `update`.
 *
 * @typeParam Output - The format's input type.
 * @param source - The serialized representation or nested collection contents.
 * @param format - The format used to split serialized parts.
 * @param update - Receives each reconstructed value.
 * @throws {@link Error} If a serializer symbol is unknown or the input has no parts.
 */
function _deserialize<Output = unknown>(
  source: Output,
  format: SerializerFormat<Output>,
  update: AnyFunction<[unknown], unknown>,
) {
  let found = false;

  for (const part of format.deserialize(source)) {
    found = true;
    const { symbol, value } = part;
    const serializer = getSerializerBySymbol(symbol);

    if (serializer === null) {
      throw new Error(`Unknown serializer symbol: ${part.symbol}`);
    }

    const devalued = serializer.devalue(value ?? "");

    if (isNil(devalued) && !isObject(devalued)) {
      update(devalued);
    } else {
      if ("update" in devalued) {
        const { source: innerSource, update: innerUpdate, result } = devalued;
        _deserialize<Output>(innerSource as Output, format, innerUpdate);

        update(result);
      } else {
        update((devalued as any).value);
      }
    }
  }

  if (!found) {
    throw new Error("Invalid serialized input");
  }
}

/** Deserializes a value previously produced with {@link serialize}.
 *
 * @typeParam Result - The expected type of the decoded value.
 * @typeParam Output - The input type accepted by the format.
 * @param source - The serialized representation.
 * @param format - The format used to parse the representation.
 * @returns The reconstructed value.
 * @throws {@link Error} If the input is invalid or contains an unknown serializer symbol.
 */
export function deserialize<Result = unknown, Output = unknown>(
  source: Output,
  format: SerializerFormat<Output>,
): Result | null | undefined {
  const result: unknown[] = [];

  _deserialize(isFunction(format.decode) ? format.decode(source) : source, format, (v) =>
    result.push(v),
  );

  return (result.length > 1 ? result : result[0]) as Result;
}
