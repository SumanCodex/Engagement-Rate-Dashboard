# EngageTrack — Engagement Rate Dashboard

A lightweight, minimal social media analytics dashboard that calculates post engagement rates and automatically spotlights your top-performing post. Built with pure HTML, CSS, and vanilla JavaScript.

## ✨ Features

- **Top Performing Post Spotlight:** Automatically highlights your highest-engagement post with a breakdown of likes, comments, shares, interactions, reach, and how it compares to your average.
- **Live Engagement Calculator:** Add new posts and preview total interactions and estimated engagement rate in real time before saving.
- **Balanced KPI Overview:** Tracks Total Posts, Average Engagement Rate, and Total Reach at a glance.
- **CSV Import & Export:** Bulk import posts from a CSV file (with a downloadable sample template) or export your current table to CSV.
- **Search & Sort:** Quickly filter posts by name and sort by engagement rate, reach, interactions, or alphabetically.
- **Dark Mode Support:** Includes a persistent light/dark theme toggle in the header.
- **Local Persistence & Undo:** All data is saved automatically in your browser's `localStorage`, and deleted posts can be restored via an inline Undo toast notification.

## 📐 Engagement Rate Formula

EngageTrack calculates engagement rate using the standard reach-based formula:

$$\text{Engagement Rate (\%)} = \left( \frac{\text{Likes} + \text{Comments} + \text{Shares}}{\text{Reach}} \right) \times 100$$

## 🗂️ Project Structure

```text
engagetrack/
├── example.csv  # Sample CSV file with required structure
├── index.html   # Page structure and dashboard layout
├── styles.css   # Styling, responsive grid, and light/dark theme tokens
└── script.js    # Calculations, CSV handling, search/sort, and localStorage
```

## 🚀 How to Run

1. Place `index.html`, `styles.css`, and `script.js` in the same folder.
2. Double-click `index.html` (or open it with a live server) in any modern web browser.
3. Start adding posts manually or upload a CSV file to analyze your data.

## 📄 Required CSV Format

When importing a CSV file, keep the header row and columns in this exact order:

```csv
Post Name,Likes,Comments,Shares,Reach
Spring Launch,1200,80,100,18000
Behind the Scenes,900,50,70,12000
```

- Numeric fields (`Likes`, `Comments`, `Shares`, `Reach`) must be whole numbers.
- `Reach` must be greater than `0`.

## 📝 License

EngageTrack © 2026. All records are stored locally in your browser.
