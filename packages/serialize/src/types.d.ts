import type { AnyFunction, XOR } from "@pievy/types";

/** Defines how serialized values are represented and parsed. */
export interface SerializerFormat<Output> {
  /** Creates an empty output value before serialization begins. */
  createInitialValue(): Output;

  /** Appends one serialized value to the accumulated output. */
  serialize(value: Output | string | undefined | null, symbol: string, result: Output): Output;

  /** Optionally transforms the completed output, such as encoding it. */
  encode?: (result: Output) => Output;

  /** Optionally transforms input before deserialization. */
  decode?: (result: Output) => Output;

  /** Splits serialized input into symbol and payload pairs. */
  deserialize(input: Output): Iterable<{ value: string | undefined; symbol: string }>;
}

/** A serializer result that represents a single decoded value. */
export type SerializerDevalueResult = { value: unknown };

/** A serializer result that builds a collection from recursively decoded values. */
export type SerializerDevalueCollectionResult = {
  /** Serialized contents of the collection. */
  source: unknown;

  /** Adds each decoded child value to the collection. */
  update: AnyFunction;

  /** The collection instance being populated. */
  result: unknown;
};

/** Describes how one JavaScript value type is serialized and reconstructed. */
export interface Serializer {
  /** Converts a value, or collection contents, to its payload string. */
  value: AnyFunction<any[], string | undefined>;

  /** Reconstructs a value or initializes a collection from its payload. */
  devalue: AnyFunction<
    [string],
    null | undefined | XOR<SerializerDevalueResult, SerializerDevalueCollectionResult>
  >;

  /** Unique marker written to the serialized representation. */
  symbol: string;

  /** Iterates over collection entries for recursive serialization. */
  iterator?: (value: any) => Iterable;

  /** Omits each entry's key while serializing collections such as arrays and sets. */
  ignoreKey?: boolean;

  /** Converts a collection key to its payload string. */
  key?: AnyFunction<any[], string>;

  /** Prevents this serializer from being replaced by later registrations. */
  overridable?: boolean;
}
