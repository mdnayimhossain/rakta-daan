# 🩸 রক্তদান (Raktadaan) — Blood Donor & Emergency Blood Finder

> **এক ফোঁটা রক্ত, একটি জীবন।**  
> A full-stack blood donor directory and emergency blood request platform built with **React (Vite)**, **Node.js (Express)**, and **SQLite**.

## Features
- **Search & Filter Donors**: Find donors by blood group (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), district, availability, name, address, or phone number.
- **One-Tap Call & Copy**: Direct `tel:` call button and phone number copy button on every donor and request card.
- **Donor Registration**: Add donors with name, blood group, phone, district, full address, last donation date, availability status, and emergency note.
- **Emergency Blood Request Board**: Post urgent blood requests with patient name, blood group, bags needed, hospital/address, needed date, and contact number.
- **Blood Compatibility Guide**: Clear reference chart showing who can donate to and receive from each blood group.
- **Persistent Database**: Backed by Express REST API + SQLite (`node:sqlite`).

## Tech Stack
- **Frontend (`client/`)**: React 19, Vite
- **Backend (`server/`)**: Node.js, Express 5, CORS
- **Database**: SQLite (`node:sqlite` — `server/raktadaan.db`)

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/donors` | List/filter donors |
| `POST` | `/api/donors` | Register a new donor |
| `PATCH` | `/api/donors/:id/toggle` | Toggle donor availability |
| `DELETE` | `/api/donors/:id` | Delete a donor |
| `GET` | `/api/requests` | List emergency requests |
| `POST` | `/api/requests` | Post a new emergency request |
| `DELETE` | `/api/requests/:id` | Mark resolved / delete a request |

## Run Locally

### 1. Start Backend (Express + SQLite)
```bash
cd server
npm install
npm run dev
```
Runs at `http://localhost:5000`.

### 2. Start Frontend (React + Vite)
```bash
cd client
npm install
npm run dev
```
Runs at `http://localhost:5173`.

## Deployment
- **Frontend (Vercel)**: Import this repository in [Vercel](https://vercel.com), set **Root Directory** to `client`, **Framework Preset** to `Vite`, **Build Command** to `npm run build`, and **Output Directory** to `dist`.
- **Backend (Render / Railway / Fly.io)**: Deploy the `server/` directory as a Node.js web service. Note that serverless platforms like Vercel do not persist local SQLite files across deployments, so use a persistent host or switch `server/db.js` to PostgreSQL for production.
