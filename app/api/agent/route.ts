import { NextRequest } from 'next/server';
import { fetchYahooCandles } from '@/lib/yahoo';

async function llmSuggest(prompt: string): Promise<string | null> {
  try {
    const key = process.env.OPENAI_API_KEY;
    if (!key) return null;
    const { OpenAI } = await import('openai');
    const openai = new OpenAI({ apiKey: key });
    const chat = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a professional equities trading advisor. Be concise and risk-aware.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 400
    });
    return chat.choices[0]?.message?.content || null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const symbol: string = body.symbol || 'AAPL';
    const candles = await fetchYahooCandles({ symbol, range: '1y', interval: '1d' });
    const closes = candles.map(c => c.close);
    const returns = closes.slice(1).map((c, i) => c / closes[i] - 1);
    const mean = returns.reduce((a, b) => a + b, 0) / Math.max(1, returns.length);
    const variance = returns.reduce((a, r) => a + (r - mean) * (r - mean), 0) / Math.max(1, returns.length);
    const volAnnual = Math.sqrt(variance) * Math.sqrt(252);
    const sharpe = (mean * 252) / (volAnnual || 1);
    const totalReturnPct = (closes[closes.length - 1] / closes[0] - 1) * 100;

    const heuristic = `Symbol: ${symbol}\nPrice trend ${totalReturnPct >= 0 ? 'up' : 'down'} ~ ${totalReturnPct.toFixed(2)}% over 1y.\nEstimated Sharpe: ${sharpe.toFixed(2)}.\nBaseline suggestion: Consider ${totalReturnPct > 0 && sharpe > 0.7 ? 'trend-following (SMA 20/50)' : 'mean-reversion (RSI 14 <30 entries)'} with 1% risk per trade, max 5% exposure. Always set a stop-loss ~${(volAnnual*100/3).toFixed(2)}%.\nThis is not financial advice.`;

    const llm = await llmSuggest(`Analyze ${symbol} with one-year daily data. Provide: 1) brief rationale, 2) risk factors, 3) recommended rule-based strategy with parameters, 4) risk management and position sizing. Metrics: Sharpe=${sharpe.toFixed(2)}, TotalReturnPct=${totalReturnPct.toFixed(2)}.`);

    return Response.json({ message: llm || heuristic });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'Failed' }), { status: 500 });
  }
}
