# Classroom Hub

Android classroom demo for a small coaching institute serving Class 11 and 12 learners preparing for CBSE, Maharashtra State Board, JEE, and NEET.

## Deliverables

- `classroom-hub-demo.apk`: installable debug APK for local testing.
- `coaching-classroom-product-specification.docx`: product requirements, flows, architecture, pricing assumptions, and release decisions.
- `classroom-hub-android/`: Android source project and build instructions.
- `classroom-hub-demo-assets/`: four rendered UI previews, an 8-second MJPEG AVI walkthrough, and an animated GIF version. These are source-matched UI preview renders, not captures from a running phone or emulator.

## Demo behavior

The APK has switchable teacher and student views, sample classes and lessons, a practice question, local offline-save state, and a teacher file picker. Fee, app-plan, and store checkouts are previews; they do not process money or create orders. Publishing content to multiple accounts, real recordings, cloud sync, and commerce require connected backend services.

## Demo login

- Student: `student@classroom.demo` / `learn123`
- Teacher: `teacher@classroom.demo` / `teach123`

These credentials are built into the local demo only. They do not authenticate against a server.

## UI previews and walkthrough

- [Login preview](classroom-hub-demo-assets/01-login-preview.png)
- [Student home preview](classroom-hub-demo-assets/02-student-home-preview.png)
- [Teacher home preview](classroom-hub-demo-assets/03-teacher-home-preview.png)
- [Store preview](classroom-hub-demo-assets/04-store-preview.png)
- [UI walkthrough video (AVI)](classroom-hub-demo-assets/classroom-hub-ui-walkthrough.avi)
- [Animated walkthrough (GIF)](classroom-hub-demo-assets/classroom-hub-ui-walkthrough.gif)

## Build

Open `classroom-hub-android/` in Android Studio with JDK 17 and Android SDK Platform 37, or run `gradle :app:assembleDebug`. The app uses Android 17 / API 37 as its target.
