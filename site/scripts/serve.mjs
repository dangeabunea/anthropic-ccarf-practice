import "./build.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const dist = new URL("../dist/", import.meta.url);
const port = process.env.PORT ? Number(process.env.PORT) : 4173;
const showPracticeReset = process.env.PRACTICE_RESULTS_RESET !== "0";
const types = {
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const extension = file.match(/\.[a-z]+$/)?.[0];
  if (!/^[a-z][a-z0-9.-]+$/.test(file) || !types[extension]) {
    response.writeHead(404).end("Page unavailable");
    return;
  }
  try {
    const content = await readFile(new URL(file, dist));
    response.writeHead(200, { "Content-Type": types[extension], "Cache-Control": "no-store" });
    if (file === "index.html" && showPracticeReset) {
      response.end(content.toString("utf8").replace("</footer>", `
        <div class="page-width actions">
          <button class="button secondary" type="button" id="reset-practice-results">Reset saved practice results</button>
          <span id="practice-reset-status" role="status"></span>
        </div>
      </footer>`));
    } else {
      response.end(content);
    }
  } catch (error) {
    const status = error.code === "ENOENT" ? 404 : 500;
    response.writeHead(status).end("Page unavailable");
  }
}).listen(port, "127.0.0.1", () => console.log(`Local site http://127.0.0.1:${port}`));
