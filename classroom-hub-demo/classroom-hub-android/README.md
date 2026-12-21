# Classroom Hub Android demo

An offline-capable local demo APK for the coaching classroom product specification.

## Included in the demo

- Local demo login screen with separate student and teacher accounts.
- Switchable student and teacher views.
- Home, Learn, Tests, Store, and Profile tabs.
- Local sample lessons and a one-question practice flow.
- Saved offline-item markers and role choice persisted on the device.
- Teacher file picker attachment stored as a local document reference.
- Fee, app-plan, and shop checkout previews that clearly do not process money.

## Demo login

- Student: `student@classroom.demo` / `learn123`
- Teacher: `teacher@classroom.demo` / `teach123`

These are local demo-only credentials. The login is stored on the device and does not connect to a classroom server. The APK is debug-signed for testing.

## UI preview assets

See the sibling `classroom-hub-demo-assets/` folder for source-matched screen preview renders and an 8-second walkthrough video (AVI), plus a GIF version. The preview images were rendered from the UI design in source because an Android emulator was unavailable for screen capture.

## Not connected yet

Real teacher-to-student publishing, video hosting, multi-device sync, authenticated accounts, payment processing, order fulfilment, and institute administration need a backend and provider credentials. The APK is a functional product demo, not a production service.

## Build

Open this folder in Android Studio, or run `gradle :app:assembleDebug` with JDK 17 and Android SDK Platform 37 installed. The APK is written to `app/build/outputs/apk/debug/app-debug.apk`.
