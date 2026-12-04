import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { sendEvent } from "./browser-log.ts";

describe("browser log", () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it("POSTs anonymous events to /api/events", async () => {
    const bodies: Record<string, unknown>[] = [];
    mock.method(globalThis, "fetch", (input: RequestInfo, init?: RequestInit) => {
      assert.equal(input, "/api/events");
      assert.equal(init?.method, "POST");
      bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
      return Promise.resolve(new Response(null, { status: 204 }));
    });

    sendEvent("00000000-0000-4000-8000-000000000099", "pre_answer", { correct: true });
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(bodies.length, 1);
    assert.equal(bodies[0]?.sessionId, "00000000-0000-4000-8000-000000000099");
    assert.equal(bodies[0]?.name, "pre_answer");
    assert.deepEqual((bodies[0]?.data as { correct: boolean })?.correct, true);
    assert.equal(typeof bodies[0]?.at, "string");
  });
});