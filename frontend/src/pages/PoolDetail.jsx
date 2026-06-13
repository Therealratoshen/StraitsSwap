import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api } from "@/lib/api";
import { fmtCompactUSD, fmtBps, fmtNumber, fmtRelativeTime, fmtAddress } from "@/lib/format";
import { ArrowLeft, Plus, Minus, Loader2, ChevronRight, AlertTriangle, ShieldCheck, Trash2 } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { POOLS } from "@/constants/testIds";
import { toast } from "sonner";

const RANGES = ["7d", "30d", "90d"];

const PoolDetail = () => {
  const { id } = useParams();
  const [pool, setPool] = useState(null);
  const [chart, setChart] = useState([]);
  const [range, setRange] = useState("7d");
  const [tab, setTab] = useState("deposit");
  const [base, setBase] = useState("");
  const [quote, setQuote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [positions, setPositions] = useState([]);
  const [txs, setTxs] = useState([]);
  const { wallet, openModal } = useWallet();

  useEffect(() => {
    api.pool(id).then(setPool).catch(() => toast.error("Pool not found"));
    api.poolChart(id, range).then((r) => setChart(r.series || [])).catch(() => {});
    api.transactions({ pair: id.replace("-", "/"), limit: 15 }).then((d) => setTxs(d.transactions || [])).catch(() => {});
  }, [id, range]);

  useEffect(() => {
    if (wallet) {
      api.lpList(wallet.address).then((d) => setPositions((d.positions || []).filter((p) => p.pool_id === id))).catch(() => {});
      return;
    }
    // clear positions when wallet disconnects
    Promise.resolve().then(() => setPositions([]));
  }, [wallet, id]);

  if (!pool) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-navy/55">
        <Loader2 className="w-6 h-6 animate-spin mx-auto" />
      </div>
    );
  }

  const onDeposit = async () => {
    if (!wallet) { openModal(); return; }
    const ab = Number(base), aq = Number(quote);
    if (!ab || !aq) { toast.error("Enter both amounts"); return; }
    setSubmitting(true);
    try {
      const pos = await api.lpDeposit({
        wallet: wallet.address,
        pool_id: id,
        amount_base: ab,
        amount_quote: aq,
      });
      setPositions((s) => [pos, ...s]);
      setBase(""); setQuote("");
      toast.success("Liquidity deposited");
      const refreshed = await api.pool(id);
      setPool(refreshed);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Deposit failed");
    } finally {
      setSubmitting(false);
    }
  };

  const onWithdraw = async (posId) => {
    try {
      await api.lpWithdraw(posId);
      setPositions((s) => s.filter((p) => p.id !== posId));
      toast.success("Liquidity withdrawn");
    } catch (e) {
      toast.error("Withdraw failed");
    }
  };

  const ratio = pool.tvl > 0 ? (pool.tvl / 2) : 0; // assume 50/50

  return (
    <div data-testid={POOLS.detail} className="bg-canvas">
      <div className="bg-white border-b border-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link to="/pools" className="inline-flex items-center gap-1.5 text-[13px] text-navy/55 hover:text-teal mb-4">
            <ArrowLeft className="w-4 h-4" /> All pools
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="flex -space-x-2">
                <span className="w-12 h-12 rounded-full bg-xidr flex items-center justify-center text-white font-bold ring-4 ring-white">XI</span>
                <span className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ring-4 ring-white"
                      style={{ background: pool.quote_asset === "USDC" ? "#2775CA" : pool.quote_asset === "USDT" ? "#26A17B" : pool.quote_asset === "ETH" ? "#627EEA" : "#F7931A" }}>
                  {pool.quote_asset.slice(0, 2)}
                </span>
              </div>
              <div>
                <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-navy">{pool.pair}</h1>
                <div className="flex items-center gap-3 mt-1">
                  <span className={`chip ${pool.status === "operational" ? "chip-success" : "chip-warn"}`}>
                    {pool.status === "operational" ? "Live" : "Phase 2"}
                  </span>
                  <span className="text-[12.5px] text-navy/55">{pool.chain} · Fee tier {fmtBps(pool.fee_tier_bps)}</span>
                </div>
              </div>
            </div>
            <Link to="/swap" className="btn-primary px-6 inline-flex items-center gap-2">Trade <ChevronRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid lg:grid-cols-3 gap-6">
        {/* Chart + stats */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card-soft p-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-5">
              <div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold">TVL</div>
                <div className="font-mono text-[22px] text-navy">{fmtCompactUSD(pool.tvl)}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold">24h Volume</div>
                <div className="font-mono text-[22px] text-navy">{fmtCompactUSD(pool.volume_24h)}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold">APY</div>
                <div className="font-mono text-[22px] text-emerald-600">{fmtNumber(pool.apy, 1)}%</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold">Spread</div>
                <div className="font-mono text-[22px] text-navy">{fmtBps(pool.spread_bps)}</div>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3">
              <div className="text-[14px] font-semibold text-navy">TVL history</div>
              <div className="flex gap-1">
                {RANGES.map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`h-7 px-3 rounded-md text-[11.5px] font-medium border ${range === r ? "bg-teal text-white border-teal" : "bg-white text-navy/70 border-soft hover:border-teal/30"}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chart}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0A6E6E" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#0A6E6E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="t" hide />
                  <YAxis tickFormatter={(v) => fmtCompactUSD(v)} tick={{ fontSize: 11, fill: "#64748B" }} width={60} />
                  <Tooltip
                    contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }}
                    formatter={(v) => [fmtCompactUSD(v), "TVL"]}
                    labelFormatter={(l) => new Date(l).toLocaleString()}
                  />
                  <Area type="monotone" dataKey="tvl" stroke="#0A6E6E" strokeWidth={2} fill="url(#g1)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-soft p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-semibold text-navy">Recent trades</h3>
              <Link to="/history" className="text-[12px] text-teal hover:underline">View all</Link>
            </div>
            <div className="space-y-1">
              {txs.length === 0 && <div className="text-[13px] text-navy/45 py-6 text-center">No recent trades on this pool.</div>}
              {txs.slice(0, 10).map((t) => (
                <div key={t.tx_hash} className="flex items-center justify-between text-[12.5px] py-2 border-b border-soft last:border-0">
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${t.status === "confirmed" ? "bg-emerald-500" : "bg-amber-500"}`} />
                    <span className="font-mono text-navy/75">{fmtAddress(t.wallet)}</span>
                  </div>
                  <div className="font-mono text-navy/80">{t.from_asset} → {t.to_asset}</div>
                  <div className="font-mono text-navy/65 hidden sm:block">{fmtNumber(t.from_amount, 2)}</div>
                  <span className="text-navy/45 text-[11.5px]">{fmtRelativeTime(t.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* LP Portal */}
        <aside className="lg:sticky lg:top-20 self-start space-y-5">
          <div className="card-elev p-5">
            <div className="flex bg-surface rounded-lg p-1 mb-4">
              <button
                data-testid={POOLS.depositTab}
                onClick={() => setTab("deposit")}
                className={`flex-1 h-9 rounded-md text-[13px] font-semibold transition ${tab === "deposit" ? "bg-white shadow-sm text-navy" : "text-navy/55"}`}
              >
                Deposit
              </button>
              <button
                data-testid={POOLS.withdrawTab}
                onClick={() => setTab("withdraw")}
                className={`flex-1 h-9 rounded-md text-[13px] font-semibold transition ${tab === "withdraw" ? "bg-white shadow-sm text-navy" : "text-navy/55"}`}
              >
                Positions
              </button>
            </div>

            {tab === "deposit" ? (
              <div className="space-y-3">
                <div className="bg-surface rounded-xl p-3.5">
                  <div className="flex justify-between mb-1.5"><span className="text-[11px] uppercase tracking-[0.12em] text-navy/55 font-semibold">{pool.base_asset}</span><span className="text-[11px] text-navy/55">Pool: {fmtCompactUSD(ratio)}</span></div>
                  <input
                    data-testid={POOLS.depositBase}
                    value={base}
                    onChange={(e) => setBase(e.target.value.replace(/[^0-9.]/g, ""))}
                    placeholder="0"
                    className="w-full bg-transparent outline-none font-mono text-[22px] text-navy"
                  />
                </div>
                <div className="text-center text-navy/40 text-[20px] leading-none">+</div>
                <div className="bg-surface rounded-xl p-3.5">
                  <div className="flex justify-between mb-1.5"><span className="text-[11px] uppercase tracking-[0.12em] text-navy/55 font-semibold">{pool.quote_asset}</span><span className="text-[11px] text-navy/55">Pool: {fmtCompactUSD(ratio)}</span></div>
                  <input
                    data-testid={POOLS.depositQuote}
                    value={quote}
                    onChange={(e) => setQuote(e.target.value.replace(/[^0-9.]/g, ""))}
                    placeholder="0"
                    className="w-full bg-transparent outline-none font-mono text-[22px] text-navy"
                  />
                </div>

                <div className="bg-xidr/10 border border-xidr/30 rounded-lg p-3 flex items-start gap-2 text-[12px] text-navy/75">
                  <AlertTriangle className="w-4 h-4 text-xidr flex-shrink-0 mt-0.5" />
                  <span>Providing liquidity exposes you to impermanent loss. Estimated annualised IL: <span className="font-mono text-navy">~0.6%</span>.</span>
                </div>

                <button
                  data-testid={POOLS.depositSubmit}
                  disabled={submitting || pool.status !== "operational"}
                  onClick={onDeposit}
                  className="btn-primary w-full inline-flex items-center justify-center gap-2"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  {wallet ? (pool.status === "operational" ? "Deposit liquidity" : "Phase 2") : "Connect to deposit"}
                </button>

                <div className="flex items-center gap-2 text-[11.5px] text-navy/55 justify-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal" /> Smart contract audited by Ottersec
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {positions.length === 0 ? (
                  <div className="text-center py-8 text-[13px] text-navy/55">
                    {wallet ? "No positions in this pool yet." : "Connect a wallet to view positions."}
                  </div>
                ) : (
                  positions.map((p) => (
                    <div key={p.id} data-testid={POOLS.positionRow(p.id)} className="bg-surface rounded-xl p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="text-[11px] uppercase tracking-[0.14em] text-navy/55 font-semibold">Pool share</div>
                          <div className="font-mono text-[18px] text-navy">{fmtNumber(p.pool_share_pct, 4)}%</div>
                        </div>
                        <button
                          data-testid={POOLS.withdrawBtn(p.id)}
                          onClick={() => onWithdraw(p.id)}
                          className="h-8 px-3 rounded-md bg-white border border-soft text-coral hover:border-coral/40 inline-flex items-center gap-1.5 text-[12px]"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Withdraw
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[12px] mt-3">
                        <div>
                          <div className="text-navy/55">Deposited</div>
                          <div className="font-mono">{fmtNumber(p.deposited_base, 2)} {pool.base_asset}</div>
                          <div className="font-mono">{fmtNumber(p.deposited_quote, 4)} {pool.quote_asset}</div>
                        </div>
                        <div>
                          <div className="text-navy/55">Earned</div>
                          <div className="font-mono text-emerald-600">+${fmtNumber(p.earned_fees_usd, 4)}</div>
                          <div className="text-navy/45 text-[11px]">{fmtRelativeTime(p.deposited_at)}</div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default PoolDetail;
