# Quotation Management and Pertinent Information Tracking System

Full-stack quotation and expense management dashboard built with React + Vite frontend and Node.js + Express + MongoDB backend.

## Features

- JWT authentication: login, register, verify, forgot password
- Sidebar dashboard modules: Dashboard, Quotations, Customers, Projects, Expenses, Reports, Analytics, Settings
- MongoDB models: Users, Customers, Quotations, Expenses, Projects, Reports
- Dashboard analytics endpoints with dynamic summary and activity
- Recharts visualizations on Dashboard, Reports, Expenses, and Analytics pages
- Quotation PDF generation endpoint
- Quotation email send endpoint (demo JSON transport)
- Reports export endpoints (PDF and Excel)

## Tech Stack

- Frontend: React, Vite, React Router, Recharts
- Backend: Node.js, Express, Mongoose, JWT
- Data: MongoDB
- PDF: PDFKit
- Email: Nodemailer
- Excel export: xlsx

## Setup

1. Install dependencies

npm install

2. Create environment variables

Copy .env.example to .env and adjust values.

3. Start app

npm run dev

The frontend runs on Vite and proxies /api calls to backend server on port 4000.

## Demo Credentials

- Email: admin@quotationhub.com
- Password: Quote@12345

The backend seeds this admin account and baseline records automatically on first startup.

## Core API Endpoints

### Auth

- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/forgot-password
- GET /api/auth/verify

### Business Modules

- GET/POST/PUT/DELETE /api/customers
- GET/POST/PUT/DELETE /api/projects
- GET/POST/PUT/DELETE /api/expenses
- GET/POST/PUT/DELETE /api/quotations
- GET /api/quotations/:id/pdf
- POST /api/quotations/:id/email

### Dashboard

- GET /api/dashboard/summary
- GET /api/dashboard/charts
- GET /api/dashboard/activity

### Reports

- GET /api/reports/financial
- GET /api/reports/export/pdf
- GET /api/reports/export/excel

### Analytics

- GET /api/analytics/predictions
- GET /api/analytics/insights
