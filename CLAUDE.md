# Forkcast playground

A tiny guestbook built with Vite + React. A live audience changes it one request at a time, and
each change is built by its own agent in its own sandbox.

How the app works:
- `src/App.jsx` is the whole app. Styles are in `src/index.css`.
- There is no backend. Messages start from `src/messages.json` and new ones are kept in the
  browser's localStorage.
- The build must pass: `npm run build` (vite build). A change that breaks the build fails.

Rules for every change:
- Make the smallest change that fully implements the request.
- Plain React and CSS. Add an npm dependency only if the request truly needs one.
- No backend, no server code, no network calls to other services.
- Keep `base: './'` in `vite.config.js` so the built app works from any path.
- Do not touch `.git`, `.claude`, `.entire` or this file.
- Do not run `git commit` or `git push`.
- Finish in under 10 edits. Do not write tests or docs.
