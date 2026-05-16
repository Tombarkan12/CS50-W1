import { Router, Request, Response, NextFunction } from 'express';
import { listEmails, trashEmail, listLabels } from '../gmail';
import { unsubscribeEmail } from '../unsubscribe';

const router = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.tokens) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  next();
}

router.use(requireAuth);

router.get('/emails', async (req, res) => {
  try {
    const label = typeof req.query.label === 'string' ? req.query.label : 'INBOX';
    const pageToken = typeof req.query.pageToken === 'string' ? req.query.pageToken : undefined;
    const result = await listEmails(req.session.tokens!, [label], pageToken);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch emails' });
  }
});

router.get('/labels', async (req, res) => {
  try {
    const labels = await listLabels(req.session.tokens!);
    res.json({ labels });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch labels' });
  }
});

router.post('/emails/:id/trash', async (req, res) => {
  try {
    await trashEmail(req.session.tokens!, req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to trash email' });
  }
});

router.post('/emails/:id/unsubscribe', async (req, res) => {
  try {
    const result = await unsubscribeEmail(req.session.tokens!, req.params.id);
    res.json({ success: true, ...result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to unsubscribe' });
  }
});

export default router;
