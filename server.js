
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { loadJobs, searchJobs } from "./lib/jobs.js";
import {
  getSavedJobs,
  saveJob,
  deleteSavedJob
} from "./lib/saved.js";

const PORT = Number(process.env.PORT ?? 3000);
const SAVED_FILE = new URL("./saved.json", import.meta.url);

function sendJson(res, status, data) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  let body = "";

  for await (const chunk of req) {
    body += chunk;

    if (body.length > 10000) {
      throw new Error("Request body too large");
    }
  }

  return JSON.parse(body);
}

export function createApp() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");

      // Get all jobs or search jobs
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();

        return sendJson(
          res,
          200,
          searchJobs(jobs, url.searchParams.get("q"))
        );
      }

      // Get saved jobs
      if (req.method === "GET" && url.pathname === "/api/saved") {
        const saved = await getSavedJobs(SAVED_FILE);
        return sendJson(res, 200, saved);
      }

      // Save a job
      if (req.method === "POST" && url.pathname === "/api/saved") {
        let body;

        try {
          body = await readBody(req);
        } catch {
          return sendJson(res, 400, {
            error: "Invalid JSON body"
          });
        }

        if (
          !body ||
          typeof body.jobId !== "string" ||
          !body.jobId.trim()
        ) {
          return sendJson(res, 400, {
            error: "A valid jobId is required"
          });
        }

        const jobs = await loadJobs();

        const saved = await saveJob(
          body.jobId,
          jobs,
          SAVED_FILE
        );

        if (saved === null) {
          return sendJson(res, 404, {
            error: "Job not found"
          });
        }

        return sendJson(res, 200, saved);
      }

      // Remove a saved job
      if (
        req.method === "DELETE" &&
        url.pathname.startsWith("/api/saved/")
      ) {
        const jobId = decodeURIComponent(
          url.pathname.slice("/api/saved/".length)
        );

        if (!jobId) {
          return sendJson(res, 400, {
            error: "jobId is required"
          });
        }

        const saved = await deleteSavedJob(
          jobId,
          SAVED_FILE
        );

        return sendJson(res, 200, saved);
      }

      // Serve frontend
      if (
        req.method === "GET" &&
        (url.pathname === "/" || url.pathname === "/app.js")
      ) {
        const file = url.pathname === "/" ? "index.html" : "app.js";

        const content = await readFile(
          new URL(`./public/${file}`, import.meta.url)
        );

        res.writeHead(200, {
          "content-type": file.endsWith(".html")
            ? "text/html; charset=utf-8"
            : "text/javascript; charset=utf-8"
        });

        return res.end(content);
      }

      return sendJson(res, 404, {
        error: "Not found"
      });

    } catch (error) {
      console.error(error);

      return sendJson(res, 500, {
        error: "Something went wrong"
      });
    }
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  createApp().listen(PORT, () => {
    console.log(`Job board on http://localhost:${PORT}`);
  });
}
