# CampusHub Mobile Frontend

Expo React Native frontend for the CampusHub campus-services platform.

## Features

- polished student-first home screen
- canteen, hostel store, print, and doctor utility surfaces
- local-first campus assistant with actionable suggestions
- backend-aware data loading with graceful mock fallbacks
- order tracking and profile views

## Run

```bash
cd mobile
npm install
npm run start
```

Then open:

- `a` for Android emulator
- `w` for web
- Expo Go for device preview

## Backend Connection

The app reads from the CampusHub backend when available.

- Web and iOS simulator default: `http://localhost:4000/api/v1`
- Android emulator default: `http://10.0.2.2:4000/api/v1`

Override with:

```bash
EXPO_PUBLIC_API_BASE_URL=http://YOUR-IP:4000/api/v1 npm run start
```

## Frontend Structure

```text
mobile/
├── App.tsx
├── src/
│   ├── components/
│   ├── data/
│   ├── hooks/
│   ├── lib/
│   ├── screens/
│   ├── theme.ts
│   └── types.ts
```
