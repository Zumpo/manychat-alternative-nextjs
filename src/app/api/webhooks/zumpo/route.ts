import { getBot } from '@/lib/bot';

export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json({ ok: true, service: 'manychat-alternative-nextjs' });
}

export async function POST(request: Request) {
  return getBot().webhooks.zumpo(request);
}
