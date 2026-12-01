import type { NextApiRequest, NextApiResponse } from 'next';
import { Resend } from 'resend';
import * as Yup from 'yup';
import { ContactFormSchema } from '@/lib/validation';

const TO_EMAIL = 'ben.gerlovin@gmail.com';
// CONTACT_FROM_EMAIL is contact@mail.bengerlovin.me (verified in Resend, set in Vercel).
// The onboarding sender is only a fallback for a fresh setup with no verified domain.
const FROM_EMAIL = process.env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev';
// A person can't fill out the form faster than this; bots usually do.
const MIN_FILL_TIME_MS = 3000;

const schema = Yup.object(ContactFormSchema);

type ContactResponse =
  | { ok: true }
  | { error: 'method_not_allowed' | 'invalid_input' | 'not_configured' | 'send_failed' };

export default async function handler(req: NextApiRequest, res: NextApiResponse<ContactResponse>) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};

  // Spam traps: report success so bots don't learn to adapt, but log the drop.
  if (body.website) {
    console.warn('[contact] dropped submission: honeypot filled');
    return res.status(200).json({ ok: true });
  }
  if (typeof body.elapsedMs !== 'number' || body.elapsedMs < MIN_FILL_TIME_MS) {
    console.warn('[contact] dropped submission: filled too fast', body.elapsedMs);
    return res.status(200).json({ ok: true });
  }

  let values: Yup.InferType<typeof schema>;
  try {
    values = await schema.validate(
      { name: body.name, email: body.email, message: body.message },
      { stripUnknown: true }
    );
  } catch {
    return res.status(400).json({ error: 'invalid_input' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('[contact] RESEND_API_KEY is not set');
    return res.status(500).json({ error: 'not_configured' });
  }

  const name = values.name.replace(/[\r\n]+/g, ' ');
  const { data, error } = await new Resend(apiKey).emails.send({
    from: `Ben's Portfolio <${FROM_EMAIL}>`,
    to: TO_EMAIL,
    replyTo: values.email,
    subject: `[Portfolio] Message from ${name}`,
    text: `${name} <${values.email}> wrote:\n\n${values.message}`,
  });

  if (error) {
    console.error('[contact] Resend send failed', error);
    return res.status(502).json({ error: 'send_failed' });
  }

  console.log('[contact] sent', data?.id);
  return res.status(200).json({ ok: true });
}
