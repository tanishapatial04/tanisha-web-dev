import mongoose from 'mongoose';
import nodemailer from 'nodemailer';

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
  message: { type: String, required: true, trim: true, maxlength: 1500 },
  projectType: { type: String, default: 'Portfolio inquiry' },
  createdAt: { type: Date, default: Date.now }
});

const Contact = mongoose.models.Contact || mongoose.model('Contact', contactSchema);

async function connectToDatabase() {
  if (process.env.NO_DB === 'true') return;
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) return;

  await mongoose.connect(process.env.MONGODB_URI, {
    keepAlive: true,
    socketTimeoutMS: 30000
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
    subject: `Portfolio contact from ${name}`,
    text: `New contact submission:\n\nName: ${name}\nEmail: ${email}\nProject Type: ${projectType || 'N/A'}\n\nMessage:\n${message}`,
    html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Project Type:</strong> ${projectType || 'N/A'}</p><p><strong>Message:</strong></p><p>${message.replace(/\n/g, '<br/>')}</p>`
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, message, projectType } = body;

    if (!name || !email || !message) {
      return new Response(JSON.stringify({ error: 'Name, email, and message are required.' }), { status: 400, headers: { 'content-type': 'application/json' } });
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      return new Response(JSON.stringify({ error: 'Please enter a valid email.' }), { status: 400, headers: { 'content-type': 'application/json' } });
    }

    let saved;
    const useDb = process.env.NO_DB !== 'true' && Boolean(process.env.MONGODB_URI);
    if (useDb) {
      try {
        await connectToDatabase();
        saved = await Contact.create({ name, email, message, projectType });
      } catch (dbErr) {
        console.error('DB save failed, continuing to attempt email send:', dbErr?.message || dbErr);
      }
    } else {
      console.log('Skipping database save (NO_DB=true or MONGODB_URI not provided).');
    }

    try {
      await sendNotificationEmail({ name, email, projectType, message });
    } catch (error) {
      console.error('Contact email failed:', error?.message || error);
    }

    return new Response(JSON.stringify({ ok: true, id: saved?._id }), { status: 201, headers: { 'content-type': 'application/json' } });
  } catch (error) {
    console.error('Contact POST error:', error?.message || error);
    return new Response(JSON.stringify({ error: 'Something went wrong while saving your message.' }), { status: 500, headers: { 'content-type': 'application/json' } });
  }
}
