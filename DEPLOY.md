# Deploying VJ Labs on rydelabs.xyz

rydelabs.xyz is cPanel hosting with **Apache + Phusion Passenger**. That's the same setup Amatya
(`rydelabs.xyz/amatya`) runs on. In cPanel it appears as **Setup Node.js App**.

## 0. The domain

You have already created the domain in cPanel. Below, **`your-domain`** means that domain.

> It must be a whole domain or subdomain, not a sub-folder like `rydelabs.xyz/vj`. The site uses
> root paths such as `/css/…` and `/microtools/…`.

## 1. Upload the code

1. In cPanel, open **File Manager** and go to **`/home/<cpanel-user>/vjlabs_app`**. Create the folder if it
   doesn’t exist yet. It must not be inside `public_html`.
2. Click **Upload** and upload `vjlabs-deploy.zip`.
3. Right-click the zip and choose **Extract**, into `/home/<cpanel-user>/vjlabs_app`. You should now see
   `app.cjs`, `server.js`, `package.json`, `public/`, `config/`, `apps/` and `scripts/` **directly** inside
   `vjlabs_app/`, not inside an extra sub-folder.
4. Delete the zip.

> The folder name must match the **Application root** in step 2 exactly.

## 2. Create the Node.js app

cPanel → **Software → Setup Node.js App → Create Application**

| Field | Value |
| --- | --- |
| Node.js version | **20** or newer (the newest offered is fine) |
| Application mode | **Production** |
| Application root | `vjlabs_app` (cPanel shows it as `/home/<cpanel-user>/vjlabs_app`) |
| Application URL | the domain you created (choose it from the dropdown) |
| Application startup file | **`app.cjs`** |

Under **Environment variables**, click **Add variable** for each of these:

| Name | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `APP_URL` | `https://vjlabs.xyz` (used in the links inside emails) |
| `DB_NAME` | `<cpanel-user>_vjlabs` |
| `DB_USER` | the database user exactly as cPanel shows it (e.g. `<cpanel-user>_vjlabs-admin`) |
| `DB_PASSWORD` | that database user's password |
| `SMTP_HOST` | the **server's own name** from Connect Devices (e.g. `cpanelNN.yourhost.com`). Don't use `mail.vjlabs.xyz`: its certificate is for the host's name, so the connection is refused |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | `hello@vjlabs.xyz` |
| `SMTP_PASS` | the password of the hello@vjlabs.xyz mailbox |
| `SUPERADMIN_EMAIL` | your own email address (where approval requests go) |

Click **Create**.

Then, on the same page, click **Run NPM Install**. It installs Express, the MySQL driver and the
email library. It takes about a minute.

