# Smart QR Attendance System

**Group 5 — Final PIT Mobile Application**  
A cross-platform mobile attendance tracking application built with **Expo (React Native)**, **Expo Router**, **Redux Toolkit + Redux-Saga**, and **Supabase**.

---

## Features

- **Student Authentication & Profile Management:** Register, sign in, persist sessions, edit student profile (`name`, `course`, `section`), and log out via Supabase Auth + `students` table.
- **Live Dashboard:** Real-time local clock, student profile card, live attendance summary (`Present`, `Late`, attendance `Rate`), and quick access to scanner and logs.
- **Universal QR Code Scanner:** Camera viewfinder supporting 4 QR payload formats (`SMART-QR-ATTEND|...`, JSON, URL query parameters, and `key:value` text), automatic `Present` / `Late` cutoff evaluation (15-minute window), and same-day duplicate prevention (`Asia/Manila`).
- **Attendance Result Slip:** Clear visual confirmation for `Present`, `Late`, `Absent`, and `Invalid` QR scans.
- **Attendance History & CRUD:** View all recorded sessions, filter by status (`All`, `Present`, `Late`, `Absent`), and manually Add, Edit, Delete, or Clear student records in real time.

---

## Architecture & Data Flow

```text
UI Screen (Component)
  → dispatch(Action)
  → Redux-Saga (authSaga / attendanceSaga)
  → Service Layer (auth-service.ts / attendance-service.ts)
  → Supabase (Auth + PostgreSQL with RLS)
  → Redux Reducer (authSlice / attendanceSlice)
  → Updated UI via useSelector
```

See [SYSTEM_FLOWCHART.md](./SYSTEM_FLOWCHART.md) for the complete system diagram and [DESIGN.md](./DESIGN.md) for the visual design system (*Hallmark Dose*).

---

## Tech Stack

- **Framework:** Expo SDK 57, React Native 0.86, Expo Router (file-based routing)
- **State & Async Middleware:** Redux Toolkit (`@reduxjs/toolkit`), `react-redux`, `redux-saga`
- **Backend & Auth:** Supabase (`@supabase/supabase-js`)
- **Camera & QR:** `expo-camera`, `react-native-qrcode-svg`
- **Typography:** Schibsted Grotesk, Instrument Sans, DM Mono (`@expo-google-fonts/*`)

---

## Getting Started

### 1. Clone and install dependencies

```bash
git clone https://github.com/Group5-Smart-Qr/Smart_QR_Attendance_System.git
cd Smart_QR_Attendance_System
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and add your active Supabase credentials:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Note:** Never commit `.env` to Git. It is already listed in `.gitignore`.

### 3. Run the development server

```bash
npx expo start
```

Press **`a`** for Android emulator, **`w`** for Web, or scan the QR code with Expo Go / a development build.

### 4. Verify TypeScript and linting

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
```

---

## Supported Classroom QR Formats

| Format | Example |
| :--- | :--- |
| **System Prefix** | `SMART-QR-ATTEND\|CS101\|Room 302` |
| **JSON** | `{"subject":"CS101","room":"302","startTime":"08:00"}` |
| **Web URL** | `https://example.com/attend?subject=CS101` |
| **Key-Value Text** | `subject: CS101` |

---

## Building the Android APK (EAS Build)

To generate an installable Android APK without local Android Studio setup:

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
```

Make sure `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are configured in your EAS environment variables before building.

---

## Group 5 Members

| Member | Role |
| :--- | :--- |
| **Joebelle Dumapias** | Team Lead / Backend (Supabase & Service Layer) |
| **Zin Buado** | State & Middleware (Redux Toolkit & Redux-Saga) |
| **Jefferson Daquiado Baldo** | Frontend / Core Screens (Auth, Dashboard, QR Scanner) |
| **Janine Rose Ibale** | Frontend / Feature Screens (History CRUD, Result, Flowchart) |
