# Forkcast playground

A tiny guestbook app. A live audience changes it one request at a time, and each change runs in its own sandbox.

Rules for every change:

- Make the smallest change that fully implements the request.
- The app must keep running with `node server.js` and listen on `process.env.PORT` (default 3000).
- Frontend is plain HTML, CSS and JavaScript in `public/`. No build step, no frameworks.
- Add an npm dependency only if the request needs one.
- Do not touch `.git`, `.claude`, `.entire` or this file.
- Do not run `git commit` or `git push`.
- Finish in under 10 edits. Do not write tests or docs.
