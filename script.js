const STORAGE_KEY = "engagetrack_posts_v2";
const THEME_KEY = "engagetrack_theme";

const DEFAULT_POSTS = [
  {
    id: crypto.randomUUID(),
    name: "Spring Product Launch",
    likes: 1240,
    comments: 86,
    shares: 142,
    reach: 18500,
  },
  {
    id: crypto.randomUUID(),
    name: "Customer Success Story",
    likes: 690,
    comments: 42,
    shares: 73,
    reach: 12800,
  },
  {
    id: crypto.randomUUID(),
    name: "Weekly Tips and Tricks",
    likes: 2150,
    comments: 134,
    shares: 248,
    reach: 42000,
  },
];

let posts = loadPosts();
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
const downloadSampleBtn = document.getElementById("downloadSampleBtn");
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
  const isDark = theme === "dark";
  themeToggleBtn.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
  themeToggleBtn.setAttribute(
    "title",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
}

function initTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === "dark" || savedTheme === "light") {
      applyTheme(savedTheme);
      return;
    }
  } catch {
    // Ignore storage errors
  }
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");
}

themeToggleBtn.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Ignore storage errors
  }
});

// Smooth Scroll to Add New Post
scrollToNewPostBtn.addEventListener("click", () => {
  newPostSection.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => {
    postNameInput.focus({ preventScroll: true });
  }, 450);
});

// Helpers
function loadPosts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to defaults if storage is unavailable
  }
  return [...DEFAULT_POSTS];
}

function savePosts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  } catch {
    // Ignore storage quota errors
  }
}

function getInteractions(post) {
  return post.likes + post.comments + post.shares;
}

function getEngagementRate(post) {
  if (!post.reach || post.reach <= 0) return 0;
  return (getInteractions(post) / post.reach) * 100;
}

function formatNumber(num) {
  return Number(num).toLocaleString("en-US");
}

function formatRate(rate) {
  return `${rate.toFixed(2)}%`;
}

function showToast(message, options = {}) {
  const { canUndo = false, variant = "success" } = options;

  toastMessage.textContent = message;
  toast.classList.remove("toast-error", "toast-success");
  toast.classList.add(variant === "error" ? "toast-error" : "toast-success");
  toastUndoBtn.classList.toggle("hidden", !canUndo);
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3200);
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
  previewRate.textContent = formatRate(rate);
}

[likesInput, commentsInput, sharesInput, reachInput].forEach((input) => {
  input.addEventListener("input", updateLivePreview);
});

// Add Post
postForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = postNameInput.value.trim();
  const likes = Number(likesInput.value);
  const comments = Number(commentsInput.value);
  const shares = Number(sharesInput.value);
  const reach = Number(reachInput.value);

  if (!name) {
    showToast("Please enter a post name.", { variant: "error" });
    return;
  }
  if (
    !Number.isInteger(likes) || likes < 0 ||
    !Number.isInteger(comments) || comments < 0 ||
    !Number.isInteger(shares) || shares < 0
  ) {
    showToast("Likes, comments, and shares must be whole numbers (0 or higher).", { variant: "error" });
    return;
  }
  if (!Number.isInteger(reach) || reach <= 0) {
    showToast("Reach must be a whole number greater than 0.", { variant: "error" });
    return;
  }

  const newPost = {
    id: crypto.randomUUID(),
    name,
    likes,
    comments,
    shares,
    reach,
  };

  posts.unshift(newPost);
  savePosts();
  postForm.reset();
  updateLivePreview();
  render();
  showToast(`Added "${name}"`);
});

// CSV Import / Export
csvFileInput.addEventListener("change", () => {
  const file = csvFileInput.files[0];
  fileNameDisplay.textContent = file ? file.name : "No file selected";
});

loadCsvBtn.addEventListener("click", () => {
  const file = csvFileInput.files[0];
  if (!file) {
    showToast("Please select a CSV file first.", { variant: "error" });
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const text = String(event.target.result || "").trim();
      const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");

      if (lines.length < 2) {
        throw new Error("CSV must contain a header row and at least one post.");
      }

      const imported = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
        if (cols.length < 5) {
          throw new Error(`Row ${i + 1} is missing required columns.`);
        }
        const [name, l, c, s, r] = cols;
        const likes = Number(l);
        const comments = Number(c);
        const shares = Number(s);
        const reach = Number(r);

        if (
          !name ||
          !Number.isInteger(likes) || likes < 0 ||
          !Number.isInteger(comments) || comments < 0 ||
          !Number.isInteger(shares) || shares < 0 ||
          !Number.isInteger(reach) || reach <= 0
        ) {
          throw new Error(`Invalid values on row ${i + 1}. Ensure numeric fields are whole numbers and Reach > 0.`);
        }

        imported.push({
          id: crypto.randomUUID(),
          name,
          likes,
          comments,
          shares,
          reach,
        });
      }

      posts = imported;
      savePosts();
      render();
      showToast(`Successfully loaded ${imported.length} posts.`);
    } catch (err) {
      showToast(err.message, { variant: "error" });
    }
  };
  reader.readAsText(file);
});

