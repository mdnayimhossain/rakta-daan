# 🩸 রক্তদান (Rakta Daan) — Blood Donor & Emergency Blood Finder

> **এক ফোঁটা রক্ত, একটি জীবন।**  
> A modern, responsive blood donor directory and emergency blood request platform powered by **Supabase (PostgreSQL)** and deployed on **Vercel**.

## Live Site
- **Web App:** https://rakta-daan-six.vercel.app

## Features
- **Real-Time Cloud Database (Supabase PostgreSQL)**: All donors, emergency requests, and user accounts sync across every device and browser.
- **Sign Up & Sign In**: Donors can create accounts with phone number, name, blood group, district, and password—with auto-fill when registering as a donor or posting a blood request.
- **Search & Filter Donors**: Filter by blood group (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), district, availability, name, address, or phone number.
- **Complete Donor Details**: Name, blood group, phone, alternate/WhatsApp number, district, upazila, full address, age, weight, last donation date, availability status, and note.
- **Automatic 3-Month (90-Day) Reminder**: Calculates next eligible donation date per donor and shows a web reminder banner + browser notification when 90 days have passed.
- **Emergency Blood Request Board**: Post urgent requests with patient name, blood group, bags needed, hospital/address, needed date, and contact number.
- **One-Tap Call & Copy**: Direct `tel:` call button and phone copy button on every card.
- **Blood Compatibility Guide**: Clear reference table showing donate-to and receive-from compatibility.
- **Modern UI & Auto-Fit Responsive**: Glassmorphism, animated gradient background, custom SVG logo/favicon, smooth animations, and auto-fit layout for PC, laptop, tablet, and mobile.

## Tech Stack
- **Frontend (`client/`)**: React 19, Vite, custom CSS animations & glassmorphism
- **Cloud Database**: Supabase (PostgreSQL + REST API + RLS)
- **Local Dev Server (`server/`)**: Optional Express + SQLite (`node:sqlite`)
- **Database Schema**: [`supabase/schema.sql`](supabase/schema.sql)

## Environment Variables (Optional)
In `client/.env.local` or Vercel Environment Variables:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

## Run Locally
```bash
cd client
npm install
npm run dev
```
Runs at `http://localhost:5173`.
