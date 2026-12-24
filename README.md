# Shebaloy frontend

The website of Shebaloy, a hospital management system: a public website, a staff dashboard (admin, doctor, reception, laboratory) and a patient portal.

Next.js 16, React 19, Tailwind CSS 4, shadcn components on Base UI, TanStack Query.

## Run it

1. Start `shebaloy-backend` first (port 5100). `npm run dev:demo` there needs no database and prints sample logins.
2. `npm install`
3. `npm run dev`, then open http://localhost:3100

The backend address is `BACKEND_URL` in `.env.local` (see `.env.example`). The browser only talks to this site, which passes `/api/v1` on to the backend, so the login cookie stays first-party.

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/app` | Routes. Each `page.tsx` only sets the title and shows one segment |
| `src/app/segments` | The screens, one folder per area |
| `src/app/(site)` | The public website. Made on the server from `src/lib/site.ts`, a change shows within a minute |
| `src/content` | Fixed texts of the website: questions, facilities, privacy, terms, patient rights |
| `src/apiservice` | One file per backend module. Screens never call axios themselves |
| `src/components` | Shared parts: forms, tables, charts, layout |
| `src/lib` | Formats, options and the two menus |
| `components/ui` | shadcn components |

- `src/lib/dashboard-navigation.ts` decides both the staff menu and who may open a page. The backend checks every request again.
- Forms are lists of fields given to `RecordForm`. Money is typed in taka and sent in paisa.
- Bills and prescriptions become PDFs in the browser (`src/lib/pdf`).
- The hospital writes its name, logo, story, hours and facilities under Settings. Empty parts are left out of the website.
- Dates are `YYYY-MM-DD` in Bangladesh time.

## Check it

`npm run typecheck`, `npm run lint`, `npm run build`
