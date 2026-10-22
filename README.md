# Screenshot Match

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/73fd1149-a995-488d-ac24-420a6d50e6ca).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Phase 2 — Supabase

Paste `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` into `.env`, then `npm install && npm run dev`.

- `.env.example` is committed with empty placeholders; `.env` is gitignored — filling it is the only manual step.
- All company data is read from a single table, `public.company_json` (`short_json` for cards, `full_json` for the 22 intelligence sections). No other company tables are queried.
- Skill cards and 10-level roadmaps are assembled from `public.company_skill_levels`, `public.skill_set_master`, `public.proficiency_levels`, and `public.skill_set_topics`.
- Access is read-only via the anon key; there is no auth or login anywhere in the app.
- `src/data/seedCompanies.ts` and `src/data/skillTopics.ts` are kept as a documented Phase 1 fallback only — the live render path no longer imports them.