downloadSampleBtn.addEventListener("click", () => {
  const sample = [
    "Post Name,Likes,Comments,Shares,Reach",
    "Spring Launch,1200,80,100,18000",
    "Behind the Scenes,900,50,70,12000",
    "Community Q&A,640,95,45,9500",
  ].join("\n");
  triggerDownload(sample, "engagetrack-sample.csv");
  showToast("Downloaded sample CSV.");
});

exportCsvBtn.addEventListener("click", () => {
  if (posts.length === 0) {
    showToast("No posts available to export.", { variant: "error" });
    return;
  }
  const rows = [
    "Post Name,Likes,Comments,Shares,Reach",
    ...posts.map((p) => `"${p.name.replace(/"/g, '""')}",${p.likes},${p.comments},${p.shares},${p.reach}`),
  ];
  triggerDownload(rows.join("\n"), `engagetrack-posts-${new Date().toISOString().slice(0, 10)}.csv`);
  showToast("Exported CSV file");
});

function triggerDownload(content, filename) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// Search & Sort
searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);

// Undo Delete
toastUndoBtn.addEventListener("click", () => {
  if (lastDeleted) {
    posts.splice(lastDeleted.index, 0, lastDeleted.post);
    lastDeleted = null;
    savePosts();
    render();
    toast.classList.remove("show");
  }
});

// Main Render
function render() {
  const totalPosts = posts.length;
  const totalReach = posts.reduce((sum, p) => sum + p.reach, 0);
  const avgRate =
    totalPosts > 0
      ? posts.reduce((sum, p) => sum + getEngagementRate(p), 0) / totalPosts
      : 0;

  // KPIs
  kpiTotalPosts.textContent = formatNumber(totalPosts);
  kpiAvgRate.textContent = formatRate(avgRate);
  kpiTotalReach.textContent = formatNumber(totalReach);

  // Top Performing Post Spotlight
  let topPost = null;
  let maxRate = -1;
  posts.forEach((p) => {
    const rate = getEngagementRate(p);
    if (rate > maxRate) {
      maxRate = rate;
      topPost = p;
    }
  });

  if (topPost) {
    spotlightSection.classList.remove("hidden");
    const delta = maxRate - avgRate;
    spotlightTitle.textContent = topPost.name;
    spotlightDelta.textContent = `${delta >= 0 ? "+" : ""}${delta.toFixed(2)}% vs avg`;
    spotlightLikes.textContent = formatNumber(topPost.likes);
    spotlightComments.textContent = formatNumber(topPost.comments);
    spotlightShares.textContent = formatNumber(topPost.shares);
    spotlightInteractions.textContent = formatNumber(getInteractions(topPost));
    spotlightReach.textContent = formatNumber(topPost.reach);
    spotlightRate.textContent = formatRate(maxRate);
  } else {
    spotlightSection.classList.add("hidden");
  }

  // Filter & Sort Table
  const query = searchInput.value.trim().toLowerCase();
  const sortMode = sortSelect.value;

  const filtered = posts.filter((p) => p.name.toLowerCase().includes(query));
  filtered.sort((a, b) => {
    switch (sortMode) {
      case "rate-asc":
        return getEngagementRate(a) - getEngagementRate(b);
      case "reach-desc":
        return b.reach - a.reach;
      case "interactions-desc":
        return getInteractions(b) - getInteractions(a);
      case "name-asc":
        return a.name.localeCompare(b.name);
      case "rate-desc":
      default:
        return getEngagementRate(b) - getEngagementRate(a);
    }
  });

  postsTableBody.innerHTML = "";
  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }
  emptyState.classList.add("hidden");

  filtered.forEach((post) => {
    const interactions = getInteractions(post);
    const rate = getEngagementRate(post);
    const barWidth = maxRate > 0 ? Math.min(100, (rate / maxRate) * 100) : 0;
    const isTop = topPost && post.id === topPost.id;

    const tr = document.createElement("tr");
    if (isTop) tr.classList.add("is-top-post");

    tr.innerHTML = `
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
          <span class="rate-badge">${formatRate(rate)}</span>
        </div>
      </td>
      <td class="action-col">
        <button type="button" class="btn-delete" data-id="${post.id}">Delete</button>
      </td>
    `;

    tr.querySelector(".btn-delete").addEventListener("click", () => {
      const index = posts.findIndex((item) => item.id === post.id);
      if (index !== -1) {
        lastDeleted = { post: posts[index], index };
        posts.splice(index, 1);
        savePosts();
        render();
        showToast(`Deleted "${post.name}"`, { canUndo: true });
      }
    });

    postsTableBody.appendChild(tr);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Initial render
initTheme();
updateLivePreview();
render();