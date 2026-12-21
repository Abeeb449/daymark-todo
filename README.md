# Daymark — Private To-do Lists

A responsive to-do list app with email/password accounts. Each signed-in user can create, rename and delete lists; add, edit, complete and delete items; filter items; and see open-item counts. Data is stored in Supabase Postgres and protected by Row Level Security (RLS).

## Stack

- React + Vite
- Supabase Auth (email/password and persistent sessions)
- Supabase Postgres with RLS policies
- Vercel for static HTTPS hosting

## 1. Create the database and authentication project

1. Create a project at [supabase.com](https://supabase.com/).
2. Open **SQL Editor → New query** in the Supabase dashboard.
3. Open `supabase/schema.sql` from this repository, paste the complete contents into the SQL Editor, and run it.
4. In **Authentication → Providers → Email**, make sure Email is enabled. Set the minimum password length to **8 characters** in the Auth password/security settings.
5. For a smooth hackathon judging experience, turn **Confirm email** off so a judge can register and immediately use the app without depending on email delivery. If you keep confirmation enabled, configure email delivery/SMTP and the production redirect URL in Supabase.
6. In **Authentication → URL Configuration**, set the Site URL to your deployed HTTPS URL after deployment. Add your Vercel production and preview URLs to the allowed redirect URLs if you use email confirmation.
7. In **Project Settings → API**, copy the **Project URL** and the **Publishable key**. The app uses the publishable key in the browser; do not use a `service_role` key or secret key here.

The SQL creates `todo_lists` and `todo_items`, enables RLS, grants access only to authenticated users, and creates ownership policies. List ownership is checked against `auth.uid()`. Item access is checked against the owner of its parent list. This means a user cannot use a modified URL, list ID, or API request to read or change another user's data.

## 2. Run locally

Requirements: Node.js 20.19+ (or a compatible newer release) and npm.

```bash
# 1. Install packages
npm install

# 2. Create your local environment file
# macOS / Linux:
cp .env.example .env.local
# Windows PowerShell:
Copy-Item .env.example .env.local
```

Open `.env.local` and replace the placeholder values:

```dotenv
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

Then start the development server:

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Create an account, create a list, and add a task.

To verify the production bundle locally:

```bash
npm run build
npm run preview
```

The production files are written to `dist/`.

## 3. Deploy to Vercel

1. Push this project to a GitHub repository. Do not commit `.env.local` or any secret keys; `.gitignore` excludes local environment files.
2. Sign in to [Vercel](https://vercel.com/) and choose **Add New → Project**.
3. Import the GitHub repository. Vercel detects Vite automatically. The build command is `npm run build` and the output directory is `dist` (also recorded in `vercel.json`).
4. Before deploying, add these environment variables in the Vercel project settings for **Production** and **Preview**:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = your Supabase Publishable key
5. Deploy. Open the generated `https://...vercel.app` URL and test sign-up and sign-in.
6. Set that HTTPS URL as the Supabase Auth Site URL. Add the exact production URL and any preview URLs to the allowed redirect URLs if email confirmation is enabled.
7. Keep the Vercel project and Supabase project active through the judging period.

A redeploy is required after changing environment variables. The publishable key is designed for browser use; RLS—not secrecy of that key—protects the database. Never put a Supabase `service_role` key, database password, or other secret in a `VITE_` variable.

## 4. Judge / acceptance test checklist

Use two different email addresses (User A and User B), and preferably a second browser or private window for User B.

- [ ] User A can sign up with an email and password.
- [ ] User A remains signed in after refreshing the page.
- [ ] User A can create, rename and delete a list (delete asks for confirmation).
- [ ] User A can add, edit, complete, reopen and delete tasks.
- [ ] Completed tasks are visibly struck through and marked DONE.
- [ ] The open-item count changes when a task is completed, reopened or deleted.
- [ ] All / Open / Done filters work; Clear completed removes completed tasks after confirmation.
- [ ] User A signs out; the app returns to the sign-in screen.
- [ ] A signed-out visitor cannot access the workspace or list data.
- [ ] User B signs up and sees only User B's lists, not User A's.
- [ ] User A's lists and items are still present after signing in from another browser/device.
- [ ] User B cannot update or delete User A's list or items by changing record IDs in a request. RLS must reject such operations.
- [ ] Wrong credentials and empty fields display useful messages.
- [ ] The app works at both phone and desktop widths and the deployed URL uses HTTPS.

For a quick privacy check, create a list as User A, then sign in as User B in a private window. User B should see an empty workspace. Do not disable RLS to make the app work; fix any SQL or configuration issue instead.

## 5. Repository layout

```text
.
├── public/favicon.svg
├── src/
│   ├── App.jsx          # Auth screens, list/task UI and actions
│   ├── main.jsx         # React entry point
│   ├── styles.css       # Responsive UI styling
│   └── supabase.js      # Browser Supabase client
├── supabase/schema.sql  # Tables, grants and RLS policies
├── .env.example        # Required environment variable names
├── .gitignore
├── index.html
├── package.json
└── vercel.json
```

## Security notes

- Passwords are handled by Supabase Auth; this app does not store plaintext passwords.
- Supabase manages and refreshes the browser session. The default client persists the session across page refreshes.
- Every data table has RLS enabled. Policies limit list access to `auth.uid()` and item access to rows whose parent list belongs to `auth.uid()`.
- Anonymous database privileges are revoked for these tables; authenticated users receive only the CRUD privileges used by the app.
- Only the Supabase Project URL and Publishable key belong in frontend environment variables. A publishable key is not an authorization bypass: database access remains subject to the signed-in user's JWT and RLS policies.
- All production traffic is served through Vercel HTTPS.

## Scope

The required hackathon functionality is implemented. Optional extras included are All / Open / Done filters and Clear completed. Due dates, drag-and-drop ordering, social login, shared lists and password reset are intentionally not included so the required features remain the priority.
