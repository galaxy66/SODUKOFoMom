import 'dotenv/config';
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return false;
}

async function queueMessageLocally(title: string, message: string): Promise<void> {
  const baseDir = path.resolve(__dirname, 'data');
  await fs.mkdir(baseDir, { recursive: true });
  const targetFile = path.resolve(baseDir, 'contact-submissions.jsonl');
  if (!targetFile.startsWith(baseDir + path.sep)) {
    throw new Error('Invalid storage path');
  }
  const record = JSON.stringify({
    receivedAt: new Date().toISOString(),
    title,
    message,
  });
  await fs.appendFile(targetFile, `${record}\n`, 'utf8');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.post('/api/contact', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      return res
        .status(429)
        .json({ error: 'Too many messages sent. Please wait a few minutes and try again.' });
    }

    const rawTitle = typeof req.body?.title === 'string' ? req.body.title : '';
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message : '';

    // Strip CR/LF from subject to prevent email header injection
    const title = rawTitle.replace(/[\r\n]+/g, ' ').trim();
    const message = rawMessage.trim();

    if (title.length < 2 || title.length > 140) {
      return res
        .status(400)
        .json({ error: 'Please enter a title between 2 and 140 characters.' });
    }

    if (message.length < 5 || message.length > 4000) {
      return res
        .status(400)
        .json({ error: 'Please enter a message between 5 and 4000 characters.' });
    }

    const recipient = process.env.CONTACT_RECIPIENT_EMAIL?.trim();
    if (!recipient) {
      return res
        .status(503)
        .json({ error: 'Contact messaging is currently unavailable.' });
    }

    const smtpHost = process.env.SMTP_HOST?.trim();
    const smtpPort = Number(process.env.SMTP_PORT || '587');
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser;

    try {
      if (smtpHost && smtpUser && smtpPass && smtpFrom) {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: Number.isFinite(smtpPort) ? smtpPort : 587,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });

        await transporter.sendMail({
          from: smtpFrom,
          to: recipient,
          subject: `[MindGrid Contact] ${title}`,
          text: message,
        });

        return res.status(200).json({ ok: true });
      }

      // Queue privately in gitignored server storage when SMTP credentials are not yet configured
      await queueMessageLocally(title, message);
      return res.status(202).json({ ok: true });
    } catch (error) {
      console.error('Failed to process contact submission:', error);
      return res
        .status(500)
        .json({ error: 'Unable to send your message right now. Please try again later.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MindGrid server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
