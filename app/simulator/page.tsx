"use client";

import { useState } from 'react';
import TickerSearch from '@/components/TickerSearch';

export default function SimulatorPage() {
  const [symbol, setSymbol] = useState('AAPL');
  const [balance, setBalance] = useState(10000);
  const [riskPct, setRiskPct] = useState(1);
  const [takeProfitPct, setTakeProfitPct] = useState(5);
  const [stopLossPct, setStopLossPct] = useState(3);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/backtest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, range: '1y', interval: '1d',
          simulator: { balance, riskPct, takeProfitPct, stopLossPct } })
      });
      const data = await res.json();
      setResult(data);
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Simulator</h1>
          <p className="text-slate-400">Simulate trades with risk management.
          </p>
        </div>
        <TickerSearch onSelect={setSymbol} />
      </div>

      <div className="card grid grid-cols-2 md:grid-cols-5 gap-3 items-end">
        <div>
          <label className="text-xs text-slate-400">Start Balance</label>
          <input className="input" type="number" value={balance} onChange={(e) => setBalance(+e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-slate-400">Risk per Trade %</label>
          <input className="input" type="number" value={riskPct} onChange={(e) => setRiskPct(+e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-slate-400">Take Profit %</label>
          <input className="input" type="number" value={takeProfitPct} onChange={(e) => setTakeProfitPct(+e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-slate-400">Stop Loss %</label>
          <input className="input" type="number" value={stopLossPct} onChange={(e) => setStopLossPct(+e.target.value)} />
        </div>
        <button className="btn" onClick={run} disabled={loading}>{loading ? 'Simulating?' : 'Run Simulation'}</button>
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
            <h3 className="font-semibold">Simulation Summary</h3>
            <div className="text-sm text-slate-300 space-y-1">
              <div><span className="text-slate-400">Ending Balance:</span> ${'{'}result.metrics.endingBalance.toFixed(2){'}'}</div>
              <div><span className="text-slate-400">CAGR:</span> {result.metrics.cagrPct.toFixed(2)}%</div>
              <div><span className="text-slate-400">Sharpe:</span> {result.metrics.sharpe.toFixed(2)}</div>
              <div><span className="text-slate-400">Max Drawdown:</span> {result.metrics.maxDrawdownPct.toFixed(2)}%</div>
              <div><span className="text-slate-400">Trades:</span> {result.trades.length}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
