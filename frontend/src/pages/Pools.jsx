import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { fmtCompactUSD, fmtBps, fmtNumber } from "@/lib/format";
import { TrendingUp, ChevronRight, Plus } from "lucide-react";
import { POOLS } from "@/constants/testIds";

const PoolCard = ({ p }) => {
  const comingSoon = p.status !== "operational";
  return (
    <Link
      to={`/pools/${p.id}`}
      data-testid={POOLS.row(p.id)}
      className={`card-soft p-5 block hover:border-teal/30 hover:shadow-md transition group ${comingSoon ? "opacity-80" : ""}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-1.5">
            <span className="w-9 h-9 rounded-full bg-xidr flex items-center justify-center text-white font-bold text-[11px] ring-2 ring-white">XI</span>
            <span className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-[11px] ring-2 ring-white"
                  style={{ background: p.quote_asset === "USDC" ? "#2775CA" : p.quote_asset === "USDT" ? "#26A17B" : p.quote_asset === "ETH" ? "#627EEA" : "#F7931A" }}>
              {p.quote_asset.slice(0, 2)}
            </span>
          </div>
          <div>
            <div className="font-semibold text-[16px] text-navy">{p.pair}</div>
            <div className="text-[11.5px] text-navy/55">{p.chain} · Fee {fmtBps(p.fee_tier_bps)}</div>
          </div>
        </div>
        {comingSoon
          ? <span className="chip chip-warn">Phase 2</span>
          : <span className="chip chip-success">Live</span>}
      </div>
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.12em] text-navy/45 font-semibold">TVL</div>
          <div className="font-mono text-[15px] text-navy">{fmtCompactUSD(p.tvl)}</div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.12em] text-navy/45 font-semibold">24h Vol</div>
          <div className="font-mono text-[15px] text-navy">{fmtCompactUSD(p.volume_24h)}</div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.12em] text-navy/45 font-semibold">APY</div>
          <div className="font-mono text-[15px] text-emerald-600">{fmtNumber(p.apy, 1)}%</div>
        </div>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-soft">
        <span className="inline-flex items-center gap-1.5 text-[12px] text-teal font-medium">
          <TrendingUp className="w-3.5 h-3.5" /> Spread {fmtBps(p.spread_bps)}
        </span>
        <span className="inline-flex items-center gap-1 text-[12px] text-navy/55 group-hover:text-teal transition">
          View pool <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Link>
  );
};

const Pools = () => {
  const [pools, setPools] = useState([]);

  useEffect(() => {
    api.pools().then(setPools).catch(() => {});
  }, []);

  const live = pools.filter((p) => p.status === "operational");
  const upcoming = pools.filter((p) => p.status !== "operational");

  const totalTvl = pools.reduce((a, b) => a + b.tvl, 0);
  const totalVol = pools.reduce((a, b) => a + b.volume_24h, 0);

  return (
    <div data-testid={POOLS.page} className="bg-canvas">
      <div className="bg-white border-b border-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="text-[12px] uppercase tracking-[0.18em] text-teal font-semibold mb-2">Liquidity</div>
              <h1 className="text-[32px] sm:text-[40px] font-semibold tracking-tight text-navy">Pools &amp; Markets</h1>
              <p className="mt-2 text-[15px] text-navy/65 max-w-2xl">
                Provide liquidity to earn swap fees pro-rata. All pools run on audited smart contracts with multisig pause protection.
              </p>
            </div>
            <div className="flex gap-8 sm:gap-12">
              <div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold">Total TVL</div>
                <div className="font-mono text-[22px] text-navy font-medium">{fmtCompactUSD(totalTvl)}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold">24h Volume</div>
                <div className="font-mono text-[22px] text-navy font-medium">{fmtCompactUSD(totalVol)}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold">Live Pools</div>
                <div className="font-mono text-[22px] text-navy font-medium">{live.length}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[20px] font-semibold tracking-tight text-navy">Live pools</h2>
            <span className="chip chip-success">{live.length} active</span>
          </div>
          <div data-testid={POOLS.table} className="grid sm:grid-cols-2 lg:grid-cols-2 gap-4">
            {live.map((p) => <PoolCard key={p.id} p={p} />)}
          </div>
        </section>

        {upcoming.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[20px] font-semibold tracking-tight text-navy">Coming in Phase 2</h2>
              <span className="chip chip-warn">{upcoming.length} upcoming</span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-4">
              {upcoming.map((p) => <PoolCard key={p.id} p={p} />)}
            </div>
          </section>
        )}

        <section className="card-elev bg-navy text-white p-8 relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-72 h-72 rounded-full bg-teal/25 blur-3xl" />
          <div className="relative">
            <div className="text-[12px] uppercase tracking-[0.18em] text-xidr font-semibold mb-3">For Market Makers</div>
            <h3 className="text-[24px] sm:text-[28px] font-semibold tracking-tight max-w-2xl">
              Provide professional XIDR liquidity. Earn spread plus 70% of protocol fees.
            </h3>
            <p className="mt-3 text-white/65 max-w-xl text-[14px]">
              We accept KYC&apos;d market makers running signed price feeds with uptime SLAs. Minimum capital $250K per pool.
            </p>
            <button className="mt-5 inline-flex items-center gap-2 h-11 px-5 rounded-[10px] bg-white text-navy hover:bg-white/90 font-medium">
              <Plus className="w-4 h-4" /> Apply to become an MM
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Pools;
