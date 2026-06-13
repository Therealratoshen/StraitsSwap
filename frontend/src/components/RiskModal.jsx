import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertTriangle, ShieldAlert, Coins, Layers } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { WALLET } from "@/constants/testIds";

const items = [
  { icon: Coins, title: "Stablecoin peg risk", body: "XIDR is pegged to IDR. In extreme conditions the peg may temporarily deviate." },
  { icon: Layers, title: "Smart contract risk", body: "Audited contracts can still contain bugs. Only deposit amounts you can afford to lose." },
  { icon: AlertTriangle, title: "Impermanent loss", body: "Providing liquidity exposes you to IL if the price ratio between assets changes." },
  { icon: ShieldAlert, title: "Counterparty risk", body: "Liquidity is supplied by independent third-party market makers, not by StraitsSwap." },
];

const RiskModal = ({ open, onClose, onAccept }) => {
  const { acknowledgeRisk } = useWallet();

  const accept = () => {
    acknowledgeRisk();
    onClose();
    if (onAccept) setTimeout(() => onAccept(), 50);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-testid={WALLET.riskModal} className="max-w-lg p-0 overflow-hidden rounded-2xl">
        <DialogHeader className="p-6 pb-3">
          <div className="w-11 h-11 rounded-xl bg-coral/10 flex items-center justify-center mb-3">
            <AlertTriangle className="w-5 h-5 text-coral" />
          </div>
          <DialogTitle className="text-[20px] font-semibold tracking-tight text-navy">Before your first swap</DialogTitle>
          <DialogDescription className="text-[13px] text-navy/65 mt-1">
            Please review these risk disclosures. You only see this once per session.
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 pb-4 space-y-3">
          {items.map((it) => (
            <div key={it.title} className="flex gap-3 p-3 rounded-xl bg-surface">
              <it.icon className="w-4 h-4 text-teal flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-[13px] font-semibold text-navy">{it.title}</div>
                <div className="text-[12px] text-navy/65 leading-relaxed">{it.body}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white border-t border-soft px-6 py-4 flex flex-col sm:flex-row gap-2 justify-end">
          <button
            data-testid={WALLET.riskDecline}
            onClick={onClose}
            className="btn-ghost"
          >
            Cancel
          </button>
          <button
            data-testid={WALLET.riskAccept}
            onClick={accept}
            className="btn-secondary"
          >
            I understand the risks
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RiskModal;
