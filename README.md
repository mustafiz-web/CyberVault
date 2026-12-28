# CyberVault Pro

A zero-knowledge, client-side encrypted password manager built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Motion**, and **Firebase**.

## Features

- **Zero-Knowledge Encryption**: Client-side `AES-256-GCM` encryption with `PBKDF2` (`SHA-256`, 310,000 iterations, 32-byte random salt, 12-byte random IV) via the Web Crypto API.
- **Legacy Compatibility**: Backward-compatible decryption and automatic hash upgrade for legacy `CryptoJS` vaults.
- **Authentication**: Firebase Email/Password and Google Sign-In, protected by `AuthGuard`, `VaultGuard`, and exponential backoff rate limiting.
- **Cross-Device Sync**: Encrypted vault and master key verification sync via Cloud Firestore (`masterKeys/{uid}` and `vaults/{uid}`).
- **Firebase App Check**: Protected with `ReCaptchaV3Provider` (with automatic `FIREBASE_APPCHECK_DEBUG_TOKEN` support on `localhost`).
- **Vault Tools**:
  - Password CRUD with search, category filtering, sorting, favorites, and strength meter
  - Linked accounts relationship map & compromise risk alerts
  - Cryptographically random password generator (`crypto.getRandomValues`)
  - Have I Been Pwned (HIBP) k-anonymity breach checking
  - Encrypted JSON (`v6.0`) and CSV export/import with separate passphrase
  - Auto-lock inactivity timer, clipboard auto-clear, tab-blur privacy, and Dark/Light themes

## Tech Stack

- **Frontend**: React 19, TypeScript (strict mode), Vite, Tailwind CSS v4, Motion (`motion/react`), React Router, Lucide React
- **Backend / Auth**: Firebase Modular SDK (`firebase/app`, `firebase/auth`, `firebase/firestore`, `firebase/app-check`)
- **Cryptography**: Web Crypto API + `crypto-js` (legacy compatibility)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration (Optional)

The project is pre-configured for Firebase project `cybervault-24007`. To override with your own environment variables, copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Required variables:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY`

### 3. Run Development Server

```bash
npm run dev
```

### 4. Type Check & Production Build

```bash
npm run build
```

### 5. Preview Production Build

```bash
npm run preview
```

## Project Structure

```text
src/
├── app/            # Router, AuthGuard, VaultGuard, AppProviders
├── components/     # AppLayout, ErrorBoundary, LoadingScreen, ToastContext, Modals
├── config/         # Firebase, constants, environment validation
├── crypto/         # webCrypto.ts, legacyCrypto.ts, hibp.ts, strength.ts
├── features/       # auth, vault-lock, dashboard, passwords, favorites, linked-map, generator, activity, backup, settings
├── hooks/          # useInactivity, useClipboard, useVault
├── services/       # authService, firestoreService, storageService, syncService
├── state/          # AuthContext, VaultContext, ThemeContext
├── styles/         # index.css, themes.css
├── types/          # TypeScript interfaces
└── utils/          # errorHandler, formatters, validators
```
