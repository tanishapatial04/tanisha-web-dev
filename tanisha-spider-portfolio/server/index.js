import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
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
    if (useDb) {
      try {
        saved = await Contact.create({ name, email, message, projectType });
      } catch (dbErr) {
        console.error('DB save failed, continuing to attempt email send:', dbErr?.message || dbErr);
      }
    } else {
      console.log('Skipping database save (NO_DB=true or MONGODB_URI not provided).');
    }

    // Send notification email if SMTP configured
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.CONTACT_RECEIVER) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        });

        const mailBody = `New contact submission:\n\nName: ${name}\nEmail: ${email}\nProject Type: ${projectType || 'N/A'}\n\nMessage:\n${message}`;

        await transporter.sendMail({
          from: process.env.SENDER_EMAIL || process.env.SMTP_USER,
          to: process.env.CONTACT_RECEIVER,
          subject: `Portfolio contact from ${name}`,
          text: mailBody,
          html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Project Type:</strong> ${projectType || 'N/A'}</p><p><strong>Message:</strong></p><p>${message.replace(/\n/g, '<br/>')}</p>`
        });
      } catch (mailErr) {
        console.error('Failed to send contact email:', mailErr?.message || mailErr);
      }
    } else {
      console.warn('SMTP config incomplete. Emails will not be sent until SMTP_HOST, SMTP_USER, SMTP_PASS and CONTACT_RECEIVER are set.');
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
  app.listen(PORT, () => console.log(`API running on port ${PORT}`));
}

start().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exit(1);
});
