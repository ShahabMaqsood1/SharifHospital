# Sharif Hospital Management System

A modular, user-friendly React-based hospital management system for **Sharif Hospital, Shalimar Town, Gujranwala**.

## Current Module

**Module 1 — OPD (Outpatient Department)** is fully functional. Other modules are added as placeholders and can be developed in future phases.

---

## Features

### Implemented

- **Multi-role Login & User Management** (Admin only)
  - Admin can create users and assign roles
  - Role-based permissions (View, Create, Edit, Delete) per module
  - Default roles: Admin, Receptionist, Doctor, Pharmacist, Lab Technician, Inventory Manager, Records Staff

- **OPD Slip Creation**
  - Search patient by phone, MR number, name, or CNIC
  - **Emergency patient** option with editable emergency fee
  - **Appointment number** per doctor (1, 2, 3, 4...) resets every new day
  - Free OPD option (if doctor allows)
  - Discount option with reason
  - Vitals: BP, Temperature, Pulse, Weight
  - Family patients under same phone number
  - New patient registration with auto MR number
  - Age in Days, Months, or Years (e.g., 2 days old baby)
  - Weight recording (kg/lbs)
  - Vitals: BP, Temperature, Pulse
  - Doctor selection with auto fee
  - Free OPD option (only if doctor allows)
  - Discount option with reason
  - Admin-only price correction after OPD creation
  - Printable A4 prescription page with blank header and prescription space

- **Doctor Management**
  - Add/edit doctors
  - Set type: Medical Officer, Consultant, Specialist
  - Set separate fees
  - Allow free OPD per doctor
  - Activate/deactivate

- **Patient Records**
  - Search and view all patients
  - View OPD history
  - View other patients under same phone

- **OPD List**
  - View all OPD slips in one list
  - Search by slip #, appointment #, patient, MR #, doctor, or date
  - Open any OPD and print slip again
  - Admin-only price correction
  - Add **Special Procedures** (e.g., Stitches, Dressing, I&D) with payments after OPD is created
  - Total amount = OPD fee + procedures

- **Reports**
  - Filter by date range
  - Search by doctor name
  - Per-doctor summary: patient count, revenue, free count
  - Total OPDs, revenue, free count
  - Export to CSV

- **Backup & Restore**
  - Download full data backup as JSON
  - Restore from JSON backup
  - Recent backups list

### Future Modules (Placeholders Ready)

- Pharmacy
- Laboratory
- Doctor Panel (partially functional: queue & status)
- Inventory
- Records

---

## Default Login Credentials

| Username    | Password      | Role         |
|-------------|---------------|--------------|
| admin       | admin123      | Admin        |
| reception   | reception123  | Receptionist |

After login as admin, you can create more users from **Users** module.

---

## Deployment on Docker

See the complete step-by-step guide in **[DEPLOYMENT.md](DEPLOYMENT.md)** for:

- Installing on Docker Desktop
- Starting and stopping the app
- Configuring daily backups to your drive
- Updating the app in future without losing data
- Troubleshooting

Quick start:

```bash
docker-compose up --build
```

Open: http://localhost:8080

## Run Locally (Development)

```bash
npm install
npm run dev
```

Open: http://localhost:5173

---

## Project Structure / Code Guide

This guide tells you **where to change what** if you need to edit the application.

### Root Configuration

| File | Purpose |
|------|---------|
| `package.json` | Dependencies and scripts (do not edit directly; use `install_npm_packages`) |
| `vite.config.ts` | Vite build config (do not edit directly) |
| `tsconfig.json` | TypeScript config |
| `Dockerfile` | Docker image build instructions |
| `docker-compose.yml` | Docker compose setup |
| `nginx.conf` | Nginx config for serving built app |
| `index.html` | Main HTML file; app title is here |

### Source Code

