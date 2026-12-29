# LaundryLoop

LaundryLoop is a web app prototype for a shared hostel laundry room. It gives residents one place to check machine availability, join a queue, and report problems. Facility administrators can review requests and reports and manage machine maintenance.

## Run locally

Requires Git, npm, and Node.js 22.12 or later. Local builds need no environment variables. Using the live app requires internet access and an account on the existing LaundryLoop Supabase project.

```sh
git clone https://github.com/nithyareddy2278-spec/LaundryLoop.git
cd LaundryLoop
npm ci
npm run dev
```

If you received the project as a ZIP, extract it, open a terminal in the folder containing `package.json`, and start at `npm ci`. Open [http://localhost:5173](http://localhost:5173) or the URL printed by Vite. Use the same hostname and port across visits to keep your sign-in session. If macOS offloads project files from an iCloud-synced Desktop, keep the checkout downloaded or use a local folder outside iCloud.

## Try the app

Open the homepage and choose **Student Portal** or **Admin Portal**. The student portal also lets you create an account with a personal or college email. Registration defaults the roll number to 1234, and students can edit it. Supabase Auth assigns each account its own ID. The Supabase profile determines which dashboard opens. If email verification is enabled, confirm the account before signing in.

| Portal | What to try |
| --- | --- |
| Student | View live machines, submit or cancel a queue request, check laundry status, and report a machine issue. |
| Admin | Review live machine and queue status, mark machines broken or fixed, and view reports permitted by the database. |

Start and confirm collection through the assigned machine’s live page, such as `/machine/1`. For a two-device demo, use two test student accounts on the same deployment and check the queue from each device. Provide judges with a working test account before judging, especially if email confirmation is enabled.

## Data and demo scope

The live homepage and both dashboards use the same Supabase project. The scheduler and machine actions use that project’s existing RPCs. The app does not use browser-local demo data as a live queue or inventory. The browser may retain the Supabase sign-in session.

The LaundryLoop registration and reset forms require at least eight characters and matching confirmation. Supabase’s existing six-character minimum remains unchanged, so valid older passwords still work at login. Persistent notification history, a student roster, facility settings, and capacity or report-status editing require verified database support. Machine suggestions require capacity data and show unknown queue estimates when per-machine counts are unavailable.

## Production build

### Machine management database update

Apply [the machine management migration](docs/migrations/001_machine_management.sql)
in the LaundryLoop Supabase SQL Editor before using the add and remove controls.
Removal retires the machine and preserves its historical records. Active
reservations, washes and collections must finish first.

```sh
npm run build
npm run preview
```

The build runs TypeScript checks for the app and Vite configuration, then writes the production bundle to `dist/`. Open the URL printed by the preview command. For static hosting, configure a fallback to `index.html` so direct links such as `/availability` work with React Router.

## Install on a phone

Open the production site over HTTPS. Use the browser’s install or **Add to Home Screen** option. The installed app opens in its own window. To check installation locally, use the production preview URL on localhost. The service worker caches only eligible, versioned JavaScript and CSS assets. Page navigation, machine data, and API requests still require a connection.

The left-side student navigation lists **Home**, **My Laundry**, **Notifications**, **Report Issue**, and **Profile**. The notification bell shows current queue or wash updates. Tap any machine on Home for details and issue reporting.

## Technology and project structure

LaundryLoop uses React, TypeScript, Vite, React Router, Tailwind CSS, and Lucide icons.

| Path | Contents |
| --- | --- |
| `src/App.tsx` | Routing and role-specific layouts |
| `src/pages/` | Public, authentication, student, and administrator views |
| `src/components/` | Shared layouts, machine cards, and status labels |
| `src/context/AppContext.tsx` | Shared dashboard session, live data, and laundry actions |
| `src/services/` | Shared Supabase client and dashboard data mapping |
| `src/types/` and `src/styles/` | Data models and shared styling |
