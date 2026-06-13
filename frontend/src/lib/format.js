// Display formatters tuned for tabular numerals (PRD §A.3).

const num = (digits) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export const fmtUSD = (n, digits = 2) => "$" + num(digits).format(Number(n || 0));
export const fmtNumber = (n, digits = 2) => num(digits).format(Number(n || 0));

export const fmtCompact = (n) => {
  const v = Number(n || 0);
  const abs = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(2)}K`;
  return num(0).format(v);
};

export const fmtCompactUSD = (n) => "$" + fmtCompact(n);

export const fmtBps = (bps) => `${(Number(bps) / 100).toFixed(2)}%`;

export const fmtToken = (n, symbol) => {
  const v = Number(n || 0);
  if (symbol === "XIDR") return num(2).format(v) + " XIDR";
  if (symbol === "ETH" || symbol === "BTC") return v.toFixed(8) + " " + symbol;
  return num(6).format(v) + " " + symbol;
};

export const fmtAddress = (a) => {
  if (!a) return "";
  if (a.length <= 14) return a;
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
};

export const fmtRate = (rate, from, to) => {
  const r = Number(rate || 0);
  if (r === 0) return `1 ${from} = 0 ${to}`;
  // Show up to 8 significant digits without scientific notation
  let decimals = 6;
  if (r < 0.0001) decimals = 8;
  if (r < 0.000001) decimals = 10;
  return `1 ${from} = ${r.toFixed(decimals)} ${to}`;
};

export const fmtRelativeTime = (iso) => {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

export const ASSET_META = {
  XIDR: { name: "Rupiah Token", color: "#F59E0B", chain: "Solana" },
  USDC: { name: "USD Coin", color: "#2775CA", chain: "Solana" },
  USDT: { name: "Tether USD", color: "#26A17B", chain: "Solana" },
  ETH: { name: "Wrapped Ether", color: "#627EEA", chain: "Solana" },
  BTC: { name: "Wrapped Bitcoin", color: "#F7931A", chain: "Solana" },
};
