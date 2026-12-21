// ------------------------------
// EngageTrack - Main JavaScript
// ------------------------------

// Local storage key
const STORAGE_KEY = "engagetrack_posts";


// ------------------------------
// Sample Posts
// ------------------------------

const SAMPLE_POSTS = [
    {
        id: "sample-1",
        name: "Spring Product Launch",
        likes: 1240,
        comments: 86,
        shares: 142,
        reach: 18500
    },
    {
        id: "sample-2",
        name: "Behind the Scenes",
        likes: 980,
        comments: 64,
        shares: 91,
        reach: 24000
    },
    {
        id: "sample-3",
        name: "Customer Success Story",
        likes: 690,
        comments: 42,
        shares: 73,
        reach: 12800
    },
    {
        id: "sample-4",
        name: "Weekly Tips and Tricks",
        likes: 2150,
        comments: 134,
        shares: 248,
        reach: 42000
    }
];


// ------------------------------
// DOM Elements
// ------------------------------

const elements = {
    totalPosts: document.getElementById("totalPosts"),
    averageRate: document.getElementById("averageRate"),
    totalReach: document.getElementById("totalReach"),
    totalInteractions: document.getElementById("totalInteractions"),

    topPostName: document.getElementById("topPostName"),
    topPostRate: document.getElementById("topPostRate"),
    topPostMeta: document.getElementById("topPostMeta"),

    postForm: document.getElementById("postForm"),
    postName: document.getElementById("postName"),
    likes: document.getElementById("likes"),
    comments: document.getElementById("comments"),
    shares: document.getElementById("shares"),
    reach: document.getElementById("reach"),

    formMessage: document.getElementById("formMessage"),
    tableMessage: document.getElementById("tableMessage"),

    tableBody: document.getElementById("postsTableBody"),
    exportButton: document.getElementById("exportButton")
};


// ------------------------------
// Number Formatting
// ------------------------------

const numberFormatter = new Intl.NumberFormat();

function formatNumber(number) {
    return numberFormatter.format(number);
}

function formatRate(rate) {
    return `${rate.toFixed(2)}%`;
}


// ------------------------------
// Engagement Calculations
// ------------------------------

function calculateInteractions(post) {
    return post.likes + post.comments + post.shares;
}

function calculateEngagementRate(post) {

    // Reach must be greater than zero.
    if (post.reach <= 0) {
        return 0;
    }

    const interactions = calculateInteractions(post);

    return (interactions / post.reach) * 100;
}


// ------------------------------
// Local Storage Functions
// ------------------------------

function cloneSamplePosts() {
    return SAMPLE_POSTS.map(post => ({ ...post }));
}


// Check whether a saved post has valid data.
function isValidPost(post) {

    if (!post || typeof post !== "object") {
        return false;
    }

    return (
        typeof post.id === "string" &&
        typeof post.name === "string" &&
        post.name.trim().length > 0 &&
        Number.isSafeInteger(post.likes) &&
        post.likes >= 0 &&
        Number.isSafeInteger(post.comments) &&
        post.comments >= 0 &&
        Number.isSafeInteger(post.shares) &&
        post.shares >= 0 &&
        Number.isSafeInteger(post.reach) &&
        post.reach > 0
    );
}


// Load records from localStorage.
// Sample posts are inserted only on the first launch.
function loadPosts() {

    try {

        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData === null) {

            const initialPosts = cloneSamplePosts();

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(initialPosts)
            );

            return initialPosts;
        }

        const parsedData = JSON.parse(savedData);

        if (Array.isArray(parsedData)) {
            return parsedData.filter(isValidPost);
        }

        throw new Error("Invalid saved data.");

    } catch (error) {

        console.error("Could not load saved posts:", error);

        const initialPosts = cloneSamplePosts();

        // Try restoring sample data if saved data is invalid.
        savePostsToStorage(initialPosts);

        return initialPosts;
    }
}


