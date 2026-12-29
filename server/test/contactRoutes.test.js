const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const express = require("express");
const contactRoutes = require("../src/routes/contactRoutes");

const app = express();
app.use(express.json());
app.use("/api/contact", contactRoutes);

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

test("rejects contact submissions with missing fields before database access", async () => {
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "", email: "bad", message: "" }),
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    error: "Name must contain between 1 and 100 characters.",
  });
});

test("rejects an invalid contact email before database access", async () => {
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Person",
      email: "not-an-email",
      message: "Please contact me.",
    }),
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    error: "Enter a valid email address.",
  });
});
