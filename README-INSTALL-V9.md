# Pack 9 — Installable App (PWA)

This pack turns the Cycle 365 website into an **installable app**. After
deploying, anyone can install "Cycle 365" on the shop PC, any Windows PC,
and on Android or iPhone — with its own icon on the desktop / home screen,
opening full-screen like a real app. Same website, same accounts, same
live data. No Play Store, no separate app to maintain.

## What this pack adds

- **App icons** made from your own Cycle 365 logo
  (`public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`,
  and `public/apple-touch-icon.png` for iPhone).
- **Web app manifest** (`src/app/manifest.ts`) — app name "Cycle 365",
  standalone display, brand theme color.
- **Safe service worker** (`public/sw.js`) — speeds up repeat visits and
  shows the homepage when offline. It never caches or touches Supabase
  (login / database) traffic, API routes, or checkout, so data is always
  live.
- **Registration + Apple metadata** (`src/components/PWARegister.tsx`,
  updated `src/app/layout.tsx`) — the service worker registers only in
  production; no banners or pop-ups are added.

No database changes. **No SQL to run.**

## Install — one step at a time

1. Extract this ZIP **over** your project folder (`D:\project\cycle-365-new`),
   replacing files when asked. Your `.env.local` is not in this ZIP, so
   your keys stay safe.
2. In the project Terminal, commit and push:

   ```powershell
   git add .
   ```

   ```powershell
   git commit -m "Pack 9: installable PWA app"
   ```

   ```powershell
   git push
   ```

3. Vercel auto-deploys from the push (1–2 minutes). Nothing else to do —
   no environment variables to add.

## How to install the app after deploy

- **Windows PC (shop PC / your PC):** open https://cycle-365.vercel.app in
  Chrome or Edge → click the **install icon** in the address bar (or menu
  → "Install Cycle 365") → the app appears on the desktop and Start menu.
- **Android phone:** open the site in Chrome → menu (⋮) → **"Install app"**
  (or "Add to Home screen").
- **iPhone:** open the site in Safari → **Share** → **"Add to Home
  Screen"**.

Then log in once with your normal account on each device — the Admin
Panel works exactly like on the website.

## Note

If the install option does not appear immediately, open the live site
once, wait a few seconds, close and reopen the browser tab, then check
the menu again — the browser needs one visit to register the app.
