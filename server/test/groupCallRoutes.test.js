const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const express = require("express");
const groupCallRoutes = require("../src/routes/groupCallRoutes");

const app = express();
app.use(express.json());
app.use("/api/chat/groups", groupCallRoutes);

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

test("requires authentication to inspect active group calls", async () => {
  const response = await fetch(
    `${baseUrl}/api/chat/groups/507f1f77bcf86cd799439011/calls/active`
  );

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "Please log in first." });
});

test("requires authentication to request a group call", async () => {
  const response = await fetch(
    `${baseUrl}/api/chat/groups/507f1f77bcf86cd799439011/calls`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ media_type: "video" }),
    }
  );

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "Please log in first." });
});
