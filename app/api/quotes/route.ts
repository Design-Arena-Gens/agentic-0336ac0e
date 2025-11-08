import { NextRequest } from 'next/server';
import { fetchYahooCandles } from '@/lib/yahoo';

export const revalidate = 60; // seconds

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get('symbol') || 'AAPL';
  const range = searchParams.get('range') || '1y';
  const interval = searchParams.get('interval') || '1d';
  try {
    const candles = await fetchYahooCandles({ symbol, range, interval });
    const lc = candles.map(c => ({ time: c.time as any, open: c.open, high: c.high, low: c.low, close: c.close }));
    return Response.json({ symbol, candles: lc });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'Failed' }), { status: 500 });
  }
}
