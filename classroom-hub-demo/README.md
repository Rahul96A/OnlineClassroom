# Classroom Hub

Android classroom demo for a small coaching institute serving Class 11 and 12 learners preparing for CBSE, Maharashtra State Board, JEE, and NEET.

## Deliverables

- `classroom-hub-demo.apk`: installable debug APK for local testing.
- `coaching-classroom-product-specification.docx`: product requirements, flows, architecture, pricing assumptions, and release decisions.
- `classroom-hub-android/`: Android source project and build instructions.

## Demo behavior

The APK has switchable teacher and student views, sample classes and lessons, a practice question, local offline-save state, and a teacher file picker. Fee, app-plan, and store checkouts are previews; they do not process money or create orders. Publishing content to multiple accounts, real recordings, cloud sync, and commerce require connected backend services.

## Build

Open `classroom-hub-android/` in Android Studio with JDK 17 and Android SDK Platform 37, or run `gradle :app:assembleDebug`. The app uses Android 17 / API 37 as its target.
