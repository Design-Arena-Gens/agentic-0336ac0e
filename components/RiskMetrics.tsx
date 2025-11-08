"use client";

import useSWR from 'swr';

async function fetcher(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to load');
  return res.json();
}

function formatPct(x: number) { return (x * 100).toFixed(2) + '%'; }

export default function RiskMetrics({ symbol }: { symbol: string }) {
  const { data } = useSWR(symbol ? `/api/quotes?symbol=${symbol}&range=1y&interval=1d` : null, fetcher);

  if (!data) return (
    <div className="card">
      <h3 className="font-semibold mb-2">Risk Metrics</h3>
      <p className="text-slate-400">Load a symbol to view metrics.</p>
    </div>
  );

  const closes: number[] = data.candles.map((c: any) => c.close);
  const returns: number[] = closes.slice(1).map((c: number, i: number) => c / closes[i] - 1);
  const mean = returns.reduce((a: number, b: number) => a + b, 0) / Math.max(1, returns.length);
  const variance = returns.reduce((a: number, r: number) => a + Math.pow(r - mean, 2), 0) / Math.max(1, returns.length);
  const volDaily = Math.sqrt(variance);
  const volAnnual = volDaily * Math.sqrt(252);
  const sharpe = (mean * 252) / (volAnnual || 1);
  const drawdown = (() => {
    let peak = -Infinity; let maxDD = 0; let equity = 1;
    for (const r of returns) {
      equity *= (1 + r);
      peak = Math.max(peak, equity);
      if (peak > 0) maxDD = Math.max(maxDD, 1 - equity / peak);
    }
    return maxDD;
  })();

  return (
    <div className="card">
      <h3 className="font-semibold mb-2">Risk Metrics</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Metric label="Annual Volatility" value={formatPct(volAnnual)} />
        <Metric label="Daily Volatility" value={formatPct(volDaily)} />
        <Metric label="Sharpe (approx)" value={sharpe.toFixed(2)} />
        <Metric label="Max Drawdown" value={formatPct(drawdown)} />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-slate-900/60 border border-slate-700/60 p-3 rounded-lg">
      <div className="text-slate-400 text-xs">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}
