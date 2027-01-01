# 💰 Expense Tracker

A simple web app to track daily expenses — by **Mohammad Rubel (RubelBuilds)**.

## Features
- ➕ Add / edit / delete expenses
- 🗂️ Categories: Food, Transport, Shopping, Bills, Rent, Health, Education, Entertainment, Family, Mobile/Internet, Other
- 📅 Monthly total, today total, daily average, top category
- 📊 Category chart (this month) + last 6 months chart
- 🔎 Filter by month / category, search
- 💱 Currency switch: ৳ BDT / SAR / $ USD / ₹ INR
- 🌙 Dark / light theme
- ⬇ Export CSV, 💾 Backup / 📂 Restore JSON
- 📱 Mobile responsive
- 🔒 Data stays only in your browser (`localStorage`) — no server, no account

## Run
Open `index.html`, or deploy with GitHub Pages (Settings → Pages → Deploy from branch `main`, folder `/ (root)`).

Live: https://rubelbuilds.github.io/Expense-Tracker/

## 📱 Android APK

An Android (WebView) version lives in [`android/`](android/) — same app, installable on a phone, works offline, data stays on the device. CSV/backup export saves to `Android/data/com.rubelbuilds.expensetracker/files/Download/`.

To build the APK: add `.github/workflows/build-apk.yml` (GitHub Actions, Gradle `assembleDebug` in `android/`), then download the **ExpenseTracker-debug-APK** artifact from the Actions tab, unzip, and install `app-debug.apk`.
