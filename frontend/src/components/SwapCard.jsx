import React, { useEffect, useMemo, useState, useCallback } from "react";
import { ArrowDownUp, Loader2, RefreshCw, Info, ChevronDown, CheckCircle2, ExternalLink, X, AlertTriangle } from "lucide-react";
import { api } from "@/lib/api";
import { fmtNumber, fmtRate, fmtBps, fmtUSD, ASSET_META, fmtAddress } from "@/lib/format";
import { useWallet } from "@/context/WalletContext";
import { SWAP } from "@/constants/testIds";
import { toast } from "sonner";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import RiskModal from "@/components/RiskModal";

const ALL_ASSETS = ["XIDR", "USDC", "USDT", "ETH", "BTC"];
const SLIPPAGE_PRESETS = [
  { label: "0.1%", bps: 10, testId: SWAP.slippage01 },
  { label: "0.5%", bps: 50, testId: SWAP.slippage05 },
  { label: "1.0%", bps: 100, testId: SWAP.slippage10 },
];

const AssetButton = ({ symbol, onClick, testId }) => {
  const meta = ASSET_META[symbol] || {};
  return (
    <button
      data-testid={testId}
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 h-11 px-2.5 pr-3 rounded-lg bg-white border border-soft hover:border-teal/40 transition shrink-0"
    >
      <span className="w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-[11px]"
            style={{ background: meta.color || "#0F1E3D" }}>
        {symbol.slice(0, 2)}
      </span>
      <span className="font-semibold text-[15px] text-navy">{symbol}</span>
      <ChevronDown className="w-4 h-4 text-navy/40" />
    </button>
  );
};