// Save records to localStorage.
function savePostsToStorage(posts) {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(posts)
        );

        return true;

    } catch (error) {

        console.error("Could not save posts:", error);

        return false;
    }
}


// ------------------------------
// Application Data
// ------------------------------

let posts = loadPosts();


// ------------------------------
// Message Handling
// ------------------------------

function showMessage(element, message, type = "success") {

    element.textContent = message;

    if (element === elements.formMessage) {
        element.classList.remove("success", "error");

        if (message) {
            element.classList.add(type);
        }
    }
}


// ------------------------------
// Dashboard Rendering
// ------------------------------

function renderDashboard() {

    renderStatistics();

    renderTopPost();

    renderPostsTable();

    // Disable CSV export when there are no records.
    elements.exportButton.disabled = posts.length === 0;
}


// Update the four overview statistics.
function renderStatistics() {

    const totalPosts = posts.length;

    const totalReach = posts.reduce(
        (sum, post) => sum + post.reach,
        0
    );

    const totalInteractions = posts.reduce(
        (sum, post) => sum + calculateInteractions(post),
        0
    );

    // Average engagement rate across all posts.
    const totalRate = posts.reduce(
        (sum, post) => sum + calculateEngagementRate(post),
        0
    );

    const averageRate = totalPosts > 0
        ? totalRate / totalPosts
        : 0;

    elements.totalPosts.textContent = formatNumber(totalPosts);

    elements.averageRate.textContent = formatRate(averageRate);

    elements.totalReach.textContent = formatNumber(totalReach);

    elements.totalInteractions.textContent = formatNumber(totalInteractions);
}


// Find and display the post with the highest engagement rate.
function renderTopPost() {

    if (posts.length === 0) {

        elements.topPostName.textContent = "No posts yet";
        elements.topPostRate.textContent = "--";
        elements.topPostMeta.textContent =
            "Add a post to see your best performer.";

        return;
    }

    const topPost = posts.reduce((best, current) => {

        if (
            calculateEngagementRate(current) >
            calculateEngagementRate(best)
        ) {
            return current;
        }

        return best;

    }, posts[0]);

    const topRate = calculateEngagementRate(topPost);
    const topInteractions = calculateInteractions(topPost);

    elements.topPostName.textContent = topPost.name;

    elements.topPostRate.textContent = formatRate(topRate);

    elements.topPostMeta.textContent =
        `${formatNumber(topInteractions)} interactions · ` +
        `${formatNumber(topPost.reach)} reach`;
}


// ------------------------------
// Table Rendering
// ------------------------------

// Creates a table cell without using HTML strings.
function createCell(row, value) {

    const cell = document.createElement("td");

    cell.textContent = value;

    row.appendChild(cell);

    return cell;
}


