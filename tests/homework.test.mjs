import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { createRequire } from "node:module";
import test, { after, before } from "node:test";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const root = process.cwd();
const remoteOrigin = process.env.TEST_ORIGIN?.replace(/\/$/, "");
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

let browser;
let server;
let origin;

before(async () => {
  if (remoteOrigin) {
    origin = remoteOrigin;
    browser = await chromium.launch({ headless: true });
    return;
  }

  server = createServer(async (request, response) => {
    const pathname = new URL(request.url, "http://localhost").pathname;
    const relativePath = pathname === "/" ? "index.html" : pathname.slice(1);
    const filePath = join(root, relativePath);

    try {
      const body = await readFile(filePath);
      response.writeHead(200, {
        "content-type": contentTypes[extname(filePath)] ?? "text/plain",
      });
      response.end(body);
    } catch {
      response.writeHead(404, { "content-type": "text/plain" });
      response.end("Not found");
    }
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  await browser?.close();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

async function openTask(number, { trackGalleryOperations = false } = {}) {
  const page = await browser.newPage();
  const consoleMessages = [];
  const errors = [];

  if (trackGalleryOperations) {
    await page.addInitScript(() => {
      window.galleryInsertions = 0;
      const originalAppend = Element.prototype.append;
      Element.prototype.append = function (...nodes) {
        if (this.matches?.("ul.gallery")) {
          window.galleryInsertions += 1;
        }
        return originalAppend.apply(this, nodes);
      };
    });
  }

  page.on("console", (message) => {
    consoleMessages.push(message);
    if (["error", "warning"].includes(message.type())) {
      errors.push(message.text());
    }
  });
  page.on("pageerror", (error) => errors.push(error.message));

  const response = await page.goto(`${origin}/task-${number}.html`);
  assert.equal(response.status(), 200, `task-${number}.html should load`);

  return { page, consoleMessages, errors };
}

test("task 1 reads and logs all category data", async () => {
  const { page, consoleMessages, errors } = await openTask(1);
  const logs = consoleMessages.map((message) => message.text());

  assert.equal(await page.locator("#categories > li.item").count(), 3);
  assert(logs.includes("Number of categories: 3"));
  assert(logs.includes("Category: Animals"));
  assert(logs.includes("Elements: 4"));
  assert(logs.includes("Category: Products"));
  assert(logs.includes("Elements: 3"));
  assert(logs.includes("Category: Technologies"));
  assert(logs.includes("Elements: 5"));
  assert.deepEqual(errors, []);

  await page.close();
});

test("task 2 renders three images in one gallery insertion", async () => {
  const { page, errors } = await openTask(2, {
    trackGalleryOperations: true,
  });

  assert.equal(await page.locator("ul.gallery > li > img").count(), 3);
  assert.equal(await page.evaluate(() => window.galleryInsertions), 1);
  assert.equal(
    await page
      .locator("ul.gallery")
      .evaluate((node) => getComputedStyle(node).display),
    "flex",
  );
  assert.deepEqual(errors, []);

  await page.close();
});

test("task 3 renders trimmed names and Anonymous", async () => {
  const { page, errors } = await openTask(3);

  await page.locator("#name-input").fill("  Aurika  ");
  assert.equal(await page.locator("#name-output").textContent(), "Aurika");
  await page.locator("#name-input").fill("   ");
  assert.equal(await page.locator("#name-output").textContent(), "Anonymous");
  assert.deepEqual(errors, []);

  await page.close();
});

test("task 4 validates, logs, and resets the login form", async () => {
  const { page, errors } = await openTask(4);
  let alertText = "";

  page.on("dialog", async (dialog) => {
    alertText = dialog.message();
    await dialog.accept();
  });

  await page.locator(".login-form").evaluate((form) => form.requestSubmit());
  assert.equal(alertText, "All form fields must be filled in");

  await page.locator('[name="email"]').fill("  aurika@example.com  ");
  await page.locator('[name="password"]').fill("  secret  ");
  const loggedObject = page.waitForEvent(
    "console",
    (message) => message.type() === "log",
  );
  await page.locator(".login-form").evaluate((form) => form.requestSubmit());
  const consoleMessage = await loggedObject;

  assert.deepEqual(await consoleMessage.args()[0].jsonValue(), {
    email: "aurika@example.com",
    password: "secret",
  });
  assert.equal(await page.locator('[name="email"]').inputValue(), "");
  assert.equal(await page.locator('[name="password"]').inputValue(), "");
  assert.deepEqual(errors, []);

  await page.close();
});

test("task 5 applies one generated color to the body and label", async () => {
  const { page, errors } = await openTask(5);

  assert.equal(await page.locator(".color").textContent(), "-");
  assert.equal(await page.locator("body").getAttribute("style"), null);
  await page.locator(".change-color").click();
  const color = await page.locator(".color").textContent();
  const expectedRgb = await page.evaluate((hex) => {
    const sample = document.createElement("div");
    sample.style.backgroundColor = hex;
    document.body.append(sample);
    const rgb = getComputedStyle(sample).backgroundColor;
    sample.remove();
    return rgb;
  }, color);

  assert.match(color, /^#[0-9a-f]{6}$/i);
  assert.equal(
    await page
      .locator("body")
      .evaluate((node) => getComputedStyle(node).backgroundColor),
    expectedRgb,
  );
  assert.deepEqual(errors, []);

  await page.close();
});

test("task 6 validates, replaces, sizes, and destroys boxes", async () => {
  const { page, errors } = await openTask(6);

  for (const invalidValue of ["0", "1.5", "101"]) {
    await page.locator("#controls input").fill(invalidValue);
    await page.locator("[data-create]").click();
    assert.equal(await page.locator("#boxes > div").count(), 0);
  }

  await page.locator("#controls input").fill("3");
  await page.locator("[data-create]").click();
  assert.equal(await page.locator("#boxes > div").count(), 3);
  assert.deepEqual(
    await page
      .locator("#boxes > div")
      .evaluateAll((nodes) =>
        nodes.map((node) => [node.style.width, node.style.height]),
      ),
    [
      ["30px", "30px"],
      ["40px", "40px"],
      ["50px", "50px"],
    ],
  );
  assert(
    await page
      .locator("#boxes > div")
      .evaluateAll((nodes) =>
        nodes.every((node) => node.style.backgroundColor !== ""),
      ),
  );

  await page.locator("#controls input").fill("2");
  await page.locator("[data-create]").click();
  assert.equal(await page.locator("#boxes > div").count(), 2);
  assert.equal(await page.locator("#controls input").inputValue(), "");

  await page.locator("[data-destroy]").click();
  assert.equal(await page.locator("#boxes > div").count(), 0);
  assert.deepEqual(errors, []);

  await page.close();
});
