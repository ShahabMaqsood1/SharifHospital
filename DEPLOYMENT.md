# Sharif Hospital App — Deployment & Maintenance Guide

This guide explains how to install and run the Sharif Hospital application on **Docker** on your laptop or server, and how to safely update it in the future without losing data.

---

## What You Need

1. **Docker Desktop** installed on your laptop (Windows/Mac) or Docker Engine (Linux).
2. This project folder downloaded/extracted on your computer.

> Download Docker Desktop from: https://www.docker.com/products/docker-desktop

---

## Step 1: Prepare the Project

Place the project folder somewhere safe on your computer, for example:

```
C:\HospitalApp\sharif-hospital-opd
```

Or on Linux/Mac:

```
/home/yourname/HospitalApp/sharif-hospital-opd
```

---

## Step 2: Open Terminal / Command Prompt

### Windows
- Press `Win + R`, type `cmd`, press Enter.
- OR right-click the Start button and choose **Terminal** or **PowerShell**.

### Mac
- Open **Terminal** from Applications > Utilities.

### Linux
- Open your terminal.

---

## Step 3: Go to Project Folder

Type this command and press Enter:

```bash
cd C:\HospitalApp\sharif-hospital-opd
```

(Replace the path with where you actually placed the folder.)

---

## Step 4: Build and Run with Docker

Run this single command:

```bash
docker-compose up --build
```

Docker will:
1. Download the required Node.js and Nginx images (only first time).
2. Build the application.
3. Start the web server.

You will see logs in the terminal. Wait until you see something like:

```
sharif-hospital-opd  | 2025/... [notice] 1#1: start worker processes
```

---

## Step 5: Open the App in Browser

Open your web browser and go to:

```
http://localhost:8080
```

The login screen will appear.

### Default Admin Login

| Username | Password  |
|----------|-----------|
| admin    | admin123  |

After logging in as admin, immediately create real users (receptionists, doctors, etc.) and change the admin password from the **Users** module.

---

## How to Stop the App

In the same terminal, press:

```
Ctrl + C
```

Then run:

```bash
docker-compose down
```

