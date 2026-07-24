<div align="center">
  <img src="assets/logo.png" alt="Online Downloader Logo" width="120" height="120" />

  # Online Downloader (Premium Edition)
  
  *A lightning-fast, premium video and music downloader built with React Native and Expo.*

  [![React Native](https://img.shields.io/badge/React_Native-0.81.5-61DAFB?logo=react&logoColor=black)](#)
  [![Expo](https://img.shields.io/badge/Expo-54-000020?logo=expo&logoColor=white)](#)
  [![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v3.4-38B2AC?logo=tailwind-css&logoColor=white)](#)
</div>

<br/>

## ✨ Features
- **Ultra-Premium UI**: Beautiful custom animated splash screens, sleek glassmorphism effects, and highly polished layouts.
- **Native Android Download Manager**: Uses custom native Kotlin code (`NativeDownloadManager`) to hook directly into the Android OS for blazing fast download speeds, background downloading, and native OS notifications!
- **Universal Link Support**: Easily fetch videos and music from major platforms like YouTube and Instagram.
- **Background Processes**: Downloads continue running even when the app is in the background.

## 🚀 Getting Started

To run this project locally, you will need Node.js and the Expo CLI installed.

### 1. Clone the repository
```bash
git clone https://github.com/RuthlessG-CYBER/OnlineDownloader.git
cd OnlineDownloader
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run the application
Because this app uses **custom native Kotlin code** for the Download Manager, you cannot run it in Expo Go. You must compile the native Android app:

```bash
# Compile and run the native Android app
npm run android
```

> **Note for Contributors:** The native `android` folder is tracked in Git because it contains custom Kotlin implementations for the `NativeDownloadManager`. If you run `npx expo prebuild --clean`, you will wipe out these files and the app will crash upon downloading!

## 🛠 Tech Stack
* **Framework:** React Native + Expo
* **Styling:** TailwindCSS (via NativeWind)
* **Animations:** React Native Reanimated
* **State Management:** Zustand
* **Icons:** Expo Vector Icons / Feather
* **Native OS Binding:** Custom Kotlin Bridge (`DownloadModule`)

## 📄 License
This project is open-sourced under the MIT License.
