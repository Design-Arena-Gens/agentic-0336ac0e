"use client";

import { useState } from 'react';
import TickerSearch from '@/components/TickerSearch';

type Strategy =
  | { kind: 'sma_cross'; fast: number; slow: number }
  | { kind: 'rsi_mean_revert'; period: number; low: number; high: number };

export default function StrategiesPage() {
  const [symbol, setSymbol] = useState('AAPL');
  const [strategy, setStrategy] = useState<Strategy>({ kind: 'sma_cross', fast: 20, slow: 50 });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const runBacktest = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/backtest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, range: '2y', interval: '1d', strategy }),
      });
      const data = await res.json();
      setResult(data);
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Strategies</h1>
          <p className="text-slate-400">Build and backtest rules-based strategies.</p>
        </div>
        <TickerSearch onSelect={setSymbol} />
      </div>

      <div className="card space-y-4">
        <div className="flex gap-3 flex-wrap items-end">
          <div>
            <label className="text-xs text-slate-400">Strategy</label>
            <select className="input" value={strategy.kind} onChange={(e) => {
              const k = e.target.value as Strategy['kind'];
              if (k === 'sma_cross') setStrategy({ kind: 'sma_cross', fast: 20, slow: 50 });
              if (k === 'rsi_mean_revert') setStrategy({ kind: 'rsi_mean_revert', period: 14, low: 30, high: 70 });
            }}>
              <option value="sma_cross">SMA Crossover</option>
              <option value="rsi_mean_revert">RSI Mean Reversion</option>
            </select>
          </div>

          {strategy.kind === 'sma_cross' && (
            <>
              <div>
                <label className="text-xs text-slate-400">Fast SMA</label>
                <input className="input" type="number" value={strategy.fast} onChange={(e) => setStrategy({ kind: 'sma_cross', fast: +e.target.value, slow: strategy.slow })} />
              </div>
              <div>
                <label className="text-xs text-slate-400">Slow SMA</label>
                <input className="input" type="number" value={strategy.slow} onChange={(e) => setStrategy({ kind: 'sma_cross', fast: strategy.fast, slow: +e.target.value })} />
              </div>
            </>
          )}

          {strategy.kind === 'rsi_mean_revert' && (
            <>
              <div>
                <label className="text-xs text-slate-400">RSI Period</label>
                <input className="input" type="number" value={strategy.period} onChange={(e) => setStrategy({ kind: 'rsi_mean_revert', period: +e.target.value, low: strategy.low, high: strategy.high })} />
              </div>
              <div>
                <label className="text-xs text-slate-400">RSI Low</label>
                <input className="input" type="number" value={strategy.low} onChange={(e) => setStrategy({ kind: 'rsi_mean_revert', period: strategy.period, low: +e.target.value, high: strategy.high })} />
              </div>
              <div>
                <label className="text-xs text-slate-400">RSI High</label>
                <input className="input" type="number" value={strategy.high} onChange={(e) => setStrategy({ kind: 'rsi_mean_revert', period: strategy.period, low: strategy.low, high: +e.target.value })} />
              </div>
            </>
          )}

          <button className="btn" onClick={runBacktest} disabled={loading}>{loading ? 'Running?' : 'Run Backtest'}</button>
        </div>
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="card lg:col-span-2">
            <h3 className="font-semibold mb-2">Equity Curve</h3>
            <div className="h-64">
              <svg viewBox="0 0 100 100" className="w-full h-full bg-slate-900/60 rounded">
                <polyline fill="none" stroke="#22c55e" strokeWidth="0.8" points={result.equityPoints.map((p: any) => `${p.x},${100 - p.y}`).join(' ')} />
              </svg>
            </div>
          </div>
          <div className="card space-y-2">
            <h3 className="font-semibold">Performance</h3>
            <div className="text-sm text-slate-300 space-y-1">
              <div><span className="text-slate-400">CAGR:</span> {result.metrics.cagrPct.toFixed(2)}%</div>
              <div><span className="text-slate-400">Sharpe:</span> {result.metrics.sharpe.toFixed(2)}</div>
              <div><span className="text-slate-400">Max Drawdown:</span> {result.metrics.maxDrawdownPct.toFixed(2)}%</div>
              <div><span className="text-slate-400">Win Rate:</span> {result.metrics.winRatePct.toFixed(2)}%</div>
              <div><span className="text-slate-400">Trades:</span> {result.trades.length}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
