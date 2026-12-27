import assert from "node:assert/strict";
import test from "node:test";
import { isSameOrigin } from "../src/lib/request-origin.ts";

test("accepts same-host browser origins regardless of Next.js canonical hostname", () => {
  for (const host of ["localhost:3000", "127.0.0.1:3000", "192.168.1.5:3000"]) {
    assert.equal(isSameOrigin(`http://${host}`, host, "http:"), true);
  }
  assert.equal(isSameOrigin("https://finder.example", "finder.example", "https:"), true);
});

test("rejects foreign, malformed, and protocol/port-mismatched origins", () => {
  for (const origin of ["http://evil.example", "http://localhost:3001", "https://localhost:3000", "null", "not a URL", "http://localhost:3000/path"]) {
    assert.equal(isSameOrigin(origin, "localhost:3000", "http:"), false);
  }
  assert.equal(isSameOrigin("http://localhost:3000", null, "http:"), false);
  assert.equal(isSameOrigin(null, "localhost:3000", "http:"), true);
});
