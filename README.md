# LaundryLoop

LaundryLoop is a web app prototype for a shared hostel laundry room. It gives residents one place to check machine availability, join a queue, and report problems. Facility administrators can review requests and reports and update the demo facility.

## Run locally

Requires Git, npm, and Node.js 22.12 or later. No environment variables, credentials, or external services are required.

```sh
git clone https://github.com/nithyareddy2278-spec/LaundryLoop.git
cd LaundryLoop
npm ci
npm run dev
```

If you received the project as a ZIP, extract it, open a terminal in the folder containing `package.json`, and start at `npm ci`. Open [http://localhost:5173](http://localhost:5173) or the URL printed by Vite. Use the same hostname and port across visits because browser storage is tied to the site address. If macOS offloads project files from an iCloud-synced Desktop, keep the checkout downloaded or use a local folder outside iCloud.

## Try the app

The first screen is student registration. Fill in the form to open the student dashboard. Use **Log in** to choose a portal.

| Portal | What to try |
| --- | --- |
| Student | Open your local profile or use the sample profile. View machines, submit or cancel a queue request, mark notifications as read, and report a machine issue. |
| Admin | Change machine status or capacity, review the queue and issue reports, browse the sample student roster, and save facility settings. |

To see shared data, join the queue or submit an issue as a student. Sign out, select **Log in**, and open the admin portal. Look for the request under **Queue Management** or the issue under **Reports & Maintenance**. The public machine list is also available at `/availability`.

## Data and demo scope

The demo starts with six sample machines at Maple Hall. The app saves its demo session, facility, machines, queue, notifications, and issue reports in the current browser's local storage. Changes are shared between roles in that browser. Clear site data for the same localhost address and reload to restore the sample data.

Registration saves one student profile in the current browser. Portal selection is for local demonstration and has no credential checks or server-side access controls. Wash progress, history, allocation estimates, and portions of the student roster and reporting screens use sample data. The prototype has no backend, automatic machine allocation, hardware integration, or external notification delivery. Use sample details when trying the forms.

## Production build

```sh
npm run build
npm run preview
```

The build runs TypeScript checks for the app and Vite configuration, then writes the production bundle to `dist/`. Open the URL printed by the preview command. For static hosting, configure a fallback to `index.html` so direct links such as `/availability` work with React Router.

## Technology and project structure

LaundryLoop uses React, TypeScript, Vite, React Router, Tailwind CSS, and Lucide icons.

| Path | Contents |
| --- | --- |
| `src/App.tsx` | Routing and role-specific layouts |
| `src/pages/` | Public, authentication, student, and administrator views |
| `src/components/` | Shared layouts, machine cards, and status labels |
| `src/context/AppContext.tsx` | Shared demo state and laundry actions |
| `src/services/storage.ts` | Browser storage |
| `src/data/mockData.ts` | Sample facility, users, machines, queue, and reports |
| `src/types/` and `src/styles/` | Data models and shared styling |
