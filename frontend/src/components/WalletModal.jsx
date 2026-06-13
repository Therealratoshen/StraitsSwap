import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useWallet } from "@/context/WalletContext";
import { PROVIDERS, detectWallets } from "@/lib/wallet";
import { WALLET } from "@/constants/testIds";
import { ShieldCheck, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";

const ProviderRow = ({ p, detected, onConnect, busy }) => (
  <button
    data-testid={WALLET.provider(p.id)}
    disabled={busy}
    onClick={() => onConnect(p)}
    className="w-full flex items-center gap-3 p-3 rounded-xl border border-soft hover:border-teal/40 hover:bg-teal/[0.03] transition disabled:opacity-50"
  >
    <div
      className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
      style={{ background: p.iconBg }}
    >
      {p.name.charAt(0)}
    </div>
    <div className="flex-1 text-left">
      <div className="flex items-center gap-2">
        <span className="font-semibold text-navy">{p.name}</span>
        {p.badge && <span className="chip chip-teal !text-[10px] !py-0.5 !px-2">{p.badge}</span>}
        {detected && <span className="chip chip-success !text-[10px] !py-0.5 !px-2">Detected</span>}
      </div>
      <div className="text-[12px] text-navy/55">{p.desc}</div>
    </div>
    {busy === p.id ? (
      <Loader2 className="w-4 h-4 animate-spin text-teal" />
    ) : !detected && p.install ? (
      <ExternalLink className="w-4 h-4 text-navy/40" />
    ) : null}
  </button>
);

const WalletModal = () => {
  const { modalOpen, closeModal, connect } = useWallet();
  const detected = detectWallets();
  const [busy, setBusy] = useState(null);

  const onConnect = async (p) => {
    try {
      setBusy(p.id);
      const w = await p.connect();
      connect(w);
      toast.success(`Connected via ${p.name}`);
    } catch (e) {
      toast.error(e?.message || `Failed to connect ${p.name}`);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Dialog open={modalOpen} onOpenChange={(o) => !o && closeModal()}>
      <DialogContent data-testid={WALLET.modal} className="max-w-md p-0 overflow-hidden rounded-2xl border-soft">
        <DialogHeader className="p-6 pb-3">
          <DialogTitle className="text-[20px] font-semibold tracking-tight text-navy">Connect a wallet</DialogTitle>
          <DialogDescription className="text-[13px] text-navy/55">
            StraitsSwap is non-custodial. We never hold your keys — funds stay in your wallet at all times.
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 pb-4 space-y-2">
          {PROVIDERS.map((p) => (
            <ProviderRow
              key={p.id}
              p={p}
              detected={detected[p.id]}
              onConnect={onConnect}
              busy={busy}
            />
          ))}
        </div>
        <div className="bg-surface px-6 py-4 border-t border-soft text-[12px] text-navy/65 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-teal flex-shrink-0 mt-0.5" />
          <span>
            By connecting, you agree to our{" "}
            <a href="/risk" className="text-teal underline-offset-2 hover:underline">risk disclosures</a>{" "}
            and confirm you are not in a prohibited jurisdiction.
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WalletModal;
