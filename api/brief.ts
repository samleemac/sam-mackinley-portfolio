// Homepage briefs from the studio's builder (sammackinley.com/studio/templates).
// The studio app is served under this domain by the rewrite in vercel.json, so
// its pages post here same-origin. Same Resend setup as api/idea.ts.
const TO = process.env.BRIEF_TO || process.env.IDEA_TO || 'samleemac@outlook.com';
// Resend only delivers from onboarding@resend.dev to the account's own address.
// Once a domain is verified in Resend, set BRIEF_FROM (or IDEA_FROM) to an address on it.
const FROM = process.env.BRIEF_FROM || process.env.IDEA_FROM || 'Sam MacKinley studio <onboarding@resend.dev>';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Vercel rejects function requests over 4.5 MB before they reach this code.
const MAX_FILES = 5;
const MAX_BYTES = 4 * 1024 * 1024;
const PHOTO = /\.(png|jpe?g|gif|webp|avif|heic|heif)$/i;

const reply = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

const clip = (value: unknown, max: number) => String(value ?? '').trim().slice(0, max);
const cleanName = (name: string) =>
  name.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').trim().slice(-120) || 'photo';

export async function POST(request: Request) {
  let data: Record<string, unknown>;
  let files: File[] = [];
  try {
    if ((request.headers.get('content-type') || '').includes('multipart/form-data')) {
      const form = await request.formData();
      data = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string'));
      files = form.getAll('photos').filter((v): v is File => typeof v !== 'string' && v.size > 0);
    } else {
      data = await request.json();
    }
  } catch {
    return reply(400, { ok: false, error: 'bad_request' });
  }

  // Hidden field that people never see; bots fill it in.
  if (clip(data.company, 200)) return reply(200, { ok: true });

  const name = clip(data.name, 80);
  const email = clip(data.email, 200);
  const business = clip(data.business, 80) || 'their business';
  const trade = clip(data.trade, 40);
  const plan = clip(data.plan, 120);
  const summary = clip(data.summary, 800);
  const brief = clip(data.brief, 1500);
  const message = clip(data.message, 1000);
  const link = clip(data.link, 600);

  if (!EMAIL.test(email)) return reply(422, { ok: false, error: 'bad_email' });
  if (!summary && !brief) return reply(422, { ok: false, error: 'missing_brief' });
  if (link && !link.startsWith('https://sammackinley.com/')) return reply(422, { ok: false, error: 'bad_link' });
  if (files.length > MAX_FILES) return reply(422, { ok: false, error: 'too_many_files' });
  if (files.reduce((n, f) => n + f.size, 0) > MAX_BYTES) return reply(413, { ok: false, error: 'files_too_large' });
  if (files.some(f => !PHOTO.test(f.name))) return reply(422, { ok: false, error: 'file_type' });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('brief: RESEND_API_KEY is not set');
    return reply(500, { ok: false, error: 'not_configured' });
  }

  const attachments = await Promise.all(files.map(async f => ({
    filename: cleanName(f.name),
    content: Buffer.from(await f.arrayBuffer()).toString('base64'),
  })));

  const who = name ? `${name} (${email})` : email;
  const text = [
    `${who} built a homepage for ${business}${trade ? ` (${trade.toLowerCase()})` : ''} and sent it to you.`,
    `Plan: ${plan || 'not picked yet'}`,
    summary,
    message && `Their note:\n${message}`,
    link && `See their homepage: ${link}`,
    brief && `The brief:\n${brief}`,
    attachments.length ? `Their photos are attached: ${attachments.map(a => a.filename).join(', ')}` : '',
    'Sent from Make it yours on sammackinley.com/studio. Hit reply to answer them.',
  ].filter(Boolean).join('\n\n');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      reply_to: email,
      subject: `New homepage brief: ${business}${name ? ` from ${name}` : ''}`,
      text,
      ...(attachments.length && { attachments }),
    }),
  });

  if (!res.ok) {
    console.error('brief: Resend refused the email', res.status, await res.text());
    return reply(502, { ok: false, error: 'send_failed' });
  }
  return reply(200, { ok: true });
}
