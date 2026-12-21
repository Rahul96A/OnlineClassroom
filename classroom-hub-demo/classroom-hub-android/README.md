# Classroom Hub Android demo

An offline-capable local demo APK for the coaching classroom product specification.

## Included in the demo

- Switchable student and teacher views.
- Home, Learn, Tests, Store, and Profile tabs.
- Local sample lessons and a one-question practice flow.
- Saved offline-item markers and role choice persisted on the device.
- Teacher file picker attachment stored as a local document reference.
- Fee, app-plan, and shop checkout previews that clearly do not process money.

## Not connected yet

Real teacher-to-student publishing, video hosting, multi-device sync, authenticated accounts, payment processing, order fulfilment, and institute administration need a backend and provider credentials. The APK is a functional product demo, not a production service.

## Build

Open this folder in Android Studio, or run `gradle :app:assembleDebug` with JDK 17 and Android SDK Platform 37 installed. The APK is written to `app/build/outputs/apk/debug/app-debug.apk`.
