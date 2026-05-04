# 📸 PhotoSorter

**Swipe through your camera roll. Keep what matters, trash the rest.**

PhotoSorter is a Tinder-style photo & video organizer for iOS. Swipe right to keep, swipe left to trash — then batch-delete everything you don't want in one tap.

---

## ✨ Features

- **Swipe to Sort** — Swipe right to keep, left to trash. Cards stack with smooth animations powered by `react-native-deck-swiper`.
- **Photo & Video Support** — Preview photos and auto-playing videos inline. Videos loop silently so you can decide fast.
- **Favorites** — Tap the ❤️ button to save standout media to a dedicated **PhotoSorterFavorites** album on your device.
- **Batch Delete** — Review your trash pile and permanently delete everything at once via the trash icon.
- **Undo** — Changed your mind? Hit undo to reverse your last swipe.
- **Filters** — Settings screen lets you filter by:
  - **Media type**: Photos only, Videos only, or Both
  - **Time frame**: Last 7 days, Last month, Last year, or All time
- **Dark Mode** — Automatically adapts to your system appearance.
- **Persistent State** — Your keep/trash decisions are saved locally with AsyncStorage, so you can pick up where you left off.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Expo](https://expo.dev) (SDK 54) |
| Navigation | [Expo Router](https://docs.expo.dev/router/introduction/) (file-based) |
| UI | React Native + [Ionicons](https://ionic.io/ionicons) |
| Swiping | [react-native-deck-swiper](https://github.com/alexbrillant/react-native-deck-swiper) |
| Media | [expo-media-library](https://docs.expo.dev/versions/latest/sdk/media-library/) + [expo-video](https://docs.expo.dev/versions/latest/sdk/video/) |
| Storage | [@react-native-async-storage/async-storage](https://react-native-async-storage.github.io/async-storage/) |
| Animations | [react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/) |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- Xcode (for iOS simulator / device builds)

### Install & Run

```bash
# Clone the repo
git clone https://github.com/sudsw12/PhotoSorter.git
cd PhotoSorter

# Install dependencies
npm install

# Start the Expo dev server
npx expo start

# Or run directly on iOS
npx expo run:ios
```

> **Note:** PhotoSorter requires access to your photo library. Grant permissions when prompted.

---

## 📁 Project Structure

```
PhotoSorter/
├── app/
│   ├── _layout.tsx        # Root layout with navigation stack
│   ├── index.tsx           # Main swiping screen
│   └── settings.tsx        # Filter settings (media type, time frame)
├── components/             # Reusable UI components
├── constants/              # Theme constants
├── hooks/                  # Custom hooks (color scheme, theme)
├── assets/                 # App icons, splash screens, images
├── ios/                    # Native iOS project (Expo prebuild)
├── app.json                # Expo configuration
└── package.json
```

---

## 📄 License

MIT

---

## 🔗 Links

- [Issues](https://github.com/sudsw12/PhotoSorter/issues)
- [Expo Docs](https://docs.expo.dev/)
