# Lyrically

Music lyrics finder — a full-stack web app to browse, search, and contribute song lyrics.

## Project Overview

- Web client: React + Vite + Tailwind CSS. Uses @tanstack/react-query and Axios for API calls.
- Backend: Node.js + Express (v5), Sequelize ORM, MySQL database.
- Purpose: browse songs, view lyrics, follow artists, bookmark favorites, and allow users to add songs/lyrics.

## Key Features

- Browse featured songs and charts
- Search by song title or artist
- Song detail with lyrics and artist profile
- Account pages with bookmarks and profile
- Add songs and lyrics (users can type artist names; backend finds or creates artists)
- Admin dashboard for management (if enabled)

## Repo Structure

- `client/` — React frontend (Vite)
- `server/` — Express backend with Sequelize models, services, controllers

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, @tanstack/react-query, Axios
- Backend: Node.js, Express, Sequelize, MySQL
- Dev tools: nodemon (dev), jest (tests)

## Getting Started

Prerequisites

- Node.js (recommended v18+)
- npm
- MySQL server

Clone the repo

```bash
git clone <your-repo-url>
cd Lyrically
```

### Backend (server)

1. Install dependencies

```bash
cd server
npm install
```

2. Create a `.env` file in `server/` (example values):

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=
DB_NAME=lyrically
CLIENT_URL=http://localhost:5173
DB_SYNC_FORCE=false
DB_SYNC_ALTER=false
```

Notes:
- The server will attempt to create the database specified by `DB_NAME` if it does not exist.
- Use `DB_SYNC_FORCE=true` only for development when you want to drop and recreate schemas.

3. Seed sample data (optional):

```bash
npm run seed
```

4. Run the server

```bash
npm run dev   # uses nodemon (if installed)
# or
npm start
```

The backend listens on `http://localhost:3000` by default and mounts API routes under `/api`.

### Frontend (client)

1. Install dependencies

```bash
cd ../client
npm install
```

2. (Optional) Create `.env` in `client/` to override API base URL:

```env
VITE_API_URL=http://localhost:3000/api
```

3. Run dev server

```bash
npm run dev
```

Open the app at `http://localhost:5173` (Vite default).

## Environment Variables Summary

- Backend (`server/.env`)
	- `PORT` — server port (default `3000`)
	- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` — MySQL connection
	- `CLIENT_URL` — allowed CORS origin for the frontend
	- `DB_SYNC_FORCE`, `DB_SYNC_ALTER` — DB sync behavior for Sequelize

- Frontend (`client/.env`)
	- `VITE_API_URL` — base API URL for Axios (e.g. `http://localhost:3000/api`)

## Database & Models (high level)

- Tables include: artists, songs, lyrics, users, bookmarks, playlists, playlist_songs, playlist_shares, recently_viewed, search_history, artist_follows, notifications.
- The server uses Sequelize models under `server/src/models` and synchronizes schemas on startup (respecting `DB_SYNC_*` flags).

## API Quick Reference

- `GET /api/health` — returns server+DB health
- `GET /api/songs` — list songs (params: `limit`, `offset`, `search`, `artist_id`)
- `GET /api/songs/:id` — song detail with `artist` and `lyrics`
- `POST /api/songs` — create song. Accepts either `artist_id` or `artist_name`. Fields: `title`, `artist_name`|`artist_id`, `album`, `release_year`, `duration`, `thumbnail_url`, `is_featured`, `views`, `lyrics_text`, `lyrics_language`.
- `PUT /api/songs/:id` — update song (also accepts `artist_name`)
- `DELETE /api/songs/:id` — delete song
- `GET /api/artists` — list artists
- `GET /api/artists/:id` — artist detail with songs
- Auth & account routes exist under `/api/auth` and `/api/account` (register/login/profile/bookmarks)

Note: Images and uploaded files are served from `/uploads` on the backend. The frontend helper `buildUploadUrl(path)` constructs full image URLs.

## UI: Add Song Flow

- UI exposes an "Add Song" button (Account page) which opens a modal.
- Artist input accepts typed names (with suggestions). If the artist does not exist, the backend creates it automatically when creating the song.
- Lyrics can be pasted into the modal; they are stored under the `lyrics` table and returned with the song detail.

## Development Tips

- Use `VITE_API_URL` to point the client to a remote or local backend.
- If you get `Cannot GET /api/songs` or similar 404s, verify the backend is running on the expected port and `VITE_API_URL` matches it.

## Tests

- Backend tests use Jest (server package.json contains a `test` script). Add and run tests with:

```bash
cd server
npm test
```

## Contributing

- Fork, create a feature branch, add tests, and open a pull request.
- Follow existing code style; backend uses CommonJS modules.

## Known Issues & TODOs

- Consider adding image upload UI (currently thumbnail is URL-only).
- Mobile/responsive tweaks and accessibility improvements.

## License

Add a LICENSE file to declare a license for this repository.

---

If you want a shortened README or an expanded developer guide (deployment, Docker, CI), tell me which sections to expand.
