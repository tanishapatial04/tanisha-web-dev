# Tanisha Rajput — Spider-Girl Developer Portfolio

A cinematic dark-pink React portfolio with animated webs, floating spider-girl hero art, responsive components, contact form backend, and a full design guideline file.

## Run locally

```bash
npm install
cd app && npm install
cd ../server && npm install
cd ..
npm run dev
```

## Backend setup

Copy `server/.env.example` to `server/.env` and add your MongoDB connection string:

```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tanisha_portfolio
PORT=5000
```

The contact form posts to `/api/contact`. In production, configure your frontend proxy or deploy the server separately and update the fetch URL.

## Resume CTA

Place your resume PDF in `app/public/Tanisha_Rajput_Resume.pdf` so the Resume button can download it.

## Design guidelines

See `app/design_guidelines.json`.
