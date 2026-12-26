const { test, before, after, beforeEach, afterEach, mock } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../app");
const { Task } = require("../models/Task");

const ID = "64b000000000000000000001";
const TOKENS = { "alice-token": "alice", "bob-token": "bob" };

let server;
let baseUrl;

const verifyToken = async (token) => {
  if (!TOKENS[token]) throw new Error("bad token");
  return { uid: TOKENS[token] };
};

const call = async (method, path, { token = "alice-token", body } = {}) => {
  const res = await fetch(baseUrl + path, {
    method,
    headers: {
      ...(token && { authorization: `Bearer ${token}` }),
      ...(body && { "content-type": "application/json" }),
    },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};

before(async () => {
  const app = createApp({ verifyToken, corsOrigin: "http://localhost:5173" });
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.closeAllConnections();
  server.close();
});

// Stand-in for a database holding one task, owned by alice
let find, findOne, update, remove, create;
beforeEach(() => {
  mock.method(console, "warn", () => {});
  const owned = ({ _id, userId }) => _id === ID && userId === "alice";
  find = mock.method(Task, "find", async () => []);
  findOne = mock.method(Task, "findOne", async (filter) =>
    owned(filter) ? { _id: ID, pinned: false, save: async () => {} } : null
  );
  update = mock.method(Task, "findOneAndUpdate", async (filter, change) =>
    owned(filter) ? { _id: ID, ...change.$set } : null
  );
  remove = mock.method(Task, "findOneAndDelete", async (filter) =>
    owned(filter) ? { _id: ID } : null
  );
  create = mock.method(Task, "create", async (task) => ({ _id: ID, ...task }));
});

afterEach(() => mock.restoreAll());

test("every route rejects a missing or invalid token", async () => {
  const routes = [
    ["GET", "/tasks"],
    ["POST", "/tasks"],
    ["PUT", `/tasks/${ID}`],
    ["DELETE", `/tasks/${ID}`],
    ["PUT", `/tasks/${ID}/pin`],
  ];
  for (const [method, path] of routes) {
    for (const token of [null, "junk"]) {
      const res = await call(method, path, { token });
      assert.equal(res.status, 401, `${method} ${path} with ${token}`);
    }
  }
  for (const fn of [find, findOne, update, remove, create]) {
    assert.equal(fn.mock.callCount(), 0);
  }
});

test("listing ignores a userId in the query, including operators", async () => {
  for (const query of ["", "?userId=bob", "?userId[$ne]=x"]) {
    assert.equal((await call("GET", `/tasks${query}`)).status, 200);
    assert.deepEqual(find.mock.calls.at(-1).arguments[0], { userId: "alice" });
  }
});

test("a new task belongs to the token's user, not the body's userId", async () => {
  const res = await call("POST", "/tasks", {
    body: { title: "Mine", userId: "bob" },
  });
  assert.equal(res.status, 201);
  assert.equal(create.mock.calls[0].arguments[0].userId, "alice");
});

test("another user's task is not found on update, delete or pin", async () => {
  const options = { token: "bob-token", body: { title: "x", userId: "alice" } };
  assert.equal((await call("PUT", `/tasks/${ID}`, options)).status, 404);
  assert.equal((await call("DELETE", `/tasks/${ID}`, options)).status, 404);
  assert.equal((await call("PUT", `/tasks/${ID}/pin`, options)).status, 404);
});

test("the owner can update, pin and delete", async () => {
  const updated = await call("PUT", `/tasks/${ID}`, { body: { title: "New" } });
  assert.equal(updated.body.title, "New");
  assert.equal((await call("PUT", `/tasks/${ID}/pin`)).body.pinned, true);
  assert.equal((await call("DELETE", `/tasks/${ID}`)).status, 200);
});

test("an update cannot change userId or unknown fields", async () => {
  await call("PUT", `/tasks/${ID}`, {
    body: { title: "New", userId: "bob", _id: "other", $set: { userId: "bob" } },
  });
  assert.deepEqual(update.mock.calls[0].arguments[1], {
    $set: { title: "New" },
  });
});

test("a malformed id returns 400 and the server keeps running", async () => {
  // Use the real Mongoose methods here: the cast fails before any connection
  for (const fn of [findOne, update, remove]) fn.mock.restore();
  const body = { title: "x" };
  assert.equal((await call("PUT", "/tasks/abc", { body })).status, 400);
  assert.equal((await call("DELETE", "/tasks/abc")).status, 400);
  assert.equal((await call("PUT", "/tasks/abc/pin")).status, 400);
  assert.equal((await call("GET", "/tasks")).status, 200);
});

test("invalid field values return 400", async () => {
  const invalid = [
    { progress: "Someday" },
    { priority: "Urgent" },
    { title: { $ne: null } },
    { title: "  " },
    { pinned: "yes" },
  ];
  for (const fields of invalid) {
    const body = { title: "ok", ...fields };
    assert.equal((await call("POST", "/tasks", { body })).status, 400);
    assert.equal((await call("PUT", `/tasks/${ID}`, { body })).status, 400);
  }
  assert.equal((await call("POST", "/tasks", { body: {} })).status, 400);
});

test("a database failure returns a generic 500", async () => {
  mock.method(console, "error", () => {});
  find.mock.mockImplementation(async () => {
    throw new Error("secret connection detail");
  });
  const res = await call("GET", "/tasks");
  assert.equal(res.status, 500);
  assert.deepEqual(res.body, { message: "Server Error" });
});