**Where to find the email settings:** cPanel → **Email → Email Accounts** → `hello@vjlabs.xyz` →
**Connect Devices**. Under "Secure SSL/TLS Settings", copy the **Outgoing Server** name for
`SMTP_HOST` (often `mail.vjlabs.xyz`, or the server's own name) and its port (usually 465).

**Database permissions:** cPanel → **Databases → MySQL Databases** → "Add User To Database". Pick the
user and `<cpanel-user>_vjlabs`, tick **ALL PRIVILEGES** and save. The app creates its `users` table
by itself the first time it starts.

**Check it before going further:** in Setup Node.js App, under **Run JS script**, run `check`. The
result is also saved in `vjlabs_app/data/check.log`. You want to see `Database OK` and `SMTP OK`.

> Passwords live only in these environment variables, never in the code or the zip.

> `SESSION_SECRET` is optional. If you don't set it, the app creates one in `data/.secret` the first
> time it starts and keeps using it.

## 3. Turn on HTTPS (required)

In production, sign-in cookies only work over **HTTPS**. Without it, sign-in looks like it works but
you stay signed out.

cPanel → **Security → SSL/TLS Status** → tick your domain → **Run AutoSSL**. It can take a few
minutes.

## 4. Create the superadmin login

The zip contains **no accounts**, because local test data isn't shipped. Accounts are stored in the
MySQL `users` table. Create the superadmin with one of these options. The superadmin never needs
email verification or approval.

**Option A: random password (no typing secrets anywhere)**

1. In Setup Node.js App, find **Run JS script**, choose `create-admin`, and click **Run**.
2. In File Manager, open `vjlabs_app/data/superadmin-credentials.txt`. It contains the username
   (`superadmin`) and a generated password.
3. Sign in, then **delete that file**.

**Option B: your own password (easiest, cPanel only)**

1. In Setup Node.js App, add an environment variable `SUPERADMIN_PASSWORD` with the password you
   want, then click **Save**.
2. Click **Restart** and open the site once. The app creates (or resets) the `superadmin` login
   with that password.
3. Sign in with username `superadmin`. You can then remove the variable, or keep it: it only resets the
   password if it changes.

Running `create-admin` again later resets the superadmin password the same way.

## 5. Restart and test

Click **Restart** on the app. Then open `https://your-domain` and check:

- The home page, Books, Idea2PoC, Games and Blogs load.
- `/microtools/` shows the tools while you're signed out, and each tool asks you to sign in.
- Sign in as `superadmin`. The **Admin** tool appears.
- Sign up with another email address. Straight away, that address gets a **verification email** from
  hello@vjlabs.xyz, and the `SUPERADMIN_EMAIL` address gets an **approval email** with Approve and
  Reject buttons and the tools they asked for. The confirmation page lets you tick exactly which tools
  they get. After you approve, the new user gets a "You're in" email listing their tools.
- In **Admin**, click a tool chip under any user to give or take away that tool. It takes effect
  immediately. Users see tools they don't have as **Request access**, which emails you.
- In **Links**, create a short link, then open `https://vjlabs.xyz/aka/<name>` in a private window.

## Updating later

1. Make a new zip, then upload it and **Extract** it into `vjlabs_app/`. Overwrite the files, but **never
   delete the `data/` folder**: it holds every contact, link and draft (accounts are in MySQL).
2. If `package.json` changed, click **Run NPM Install**.
3. Click **Restart**.

## Backups

Download `vjlabs_app/data/` now and then (File Manager → compress → download). It holds contacts,
links and drafts. Back up the MySQL database from cPanel → **phpMyAdmin** → `<cpanel-user>_vjlabs` →
**Export**.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Sign-in "works" but you're still signed out | Clear the site's cookies and try again. Sign-in works on both http and https; once HTTPS works, turn on Force HTTPS Redirect. |
| "Incomplete response" / 503 | Open `vjlabs_app/stderr.log` in File Manager to read the error. It's often a missing **Run NPM Install**. |
| Changes don't show | Click **Restart** in Setup Node.js App. |
| Blogs show the fallback list | The host may block outgoing requests to Medium. The page still works, using the fallback posts in `config/blogs.json`. |
| Want your local accounts too | Upload your local `data/users.json` into `vjlabs_app/data/` **before the first start**. If the `users` table is empty, the app imports it automatically. |
| `Database FAILED` in check.log | Check `DB_USER` / `DB_PASSWORD`, and that the user was added to the database with ALL PRIVILEGES. |
| `Email FAILED` in check.log | Check `SMTP_HOST` / `SMTP_PASS`. While vjlabs.xyz is new, `mail.vjlabs.xyz` may not resolve yet, so use the server name from Connect Devices. |
| No email arrives | Look in spam first. Then run `check`. If `SMTP_PASS` is missing, emails are only saved in `data/outbox/`. |
| `lastEmail` shows a certificate error (`ERR_TLS_CERT_ALTNAME_INVALID`, `self-signed`) | The mail server's certificate is for another name. Add `SMTP_ALLOW_SELF_SIGNED` = `1`, or use the server name from Connect Devices as `SMTP_HOST`. |
| Check what's missing | Open `https://vjlabs.xyz/api/health`. `missingSettings` lists environment variable names that aren't set, and `lastEmail` shows the last email result. |
