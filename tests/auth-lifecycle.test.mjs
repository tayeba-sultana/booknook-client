// Run with Node 24: node --test tests/auth-lifecycle.test.mjs
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { registerHooks } from "node:module";
import test from "node:test";
import { MongoClient, Collection } from "mongodb";
import { serializeSignedCookie } from "better-call";

// Load the project's server modules outside Next without loading any .env files.
Object.assign(process.env, {
  NODE_ENV: "production",
  MONGODB_URI: "mongodb://127.0.0.1:1",
  DB_NAME: "isolated_test",
  BETTER_AUTH_URL: "http://localhost:3000",
  BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
  GOOGLE_CLIENT_ID: "test",
  GOOGLE_CLIENT_SECRET: "test",
});
registerHooks({
  resolve(name, context, next) {
    if (name === "server-only") return { shortCircuit: true, url: "data:text/javascript,export{}" };
    if (name.startsWith("@/lib/")) {
      return next(new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href, context);
    }
    return next(name, context);
  },
});

test("auth waits for MongoDB, recovers and binds sessions to the current pool", async t => {
  const clients = [];
  const first = Promise.withResolvers();
  const reads = [];
  t.mock.method(MongoClient.prototype, "connect", async function () {
    clients.push(this);
    if (clients.length === 1) await first.promise;
    return this;
  });
  const close = t.mock.method(MongoClient.prototype, "close", async () => {});
  t.mock.method(Collection.prototype, "createIndex", async () => "test_index");
  t.mock.method(Collection.prototype, "aggregate", function () {
    reads.push(this.client);
    return { toArray: async () => [] };
  });
  const { getAuth } = await import("../src/lib/auth.ts");
  const { GET } = await import("../src/app/api/auth/[...all]/route.ts");
  const request = () => new Request("http://localhost:3000/api/auth/get-session");
  assert.equal(clients.length, 0);
  const pending = GET(request());
  const concurrent = getAuth();
  assert.equal(clients.length, 1);
  assert.equal(reads.length, 0);
  first.reject(new Error("private connection details"));
  await assert.rejects(concurrent, /Unable to connect/);
  const failure = await pending;
  assert.equal(failure.status, 503);
  assert.doesNotMatch(await failure.text(), /private connection details/);
  assert.equal(close.mock.callCount(), 1);

  const instances = await Promise.all(Array.from({ length: 12 }, () => getAuth()));
  assert.equal(new Set(instances).size, 1);
  assert.equal(clients.length, 2);
  clients[0].emit("topologyClosed");
  const context = await instances[0].$context;
  const cookie = await serializeSignedCookie(context.authCookies.sessionToken.name,
    "nonexistent-test-session", context.secret);
  async function session() {
    const auth = await getAuth();
    return auth.api.getSession({
      headers: new Headers({ cookie }), query: { disableCookieCache: true },
    });
  }
  for (let i = 0; i < 3; i++) assert.equal(await session(), null);
  assert.ok(reads.length >= 3 && reads.every(client => client === clients[1]));
  clients[1].emit("topologyClosed");
  assert.notEqual(await getAuth(), instances[0]);
  assert.equal(await session(), null);
  assert.equal(clients.length, 3);
  assert.equal(reads.at(-1), clients[2]);
  assert.equal(close.mock.callCount(), 1);
});
