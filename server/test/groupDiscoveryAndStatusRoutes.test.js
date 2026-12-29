const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const express = require("express");
const groupDiscoveryRoutes = require("../src/routes/groupDiscoveryRoutes");
const statusRoutes = require("../src/routes/statusRoutes");

const app = express();
const io = {
  to() {
    return { emit() {} };
  },
};

app.use(express.json());
app.use("/api/chat/groups", groupDiscoveryRoutes(io));
app.use("/api/status", statusRoutes);

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  const closed = new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  server.closeAllConnections();
  await closed;
});

test("requires authentication to search discoverable groups", async () => {
  const response = await fetch(`${baseUrl}/api/chat/groups/discover`);

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "Please log in first." });
});

test("requires authentication to search for group members", async () => {
  const response = await fetch(
    `${baseUrl}/api/chat/groups/users/search?search=talent`
  );

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "Please log in first." });
});

test("requires authentication to submit a group join request", async () => {
  const response = await fetch(
    `${baseUrl}/api/chat/groups/507f1f77bcf86cd799439011/join-requests`,
    { method: "POST" }
  );

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "Please log in first." });
});

test("requires authentication to read status updates", async () => {
  const response = await fetch(`${baseUrl}/api/status`);

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "Please log in first." });
});
