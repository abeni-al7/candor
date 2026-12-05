// Estimated cost of Gemini calls, shown so a founder (and a reviewer) can see what each reply costs.
// List prices for Gemini 3.5 Flash-Lite, standard paid tier, USD per 1M tokens, checked 5 Dec 2026.
// A free-tier key pays nothing; these are what the same calls would cost on a paid key.
export const PRICE_PER_M = { input: 0.3, output: 2.5 };

export interface Usage {
  tokensIn: number;
  tokensOut: number;
}

export const ZERO: Usage = { tokensIn: 0, tokensOut: 0 };

export function costUsd(u: Usage): number {
  return (u.tokensIn * PRICE_PER_M.input + u.tokensOut * PRICE_PER_M.output) / 1_000_000;
}

export function fmtUsd(v: number): string {
  if (v === 0) return "$0";
  if (v < 0.0001) return "<$0.0001";
  return `$${v.toFixed(4)}`;
}

export function addUsage(a: Usage, b: Usage): Usage {
  return { tokensIn: a.tokensIn + b.tokensIn, tokensOut: a.tokensOut + b.tokensOut };
}
