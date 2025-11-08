import { NextRequest } from 'next/server';
import { fetchYahooCandles } from '@/lib/yahoo';
import { backtest } from '@/lib/backtest';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const symbol: string = body.symbol || 'AAPL';
    const range: string = body.range || '1y';
    const interval: string = body.interval || '1d';
    const strategy = body.strategy;
    const simulator = body.simulator;
    const candles = await fetchYahooCandles({ symbol, range, interval });
    const result = backtest(candles, strategy, simulator);
    return Response.json(result);
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'Failed' }), { status: 500 });
  }
}
