"use client";

import { useEffect, useState } from 'react';
import TickerSearch from '@/components/TickerSearch';
import PriceChart, { Candle } from '@/components/PriceChart';
import SentimentCard from '@/components/SentimentCard';
import RiskMetrics from '@/components/RiskMetrics';
import AgentPanel from '@/components/AgentPanel';

async function fetchCandles(symbol: string): Promise<Candle[]> {
  const res = await fetch(`/api/quotes?symbol=${symbol}&range=1y&interval=1d`);
  const data = await res.json();
  return data.candles;
}

export default function Page() {
  const [symbol, setSymbol] = useState<string>('AAPL');
  const [candles, setCandles] = useState<Candle[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try { setCandles(await fetchCandles(symbol)); } catch {} finally { setLoading(false); }
    })();
  }, [symbol]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-slate-400">Analyze markets, view sentiment, and get AI insights.</p>
        </div>
        <TickerSearch onSelect={setSymbol} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          {loading ? (
            <div className="card h-[380px] flex items-center justify-center text-slate-400">Loading chart?</div>
          ) : (
            <PriceChart data={candles} />
          )}
        </div>
        <SentimentCard symbol={symbol} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <RiskMetrics symbol={symbol} />
        <AgentPanel symbol={symbol} />
      </div>
    </div>
  );
}
