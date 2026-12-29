const SYSTEM = 'This is a public Moroccan Darija chat app used by students, possibly children. Always keep content safe and age-appropriate, refuse sexual, violent-gory, dangerous or hateful requests, and ask for no personal data. If someone may be at risk of harm, respond kindly and urge them to tell a trusted adult or call emergency services.';

const PAGES = 'https://tnhziox-rgb.github.io';

export default async (req) => {
  const res = await handle(req);
  res.headers.set('access-control-allow-origin', PAGES);
  return res;
};

async function handle(req) {
  if (req.method !== 'POST') return new Response('', { status: 405 });
  const origin = req.headers.get('origin');
  if (origin && origin !== PAGES && origin !== new URL(req.url).origin) return new Response('', { status: 403 });
  const raw = await req.text();
  if (raw.length > 1500000) return new Response('', { status: 413 });
  let body;
  try { body = JSON.parse(raw); } catch { return new Response('', { status: 400 }); }
  if (!Array.isArray(body.messages) || body.messages.length > 16) return new Response('', { status: 400 });

  const r = await fetch(`${process.env.ANTHROPIC_BASE_URL}/v1/messages`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-haiku-5-5',
      max_tokens: body.big ? 4000 : 1200,
      system: SYSTEM,
      messages: body.messages
    })
  });
  if (!r.ok) {
    console.log(r.status, await r.text());
    return new Response('', { status: r.status === 429 ? 429 : 502 });
  }
  const d = await r.json();
  return Response.json({ text: d.content.filter(c => c.type === 'text').map(c => c.text).join('') });
}

export const config = {
  path: '/api/ai',
  rateLimit: { windowLimit: 8, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};