This stops the container but keeps your data safe (data is stored in the browser's localStorage, not in Docker).

---

## How to Start the App Again Later

Open terminal, go to the project folder, and run:

```bash
cd C:\HospitalApp\sharif-hospital-opd
docker-compose up
```

(You don't need `--build` every time, only when code changes.)

---

## Important: About Your Data

### Where Is Data Stored?

This application currently stores all data in the **browser's localStorage**. This means:

- Data is saved inside the browser you use to open the app.
- If you open the app in a different browser or different computer, data will NOT be there.
- If you clear browser cache/data, ALL hospital data will be lost.

### How to Protect Your Data

**Always keep daily backups.** Use the **Backup** module inside the app to download a `.json` backup file.

It is strongly recommended to:

1. Create a folder on your drive, e.g., `D:\HospitalBackups\`.
2. Configure your browser to download files to this folder automatically.
3. The app will remind you every 24 hours to download a backup.

### How to Configure Browser Download Location

#### Google Chrome
1. Open Chrome Settings.
2. Go to **Downloads**.
3. Click **Change** next to "Location".
4. Select your backup folder, e.g., `D:\HospitalBackups\`.

#### Microsoft Edge
1. Open Edge Settings.
2. Go to **Downloads**.
3. Click **Change** next to "Location".
4. Select your backup folder.

#### Mozilla Firefox
1. Open Firefox Settings.
2. Search for "Downloads".
3. Click **Browse** next to "Save files to".
4. Select your backup folder.

---

## How to Store Backups on Google Drive

### Method 1: Google Drive Desktop Sync (Recommended — Easiest)

This method automatically syncs your daily backups to Google Drive without any API setup.

1. Install **Google Drive for Desktop** on the hospital computer:
   https://www.google.com/drive/download/
2. Sign in with your Google account.
3. Create a folder inside Google Drive, e.g., `Hospital Backups`.
4. Set this folder as your browser's default download location (see above).
5. Now every time you click **Download Backup**, the file goes straight to Google Drive and syncs automatically.

This is the recommended method for hospitals because it is simple and reliable.

### Method 2: Direct Google Drive Upload (Advanced)

The app also has an **Upload to Google Drive** button in the Backup module. This requires Google Cloud setup:

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project.
3. Enable the **Google Drive API**.
4. Go to **Credentials** > **Create Credentials** > **OAuth client ID**.
5. Select **Web application**.
6. Add `http://localhost:8080` under **Authorized JavaScript origins**.
7. Copy the Client ID.
8. Open `src/components/GoogleDriveBackup.tsx`.
9. Paste the Client ID here:
   ```ts
   const GOOGLE_CLIENT_ID = "YOUR_CLIENT_ID_HERE";
   ```
10. Rebuild Docker:
    ```bash
    docker-compose up --build
    ```
11. Now click **Upload to Google Drive** in the Backup module.

---

## How to Restore Data from Backup

If data is lost or you move to a new computer:

1. Open the app in browser.
2. Log in as admin.
3. Go to **Backup** module.
4. Click **Select Backup File**.
5. Choose your latest `.json` backup file.
6. Confirm restore.

All doctors, patients, OPD records, and users will be restored.

---

## Which Files to Replace When Updating

All project files are inside one folder. Here is the safe way to update:

### Files That Change When I Update Code
- `src/` folder (all source code)
- `index.html`
- `package.json` (if dependencies changed)
- `package-lock.json`

### Files You Should Keep (Usually Don't Change)
- `Dockerfile`
- `docker-compose.yml`
- `nginx.conf`
- `README.md`
- `DEPLOYMENT.md`

### Simple Update Process

Because everything is in one folder, the easiest way is:

1. **Before updating:** Download a fresh backup from the Backup module.
2. Stop Docker:
   ```bash
   docker-compose down
   ```
3. **Replace the entire project folder** with the new code I provide.
4. Run:
   ```bash
   docker-compose up --build
   ```
5. Open the app in the same browser. Your data should still be there.
6. If data is missing, restore from your backup file.

> **Data lives in the browser, not in the project folder.** Replacing the folder will NOT delete your data as long as you use the same browser.

---

## How to Update the App in Future Without Losing Data

When you ask me to make changes, I will update the code and give you a new version.

### Before Updating

1. **Download a fresh backup** from the Backup module.
2. Save the backup file safely on your drive.
3. Stop the running Docker container:

```bash
docker-compose down
```

### After Receiving New Code

1. Replace the old project folder with the new one (or copy new files over old ones).
2. Open terminal in the project folder.
3. Rebuild and run:

```bash
docker-compose up --build
```

4. Open the app in browser.
5. Your old data should still be there if you use the same browser.

### If Data Is Not There After Update

1. Log in as admin.
2. Go to **Backup** module.
3. Restore from your latest backup file.

---

## How to Ask Me for Future Changes

To make updates easy and fast, tell me clearly:

1. **Which module** you want changed (e.g., OPD, Pharmacy, Reports).
2. **What exactly** should happen (e.g., "Add a field for patient blood group").
3. **Where** in the app (e.g., "On the OPD slip print").

Example request:

> "In the OPD module, add a 'Blood Group' field when registering a new patient, and show it on the printed OPD slip."

I will then update the code, and you just need to rebuild with Docker.

---

## Changing the Port

If port `8080` is already used on your computer, you can change it.

Open `docker-compose.yml`:

```yaml
ports:
  - "8080:80"
```

Change `8080` to any free port, for example:

```yaml
ports:
  - "3000:80"
```

Then open:

```
http://localhost:3000
```

---

## Troubleshooting

### "Docker is not running"
Open Docker Desktop and wait until it shows "Engine running".

### "Port is already in use"
Change the port in `docker-compose.yml` (see above) or stop the other program using port 8080.

### "Cannot find docker-compose"
On newer Docker versions, try:

```bash
docker compose up --build
```

(with a space, no hyphen)

### Data disappeared
- Check if you opened the app in the same browser.
- Restore from your latest backup file.

---

## For Customer Handover

This application is ready to be given to the customer. Before handover:

1. Set up the admin account password.
2. Create real receptionist and doctor users.
3. Add the hospital's real doctors and fees.
4. Train staff to download daily backups.
5. Bookmark `http://localhost:8080` on the reception computer.

---

## Need Help?

If anything does not work, send me:

1. The exact error message.
2. The command you ran.
3. Your operating system (Windows/Mac/Linux).
