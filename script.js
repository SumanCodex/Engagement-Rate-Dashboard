const STORAGE_KEY = "engagetrack_posts_v2";
const THEME_KEY = "engagetrack_theme";
const SAMPLE_CSV_PATH = "example.csv";

let posts = [];
let lastDeleted = null;
let toastTimer = null;

// DOM Elements
const scrollToNewPostBtn = document.getElementById("scrollToNewPostBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const newPostSection = document.getElementById("newPostSection");

const postForm = document.getElementById("postForm");
const postNameInput = document.getElementById("postName");
const likesInput = document.getElementById("likes");
const commentsInput = document.getElementById("comments");
const sharesInput = document.getElementById("shares");
const reachInput = document.getElementById("reach");

const previewInteractions = document.getElementById("previewInteractions");
const previewRate = document.getElementById("previewRate");

const spotlightSection = document.getElementById("spotlightSection");
const spotlightTitle = document.getElementById("spotlightTitle");
const spotlightDelta = document.getElementById("spotlightDelta");
const spotlightLikes = document.getElementById("spotlightLikes");
const spotlightComments = document.getElementById("spotlightComments");
const spotlightShares = document.getElementById("spotlightShares");
const spotlightInteractions = document.getElementById("spotlightInteractions");
const spotlightReach = document.getElementById("spotlightReach");
const spotlightRate = document.getElementById("spotlightRate");

const kpiTotalPosts = document.getElementById("kpiTotalPosts");
const kpiAvgRate = document.getElementById("kpiAvgRate");
const kpiTotalReach = document.getElementById("kpiTotalReach");

const csvFileInput = document.getElementById("csvFile");
const fileNameDisplay = document.getElementById("fileNameDisplay");
const loadCsvBtn = document.getElementById("loadCsvBtn");
const defaultDataBtn = document.getElementById("defaultDataBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const postsTableBody = document.getElementById("postsTableBody");
const emptyState = document.getElementById("emptyState");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");
const toastUndoBtn = document.getElementById("toastUndoBtn");

// Theme Setup
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "dark" || saved === "light") {
    applyTheme(saved);
  } else {
    applyTheme("light");
  }
}

// Storage & Helpers
function generateId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `post_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function savePosts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function loadStoredPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function getInteractions(post) {
  return post.likes + post.comments + post.shares;
}

function getRate(post) {
  if (!post.reach || post.reach <= 0) return 0;
  return (getInteractions(post) / post.reach) * 100;
}

function formatNumber(num) {
  return Number(num).toLocaleString();
}

function formatPercent(val) {
  return `${val.toFixed(2)}%`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Toast Notifications
function showToast(message, { type = "success", showUndo = false } = {}) {
  clearTimeout(toastTimer);
  toastMessage.textContent = message;
  toast.classList.remove("toast-success", "toast-error", "show");
  toast.classList.add(type === "error" ? "toast-error" : "toast-success");
  toastUndoBtn.classList.toggle("hidden", !showUndo);
  toast.classList.add("show");

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, showUndo ? 5000 : 3200);
}

// CSV Parsing
function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsvText(csvText) {
  const lines = csvText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    throw new Error("CSV must include a header row and at least one data row.");
  }

  const parsedPosts = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 5) {
      throw new Error(`Row ${i + 1} is missing columns. Expected 5 values.`);
    }

    const [name, likesRaw, commentsRaw, sharesRaw, reachRaw] = cols;
    const likes = Number(likesRaw);
    const comments = Number(commentsRaw);
    const shares = Number(sharesRaw);
    const reach = Number(reachRaw);

    if (!name) {
      throw new Error(`Row ${i + 1}: Post Name cannot be empty.`);
    }
    if (
      !Number.isInteger(likes) || likes < 0 ||
      !Number.isInteger(comments) || comments < 0 ||
      !Number.isInteger(shares) || shares < 0
    ) {
      throw new Error(`Row ${i + 1}: Likes, Comments, and Shares must be non-negative whole numbers.`);
    }
    if (!Number.isInteger(reach) || reach <= 0) {
      throw new Error(`Row ${i + 1}: Reach must be a whole number greater than 0.`);
    }

    parsedPosts.push({
      id: generateId(),
      name,
      likes,
      comments,
      shares,
      reach,
    });
  }

  return parsedPosts;
}

// Load example.csv from the same folder
async function loadDefaultCsv({ showNotification = true } = {}) {
  try {
    const response = await fetch(SAMPLE_CSV_PATH, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Could not load ${SAMPLE_CSV_PATH} (HTTP ${response.status}).`);
    }
    const text = await response.text();
    posts = parseCsvText(text);
    savePosts();
    csvFileInput.value = "";
    fileNameDisplay.textContent = "No file selected";
    render();
    if (showNotification) {
      showToast(`Restored ${posts.length} default posts from ${SAMPLE_CSV_PATH}.`);
    }
  } catch (err) {
    showToast(
      `Failed to load ${SAMPLE_CSV_PATH}. Make sure you're running on a local server (e.g., Live Server).`,
      { type: "error" }
    );
    console.error(err);
  }
}

