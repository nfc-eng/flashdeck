import { assertHostedAuth } from "./server/config";

export function register(): void {
  assertHostedAuth();
}
