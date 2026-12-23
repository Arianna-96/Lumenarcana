import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { setImmediate } from "node:timers/promises";
import { POST } from "../api/reflection";
import { requestReflection } from "../src/app/services/reflection";

const payload = { sign: "Leo", cardId: 8 };
const copy = { reflection: "A moment of courage.", question: "Where could you begin?" };

function post(body: unknown = payload) {
  return POST(new Request("https://example.test/api/reflection", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  }));
}

function mockServer(t: TestContext, handler: typeof fetch) {
  const previous = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "test-key";
  t.after(() => {
    if (previous === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = previous;
  });
  return t.mock.method(globalThis, "fetch", handler);
}

test("invalid inputs and a missing key never reach external services", async t => {
  const fetch = mockServer(t, async () => { throw Error("Unexpected request"); });
  for (const body of [null, {}, { ...payload, cardId: "8" }, { ...payload, cardId: 22 },
    { ...payload, sign: "constructor" }, { ...payload, sign: 1 }]) {
    assert.equal((await post(body)).status, 400);
  }
  assert.equal((await POST(new Request("https://example.test", { method: "POST", body: "{" }))).status, 400);
  delete process.env.GROQ_API_KEY;
  assert.equal((await post()).status, 500);
  assert.equal(fetch.mock.callCount(), 0);
});

test("an empty, mismatched or unavailable horoscope skips the AI", async t => {
  const replies = [
    Response.json({ data: { horoscope: "  " } }),
    Response.json({ data: { sign: "Libra", horoscope: "Wrong sign" } }),
    new Response("unavailable", { status: 503 }),
    new Response("broken"),
  ];
  const fetch = mockServer(t, async () => replies.shift()!);
  for (let i = 0; i < 4; i++) assert.equal((await post()).status, 424);
  assert.equal(fetch.mock.callCount(), 4);
});

test("the server uses trusted card and horoscope text and returns only the validated pair", async t => {
  let prompt = "";
  const fetch = mockServer(t, async (url, init) => {
    if (url instanceof URL) {
      assert.equal(url.searchParams.get("sign"), "leo");
      return Response.json({ data: { horoscope: "A quiet morning." } });
    }
    const body = JSON.parse(String(init?.body));
    prompt = body.messages[1].content;
    assert.equal(body.response_format.json_schema.strict, true);
    return Response.json({
      choices: [{ message: { content: JSON.stringify({ ...copy, extra: "ignore" }) } }],
    });
  });
  const result = await post({ ...payload, horoscope: "untrusted", cardMeaning: "untrusted" });
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), copy);
  assert.equal(fetch.mock.callCount(), 2);
  assert.match(prompt, /Strength/);
  assert.match(prompt, /Courage can sound/);
  assert.match(prompt, /A quiet morning/);
  assert.doesNotMatch(prompt, /untrusted/);
});

test("invalid AI outputs fail safely without logging or echoing private text", async t => {
  const log = t.mock.method(console, "log", () => {});
  const error = t.mock.method(console, "error", () => {});
  let content = "";
  mockServer(t, async url => url instanceof URL
    ? Response.json({ data: { horoscope_data: "Private horoscope" } })
    : Response.json({ choices: [{ message: { content } }] }));
  for (content of ["Private text", "{}", '{"reflection": "One"}', '{"reflection":true,"question":"Q"}']) {
    const response = await post();
    assert.equal(response.status, 502);
    assert.doesNotMatch(await response.text(), /Private/);
  }
  assert.equal(log.mock.callCount() + error.mock.callCount(), 0);
});

test("the browser sends identifiers only and never retries permanent failures", async t => {
  let body: unknown;
  const fetch = t.mock.method(globalThis, "fetch", async (_url: unknown, init?: RequestInit) => {
    body = JSON.parse(String(init?.body));
    return new Response(null, { status: 424 });
  });
  assert.equal(await requestReflection(payload, new AbortController().signal), null);
  assert.deepEqual(body, payload);
  assert.equal(fetch.mock.callCount(), 1);
});

test("transient failures retry after two and five seconds and then succeed", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const replies = [new Response(null, { status: 429 }), new Response(null, { status: 502 }), Response.json(copy)];
  const fetch = t.mock.method(globalThis, "fetch", async () => replies.shift()!);
  const pending = requestReflection(payload, new AbortController().signal);
  await setImmediate();
  assert.equal(fetch.mock.callCount(), 1);
  t.mock.timers.tick(2000);
  await setImmediate();
  assert.equal(fetch.mock.callCount(), 2);
  t.mock.timers.tick(5000);
  await setImmediate();
  assert.equal(fetch.mock.callCount(), 3);
  assert.deepEqual(await pending, copy);
  assert.equal(fetch.mock.callCount(), 3);
});

test("a hung request is cancelled at the deadline", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  t.mock.method(globalThis, "fetch", (_url: unknown, init: RequestInit) =>
    new Promise((_resolve, reject) => init.signal?.addEventListener("abort", () => reject(Error("timeout")))));
  const pending = requestReflection(payload, new AbortController().signal);
  t.mock.timers.tick(18_000);
  assert.equal(await pending, null);
});

test("cancelling while waiting for a retry stops further requests", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 502 }));
  const controller = new AbortController();
  const pending = requestReflection(payload, controller.signal);
  await Promise.resolve();
  controller.abort();
  assert.equal(await pending, null);
  assert.equal(fetch.mock.callCount(), 1);
});
