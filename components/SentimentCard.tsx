"use client";

import useSWR from 'swr';

async function fetcher(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to load');
  return res.json();
}

export default function SentimentCard({ symbol }: { symbol: string }) {
  const { data, error, isLoading } = useSWR(symbol ? `/api/sentiment?symbol=${symbol}` : null, fetcher);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold">News Sentiment</h3>
        {symbol && <span className="text-sm text-slate-400">{symbol}</span>}
      </div>
      {isLoading && <p className="text-slate-400">Loading sentiment?</p>}
      {error && <p className="text-red-400">Failed to load sentiment</p>}
      {data && (
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="text-3xl font-bold">{data.score.toFixed(2)}</div>
            <div className="text-slate-400">
              {data.label}
            </div>
          </div>
          <div className="text-sm text-slate-400">{data.count} recent headlines analyzed</div>
          <div className="flex gap-2 flex-wrap">
            {data.samples.slice(0, 5).map((t: string, i: number) => (
              <span key={i} className="text-xs bg-slate-800/60 border border-slate-700/60 rounded px-2 py-1">{t}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
