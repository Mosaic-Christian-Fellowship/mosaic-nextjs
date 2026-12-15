# Review toolbar (maintainer)

Agentation adds a toolbar to the page. Reviewers click an element, type a note, and the note arrives with the element's source file and line. The toolbar appears in local dev, on previews built from the `review` branch, and on production while `AGENTATION_PRODUCTION=1` is set. Without that variable, production builds of `main` contain no toolbar and no source stamps.

> **Before the custom domain goes live, turn the toolbar off in production.** Remove `AGENTATION_PRODUCTION` from the Vercel project's Production environment and redeploy. Production is on only while the site lives at `mosaic-nextjs-zeta.vercel.app` and staff review it there.

## How it is wired

- `next.config.ts` decides the toolbar mode: `local` in dev, `review` on `review` branch builds or on production with `AGENTATION_PRODUCTION=1`, otherwise none. With a mode it runs `agentation/source-loader` on `*.tsx`, which stamps `data-agentation-source="file:line:col"` on each lowercase JSX tag.
- `app/layout.tsx` renders `components/dev/ReviewToolbar.tsx` when there is a mode. In `review` mode nothing shows until a reviewer opens the page once with `?review=<token>`, so visitors without a token see nothing and never download the toolbar.
- The package is vendored in `vendor/` (see `vendor/README.md`).

## Local dev

1. Start the note server on port 4747. Upstream's is `npx -y agentation-mcp server`. The maintainer uses the build in the private repo's `mcp/` directory instead.
2. Register it with Claude Code, for example `claude mcp add agentation -- npx -y agentation-mcp server` (or point the command at the private build). Register it in your own user config. Do not add a `.mcp.json` to this repo, because every volunteer would get it.
3. Run `bun run dev`. The toolbar sends notes to `http://localhost:4747`.

## Review previews (staff)

1. The note server is hosted, and `NEXT_PUBLIC_AGENTATION_URL` is set for the `review` preview. The server allows any origin (`AGENTATION_CORS_ORIGINS=*`), which is safe because every request needs a token, so production needs no server change.
2. Give each staff member a token. They open the `review` preview once with `?review=<their token>`. The page stores the token in `localStorage` and removes it from the address bar. Notes go to `${NEXT_PUBLIC_AGENTATION_URL}/r/<token>`.
3. With no token or no base URL, nothing renders.

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_AGENTATION_URL` | Vercel Preview (review) and Production | Base URL of the hosted note server |
| `AGENTATION_PRODUCTION` | Vercel Production | `1` turns the toolbar on in production. Remove before the domain cutover |
| `VERCEL_GIT_COMMIT_REF` | set by Vercel | `review` turns on stamps and toolbar |

## The old feedback widget

The homegrown widget in `components/feedback/` (comments with screenshots as GitHub issues) is off. `FEEDBACK_WIDGET=1` on the review preview turns it back on.
