"use client";

import { useState } from 'react';

export default function TickerSearch({ onSelect }: { onSelect: (symbol: string) => void }) {
  const [input, setInput] = useState('AAPL');

  return (
    <div className="flex gap-2">
      <input
        className="input"
        placeholder="Enter ticker symbol e.g. AAPL"
        value={input}
        onChange={(e) => setInput(e.target.value.toUpperCase())}
      />
      <button className="btn" onClick={() => onSelect(input.trim())}>Load</button>
    </div>
  );
}
