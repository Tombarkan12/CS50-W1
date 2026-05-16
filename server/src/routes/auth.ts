import { Router } from 'express';
import { getOAuth2Client } from '../gmail';

const router = Router();

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/gmail.send',
  'openid',
  'email',
  'profile',
];

router.get('/google', (_req, res) => {
  const auth = getOAuth2Client();
  const url = auth.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
  });
  res.redirect(url);
});

router.get('/callback', async (req, res) => {
  const { code } = req.query;
  if (!code || typeof code !== 'string') {
    return res.status(400).send('Missing code');
  }

  try {
    const auth = getOAuth2Client();
    const { tokens } = await auth.getToken(code);
    req.session.tokens = tokens;
    res.redirect(process.env.CLIENT_URL || 'http://localhost:5173');
  } catch {
    res.status(500).send('Authentication failed');
  }
});

router.get('/status', (req, res) => {
  res.json({ authenticated: !!req.session.tokens });
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect(process.env.CLIENT_URL || 'http://localhost:5173');
  });
});

export default router;
