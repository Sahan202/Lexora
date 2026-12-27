import assert from "node:assert/strict";
import test from "node:test";
import { visionError } from "../src/lib/vision-error.ts";

test("distinguishes billing failures from rate limits", () => {
  assert.match(visionError(429, "credit_balance_exhausted"), /credits are exhausted/);
  assert.match(visionError(429, "insufficient_quota"), /Billing/);
  assert.match(visionError(429, "api_key_spend_limit_exceeded"), /spending or usage limit/);
  assert.match(visionError(429, "rate_limit_exceeded"), /Wait/);
});
test("gives actionable configuration errors without echoing unknown provider content", () => {
  assert.match(visionError(401), /API key/);
  assert.match(visionError(404, "model_not_found"), /model is unavailable/);
  assert.match(visionError(403), /permissions/);
  assert.equal(visionError(500, "private-provider-content"), "The vision service is temporarily unavailable. Please try again later.");
});
