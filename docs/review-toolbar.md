# Review toolbar (maintainer)

Agentation adds a toolbar to the page. Reviewers click an element, type a note, and the note arrives with the element's source file and line. The toolbar appears only in local dev and on previews built from the `review` branch. Production builds of `main` contain no toolbar and no source stamps.

## How it is wired

- `next.config.ts` runs `agentation/source-loader` on `*.tsx` when `NODE_ENV !== 'production'` or `VERCEL_GIT_COMMIT_REF === 'review'`. It stamps `data-agentation-source="file:line:col"` on each lowercase JSX tag.
- `app/layout.tsx` renders `components/dev/ReviewToolbar.tsx` under the same conditions.
- The package is vendored in `vendor/` (see `vendor/README.md`).

## Local dev

1. Start the note server on port 4747. Upstream's is `npx -y agentation-mcp server`. The maintainer uses the build in the private repo's `mcp/` directory instead.
2. Register it with Claude Code, for example `claude mcp add agentation -- npx -y agentation-mcp server` (or point the command at the private build). Register it in your own user config. Do not add a `.mcp.json` to this repo, because every volunteer would get it.
3. Run `bun run dev`. The toolbar sends notes to `http://localhost:4747`.

## Review previews (staff)

1. Host the note server and set `NEXT_PUBLIC_AGENTATION_URL` on the Vercel project for the Preview environment. It is not set yet, so the toolbar renders nothing on previews until it is.
2. Give each staff member a token. They open the `review` preview once with `?review=<their token>`. The page stores the token in `localStorage` and removes it from the address bar. Notes go to `${NEXT_PUBLIC_AGENTATION_URL}/r/<token>`.
3. With no token or no base URL, nothing renders.

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_AGENTATION_URL` | Vercel Preview | Base URL of the hosted note server |
| `VERCEL_GIT_COMMIT_REF` | set by Vercel | `review` turns on stamps and toolbar |
