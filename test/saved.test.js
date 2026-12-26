
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getSavedJobs,
  saveJob,
  deleteSavedJob
} from "../lib/saved.js";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const jobs = [
  {
    id: "j1",
    title: "Frontend Developer Intern",
    company: "Kite Learning",
    location: "Pune",
    stipend: 15000
  },
  {
    id: "j2",
    title: "Data Analyst Intern",
    company: "Brightlane Retail",
    location: "Remote",
    stipend: 12000
  }
];

async function withTempFile(callback) {
  const dir = await mkdtemp(join(tmpdir(), "job-board-"));
  const file = join(dir, "saved.json");

  try {
    await callback(file);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("starts with an empty saved list", async () => {
  await withTempFile(async (file) => {
    assert.deepEqual(await getSavedJobs(file), []);
  });
});

test("saves a valid job", async () => {
  await withTempFile(async (file) => {
    const saved = await saveJob("j1", jobs, file);

    assert.equal(saved.length, 1);
    assert.equal(saved[0].id, "j1");
  });
});

test("does not save the same job twice", async () => {
  await withTempFile(async (file) => {
    await saveJob("j1", jobs, file);
    const saved = await saveJob("j1", jobs, file);

    assert.equal(saved.length, 1);
  });
});

test("returns null for an unknown job", async () => {
  await withTempFile(async (file) => {
    assert.equal(await saveJob("unknown", jobs, file), null);
  });
});

test("removes a saved job", async () => {
  await withTempFile(async (file) => {
    await saveJob("j1", jobs, file);
    const saved = await deleteSavedJob("j1", file);

    assert.equal(saved.length, 0);
  });
});

test("saved jobs remain available after reading again", async () => {
  await withTempFile(async (file) => {
    await saveJob("j2", jobs, file);

    const saved = await getSavedJobs(file);

    assert.equal(saved[0].id, "j2");
  });
});
