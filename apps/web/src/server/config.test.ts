import { afterEach, describe, expect, it } from "vitest";

import { register } from "../instrumentation";
import { assertHostedAuth, authSecret } from "./config";

const original = {
  mode: process.env.FLASHDECK_MODE,
  secret: process.env.AUTH_SECRET,
};

afterEach(() => {
  restore("FLASHDECK_MODE", original.mode);
  restore("AUTH_SECRET", original.secret);
});

describe("hosted startup", () => {
  it("refuses hosted mode without AUTH_SECRET", () => {
    process.env.FLASHDECK_MODE = "hosted";
    delete process.env.AUTH_SECRET;
    expect(() => assertHostedAuth()).toThrow(
      "AUTH_SECRET is required when FLASHDECK_MODE=hosted.",
    );
    process.env.AUTH_SECRET = "   ";
    expect(() => authSecret()).toThrow(
      "AUTH_SECRET is required when FLASHDECK_MODE=hosted.",
    );
  });

  it("accepts a hosted secret and keeps the self-host fallback", () => {
    process.env.FLASHDECK_MODE = "hosted";
    process.env.AUTH_SECRET = "hosted-secret";
    expect(() => assertHostedAuth()).not.toThrow();
    expect(authSecret()).toBe("hosted-secret");
    delete process.env.FLASHDECK_MODE;
    delete process.env.AUTH_SECRET;
    expect(authSecret()).toBe("dev-only-secret");
  });

  it("stops server startup in hosted mode without AUTH_SECRET", () => {
    process.env.FLASHDECK_MODE = "hosted";
    delete process.env.AUTH_SECRET;
    expect(() => register()).toThrow(
      "AUTH_SECRET is required when FLASHDECK_MODE=hosted.",
    );
  });
});

function restore(name: string, value: string | undefined): void {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}
