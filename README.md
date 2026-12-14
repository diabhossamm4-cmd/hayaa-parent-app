# Hayaa Parent App

Mobile application for parents at **Hayaa Academy**, built with **Expo**, **React Native**, **Expo Router**, and **NativeWind**. It supports Arabic and English localization (`ar` / `en`) and allows parents to manage their children, track progress, handle session requests and invitations, make payments, and receive push notifications.

---

## Tech Stack

- **Framework:** [Expo](https://expo.dev/) (`~54.0.32`) & [React Native](https://reactnative.dev/) (`0.81.5`)
- **Language:** TypeScript (`~5.9.2`)
- **Navigation:** [Expo Router](https://docs.expo.dev/router/introduction/) (`~6.0.22`) with typed routes
- **Styling:** [NativeWind](https://www.nativewind.dev/) (`^4.2.1`) & Tailwind CSS (`3.4.17`)
- **State Management:** Redux Toolkit (`^2.11.2`) + `redux-persist`
- **Data Fetching:** TanStack React Query (`^5.90.1`) & Axios (`^1.12.2`)
- **Forms & Validation:** React Hook Form (`^7.63.0`) & Zod (`^4.3.5`)
- **Internationalization:** `i18next`, `react-i18next`, `expo-localization` (Arabic & English)
- **Notifications & Services:** `expo-notifications`, Firebase (`^12.4.0`), `expo-secure-store`, `expo-location`, `react-native-maps`

---

## Features

- **Authentication (`app/(auth)/`):** Sign in, registration, and password recovery.
- **Parent Home & Children (`app/(parent)/`):** Dashboard overview and adding/managing children (`add-child`).
- **Session Requests & Invitations:** Browse session requests, track personal requests (`my-requests`), and manage invitations (`invitations`).
- **Progress & Ratings:** Monitor child progress (`progress`) and view/submit ratings (`ratings`, `add-rating`).
- **Payments:** View payment history and complete individual payment flows (`payments`, `payment/[id]`).
- **Notifications & Profile:** Push notification handling (FCM token support), profile editing, password change, and AR/EN language switching.

---

## Screenshots

### Authentication & Onboarding

| Welcome | Login | Register | Forgot Password | Terms & Conditions |
| :---: | :---: | :---: | :---: | :---: |
| ![Welcome](docs/screenshots/welcome.png) | ![Login](docs/screenshots/login.png) | ![Register](docs/screenshots/register.png) | ![Forgot Password](docs/screenshots/forgot-password.png) | ![Terms & Conditions](docs/screenshots/terms.png) |

### Parent App

| Home | Drawer Menu | Session Requests |
| :---: | :---: | :---: |
| ![Home](docs/screenshots/home.png) | ![Drawer Menu](docs/screenshots/drawer.png) | ![Session Requests](docs/screenshots/sessions.png) |

| Progress Tracking | Profile & Children | Notifications |
| :---: | :---: | :---: |
| ![Progress](docs/screenshots/progress.png) | ![Profile](docs/screenshots/profile.png) | ![Notifications](docs/screenshots/notifications.png) |

---

## Project Structure

```text
hayaa-parent-app/
├── app/                      # Expo Router screens & layouts
│   ├── (auth)/               # Login, register, forgot-password
│   ├── (parent)/             # Main parent app screens & tabs/drawer
│   ├── _layout.tsx           # Root layout
│   ├── index.tsx             # Entry redirect
│   └── welcome.tsx           # Onboarding / welcome screen
├── assets/                   # Fonts, icons, and images
├── src/
│   ├── api/                  # Axios client & API modules (auth, parent)
│   ├── components/           # Reusable UI components (auth, profile, attendance, session, common, layout)
│   ├── config/               # App configuration
│   ├── hooks/                # Custom hooks (useAuth, useFcmToken, useResponsive)
│   ├── locales/              # i18n setup and translations (ar.json, en.json)
│   ├── services/             # External services integration
│   ├── store/                # Redux store, slices, and typed hooks
│   └── utils/                # Constants, formatters, storage, and validators
├── app.json                  # Expo configuration
├── eas.json                  # EAS Build profiles (development, preview, production)
├── tailwind.config.js        # Tailwind / NativeWind configuration
└── tsconfig.json             # TypeScript configuration
```

---

## Getting Started

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- npm (or yarn)
- [Expo Go](https://expo.dev/go) on iOS/Android, or Xcode / Android Studio for native builds

### 2. Installation

```bash
git clone https://github.com/diabhossamm4-cmd/hayaa-parent-app.git
cd hayaa-parent-app
npm install
```

### 3. Environment Variables

Create a `.env` file in the root directory (it is ignored by Git via `.gitignore`):

```env
EXPO_PUBLIC_API_URL=https://your-api-domain.com/api/v1
```

### 4. Run the App

```bash
# Start Expo development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on Web
npm run web

# Run ESLint
npm run lint
```

---

## Building with EAS

The project includes `eas.json` with three build profiles:

- `development`: Development client APK (`internal` distribution)
- `preview`: Preview APK (`internal` distribution)
- `production`: Production APK with `autoIncrement`

```bash
# Example: build preview APK
eas build --profile preview --platform android
```
