import { describe, expect, it } from "vitest";

import { deserialize, serialize } from "../core";
import { BASE64_FORMAT } from "./base64";

describe("@pievy/serialize: BASE64_FORMAT", () => {
  it("encodes serialized values as unpadded Base64URL", () => {
    const result = serialize("hello", BASE64_FORMAT);

    expect(result).toBe("czo1L2hlbGxv");
    expect(result).not.toMatch(/[=+/]/);
  });

  it("round-trips values including Unicode text", () => {
    const value = { count: 42, greeting: "こんにちは 🌍" };

    expect(deserialize(serialize(value, BASE64_FORMAT), BASE64_FORMAT)).toEqual(value);
  });

  it("decodes Base64URL input with or without padding", () => {
    expect(deserialize("czoxL2E", BASE64_FORMAT)).toBe("a");
    expect(deserialize("czoxL2E=", BASE64_FORMAT)).toBe("a");
  });
});
