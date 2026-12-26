
const jobList = document.getElementById("jobs");
const savedList = document.getElementById("saved-jobs");
const search = document.getElementById("search");

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

function createJobCard(job, isSaved = false) {
  const li = document.createElement("li");

  const title = document.createElement("h3");
  title.textContent = job.title;

  const details = document.createElement("p");
  details.textContent =
    `${job.company} | ${job.location} | Rs ${job.stipend.toLocaleString("en-IN")}/month`;

  const button = document.createElement("button");

  if (isSaved) {
    button.textContent = "Remove";
    button.className = "remove-btn";

    button.addEventListener("click", async () => {
      try {
        await request(
          `/api/saved/${encodeURIComponent(job.id)}`,
          { method: "DELETE" }
        );

        await showSavedJobs();
      } catch (error) {
        alert(error.message);
      }
    });

  } else {
    button.textContent = "Save Job";

    button.addEventListener("click", async () => {
      try {
        await request("/api/saved", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            jobId: job.id
          })
        });

        button.textContent = "Saved!";
        await showSavedJobs();

      } catch (error) {
        alert(error.message);
      }
    });
  }

  li.append(title, details, button);

  return li;
}

async function showJobs(query = "") {
  try {
    const jobs = await request(
      `/api/jobs?q=${encodeURIComponent(query)}`
    );

    const saved = await request("/api/saved");
    const savedIds = new Set(saved.map(job => job.id));

    jobList.replaceChildren();

    if (jobs.length === 0) {
      jobList.innerHTML = '<li class="empty">No jobs found.</li>';
      return;
    }

    for (const job of jobs) {
      const li = createJobCard(job);

      if (savedIds.has(job.id)) {
        li.querySelector("button").textContent = "Already Saved";
        li.querySelector("button").disabled = true;
      }

      jobList.append(li);
    }

  } catch (error) {
    jobList.textContent = error.message;
  }
}

async function showSavedJobs() {
  try {
    const jobs = await request("/api/saved");

    savedList.replaceChildren();

    if (jobs.length === 0) {
      savedList.innerHTML =
        '<li class="empty">No saved jobs yet.</li>';
      return;
    }

    for (const job of jobs) {
      savedList.append(createJobCard(job, true));
    }

  } catch (error) {
    savedList.textContent = error.message;
  }
}

search.addEventListener("input", () => {
  showJobs(search.value);
});

async function initialize() {
  await showJobs();
  await showSavedJobs();
}

initialize();
