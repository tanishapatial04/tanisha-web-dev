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

// Normalize CLIENT_URL to avoid accidental trailing-slash mismatches from env
const CLIENT_URL = process.env.CLIENT_URL ? String(process.env.CLIENT_URL).replace(/\/+$/, '') : '*';
app.use(cors({ origin: CLIENT_URL }));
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

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, (char) => {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char];
  });
}

function createTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.CONTACT_RECEIVER) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

async function sendNotificationEmail({ name, email, projectType, message }) {
  const transporter = createTransporter();
  if (!transporter) return;

  const from = process.env.SENDER_EMAIL || process.env.SMTP_USER;
  const to = process.env.CONTACT_RECEIVER;

  await transporter.sendMail({
    from,
    to,
    subject: `🚨 NEW INQUIRY: ${name} - Portfolio Contact`,
    text: `New contact submission:\n\nName: ${name}\nEmail: ${email}\nProject Type: ${projectType || 'N/A'}\n\nMessage:\n${message}`,
    html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Project Type:</strong> ${escapeHtml(projectType || 'N/A')}</p><p><strong>Message:</strong></p><p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>`
  });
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

    if (useFile) {
      try {
        await ensureDataFile();
        const raw = await fs.readFile(SUBMISSIONS_FILE, 'utf8');
        const submissions = JSON.parse(raw || '[]');
        submissions.push({ name, email, message, projectType, createdAt: new Date().toISOString() });
        await fs.writeFile(SUBMISSIONS_FILE, JSON.stringify(submissions, null, 2), 'utf8');
      } catch (fileErr) {
        console.error('Failed to save submission to file:', fileErr?.message || fileErr);
      }
    }

    try {
      await sendNotificationEmail({ name, email, projectType, message });
    } catch (mailErr) {
      console.error('Failed to send contact email:', mailErr?.message || mailErr);
    }

    return res.status(201).json({ ok: true, id: saved?._id });
  } catch (error) {
    console.error('Contact handling error:', error?.message || error);
    return res.status(500).json({ error: 'Something went wrong while saving your message.' });
  }
});

app.get('/submission', async (req, res) => {
  if (process.env.FILE_STORE !== 'true') {
    return res.status(404).send('Not found');
  }

  try {
    let authorized = false;
    const authHeader = String(req.headers.authorization || '');

    if (process.env.SUBMISSION_USER && process.env.SUBMISSION_PASS) {
      if (authHeader.startsWith('Basic ')) {
        try {
          const creds = Buffer.from(authHeader.slice(6), 'base64').toString('utf8');
          const [u, p] = creds.split(':');
          if (u === process.env.SUBMISSION_USER && p === process.env.SUBMISSION_PASS) authorized = true;
        } catch {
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
      if (process.env.SUBMISSION_USER && process.env.SUBMISSION_PASS) {
        res.setHeader('WWW-Authenticate', 'Basic realm="Submissions"');
      }
      return res.status(401).send('Unauthorized');
    }

    await ensureDataFile();
    const raw = await fs.readFile(SUBMISSIONS_FILE, 'utf8');
    const submissions = JSON.parse(raw || '[]');

    const rows = submissions.map(e => `
      <tr>
        <td>${escapeHtml(e._id || '')}</td>
        <td>${escapeHtml(e.name)}</td>
        <td>${escapeHtml(e.email)}</td>
        <td>${escapeHtml(e.projectType || '')}</td>
        <td>${escapeHtml(new Date(e.createdAt).toLocaleString())}</td>
        <td><pre style="white-space:pre-wrap">${escapeHtml(e.message)}</pre></td>
      </tr>
    `).join('');

    const html = `<!doctype html>
      <html><head><meta charset="utf-8"><title>Submissions</title>
      <style>body{font-family:system-ui,Segoe UI,Arial;margin:18px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px;text-align:left}pre{margin:0}</style>
      </head><body>
      <h1>Contact Form Submissions</h1>
      <p>Total: ${submissions.length}</p>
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