// Live Form Preview
function updateLivePreview() {
  const likes = Math.max(0, parseInt(likesInput.value, 10) || 0);
  const comments = Math.max(0, parseInt(commentsInput.value, 10) || 0);
  const shares = Math.max(0, parseInt(sharesInput.value, 10) || 0);
  const reach = parseInt(reachInput.value, 10) || 0;

  const interactions = likes + comments + shares;
  const rate = reach > 0 ? (interactions / reach) * 100 : 0;

  previewInteractions.textContent = formatNumber(interactions);
  previewRate.textContent = formatPercent(rate);
}

// Rendering
function render() {
  const totalPosts = posts.length;
  const totalReach = posts.reduce((sum, p) => sum + p.reach, 0);
  const avgRate =
    totalPosts > 0
      ? posts.reduce((sum, p) => sum + getRate(p), 0) / totalPosts
      : 0;

  // KPIs
  kpiTotalPosts.textContent = formatNumber(totalPosts);
  kpiAvgRate.textContent = formatPercent(avgRate);
  kpiTotalReach.textContent = formatNumber(totalReach);

  // Top Post & Spotlight
  let topPost = null;
  let maxRate = -1;
  for (const post of posts) {
    const r = getRate(post);
    if (r > maxRate) {
      maxRate = r;
      topPost = post;
    }
  }

  if (topPost) {
    const interactions = getInteractions(topPost);
    const delta = maxRate - avgRate;
    const sign = delta >= 0 ? "+" : "";
    spotlightSection.classList.remove("hidden");
    spotlightTitle.textContent = topPost.name;
    spotlightDelta.textContent = `${sign}${delta.toFixed(2)}% vs avg`;
    spotlightLikes.textContent = formatNumber(topPost.likes);
    spotlightComments.textContent = formatNumber(topPost.comments);
    spotlightShares.textContent = formatNumber(topPost.shares);
    spotlightInteractions.textContent = formatNumber(interactions);
    spotlightReach.textContent = formatNumber(topPost.reach);
    spotlightRate.textContent = formatPercent(maxRate);
  } else {
    spotlightTitle.textContent = "No posts yet";
    spotlightDelta.textContent = "0.00% vs avg";
    spotlightLikes.textContent = "0";
    spotlightComments.textContent = "0";
    spotlightShares.textContent = "0";
    spotlightInteractions.textContent = "0";
    spotlightReach.textContent = "0";
    spotlightRate.textContent = "0.00%";
  }

  // Filter & Sort Table
  const query = searchInput.value.trim().toLowerCase();
  const sortMode = sortSelect.value;

  const filtered = posts
    .filter((post) => post.name.toLowerCase().includes(query))
    .sort((a, b) => {
      switch (sortMode) {
        case "rate-asc":
          return getRate(a) - getRate(b);
        case "reach-desc":
          return b.reach - a.reach;
        case "interactions-desc":
          return getInteractions(b) - getInteractions(a);
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "rate-desc":
        default:
          return getRate(b) - getRate(a);
      }
    });

  if (filtered.length === 0) {
    postsTableBody.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  postsTableBody.innerHTML = filtered
    .map((post) => {
      const interactions = getInteractions(post);
      const rate = getRate(post);
      const isTop = topPost && post.id === topPost.id;
      const barWidth = maxRate > 0 ? Math.min(100, (rate / maxRate) * 100) : 0;

      return `
        <tr class="${isTop ? "is-top-post" : ""}">
          <td>
            <div class="post-name-cell">
              <span>${escapeHtml(post.name)}</span>
              ${isTop ? '<span class="top-pill">★ Top</span>' : ""}
            </div>
          </td>
          <td class="num-col">${formatNumber(post.likes)}</td>
          <td class="num-col">${formatNumber(post.comments)}</td>
          <td class="num-col">${formatNumber(post.shares)}</td>
          <td class="num-col">${formatNumber(post.reach)}</td>
          <td class="num-col">${formatNumber(interactions)}</td>
          <td class="rate-col">
            <div class="rate-cell">
              <div class="rate-bar-bg">
                <div class="rate-bar-fill" style="width: ${barWidth.toFixed(1)}%"></div>
              </div>
              <span class="rate-badge">${formatPercent(rate)}</span>
            </div>
          </td>
          <td class="action-col">
            <button type="button" class="btn-delete" data-id="${post.id}">Delete</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

// Event Listeners
scrollToNewPostBtn.addEventListener("click", () => {
  newPostSection.scrollIntoView({ behavior: "smooth" });
  setTimeout(() => postNameInput.focus(), 350);
});

themeToggleBtn.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(current === "dark" ? "light" : "dark");
});

[likesInput, commentsInput, sharesInput, reachInput].forEach((input) => {
  input.addEventListener("input", updateLivePreview);
});

postForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = postNameInput.value.trim();
  const likes = Number(likesInput.value);
  const comments = Number(commentsInput.value);
  const shares = Number(sharesInput.value);
  const reach = Number(reachInput.value);

  if (!name) {
    showToast("Please enter a post name.", { type: "error" });
    postNameInput.focus();
    return;
  }
  if (!Number.isInteger(likes) || likes < 0 || !Number.isInteger(comments) || comments < 0 || !Number.isInteger(shares) || shares < 0) {
    showToast("Likes, Comments, and Shares must be non-negative whole numbers.", { type: "error" });
    return;
  }
  if (!Number.isInteger(reach) || reach <= 0) {
    showToast("Reach must be a whole number greater than 0.", { type: "error" });
    reachInput.focus();
    return;
  }

  posts.unshift({ id: generateId(), name, likes, comments, shares, reach });
  savePosts();
  postForm.reset();
  updateLivePreview();
  render();
  showToast(`Added "${name}".`);
});

csvFileInput.addEventListener("change", () => {
  const file = csvFileInput.files[0];
  fileNameDisplay.textContent = file ? file.name : "No file selected";
});

loadCsvBtn.addEventListener("click", () => {
  const file = csvFileInput.files[0];
  if (!file) {
    showToast("Please choose a CSV file first.", { type: "error" });
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      posts = parseCsvText(String(e.target.result));
      savePosts();
      render();
      showToast(`Loaded ${posts.length} posts from "${file.name}".`);
    } catch (err) {
      showToast(err.message, { type: "error" });
    }
  };
  reader.onerror = () => {
    showToast("Failed to read the selected file.", { type: "error" });
  };
  reader.readAsText(file);
});

defaultDataBtn.addEventListener("click", () => {
  loadDefaultCsv({ showNotification: true });
});

exportCsvBtn.addEventListener("click", () => {
  if (posts.length === 0) {
    showToast("There are no posts to export.", { type: "error" });
    return;
  }

  const escapeCsv = (val) => {
    const str = String(val);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };

  const rows = [
    ["Post Name", "Likes", "Comments", "Shares", "Reach"].join(","),
    ...posts.map((p) =>
      [escapeCsv(p.name), p.likes, p.comments, p.shares, p.reach].join(",")
    ),
  ];

  const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "engagetrack_export.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast("Exported posts to CSV.");
});

searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);

postsTableBody.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-delete");
  if (!btn) return;
  const id = btn.dataset.id;
  const index = posts.findIndex((p) => p.id === id);
  if (index === -1) return;

  const [removed] = posts.splice(index, 1);
  lastDeleted = { post: removed, index };
  savePosts();
  render();
  showToast(`Deleted "${removed.name}".`, { showUndo: true });
});

toastUndoBtn.addEventListener("click", () => {
  if (!lastDeleted) return;
  posts.splice(lastDeleted.index, 0, lastDeleted.post);
  lastDeleted = null;
  savePosts();
  render();
  toast.classList.remove("show");
});

// Initialize
async function init() {
  initTheme();
  updateLivePreview();

  const stored = loadStoredPosts();
  if (stored && stored.length > 0) {
    posts = stored;
    render();
  } else {
    await loadDefaultCsv({ showNotification: false });
    render();
  }
}

init();