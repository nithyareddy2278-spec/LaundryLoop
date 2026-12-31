# LaundryLoop

LaundryLoop is a web app for shared hostel washing machines. Students can see machine status, join a queue and report problems, without repeatedly walking to the laundry room. Admins can manage machines and view the queue and reports.

**Live app:** https://laundry-loop-tau.vercel.app/

## The problem

Students often check the machines again and again to find a free one. Clothes left uncollected keep machines occupied. WhatsApp messages do not hold a turn, so several students can arrive at the same time, especially on weekends.

## Features

**Students**
- See machine status
- Join the queue with up to three free times and a wash duration
- Scan the machine's QR code to start a wash and to confirm collection
- View the wash timer, queue position and wash history in My Laundry
- Get in-app notifications
- Report a problem with a machine

**Admins**
- Add, remove, mark broken or free a machine
- View active queue requests and student reports

## How the queue works

The queue logic is in the `tick()` function in `docs/migrations/002_free_time_slots.sql`. It runs every minute and whenever someone joins, leaves, starts or collects.

1. It marks a turn as missed if the wash was not started within 10 minutes, and expires requests where none of the free times can fit the wash any more.
2. For each free machine, it looks at waiting students who are free now.
3. It checks them in order of whose last free time ends soonest, then who joined first.
4. A student is picked only if everyone who joined before them can still wash in one of their free times. To check this, it works out when each working machine will next be free.

Example: Student C joins with 4:25-5:20, then Student B joins with 4:25-5:15, both for 30 minutes. At 4:25, B is picked first because B's time ends sooner, and C can still finish in time. If another machine is free, C gets it at once.

A student can offer up to three free times, and any of them can be used.

A student can have only one active request, and a machine can be assigned to only one student at a time.

## Tech stack

- **Frontend:** React, TypeScript, Vite, React Router, Tailwind CSS, Lucide icons
- **Backend:** Supabase (authentication, PostgreSQL, database functions, pg_cron)
- **Hosting:** Vercel (frontend), Supabase (backend and database)

## Run locally

You need Git, npm and Node.js 22.12 or later.

```sh
git clone https://github.com/nithyareddy2278-spec/LaundryLoop.git
cd LaundryLoop
npm ci
npm run dev
```

Open the URL printed by Vite. The app connects to our existing Supabase project, so no environment variables are needed.

To build for production:

```sh
npm run build
npm run preview
```

## Database setup

This is only needed if you use your own Supabase project.

1. Run `docs/schema.sql` in the Supabase SQL Editor.
2. Run the files in `docs/migrations` in order: `001`, `002`, `003`.
3. Replace the project URL and publishable key in `src/services/supabase.ts`.
4. To make an account an admin, set `is_admin` to `true` in its row in the `profiles` table.

## Demo logins

These accounts are for demo and judging only.

| Portal | Email | Password |
| --- | --- | --- |
| Student A | studenta@gmail.com | `Laundry@123` |
| Student B | studentb@gmail.com | `Laundry@123` |
| Student C | studentc@gmail.com | `Laundry@123` |
| Student D | studentd@gmail.com | `Laundry@123` |
| Student E | studente@gmail.com | `Laundry@123` |
| Admin | laundryloop.hackathon.admin@example.com (filled in by default) | `OliveSpin@2684` |

## Try the app

1. Open the live app and choose **Student Portal**.
2. Log in with a demo account, or create one using sample details.
3. Join the queue with a free time that is long enough for your wash.
4. When a machine is assigned, scan its QR code and start the wash.
5. After the wash ends, scan the code again to confirm collection.

A machine's page can also be opened directly, for example `/machine/1`.

## Limitations

- Notifications appear inside the app only. There are no push notifications.
- The app relies on students entering the correct wash time and confirming collection.
- A connection is needed for live machine data.

## AI tools used

- Codex was used for UI/UX changes and helped with the backend.
- Claude was used to help draft the documentation and this README, to write the start wash fix in migration `003`, and to voice over the demo video.

## Credits

Built with the open-source libraries listed under Tech stack and in `package.json`.
