import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);
const baseUrl = new URL(process.argv[2] || "http://localhost:3000");

if (
  !["localhost", "127.0.0.1", "::1"].includes(baseUrl.hostname) ||
  !["http:", "https:"].includes(baseUrl.protocol)
) {
  throw new Error(
    "For safety, this capture script only accepts localhost, 127.0.0.1, or ::1."
  );
}

const capturesDirectory = path.join(projectDirectory, "captures");
const runDirectory = path.join(
  capturesDirectory,
  new Date().toISOString().replaceAll(":", "-")
);

const profiles = [
  {
    name: "browser",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0"
  },
  {
    name: "crawler",
    userAgent: "Googlebot/2.1 (+http://www.google.com/bot.html)"
  }
];

function hash(content) {
  return createHash("sha256").update(content).digest("hex");
}

function normalizeLineEndings(content) {
  return content.toString("utf8").replace(/\r\n?/g, "\n");
}

async function request(pathname, userAgent) {
  const url = new URL(pathname, baseUrl);
  const response = await fetch(url, {
    headers: {
      "User-Agent": userAgent,
      "Accept-Language": "en-US,en;q=0.9"
    }
  });

  if (!response.ok) {
    throw new Error(`${url} returned HTTP ${response.status}`);
  }

  return {
    url,
    contentType: response.headers.get("content-type") || "",
    body: Buffer.from(await response.arrayBuffer())
  };
}

await mkdir(runDirectory, { recursive: true });

const results = [];
for (const profile of profiles) {
  const page = await request("/", profile.userAgent);
  const html = page.body.toString("utf8");
  if (!page.contentType.includes("text/html")) {
    throw new Error(`Expected HTML from ${page.url}, got ${page.contentType}`);
  }
  await writeFile(path.join(runDirectory, `${profile.name}.html`), page.body);

  const scriptReference = html.match(
    /<script\b[^>]*\bsrc=["']([^"']+\.(?:m?js|jsx)(?:\?[^"']*)?)["'][^>]*>/i
  )?.[1];
  if (!scriptReference) {
    throw new Error(`Could not find a JavaScript entry script in ${page.url}`);
  }

  const scriptUrl = new URL(scriptReference, page.url);
  if (scriptUrl.origin !== baseUrl.origin) {
    throw new Error("The page references a JavaScript file outside localhost.");
  }
  const script = await request(scriptUrl.href, profile.userAgent);
  await writeFile(path.join(runDirectory, `${profile.name}.js`), script.body);

  const context = await request("/api/context", profile.userAgent);
  if (!context.contentType.includes("application/json")) {
    throw new Error(`Expected JSON from ${context.url}, got ${context.contentType}`);
  }
  await writeFile(
    path.join(runDirectory, `${profile.name}-context.json`),
    context.body
  );

  const savedHtml = await readFile(
    path.join(runDirectory, `${profile.name}.html`)
  );
  const savedScript = await readFile(
    path.join(runDirectory, `${profile.name}.js`)
  );

  results.push({
    name: profile.name,
    html: savedHtml,
    javascript: savedScript,
    context: JSON.parse(context.body.toString("utf8"))
  });
}

const [browser, crawler] = results;
const report = {
  baseUrl: baseUrl.origin,
  capturedAt: new Date().toISOString(),
  htmlByteExactMatches: browser.html.equals(crawler.html),
  htmlNormalizedMatches:
    normalizeLineEndings(browser.html) === normalizeLineEndings(crawler.html),
  browserHtmlSha256: hash(browser.html),
  crawlerHtmlSha256: hash(crawler.html),
  javascriptByteExactMatches: browser.javascript.equals(crawler.javascript),
  browserJavascriptSha256: hash(browser.javascript),
  crawlerJavascriptSha256: hash(crawler.javascript),
  browserProfile: browser.context.userAgent.type,
  crawlerProfile: crawler.context.userAgent.type,
  substantiveMessagesMatch:
    JSON.stringify(browser.context.messages) ===
    JSON.stringify(crawler.context.messages),
  note: "The context endpoint may report a different diagnostic User-Agent profile; the storefront content should remain the same."
};

await writeFile(
  path.join(runDirectory, "comparison.json"),
  `${JSON.stringify(report, null, 2)}\n`
);

console.log(`Saved local comparison files to: ${runDirectory}`);
console.log(JSON.stringify(report, null, 2));
