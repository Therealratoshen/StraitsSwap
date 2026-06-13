import React from "react";
import { Info, X } from "lucide-react";

const DisclosureBanner = ({ onDismiss }) => (
  <div className="bg-xidr/10 border border-xidr/30 rounded-xl px-4 py-3 flex items-start gap-3 text-[12.5px]">
    <Info className="w-4 h-4 text-xidr flex-shrink-0 mt-0.5" />
    <div className="flex-1 text-navy/85 leading-relaxed">
      <span className="font-medium">XIDR is issued by StraitsX Pte Ltd</span> — a MAS-regulated stablecoin issuer.
      StraitsSwap is an independent liquidity venue and is not affiliated with StraitsX.
      {" "}
      <a href="/risk" className="text-teal underline-offset-2 hover:underline">Learn more →</a>
    </div>
    {onDismiss && (
      <button onClick={onDismiss} className="text-navy/40 hover:text-navy">
        <X className="w-4 h-4" />
      </button>
    )}
  </div>
);

export default DisclosureBanner;
