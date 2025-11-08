"use client";

import { useMemo, useState } from 'react';

export default function AgentPanel({ symbol }: { symbol: string }) {
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState<string>('');

  const disabled = useMemo(() => !symbol || loading, [symbol, loading]);

  const run = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol })
      });
      const data = await res.json();
      setText(data.message || '');
    } catch (_) {
      setText('Agent failed to respond.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold">AI Agent Recommendation</h3>
        <button className="btn" onClick={run} disabled={disabled}>{loading ? 'Thinking?' : 'Analyze'}</button>
      </div>
      <div className="text-slate-300 whitespace-pre-wrap text-sm leading-6 min-h-[120px]">
        {text || 'Click Analyze to get insights, risks, and a strategy suggestion.'}
      </div>
    </div>
  );
}