const AssetPicker = ({ value, onChange, exclude, testId }) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div>
          <AssetButton symbol={value} onClick={() => setOpen(true)} testId={testId} />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-2 border-soft rounded-2xl" align="end">
        <div className="text-[11px] uppercase tracking-[0.14em] text-navy/50 font-semibold px-2 py-1.5">Select asset</div>
        <div className="space-y-1">
          {ALL_ASSETS.filter((a) => a !== exclude).map((a) => {
            const meta = ASSET_META[a];
            const phase2 = a === "ETH" || a === "BTC";
            return (
              <button
                key={a}
                disabled={phase2}
                onClick={() => { onChange(a); setOpen(false); }}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <span className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs" style={{ background: meta.color }}>
                  {a.slice(0, 2)}
                </span>
                <div className="flex-1 text-left">
                  <div className="font-semibold text-navy text-[14px] flex items-center gap-2">
                    {a}
                    {phase2 && <span className="chip !text-[10px] !py-0.5 !px-2 chip-warn">Phase 2</span>}
                  </div>
                  <div className="text-[12px] text-navy/55">{meta.name} · {meta.chain}</div>
                </div>
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
};

const Receipt = ({ tx, onClose }) => (
  <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-sm rounded-2xl flex flex-col p-6">
    <button data-testid={SWAP.receiptClose} onClick={onClose} className="self-end text-navy/40 hover:text-navy">
      <X className="w-5 h-5" />
    </button>
    <div className="text-center mb-6">
      <div className="w-14 h-14 rounded-full mx-auto bg-emerald-50 flex items-center justify-center mb-3">
        <CheckCircle2 className="w-8 h-8 text-emerald-600" />
      </div>
      <h3 className="text-[22px] font-semibold text-navy">Swap confirmed</h3>
      <p className="text-[13px] text-navy/60 mt-1">Settled on Solana in 0.8s</p>
    </div>
    <div data-testid={SWAP.receipt} className="card-soft p-4 space-y-2.5 text-[13px]">
      <div className="flex justify-between"><span className="text-navy/60">You paid</span><span className="font-mono">{fmtNumber(tx.from_amount, tx.from_asset === "XIDR" ? 2 : 6)} {tx.from_asset}</span></div>
      <div className="flex justify-between"><span className="text-navy/60">You received</span><span className="font-mono text-navy font-semibold">{fmtNumber(tx.to_amount, tx.to_asset === "XIDR" ? 2 : 6)} {tx.to_asset}</span></div>
      <div className="h-px bg-soft my-1" />
      <div className="flex justify-between"><span className="text-navy/60">Rate</span><span className="font-mono">{fmtRate(tx.rate, tx.from_asset, tx.to_asset)}</span></div>
      <div className="flex justify-between"><span className="text-navy/60">Spread</span><span className="font-mono">{fmtBps(tx.spread_bps)}</span></div>
      <div className="flex justify-between"><span className="text-navy/60">Protocol fee</span><span className="font-mono">{fmtBps(tx.protocol_fee_bps)}</span></div>
      <div className="flex justify-between"><span className="text-navy/60">Network fee</span><span className="font-mono">{fmtUSD(tx.network_fee_usd, 5)}</span></div>
      <div className="h-px bg-soft my-1" />
      <div className="flex justify-between items-center">
        <span className="text-navy/60">Tx hash</span>
        <span data-testid={SWAP.receiptHash} className="font-mono text-[12px]">{tx.tx_hash.slice(0, 10)}…{tx.tx_hash.slice(-6)}</span>
      </div>
    </div>
    <a
      data-testid={SWAP.receiptExplorer}
      href={tx.explorer_url}
      target="_blank"
      rel="noreferrer"
      className="mt-4 inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-surface text-navy hover:bg-surface/70 font-medium text-[14px]"
    >
      View on Solscan <ExternalLink className="w-4 h-4" />
    </a>
  </div>
);

const FeeRow = ({ label, value, testId }) => (
  <div className="flex justify-between text-[13px]" data-testid={testId}>
    <span className="text-navy/60">{label}</span>
    <span className="font-mono text-navy">{value}</span>
  </div>
);

const SwapCard = ({ compact = false }) => {
  const { wallet, openModal, riskAcknowledged } = useWallet();
  const [fromAsset, setFromAsset] = useState("XIDR");
  const [toAsset, setToAsset] = useState("USDC");
  const [amount, setAmount] = useState("1000000");
  const [slippageBps, setSlippageBps] = useState(50);
  const [customSlip, setCustomSlip] = useState("");
  const [quote, setQuote] = useState(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [flipping, setFlipping] = useState(false);
  const [riskOpen, setRiskOpen] = useState(false);

  const numericAmount = useMemo(() => Number(amount) || 0, [amount]);

  // Quote fetch
  const fetchQuote = useCallback(async () => {
    if (!numericAmount || numericAmount <= 0) { setQuote(null); return; }
    setLoadingQuote(true);
    try {
      const q = await api.quote({ from_asset: fromAsset, to_asset: toAsset, amount: numericAmount, slippage_bps: slippageBps });
      setQuote(q);
      setTimeLeft(15);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed to fetch quote");
      setQuote(null);
    } finally {
      setLoadingQuote(false);
    }
  }, [fromAsset, toAsset, numericAmount, slippageBps]);

  // Debounce quote on input changes
  useEffect(() => {
    const id = setTimeout(fetchQuote, 350);
    return () => clearTimeout(id);
  }, [fetchQuote]);

  // Countdown
  useEffect(() => {
    if (!quote) return;
    const start = Date.now();
    const id = setInterval(() => {
      const left = Math.max(0, 15 - Math.floor((Date.now() - start) / 1000));
      setTimeLeft(left);
      if (left === 0) {
        clearInterval(id);
        fetchQuote();
      }
    }, 250);
    return () => clearInterval(id);
  }, [quote, fetchQuote]);

  const onFlip = () => {
    setFlipping(true);
    setTimeout(() => setFlipping(false), 500);
    const f = fromAsset, t = toAsset;
    setFromAsset(t);
    setToAsset(f);
  };

  const performSwap = useCallback(async () => {
    if (!quote) return;
    setSwapping(true);
    try {
      const tx = await api.swap({ quote_id: quote.quote_id, wallet: wallet.address });
      setReceipt(tx);
      setQuote(null);
      setAmount("");
      toast.success("Swap confirmed");
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Swap failed");
    } finally {
      setSwapping(false);
    }
  }, [quote, wallet]);

  const onSwap = async () => {
    if (!wallet) { openModal(); return; }
    if (!riskAcknowledged) { setRiskOpen(true); return; }
    await performSwap();
  };

  const setSlip = (bps) => { setSlippageBps(bps); setCustomSlip(""); };

  const phase2 = fromAsset === "ETH" || fromAsset === "BTC" || toAsset === "ETH" || toAsset === "BTC";

  const totalFeeBps = quote ? quote.spread_bps + quote.protocol_fee_bps : 0;

  const ctaLabel = !wallet
    ? "Connect Wallet"
    : phase2 ? "Available in Phase 2"
    : swapping ? "Confirming..."
    : loadingQuote ? "Fetching quote..."
    : !quote ? "Enter amount"
    : "Swap now";

  const ctaDisabled = phase2 || swapping || loadingQuote || (wallet && !quote);

  return (
    <div className="relative">
      <div data-testid={SWAP.card} className="card-elev p-5 sm:p-6 space-y-3 relative overflow-hidden">
        {/* YOU PAY */}
        <div className="bg-surface rounded-xl p-4 transition">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[11px] uppercase tracking-[0.14em] text-navy/55 font-semibold">You pay</span>
            <span className="text-[11px] text-navy/55">Balance: {wallet ? "—" : "Connect wallet"}</span>
          </div>
          <div className="flex items-center gap-3">
            <input
              data-testid={SWAP.fromInput}
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
              placeholder="0"
              className="flex-1 bg-transparent outline-none font-mono text-[28px] sm:text-[32px] font-medium text-navy placeholder:text-navy/25 w-0"
            />
            <AssetPicker value={fromAsset} onChange={setFromAsset} exclude={toAsset} testId={SWAP.fromAssetBtn} />
          </div>
        </div>

        {/* Flip */}
        <div className="flex justify-center -my-1 relative z-10">
          <button
            data-testid={SWAP.flipBtn}
            onClick={onFlip}
            className={`w-10 h-10 rounded-xl bg-white border border-soft text-teal hover:border-teal/40 hover:bg-teal/[0.04] flex items-center justify-center shadow-sm ${flipping ? "flip-arrow" : ""}`}
            aria-label="Flip assets"
          >
            <ArrowDownUp className="w-4 h-4" />
          </button>
        </div>

        {/* YOU RECEIVE */}
        <div className="bg-surface rounded-xl p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[11px] uppercase tracking-[0.14em] text-navy/55 font-semibold">You receive</span>
            <span className="text-[11px] text-navy/55 inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-dot" />
              Live quote
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div data-testid={SWAP.toInput} className="flex-1 font-mono text-[28px] sm:text-[32px] font-medium text-navy w-0 truncate">
              {loadingQuote ? <Loader2 className="w-6 h-6 animate-spin text-teal" /> : (quote ? fmtNumber(quote.to_amount, toAsset === "XIDR" ? 2 : 6) : "0")}
            </div>
            <AssetPicker value={toAsset} onChange={setToAsset} exclude={fromAsset} testId={SWAP.toAssetBtn} />
          </div>
          {quote && (
            <div data-testid={SWAP.rateDisplay} className="text-[12px] text-navy/60 font-mono mt-1.5">
              {fmtRate(quote.rate, fromAsset, toAsset)}
            </div>
          )}
        </div>

        {/* Quote timer + refresh */}
        {quote && (
          <div className="flex items-center justify-between text-[12px] text-navy/65 px-1">
            <div data-testid={SWAP.expiryTimer} className="inline-flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 36 36" className="timer-ring">
                <circle cx="18" cy="18" r="15" fill="none" stroke="#E2E8F0" strokeWidth="3" />
                <circle cx="18" cy="18" r="15" fill="none" stroke="#0A6E6E" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray="94.2" strokeDashoffset={(1 - timeLeft / 15) * 94.2} />
              </svg>
              Quote refreshes in {timeLeft}s
            </div>
            <button data-testid={SWAP.refreshQuote} onClick={fetchQuote} className="inline-flex items-center gap-1.5 hover:text-teal">
              <RefreshCw className={`w-3.5 h-3.5 ${loadingQuote ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>
        )}

        {/* Fee breakdown */}
        {quote && (
          <details data-testid={SWAP.feeAccordion} open className="rounded-xl bg-surface/60 border border-soft group">
            <summary className="flex items-center justify-between px-4 py-3 cursor-pointer list-none">
              <span className="text-[13px] font-semibold text-navy">Fee breakdown</span>
              <span className="text-[13px] font-mono text-navy" data-testid={SWAP.totalFee}>{fmtBps(totalFeeBps)} + {fmtUSD(quote.network_fee_usd, 5)}</span>
            </summary>
            <div className="px-4 pb-3 pt-1 space-y-1.5">
              <FeeRow label="LP spread" value={fmtBps(quote.spread_bps)} testId={SWAP.spread} />
              <FeeRow label="Protocol fee" value={fmtBps(quote.protocol_fee_bps)} testId={SWAP.protocolFee} />
              <FeeRow label="Network fee" value={fmtUSD(quote.network_fee_usd, 5)} testId={SWAP.networkFee} />
              <div className="h-px bg-soft my-1.5" />
              <div className="flex justify-between text-[12px] text-navy/60">
                <span>Minimum received</span>
                <span className="font-mono">{fmtNumber(quote.min_output, toAsset === "XIDR" ? 2 : 6)} {toAsset}</span>
              </div>
            </div>
          </details>
        )}

        {/* Slippage */}
        {!compact && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[12px] text-navy/55 font-medium mr-1">Slippage</span>
            {SLIPPAGE_PRESETS.map((s) => (
              <button
                key={s.bps}
                data-testid={s.testId}
                onClick={() => setSlip(s.bps)}
                className={`h-8 px-3 rounded-md text-[12.5px] font-medium transition border ${
                  slippageBps === s.bps && !customSlip
                    ? "bg-teal text-white border-teal"
                    : "bg-white text-navy/75 border-soft hover:border-teal/40"
                }`}
              >
                {s.label}
              </button>
            ))}
            <input
              data-testid={SWAP.slippageCustom}
              value={customSlip}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9.]/g, "");
                setCustomSlip(v);
                const n = Number(v);
                if (!isNaN(n) && n > 0) setSlippageBps(Math.round(n * 100));
              }}
              placeholder="Custom %"
              className="h-8 w-20 px-2 rounded-md text-[12.5px] font-mono bg-white border border-soft focus:border-teal/40 outline-none"
            />
          </div>
        )}

        {/* CTA */}
        <button
          data-testid={SWAP.primaryCta}
          disabled={ctaDisabled}
          onClick={onSwap}
          className="btn-primary w-full inline-flex items-center justify-center gap-2 mt-2"
        >
          {swapping && <Loader2 className="w-4 h-4 animate-spin" />}
          {ctaLabel}
        </button>

        {/* Issuer disclosure */}
        <div className="flex items-start gap-2 text-[11.5px] text-navy/55 pt-1">
          <Info className="w-3.5 h-3.5 text-xidr flex-shrink-0 mt-0.5" />
          <span>XIDR is issued by <a className="text-teal underline-offset-2 hover:underline" href="/risk">StraitsX Pte Ltd</a>. StraitsSwap is independent and is not affiliated with StraitsX.</span>
        </div>

        {phase2 && (
          <div className="flex items-start gap-2 text-[12px] text-navy/70 bg-xidr/10 border border-xidr/30 rounded-lg p-3">
            <AlertTriangle className="w-4 h-4 text-xidr flex-shrink-0 mt-0.5" />
            <span>ETH and BTC pools launch in Phase 2 (Months 5–8). Join the early-access list to be notified.</span>
          </div>
        )}

        {receipt && <Receipt tx={receipt} onClose={() => setReceipt(null)} />}
      </div>

      <RiskModal open={riskOpen} onClose={() => setRiskOpen(false)} onAccept={performSwap} />
    </div>
  );
};

export default SwapCard;
