# What Happens When You Click the Deep Link

This describes the flow in simple terms (no React Native jargon). It matches the **rizon-api** backend.

---

## 1. User requests a magic link

- **API:** `POST http://localhost:8080/api/v1/auth/request-link`
- **Body:** `{ "email": "user@example.com" }`
- **Response:** `{ "data": { "success", "message", "dev_link" }, "message": "Success", "success": true }`
- Backend generates a token, stores it, and **emails** a link like:  
  **https://rizon/verify?email=user@example.com&token=...**

---

## 2. User clicks the link

- The phone opens your app (or the browser; see note at the end).
- The app receives this URL as the “reason it was opened”.

---

## 3. App receives the URL

- **Where:** `useDeepLink` (in `src/hooks/useDeepLink.ts`).
- **How:**  
  - If the app was **closed** and opened by the link: the OS passes the URL when the app starts; we read it with `Linking.getInitialURL()`.  
  - If the app was **already open**: we get the URL from a `Linking` event when the user taps the link again.
- We only care about URLs like: `https://rizon/verify?email=...&token=...`.  
  We take **email** and **token** from the URL. We also have a **device_id** (stored in the app when it was first installed).

---

## 4. Verify token and get JWT (backend)

- **Where:** `authApi.verifyToken()` in `src/api/auth.ts`, called from `useDeepLink`.
- **API:** `POST http://localhost:8080/api/v1/auth/verify`
- **Body:** `{ "token": "...", "email": "...", "device_id": "..." }`  
  (token and email from the link; device_id from app storage.)
- **Backend returns:** `{ "data": { "token": "<JWT>", "user": { "id", "email" }, "first_time_user" }, "message": "Success", "success": true }`
- **We do:** We save the JWT and user in the app and set “logged in” state.  
  So: **link (email + token) + device_id → one API call → JWT + user → user is logged in**.

---

## 5. What the user sees on screen

- **While step 4 is running:**  
  We show a **“Signing you in…”** loading screen (no login form).

- **After step 4 succeeds:**  
  - We show the **main (Home) screen**.  
  - If this is the **first time** this user has finished login on this device, we also show the **onboarding** bottom sheets (welcome → feedback → store).  
  - On later app opens (same user, same device), we skip onboarding and only show Home.

- **If the link was bad or expired:**  
  Step 4 fails; we then show the **login screen** so the user can request a new link.

---

## Summary (one paragraph)

When the user clicks the deep link, the app gets the URL and takes **email** and **token** from it. It sends those plus a stored **device_id** to **POST auth/verify**. The backend returns a **JWT and user**; we save them and the user is logged in. While that happens we show “Signing you in…”; when it succeeds we show the main screen and, once per user per device, the onboarding flow. If anything fails, we show the login screen.

---

## Note: Opening the app from the link

- For the **app** (not the browser) to open when the user taps **https://rizon/auth/verify?email=...&token=...**, the OS must know that this link belongs to your app.
- **Android:** Configure **App Links** for `https://rizon` (and your real domain if different).
- **iOS:** Configure **Universal Links** for your domain.
- If that’s not set up, the link may open in the browser; the app won’t receive the URL until you add the right config.
