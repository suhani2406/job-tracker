
import { readFile, writeFile } from "node:fs/promises";

export async function getSavedJobs(file) {
  try {
    const data = await readFile(file, "utf8");
    return JSON.parse(data);
  } catch (error) {
    if (error.code === "ENOENT") {
      await writeFile(file, "[]", "utf8");
      return [];
    }
    throw error;
  }
}

export async function saveJob(jobId, jobs, file) {
  const job = jobs.find((item) => item.id === jobId);

  if (!job) {
    return null;
  }

  const saved = await getSavedJobs(file);

  const alreadySaved = saved.some(
    (item) => item.id === jobId
  );

  if (!alreadySaved) {
    saved.push(job);
    await writeFile(file, JSON.stringify(saved, null, 2), "utf8");
  }

  return saved;
}

export async function deleteSavedJob(jobId, file) {
  const saved = await getSavedJobs(file);

  const updated = saved.filter(
    (item) => item.id !== jobId
  );

  await writeFile(file, JSON.stringify(updated, null, 2), "utf8");

  return updated;
}
