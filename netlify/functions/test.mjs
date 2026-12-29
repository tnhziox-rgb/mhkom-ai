export default async () => {
  try {
    const r = await fetch(`${process.env.ANTHROPIC_BASE_URL}/v1/messages`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 20, messages: [{ role: 'user', content: 'hi' }] })
    });
    return new Response(r.status + ' ' + (await r.text()).slice(0, 500));
  } catch (e) {
    return new Response('ERR ' + e.message);
  }
};

export const config = { path: '/api/test', rateLimit: { windowLimit: 3, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
