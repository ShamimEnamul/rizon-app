# Rizon App (React Native)

Mobile app (iOS + Android) with email link authentication, one-time onboarding bottom sheets, feedback submission, and store redirect.

## Features

- **Email link auth**: Enter email → receive login link → open link (deep link) → authenticated session. Auth state persists across app restarts.
- **Onboarding**: After first login, a 3-step bottom sheet flow runs once per user per device (welcome → feedback → store).
- **Feedback**: User types feedback in the second sheet; "Send feedback" submits to the backend, disables the button while submitting, handles errors with retry without losing input, and closes the sheet only after success.
- **Store redirect**: Third sheet has an image placeholder and a button that opens the App Store (iOS) or Google Play (Android).

## Docs

- **[What happens when you click the deep link](docs/DEEPLINK_FLOW.md)** – step-by-step flow in plain language (no React Native assumed).

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. (iOS) Install pods:

   ```bash
   cd ios && bundle install && bundle exec pod install && cd ..
   ```

3. Start the backend (rizon-api) so the app can call the API, e.g. `http://localhost:8080`. For Android emulator use `http://10.0.2.2:8080` (see `src/config.ts`).

4. Configure backend deep link: set `AUTH_DEEPLINK_URL=rizon://auth/callback` (or your app’s scheme) in the API `.env` so magic link emails redirect to the app.

## Run

- **iOS**: `npm run ios` or `npx react-native run-ios`
- **Android**: `npm run android` or `npx react-native run-android`
- **Metro**: `npm start`

### Android: Java 17 required

Gradle 9 requires **JVM 17 or later**. If you see `Gradle requires JVM 17 or later. Your build is currently configured to use JVM 11`:

1. **Use JDK 17+ for this terminal session** (macOS with multiple Java versions):
   ```bash
   export JAVA_HOME=$(/usr/libexec/java_home -v 17)
   npm run android
   ```
   If you don’t have Java 17, install it (e.g. `brew install openjdk@17`) then run the `export` above.

2. **Or** set `JAVA_HOME` to your JDK 17 install path (e.g. `export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home`).

## Deep linking

- **Scheme**: `rizon` (e.g. `rizon://auth/callback?code=xxx`).
- iOS: URL scheme is set in `ios/RizonApp/Info.plist` (`CFBundleURLTypes`).
- Android: Intent filter is set in `android/app/src/main/AndroidManifest.xml` for `rizon://auth/callback`.

## API (rizon-api)

- `POST v1/auth/request-link` — body `{ "email": "..." }`
- `GET auth/verify?token=...` — redirects to `rizon://auth/callback?code=...`
- `POST v1/auth/token` — body `{ "code": "..." }` → returns JWT and user
- `GET auth/me` — Bearer JWT → current user
- `POST feedback` — Bearer JWT, body `{ "text": "..." }` → stores feedback and triggers Slack (mock)
