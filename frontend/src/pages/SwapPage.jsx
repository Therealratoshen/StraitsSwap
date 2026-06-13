import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SwapCard from "@/components/SwapCard";
import DisclosureBanner from "@/components/DisclosureBanner";
import LiveNumber from "@/components/LiveNumber";
import { api } from "@/lib/api";
import { fmtCompactUSD, fmtBps, fmtRelativeTime, fmtAddress, fmtNumber } from "@/lib/format";
import { ArrowUpRight, Activity, ShieldCheck, ChevronRight } from "lucide-react";

const TickerItem = ({ pair, rate, change }) => (
  <div className="inline-flex items-center gap-2 px-4 border-r border-soft last:border-r-0">
    <span className="text-[12px] font-semibold text-navy">{pair}</span>
    <span className="font-mono text-[12px] text-navy/75">{rate}</span>
    <span className={`text-[11px] font-medium ${change >= 0 ? "text-emerald-600" : "text-coral"}`}>
      {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(2)}%
    </span>
  </div>
);

const SwapPage = () => {
  const [txs, setTxs] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.transactions({ limit: 8 }).then((d) => setTxs(d.transactions || [])).catch(() => {});
    api.stats().then(setStats).catch(() => {});
  }, []);

  const tickerData = [
    { pair: "XIDR/USDC", rate: "0.0000632", change: 0.12 },
    { pair: "XIDR/USDT", rate: "0.0000631", change: -0.08 },
    { pair: "USDC/USDT", rate: "1.0001", change: 0.01 },
    { pair: "XIDR/SGD", rate: "0.0000852", change: 0.05 },
    { pair: "USDC/IDR", rate: "15,820", change: -0.18 },
  ];

  return (
    <div className="bg-canvas min-h-[calc(100vh-64px)]">
      {/* Ticker */}
      <div className="bg-white border-b border-soft overflow-hidden">
        <div className="ticker-track inline-flex whitespace-nowrap py-2">
          {[...tickerData, ...tickerData, ...tickerData].map((t, i) => (
            <TickerItem key={i} {...t} />
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="text-[12px] uppercase tracking-[0.18em] text-teal font-semibold mb-2">Swap</div>
            <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-tight text-navy">Best on-chain rates for XIDR.</h1>
            <p className="mt-2 text-[15px] text-navy/65 max-w-2xl">
              Get a live quote, see every fee, swap in under a second. No sign-up — connect a wallet and trade.
            </p>
          </div>

          <DisclosureBanner />

          <SwapCard />

          {/* Trust strip */}
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="card-soft p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-teal flex-shrink-0" />
              <div>
                <div className="font-semibold text-[13.5px] text-navy">Non-custodial</div>
                <div className="text-[12px] text-navy/60">Funds never leave your wallet until you sign.</div>
              </div>
            </div>
            <div className="card-soft p-4 flex items-start gap-3">
              <Activity className="w-5 h-5 text-xidr flex-shrink-0" />
              <div>
                <div className="font-semibold text-[13.5px] text-navy">Real-time pricing</div>
                <div className="text-[12px] text-navy/60">Quotes refresh every 15 seconds via WebSocket.</div>
              </div>
            </div>
            <div className="card-soft p-4 flex items-start gap-3">
              <ArrowUpRight className="w-5 h-5 text-coral flex-shrink-0" />
              <div>
                <div className="font-semibold text-[13.5px] text-navy">Audit-grade receipts</div>
                <div className="text-[12px] text-navy/60">Exportable, signed, immutable.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Side: Live activity */}
        <aside className="space-y-5 lg:sticky lg:top-20 self-start">
          <div className="card-soft p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[12px] uppercase tracking-[0.16em] text-navy/55 font-semibold">Pool stats</span>
              <span className="chip chip-success !text-[10px]"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-dot mr-1" /> Live</span>
            </div>
            {stats && (
              <div className="space-y-3">
                <div className="flex justify-between"><span className="text-[12.5px] text-navy/60">TVL</span><span className="font-mono text-[14px] text-navy"><LiveNumber value={stats.tvl} format={(v) => fmtCompactUSD(v)} /></span></div>
                <div className="flex justify-between"><span className="text-[12.5px] text-navy/60">24h Volume</span><span className="font-mono text-[14px] text-navy"><LiveNumber value={stats.volume_24h} format={(v) => fmtCompactUSD(v)} /></span></div>
                <div className="flex justify-between"><span className="text-[12.5px] text-navy/60">Avg spread</span><span className="font-mono text-[14px] text-navy">{fmtBps(stats.avg_spread_bps)}</span></div>
                <div className="flex justify-between"><span className="text-[12.5px] text-navy/60">Active wallets</span><span className="font-mono text-[14px] text-navy">{fmtNumber(stats.unique_wallets_24h, 0)}</span></div>
              </div>
            )}
          </div>

          <div className="card-soft p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[12px] uppercase tracking-[0.16em] text-navy/55 font-semibold">Recent swaps</span>
              <Link to="/history" className="text-[12px] text-teal hover:underline inline-flex items-center gap-0.5">All <ChevronRight className="w-3 h-3" /></Link>
            </div>
            <div className="space-y-2">
              {txs.slice(0, 6).map((t) => (
                <div key={t.tx_hash} className="flex items-center justify-between text-[12.5px]">
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${t.status === "confirmed" ? "bg-emerald-500" : t.status === "pending" ? "bg-amber-500" : "bg-coral"}`} />
                    <span className="font-mono text-navy/75">{fmtAddress(t.wallet)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-navy/75">
                    <span>{t.from_asset}</span>
                    <ArrowUpRight className="w-3 h-3 text-teal" />
                    <span>{t.to_asset}</span>
                  </div>
                  <span className="text-navy/45 text-[11.5px]">{fmtRelativeTime(t.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default SwapPage;
