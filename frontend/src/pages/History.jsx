import React, { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { fmtAddress, fmtBps, fmtNumber, fmtUSD, fmtRelativeTime } from "@/lib/format";
import { Download, ExternalLink, Filter, Search } from "lucide-react";
import { HISTORY } from "@/constants/testIds";
import { useWallet } from "@/context/WalletContext";

const STATUSES = ["all", "confirmed", "pending", "failed"];
const PAIRS = ["all", "XIDR/USDC", "XIDR/USDT", "XIDR/ETH", "XIDR/BTC"];

const StatusPill = ({ status }) => {
  const cls = status === "confirmed" ? "chip-success" : status === "pending" ? "chip-warn" : "chip-danger";
  return <span className={`chip ${cls}`}>{status}</span>;
};

const History = () => {
  const { wallet } = useWallet();
  const [txs, setTxs] = useState([]);
  const [status, setStatus] = useState("all");
  const [pair, setPair] = useState("all");
  const [search, setSearch] = useState("");
  const [scope, setScope] = useState("all"); // all | mine

  useEffect(() => {
    const params = {};
    if (status !== "all") params.status = status;
    if (pair !== "all") params.pair = pair;
    if (scope === "mine" && wallet) params.wallet = wallet.address;
    params.limit = 100;
    api.transactions(params).then((d) => setTxs(d.transactions || [])).catch(() => {});
  }, [status, pair, scope, wallet]);

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    if (!s) return txs;
    return txs.filter((t) =>
      t.tx_hash.toLowerCase().includes(s) ||
      t.wallet.toLowerCase().includes(s) ||
      `${t.from_asset}${t.to_asset}`.toLowerCase().includes(s)
    );
  }, [txs, search]);

  const exportCSV = () => {
    const header = ["timestamp", "tx_hash", "wallet", "from_asset", "from_amount", "to_asset", "to_amount", "rate", "spread_bps", "protocol_fee_bps", "network_fee_usd", "status"];
    const rows = filtered.map((t) => [
      new Date(t.timestamp).toISOString(),
      t.tx_hash, t.wallet,
      t.from_asset, t.from_amount,
      t.to_asset, t.to_amount,
      t.rate, t.spread_bps, t.protocol_fee_bps, t.network_fee_usd, t.status,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `straitsswap-history-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const volumeUsd = filtered.reduce((acc, t) => {
    // rough notional in usd
    if (t.from_asset === "USDC" || t.from_asset === "USDT") return acc + t.from_amount;
    if (t.to_asset === "USDC" || t.to_asset === "USDT") return acc + t.to_amount;
    return acc + t.from_amount * t.rate;
  }, 0);

  return (
    <div data-testid={HISTORY.page} className="bg-canvas min-h-[calc(100vh-64px)]">
      <div className="bg-white border-b border-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="text-[12px] uppercase tracking-[0.18em] text-teal font-semibold mb-2">History</div>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-tight text-navy">Transactions</h1>
          <p className="mt-2 text-[15px] text-navy/65 max-w-2xl">
            Audit-grade transaction history. Every swap is on-chain, signed, and recoverable from the block explorer.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
        {/* Toolbar */}
        <div className="card-soft p-4 flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="flex items-center gap-2">
            <button onClick={() => setScope("all")} className={`h-9 px-3 rounded-md text-[13px] font-medium ${scope === "all" ? "bg-teal text-white" : "bg-surface text-navy/70 hover:bg-surface/70"}`}>All swaps</button>
            <button onClick={() => setScope("mine")} className={`h-9 px-3 rounded-md text-[13px] font-medium ${scope === "mine" ? "bg-teal text-white" : "bg-surface text-navy/70 hover:bg-surface/70"}`} disabled={!wallet}>
              My swaps {wallet && <span className="text-[11px] opacity-70 ml-1">({fmtAddress(wallet.address)})</span>}
            </button>
          </div>

          <div className="flex-1 flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-4 h-4 text-navy/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search hash, wallet, pair"
                className="h-9 pl-9 pr-3 rounded-md bg-surface text-[13px] w-60 outline-none border border-transparent focus:border-teal/30"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-navy/45" />
              <select data-testid={HISTORY.filterStatus} value={status} onChange={(e) => setStatus(e.target.value)} className="h-9 px-2 rounded-md bg-surface text-[13px] border border-transparent focus:border-teal/30 outline-none">
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select data-testid={HISTORY.filterPair} value={pair} onChange={(e) => setPair(e.target.value)} className="h-9 px-2 rounded-md bg-surface text-[13px] border border-transparent focus:border-teal/30 outline-none">
                {PAIRS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <button data-testid={HISTORY.exportCsv} onClick={exportCSV} className="btn-secondary inline-flex items-center gap-2">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>

        {/* Summary */}
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="card-soft p-4">
            <div className="text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold">Transactions</div>
            <div className="font-mono text-[22px] text-navy">{filtered.length}</div>
          </div>
          <div className="card-soft p-4">
            <div className="text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold">Notional volume</div>
            <div className="font-mono text-[22px] text-navy">{fmtUSD(volumeUsd, 2)}</div>
          </div>
          <div className="card-soft p-4">
            <div className="text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold">Fill rate</div>
            <div className="font-mono text-[22px] text-emerald-600">
              {filtered.length ? fmtNumber((filtered.filter((t) => t.status === "confirmed").length / filtered.length) * 100, 2) : "0.00"}%
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card-soft overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-surface text-[11px] uppercase tracking-[0.12em] text-navy/55 font-semibold">
            <div className="col-span-2">Time</div>
            <div className="col-span-2">Pair</div>
            <div className="col-span-2">From</div>
            <div className="col-span-2">To</div>
            <div className="col-span-1">Spread</div>
            <div className="col-span-2">Wallet</div>
            <div className="col-span-1 text-right">Status</div>
          </div>
          <div>
            {filtered.length === 0 && (
              <div className="text-center py-16 text-[13px] text-navy/55">No transactions match these filters.</div>
            )}
            {filtered.map((t) => (
              <div key={t.tx_hash} data-testid={HISTORY.row(t.tx_hash.slice(0, 10))} className="grid grid-cols-2 md:grid-cols-12 gap-4 px-5 py-4 border-t border-soft text-[13px] items-center hover:bg-surface/60 transition">
                <div className="col-span-2 text-navy/65">
                  <div>{new Date(t.timestamp).toLocaleString()}</div>
                  <div className="text-[11.5px] text-navy/40">{fmtRelativeTime(t.timestamp)}</div>
                </div>
                <div className="col-span-2 font-mono text-navy">{t.from_asset}/{t.to_asset}</div>
                <div className="col-span-2 font-mono">{fmtNumber(t.from_amount, t.from_asset === "XIDR" ? 2 : 4)} <span className="text-navy/55">{t.from_asset}</span></div>
                <div className="col-span-2 font-mono">{fmtNumber(t.to_amount, t.to_asset === "XIDR" ? 2 : 4)} <span className="text-navy/55">{t.to_asset}</span></div>
                <div className="col-span-1 font-mono text-navy/70">{fmtBps(t.spread_bps)}</div>
                <div className="col-span-2 font-mono text-[12px] text-navy/70">{fmtAddress(t.wallet)}</div>
                <div className="col-span-1 flex items-center justify-end gap-2">
                  <StatusPill status={t.status} />
                  <a href={t.explorer_url} target="_blank" rel="noreferrer" className="text-navy/40 hover:text-teal">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default History;
