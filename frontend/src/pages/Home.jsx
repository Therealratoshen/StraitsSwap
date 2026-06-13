import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SwapCard from "@/components/SwapCard";
import LiveNumber from "@/components/LiveNumber";
import { api } from "@/lib/api";
import { fmtCompact, fmtCompactUSD, fmtBps, fmtNumber } from "@/lib/format";
import { ShieldCheck, Zap, Eye, ArrowRight, TrendingUp, Lock, Layers, Activity, ChevronRight, Globe, FileSearch, Code2 } from "lucide-react";
import { HERO, NAV } from "@/constants/testIds";

const VIDEO_URL = "https://customer-assets.emergentagent.com/job_a0a7591b-8c34-469d-bca4-d2a82e589728/artifacts/6frpnjj5_can_you_generate_the_video_abo.mp4";

const StatBlock = ({ label, value, sub }) => (
  <div className="flex flex-col">
    <div className="text-[11px] uppercase tracking-[0.16em] text-white/60 font-semibold mb-1.5">{label}</div>
    <div className="font-mono text-[28px] sm:text-[32px] leading-none font-medium text-white tracking-tight">{value}</div>
    {sub && <div className="text-[12px] text-white/55 mt-1">{sub}</div>}
  </div>
);

const Feature = ({ icon: Icon, title, body, accent = "teal" }) => (
  <div className="card-soft p-6 hover:border-teal/30 hover:shadow-md transition group">
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${
      accent === "teal" ? "bg-teal/10 text-teal" :
      accent === "xidr" ? "bg-xidr/10 text-xidr" :
      "bg-coral/10 text-coral"
    }`}>
      <Icon className="w-5 h-5" />
    </div>
    <h3 className="font-semibold text-[17px] text-navy mb-1.5 tracking-tight">{title}</h3>
    <p className="text-[14px] text-navy/65 leading-relaxed">{body}</p>
  </div>
);

const PairRow = ({ pair, tvl, vol, spread, status, badge }) => (
  <div className="flex items-center justify-between p-4 rounded-xl border border-soft hover:border-teal/30 hover:bg-teal/[0.02] transition">
    <div className="flex items-center gap-3">
      <div className="flex -space-x-1.5">
        <span className="w-8 h-8 rounded-full bg-xidr flex items-center justify-center text-white text-[10px] font-bold ring-2 ring-white">XI</span>
        <span className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold ring-2 ring-white"
              style={{ background: pair.includes("USDC") ? "#2775CA" : pair.includes("USDT") ? "#26A17B" : pair.includes("ETH") ? "#627EEA" : "#F7931A" }}>
          {pair.split("/")[1]?.slice(0, 2)}
        </span>
      </div>
      <div>
        <div className="font-semibold text-navy text-[14.5px]">{pair}</div>
        <div className="text-[11.5px] text-navy/55">Solana · Audited</div>
      </div>
      {badge && <span className="chip chip-warn !ml-2">{badge}</span>}
    </div>
    <div className="hidden sm:flex items-center gap-8 font-mono text-[13px] text-navy/80">
      <div>{tvl}</div>
      <div>{vol}</div>
      <div>{spread}</div>
    </div>
    <ChevronRight className="w-4 h-4 text-navy/30" />
  </div>
);

const Home = () => {
  const [stats, setStats] = useState({ tvl: 510_000, volume_24h: 358_910, swaps_24h: 1284, avg_spread_bps: 21, unique_wallets_24h: 312 });
  const [pools, setPools] = useState([]);

  useEffect(() => {
    api.stats().then(setStats).catch(() => {});
    api.pools().then(setPools).catch(() => {});
    const id = setInterval(() => {
      setStats((s) => ({
        ...s,
        tvl: s.tvl * (1 + (Math.random() - 0.5) * 0.003),
        volume_24h: s.volume_24h * (1 + (Math.random() - 0.5) * 0.006),
        swaps_24h: s.swaps_24h + Math.floor(Math.random() * 3),
      }));
    }, 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      {/* HERO */}
      <section data-testid={HERO.section} className="relative overflow-hidden bg-navy">
        <video
          data-testid={HERO.video}
          src={VIDEO_URL}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 hero-shroud" />
        <div className="absolute inset-0 dot-grid opacity-[0.15] mix-blend-overlay" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 lg:pt-24 lg:pb-32 grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-white">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-[12px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
              Live on Solana · Phase 1 launched
            </span>
            <h1 data-testid={HERO.heading} className="mt-5 text-[42px] sm:text-[54px] lg:text-[64px] leading-[1.05] font-semibold tracking-tight">
              Swap <span className="text-xidr">XIDR</span><br />
              instantly.<br />
              <span className="text-white/70">Best rates. Professional depth.</span>
            </h1>
            <p className="mt-5 text-[16px] sm:text-[17px] text-white/80 leading-relaxed max-w-xl">
              The non-custodial liquidity venue for Indonesia&apos;s digital rupiah. Built for businesses, traders and protocols that need transparent, on-chain FX.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link data-testid={HERO.ctaSwap} to="/swap" className="btn-primary inline-flex items-center gap-2 px-7">
                Start swapping <ArrowRight className="w-4 h-4" />
              </Link>
              <Link data-testid={HERO.ctaPools} to="/pools" className="inline-flex items-center gap-2 h-12 px-6 rounded-[10px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium backdrop-blur-sm">
                Browse pools
              </Link>
            </div>
            <div className="mt-9 flex items-center gap-5 text-[12px] text-white/55">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-xidr" /> Audited contracts</span>
              <span className="inline-flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-xidr" /> Non-custodial</span>
              <span className="inline-flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-xidr" /> 99.9% uptime</span>
            </div>
          </div>

          <div className="relative lg:pl-6">
            <div className="absolute -top-6 -right-2 hidden lg:flex items-center gap-2 chip chip-xidr">
              <span className="w-1.5 h-1.5 rounded-full bg-xidr pulse-dot" /> 1 XIDR ≈ 0.0000632 USDC
            </div>
            <SwapCard />
          </div>
        </div>

        {/* Stats bar */}
        <div data-testid={HERO.statsBar} className="relative border-t border-white/10 bg-black/35 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatBlock label="Total Value Locked" value={<LiveNumber value={stats.tvl} format={(v) => fmtCompactUSD(v)} />} sub="Across active pools" />
            <StatBlock label="24h Volume" value={<LiveNumber value={stats.volume_24h} format={(v) => fmtCompactUSD(v)} />} sub={`${stats.swaps_24h} swaps`} />
            <StatBlock label="Avg XIDR Spread" value={<LiveNumber value={stats.avg_spread_bps} format={(v) => fmtBps(v)} />} sub="Best in market" />
            <StatBlock label="Active Wallets (24h)" value={<LiveNumber value={stats.unique_wallets_24h} format={(v) => fmtNumber(v, 0)} />} sub="Across 8 countries" />
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="bg-canvas dot-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl mb-12">
            <div className="text-[12px] uppercase tracking-[0.18em] text-teal font-semibold mb-3">Why StraitsSwap</div>
            <h2 className="text-[32px] sm:text-[40px] leading-tight font-semibold text-navy tracking-tight">
              Purpose-built for the digital rupiah economy.
            </h2>
            <p className="mt-4 text-[16px] text-navy/65 leading-relaxed">
              We&apos;re not a general DEX with a side of XIDR. We&apos;re the on-chain FX layer for Indonesia&apos;s stablecoin — engineered for businesses that move millions and traders who watch spreads.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <Feature icon={TrendingUp} title="Deep XIDR liquidity" body="Professional market makers and concentrated AMM pools deliver sub-25 bps spreads even at $100K+ ticket sizes." accent="teal" />
            <Feature icon={Lock} title="Non-custodial by design" body="Smart contracts hold no custody. Funds move directly from your wallet — you sign every transaction." accent="teal" />
            <Feature icon={Eye} title="Radical fee transparency" body="Every basis point disclosed before you swap. No hidden spreads, no surprise routing fees, no MEV." accent="xidr" />
            <Feature icon={Zap} title="Solana-fast settlement" body="400ms finality. Most swaps settle in under 1 second. Costs measured in fractions of a cent." accent="teal" />
            <Feature icon={Code2} title="API & WebSocket" body="REST + WS streams for institutional trading, treasury automation, and protocol integrations." accent="xidr" />
            <Feature icon={FileSearch} title="Audit-grade receipts" body="Exportable CSV history, signed receipts and immutable on-chain proof. Built for accounting and compliance." accent="coral" />
          </div>
        </div>
      </section>

      {/* SUPPORTED PAIRS */}
      <section className="bg-white border-y border-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-[12px] uppercase tracking-[0.18em] text-teal font-semibold mb-2">Markets</div>
              <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-navy">Supported XIDR pairs</h2>
            </div>
            <Link to="/pools" className="btn-ghost inline-flex items-center gap-1">
              All pools <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="hidden sm:grid grid-cols-2 sm:grid-cols-3 gap-3 px-4 mb-2 text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold">
            <div></div>
            <div className="text-right grid grid-cols-3 col-span-1 sm:col-span-2 sm:flex sm:gap-8 sm:justify-end sm:pr-9">
              <span>TVL</span>
              <span>24h Vol</span>
              <span>Spread</span>
            </div>
          </div>

          <div className="space-y-2">
            {(pools.length ? pools : [
              { id: "XIDR-USDC", pair: "XIDR/USDC", tvl: 248320, volume_24h: 184500, spread_bps: 18, status: "operational" },
              { id: "XIDR-USDT", pair: "XIDR/USDT", tvl: 196140, volume_24h: 142870, spread_bps: 22, status: "operational" },
              { id: "XIDR-ETH", pair: "XIDR/ETH", tvl: 64200, volume_24h: 31540, spread_bps: 40, status: "coming_soon" },
              { id: "XIDR-BTC", pair: "XIDR/BTC", tvl: 41900, volume_24h: 18200, spread_bps: 45, status: "coming_soon" },
            ]).map((p) => (
              <Link key={p.id} to={`/pools/${p.id}`} className="block">
                <PairRow
                  pair={p.pair}
                  tvl={fmtCompactUSD(p.tvl)}
                  vol={fmtCompactUSD(p.volume_24h)}
                  spread={fmtBps(p.spread_bps)}
                  status={p.status}
                  badge={p.status === "coming_soon" ? "Phase 2" : null}
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CALLOUTS */}
      <section className="bg-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 card-elev p-8 bg-navy text-white relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-64 h-64 rounded-full bg-teal/20 blur-3xl" />
            <div className="absolute -right-20 bottom-0 w-80 h-80 rounded-full bg-xidr/10 blur-3xl" />
            <div className="relative">
              <div className="text-[12px] uppercase tracking-[0.18em] text-xidr font-semibold mb-3">For Businesses</div>
              <h3 className="text-[28px] sm:text-[34px] font-semibold tracking-tight mb-4">
              Pay suppliers in USDC. <br className="hidden sm:block" /> Settle from rupiah in seconds.
              </h3>
              <p className="text-white/70 text-[15px] leading-relaxed max-w-xl">
              Stop waiting 2–3 days for bank FX and burning 1–2% on wire fees. Mint XIDR via StraitsX, swap to USDC on StraitsSwap, pay your supplier — under 30 seconds, under 0.20% all-in.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/swap" className="btn-primary inline-flex items-center gap-2 px-6">Try a swap <ArrowRight className="w-4 h-4" /></Link>
                <Link to="/docs" className="btn-ghost text-white hover:bg-white/10">API docs</Link>
              </div>
            </div>
          </div>
          <div className="card-elev p-8 relative overflow-hidden bg-white">
            <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-teal/8 blur-2xl" />
            <Globe className="w-7 h-7 text-teal mb-4" />
            <h3 className="text-[22px] font-semibold tracking-tight text-navy mb-2">Built for Indonesia</h3>
            <p className="text-navy/65 text-[14px] leading-relaxed">
              IDR-native UX, Bahasa Indonesia support (coming Phase 2), and routing optimised for the XIDR ecosystem.
            </p>
            <ul className="mt-5 space-y-2.5 text-[13px] text-navy/75">
              <li className="flex items-center gap-2"><Layers className="w-4 h-4 text-teal" /> 2+ professional market makers per pool</li>
              <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-teal" /> Tier 1 KYC for &gt; $10K daily volume</li>
              <li className="flex items-center gap-2"><Activity className="w-4 h-4 text-teal" /> 24/7 ops monitoring &amp; status page</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA strip */}
      <section className="bg-white border-t border-soft">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
              <h3 className="text-[28px] sm:text-[36px] font-semibold tracking-tight text-navy">Ready to move rupiah on-chain?</h3>
          <p className="mt-3 text-navy/65 text-[16px]">No sign-up. Connect a wallet, get a quote, and you&apos;re trading.</p>
          <div className="mt-6 flex justify-center gap-3 flex-wrap">
            <Link to="/swap" className="btn-primary px-7 inline-flex items-center gap-2">Launch the swap <ArrowRight className="w-4 h-4" /></Link>
            <Link to="/status" className="btn-ghost">View status</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