// Render all posts inside the table.
function renderPostsTable() {

    elements.tableBody.replaceChildren();

    if (posts.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 8;
        cell.className = "empty-cell";
        cell.textContent =
            "No posts available. Add your first post using the form above.";

        row.appendChild(cell);
        elements.tableBody.appendChild(row);

        return;
    }

    posts.forEach(post => {

        const row = document.createElement("tr");

        const interactions = calculateInteractions(post);
        const engagementRate = calculateEngagementRate(post);

        // Post name
        createCell(row, post.name);

        // Individual statistics
        createCell(row, formatNumber(post.likes));
        createCell(row, formatNumber(post.comments));
        createCell(row, formatNumber(post.shares));
        createCell(row, formatNumber(post.reach));

        // Total interactions
        createCell(row, formatNumber(interactions));

        // Engagement rate
        const rateCell = document.createElement("td");
        const rateBadge = document.createElement("span");

        rateBadge.className = "rate-pill";
        rateBadge.textContent = formatRate(engagementRate);

        rateCell.appendChild(rateBadge);
        row.appendChild(rateCell);

        // Delete button
        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.setAttribute(
            "aria-label",
            `Delete ${post.name}`
        );

        deleteButton.addEventListener("click", () => {
            deletePost(post.id);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        elements.tableBody.appendChild(row);
    });
}


// ------------------------------
// Generate Unique ID
// ------------------------------

function generatePostId() {

    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}


// ------------------------------
// Add New Post
// ------------------------------

function getIntegerValue(input, label, minimum = 0) {

    const rawValue = input.value.trim();
    const value = Number(rawValue);

    if (
        rawValue === "" ||
        !Number.isSafeInteger(value) ||
        value < minimum
    ) {
        throw new Error(
            `${label} must be a whole number of at least ${minimum}.`
        );
    }

    return value;
}


elements.postForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = elements.postName.value.trim();

    try {

        if (name.length === 0) {
            throw new Error("Please enter a post name.");
        }

        if (name.length > 80) {
            throw new Error("Post name cannot exceed 80 characters.");
        }

        const likes = getIntegerValue(elements.likes, "Likes");
        const comments = getIntegerValue(elements.comments, "Comments");
        const shares = getIntegerValue(elements.shares, "Shares");

        // Reach must be at least 1 to avoid division by zero.
        const reach = getIntegerValue(elements.reach, "Reach", 1);

        const newPost = {
            id: generatePostId(),
            name: name,
            likes: likes,
            comments: comments,
            shares: shares,
            reach: reach
        };

        // Add the new post at the beginning of the array.
        posts.unshift(newPost);

        const saved = savePostsToStorage(posts);

        // Update the dashboard.
        renderDashboard();

        // Reset the form.
        elements.postForm.reset();

        showMessage(
            elements.formMessage,
            saved
                ? "Post added successfully!"
                : "Post added, but browser storage is unavailable.",
            saved ? "success" : "error"
        );

        elements.postName.focus();

    } catch (error) {

        showMessage(
            elements.formMessage,
            error.message,
            "error"
        );
    }

});


// ------------------------------
// Delete Post
// ------------------------------

function deletePost(postId) {

    const postToDelete = posts.find(
        post => post.id === postId
    );

    if (!postToDelete) {
        return;
    }

    posts = posts.filter(
        post => post.id !== postId
    );

    const saved = savePostsToStorage(posts);

    renderDashboard();

    showMessage(
        elements.tableMessage,
        saved
            ? `"${postToDelete.name}" was deleted.`
            : "Post deleted, but browser storage is unavailable."
    );
}


// ------------------------------
// CSV Export
// ------------------------------

// Escape CSV values so commas and quotation marks
// inside post names do not break the file.
function escapeCSV(value) {

    const text = String(value);

    return `"${text.replace(/"/g, '""')}"`;
}


function exportCSV() {

    if (posts.length === 0) {
        showMessage(
            elements.tableMessage,
            "There are no posts to export."
        );
        return;
    }

    const headers = [
        "Post Name",
        "Likes",
        "Comments",
        "Shares",
        "Reach",
        "Total Interactions",
        "Engagement Rate (%)"
    ];

    const rows = posts.map(post => {

        return [
            post.name,
            post.likes,
            post.comments,
            post.shares,
            post.reach,
            calculateInteractions(post),
            calculateEngagementRate(post).toFixed(2)
        ];

    });

    const csvContent = [
        headers,
        ...rows
    ]
        .map(row => row.map(escapeCSV).join(","))
        .join("\r\n");

    // BOM helps Excel recognize UTF-8 files correctly.
    const blob = new Blob(
        ["\uFEFF", csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const downloadLink = document.createElement("a");

    downloadLink.href = url;
    downloadLink.download =
        `engagetrack-posts-${new Date().toISOString().slice(0, 10)}.csv`;

    document.body.appendChild(downloadLink);

    downloadLink.click();

    downloadLink.remove();

    // Release the temporary download URL.
    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);

    showMessage(
        elements.tableMessage,
        "CSV exported successfully!"
    );
}


// Export button event listener.
elements.exportButton.addEventListener("click", exportCSV);


// ------------------------------
// Initial Dashboard Load
// ------------------------------

// Display the saved or sample posts on page load.
renderDashboard();