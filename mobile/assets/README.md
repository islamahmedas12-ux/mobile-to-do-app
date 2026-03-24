# Assets Directory

This directory contains all the assets for the mobile application.

## Required Assets

You need to add the following assets to complete the app setup:

### App Icon
- `icon.png` - 1024x1024px app icon
- `adaptive-icon.png` - 1024x1024px adaptive icon (Android)
- `favicon.png` - 32x32px favicon for web

### Splash Screen
- `splash.png` - 1284x2778px splash screen image
- Should match the app's dark theme (#18181b background)

### Notifications
- `notification-icon.png` - 96x96px notification icon

## Recommended Tool

Use [Expo Icon and Splash Screen Generator](https://docs.expo.dev/guides/app-icons/) to generate all required sizes from a single 1024x1024 icon.

## Color Scheme

The app uses a dark theme with these primary colors:
- Background: #18181b (zinc-900)
- Primary: #6366f1 (indigo-500)
- Surface: #27272a (zinc-800)

## Note

For development purposes, you can use placeholder images. The app will work without these assets, but they should be added before building for production.

To generate assets quickly:
1. Create a 1024x1024 icon with the app logo on a transparent background
2. Use `npx expo install expo-splash-screen` and follow the setup guide
3. Run `npx expo customize` to configure splash screen