# Meridian Sky — International Airline Booking Platform

A modern, responsive, Netlify-compatible international airline ticket booking web application built for a Pakistan-based international travel company supporting **Turkish Airlines**, **Airblue**, **Qatar Airways**, **Emirates**, **Etihad Airways**, and **Pakistan International Airlines (PIA)**.

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router DOM, Lucide React, Recharts
- **Exports & Imports**: SheetJS (`xlsx`) for Excel export and dataset import, `jsPDF` + `jspdf-autotable` for PDF e-tickets and reports
- **Database & Auth**: Supabase PostgreSQL with Row-Level Security (RLS) — complete SQL schema in `supabase/schema.sql`
- **Serverless Backend**: Netlify Functions in `netlify/functions/`
- **Hosting**: Netlify (`netlify.toml` and `public/_redirects` configured for SPA fallback routing)

## Project Structure
- `netlify.toml` — Build (`npm run build`), publish (`dist`), functions directory, security headers, and SPA redirects
- `netlify/functions/` — Serverless functions (`calculate-fare.ts`, `check-seats.ts`, `create-booking.ts`, `verify-payment.ts`, `admin-metrics.ts`)
- `supabase/schema.sql` — All 19 relational tables, foreign keys, constraints, indexes, RLS policies, and seed data
- `src/data/` — Initial Excel-structured dataset (airlines, airports, flights, fare rules, baggage options, booking channels, travel policies, sample sales records)
- `src/context/AppContext.tsx` — Centralized state synced with `localStorage` in demo mode and ready for Supabase live calls
- `src/utils/` — Pricing engine (including the editable **10% local Pakistani card tax** rule), PDF generator, and Excel export/import utilities
- `src/pages/` — Dedicated pages for every workflow: Home, Book Flights, Airlines, Destinations, Flight Search Results, Fare Selection, Seat Selection, Passenger Details, Payment, Booking Confirmation, Manage Booking, Login, Register, Customer Dashboard, Admin Dashboard (Flights, Fares, Bookings, Payments, Reports, Airlines, Routes, Passengers, Seats, Baggage, Tax, Channels, Refunds, Policies), Baggage Information, and Travel Policies

## Deployment on Netlify

1. **Connect Repository**: Push this project to GitHub/GitLab and import it into Netlify.
2. **Build Settings** (auto-loaded from `netlify.toml`):
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`
3. **Database Setup**:
   - Create a project on [Supabase](https://supabase.com).
   - Run `supabase/schema.sql` in the Supabase SQL Editor.
4. **Environment Variables** (in Netlify Site Settings → Environment Variables):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `PAYMENT_GATEWAY_PROVIDER`
   - `PAYMENT_GATEWAY_SECRET_KEY`
   - `PAYMENT_GATEWAY_WEBHOOK_SECRET`
   - `EMAIL_PROVIDER_API_KEY`
   - `EMAIL_FROM_ADDRESS`
   - `ADMIN_API_SECRET`
5. **Custom Domain**: Configure your custom domain in Netlify Domain Management; HTTPS and SPA routing work automatically on both `.netlify.app` subdomains and custom domains.

## Demonstration Mode
When Supabase and payment gateway environment variables are not configured, the application runs with a transparent demonstration dataset mirroring the Excel schema (`Base Fare per Ticket` separated from `Gross Ticket Sales`). Administrators can upload their own `.xlsx` / `.csv` dataset directly inside **Admin Dashboard → Sales Reports / Data Import**.

## Preview Demo Credentials
- **Customer**: `customer@meridiansky.pk` / `Travel2026!`
- **Administrator**: `admin@meridiansky.pk` / `AdminSky2026!`
