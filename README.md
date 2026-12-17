# EngageTrack
Social media engagement analytics dashboard (frontend only, mock data).

## Run
Requires Node.js 18 or newer.

    npm install
    npm run dev       # development server
    npm run build     # production build in dist/
    npm run preview   # serve the build

## Where to add your logic
- `src/modules/logic.js`: engagement rate formula and summary stats
- `src/modules/data.js`: mock data (replace with real data)
- `src/main.js`: state, save and delete (see `INTEGRATION POINT` comments)

Until you add a formula, new posts and posts with edited numbers show "Pending".
Changes reset on page reload, because there is no storage.
