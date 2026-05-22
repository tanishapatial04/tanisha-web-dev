import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || '*'}));
app.use(express.json({ limit: '1mb' }));

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
  message: { type: String, required: true, trim: true, maxlength: 1500 },
  projectType: { type: String, default: 'Portfolio inquiry' },
  createdAt: { type: Date, default: Date.now }
});

const Contact = mongoose.model('Contact', contactSchema);

const DATA_DIR = path.join(process.cwd(), 'server', 'data');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');

async function ensureDataFile() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.access(SUBMISSIONS_FILE);
    } catch {
      await fs.writeFile(SUBMISSIONS_FILE, '[]', 'utf8');
    }
  } catch (err) {
    console.error('Failed to ensure data file:', err?.message || err);
    throw err;
  }
}
app.get('/api/health', (_req, res) => {
  const dbState = mongoose.connection.readyState; // 0 = disconnected, 1 = connected
  res.json({ ok: true, service: 'Tanisha Spider Portfolio API', dbState });
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message, projectType } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) return res.status(400).json({ error: 'Please enter a valid email.' });
    let saved;
    const useDb = process.env.NO_DB !== 'true' && Boolean(process.env.MONGODB_URI);
    const useFile = process.env.FILE_STORE === 'true';

    if (useDb) {
      try {
        saved = await Contact.create({ name, email, message, projectType });
      } catch (dbErr) {
        console.error('DB save failed:', dbErr?.message || dbErr);
      }
    }

    try {
      // Prefer Basic auth if credentials are configured, otherwise fall back to query key
      const authHeader = String(req.headers.authorization || '');
      let authorized = false;

      if (process.env.SUBMISSION_USER && process.env.SUBMISSION_PASS) {
        if (authHeader.startsWith('Basic ')) {
          try {
            const creds = Buffer.from(authHeader.slice(6), 'base64').toString('utf8');
            const [u, p] = creds.split(':');
            if (u === process.env.SUBMISSION_USER && p === process.env.SUBMISSION_PASS) authorized = true;
          } catch (e) {
            authorized = false;
          }
        }
      } else if (process.env.SUBMISSION_KEY) {
        const key = String(req.query.key || '');
        if (key && key === process.env.SUBMISSION_KEY) authorized = true;
      } else {
        return res.status(403).send('Submission viewer not configured.');
      }

      if (!authorized) {
        // Ask for Basic auth in browsers when credentials expected
        if (process.env.SUBMISSION_USER && process.env.SUBMISSION_PASS) res.setHeader('WWW-Authenticate', 'Basic realm="Submissions"');
        return res.status(401).send('Unauthorized');
      }

      await ensureDataFile();
      const raw = await fs.readFile(SUBMISSIONS_FILE, 'utf8');
      const arr = JSON.parse(raw || '[]');

      const rows = arr.map(e => `
        <tr>
          <td>${e._id}</td>
          <td>${escapeHtml(e.name)}</td>
          <td>${escapeHtml(e.email)}</td>
          <td>${escapeHtml(e.projectType || '')}</td>
          <td>${new Date(e.createdAt).toLocaleString()}</td>
          <td><pre style="white-space:pre-wrap">${escapeHtml(e.message)}</pre></td>
        </tr>
      `).join('');

      const html = `<!doctype html>
      <html><head><meta charset="utf-8"><title>Submissions</title>
      <style>body{font-family:system-ui,Segoe UI,Arial;margin:18px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px;text-align:left}pre{margin:0}</style>
      </head><body>
      <h1>Contact Form Submissions</h1>
      <p>Total: ${arr.length}</p>
      <table>
      <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Project</th><th>When</th><th>Message</th></tr></thead>
      <tbody>${rows}</tbody></table>
      </body></html>`;

      res.setHeader('content-type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (err) {
      console.error('Submission viewer error:', err?.message || err);
      res.status(500).send('Error reading submissions');
    }
  });
        console.error('Failed to send contact email:', mailErr?.message || mailErr);
      }
    }

    return res.status(201).json({ ok: true, id: saved?._id });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong while saving your message.' });
  }
});

async function start() {
  if (!process.env.MONGODB_URI) {
    console.warn('MONGODB_URI missing. Contact form endpoint will fail until .env is configured.');
  } else {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
  }
  try {
    // Ensure data file exists if file store is enabled
    if (process.env.FILE_STORE === 'true') await ensureDataFile();
  } catch (err) {
    console.error('Failed preparing data file:', err?.message || err);
  }
  app.listen(PORT, () => console.log(`API running on port ${PORT}`));
}

start().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exit(1);
});
