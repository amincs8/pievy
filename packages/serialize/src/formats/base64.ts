import { _decode, _encode } from "../_internal";
import type { SerializerFormat } from "../types";
import { STRING_FORMAT } from "./string";

/** A URL-safe Base64 string format for serialized values, without padding. */
export const BASE64_FORMAT: SerializerFormat<string> = {
  createInitialValue: () => "",
  decode: (result) => _decode(result),
  deserialize: (input) => {
    return STRING_FORMAT.deserialize(input);
  },
  encode: (result) => _encode(result),
  serialize: (value, symbol, result) => STRING_FORMAT.serialize(value, symbol, result),
};