| File / Folder | Purpose |
|---------------|---------|
| `src/main.tsx` | App entry point. Renders `<App />`. |
| `src/App.tsx` | Main app logic: login state, routing between views, data loading. **Add new module views here.** |
| `src/types.ts` | All TypeScript interfaces and types. **Add new data fields/types here.** |
| `src/storage.ts` | localStorage functions, default data, ID generators, backup/restore. **Edit here for data persistence logic.** |
| `src/index.css` | Global styles + print styles for OPD slip. **Edit here for styling/printing.** |

### Components

| File | Purpose |
|------|---------|
| `src/components/Login.tsx` | Login screen. Edit for login UI changes. |
| `src/components/Header.tsx` | Top navigation bar. Edit to add/remove menu items. |
| `src/components/Dashboard.tsx` | Home dashboard with stats and module cards. |
| `src/components/OPDForm.tsx` | **Main OPD slip creation flow.** Edit for OPD form changes. |
| `src/components/OPDList.tsx` | **View all OPD slips**, search, print again, admin price edit. |
| `src/components/Doctors.tsx` | Doctor management page. |
| `src/components/Patients.tsx` | Patient records search and details. |
| `src/components/Reports.tsx` | Reports and CSV export. |
| `src/components/admin/Users.tsx` | **User & role management** (Admin only). |
| `src/components/admin/BackupRestore.tsx` | Backup download / restore. |
| `src/components/modules/Pharmacy.tsx` | Pharmacy placeholder. |
| `src/components/modules/Laboratory.tsx` | Laboratory placeholder. |
| `src/components/modules/DoctorPanel.tsx` | Doctor queue & status update. |
| `src/components/modules/Inventory.tsx` | Inventory placeholder. |
| `src/components/modules/Records.tsx` | Records placeholder. |

---

## How to Add a New Module

1. **Create component** in `src/components/modules/YourModule.tsx`
2. **Add type** to `View` union in `src/types.ts`
3. **Add route** in `src/App.tsx`
4. **Add permissions** in `defaultPermissions` and `modules` array in `src/storage.ts`
5. **Add menu item** in `src/components/Header.tsx`
6. **Add dashboard card** in `src/components/Dashboard.tsx` (optional)

---

## How to Change OPD Slip Print Size

Edit `src/index.css`:

```css
@media print {
  @page {
    size: A4 portrait;  /* Change this */
  }
}
```

Current setting: **A4 portrait** with a blank prescription area at the bottom for the doctor to write manually. The hospital header is left empty because it is pre-printed on the paper.

---

## How to Change Default Doctors / Fees

Edit the `defaultDoctors` array in `src/storage.ts`.

To reset data in browser: clear localStorage for this site or change the `KEYS` prefix in `src/storage.ts`.

---

## How to Change Default Users

Edit the `defaultUsers` array in `src/storage.ts`.

> Note: Passwords are stored in plain text in this demo. For production, integrate with ERPNext or add password hashing.

---

## How to Change Admin Password for Price Correction

In `src/components/OPDForm.tsx`, the admin password is currently hardcoded as `"admin123"` in the `handleAdminPriceEdit` function.

For production, this should be replaced with a call to your backend/ERPNext to verify admin credentials.

---

## How to Add New Patient Fields

1. Add field to `Patient` interface in `src/types.ts`
2. Add input in `emptyPatient` and new patient form in `src/components/OPDForm.tsx`
3. Display it in `src/components/Patients.tsx` and OPD slip print section
4. Add to backup data (automatically included if type matches)

---

## How to Add New OPD Fields

1. Add field to `OPDRecord` interface in `src/types.ts`
2. Add input in `src/components/OPDForm.tsx`
3. Save it when generating slip
4. Display in Reports, Patient history, and printed slip

---

## Important Notes

- This frontend uses **localStorage** for demo data persistence.
- It is **not a native ERPNext/Frappe module** but can be connected to ERPNext REST APIs.
- For production deployment with ERPNext, replace `src/storage.ts` functions with API calls.
- Always keep daily backups using the Backup module.

---

## Hospital Details

**Sharif Hospital**  
Shalimar Town, Gujranwala  
Phone: 055 3859500
