import { NextRequest } from 'next/server';
import { fetchNewsSentiment } from '@/lib/sentiment';

export const revalidate = 600;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get('symbol') || 'AAPL';
  try {
    const data = await fetchNewsSentiment(symbol);
    return Response.json(data);
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'Failed' }), { status: 500 });
  }
}
