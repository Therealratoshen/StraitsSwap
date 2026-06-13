import React from "react";
import { ShieldAlert, Coins, Layers, AlertTriangle, Globe2, ScrollText } from "lucide-react";
import { RISK } from "@/constants/testIds";

const Block = ({ icon: Icon, title, children }) => (
  <div className="card-soft p-6">
    <div className="flex items-start gap-3 mb-3">
      <div className="w-10 h-10 rounded-xl bg-teal/10 text-teal flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-[17px] font-semibold tracking-tight text-navy">{title}</h3>
    </div>
    <div className="text-[14px] text-navy/75 leading-relaxed space-y-2">{children}</div>
  </div>
);

const Risk = () => {
  return (
    <div data-testid={RISK.page} className="bg-canvas">
      <div className="bg-white border-b border-soft">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="text-[12px] uppercase tracking-[0.18em] text-coral font-semibold mb-2">Risk Disclosures</div>
          <h1 className="text-[34px] sm:text-[42px] font-semibold tracking-tight text-navy">Understand the risks before you trade.</h1>
          <p className="mt-4 text-[16px] text-navy/65 max-w-2xl leading-relaxed">
            StraitsSwap is committed to radical transparency. Please read these disclosures carefully — they apply to every swap, deposit and API call you make on the platform.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-5">
        <Block icon={ScrollText} title="Issuer disclosure">
          <p>
            <strong className="text-navy">XIDR is issued by StraitsX Pte Ltd</strong>, a MAS-regulated entity in Singapore. StraitsSwap is an independent liquidity platform and is <em>not affiliated with, endorsed by, or sponsored by</em> StraitsX. StraitsSwap does not issue, mint, or redeem XIDR.
          </p>
          <p>For information on minting and redeeming XIDR, please consult the official StraitsX documentation.</p>
        </Block>

        <Block icon={Coins} title="Stablecoin & depeg risk">
          <p>XIDR is designed to maintain a 1:1 peg to the Indonesian Rupiah. In extreme market conditions — including issuer banking incidents, regulatory action, or panic-driven liquidity events — the peg may not hold.</p>
          <p>StraitsSwap does not guarantee price stability for XIDR or any other digital asset traded on the platform.</p>
        </Block>

        <Block icon={Layers} title="Smart contract risk">
          <p>StraitsSwap contracts are audited by reputable firms (Ottersec, Sec3) and protected by multisig pause guards. However, audited code can still contain undiscovered bugs.</p>
          <p>Only deposit funds you can afford to lose. Bug bounty: up to $500,000 — disclosed in our docs.</p>
        </Block>

        <Block icon={AlertTriangle} title="Impermanent loss">
          <p>Liquidity providers are exposed to impermanent loss (IL) — the divergence between the value of holding assets passively versus depositing them in a pool. IL is most pronounced when one side of the pair moves sharply relative to the other.</p>
          <p>The pool detail page surfaces an IL simulator before you deposit. Use it.</p>
        </Block>

        <Block icon={ShieldAlert} title="Counterparty risk">
          <p>Liquidity is supplied by third-party market makers and independent LPs. StraitsSwap is not responsible for the financial condition or trading decisions of any liquidity provider.</p>
          <p>Market makers are KYC&apos;d and contractually bound to maintain spread and uptime commitments, but counterparty failure can still occur.</p>
        </Block>

        <Block icon={Globe2} title="Jurisdiction & compliance">
          <p>StraitsSwap is not available to users in <strong>prohibited jurisdictions</strong>, including (without limitation) the United States, Iran, North Korea, Cuba, Syria, and any other jurisdiction subject to comprehensive sanctions.</p>
          <p>By using this platform, you confirm that you are not a resident of, or accessing from, a prohibited jurisdiction, and that you comply with all applicable laws.</p>
          <p>Audit logs of every interaction are retained for a minimum of 7 years, immutable, and exportable for compliance purposes.</p>
        </Block>

        <div className="card-elev p-6 bg-navy text-white">
          <h3 className="text-[18px] font-semibold tracking-tight mb-2">Depeg event protocol</h3>
          <div className="grid sm:grid-cols-2 gap-3 mt-4 text-[13px]">
            <div className="bg-white/5 rounded-lg p-3"><span className="text-amber-300 font-mono">⚠ Watch</span> · 0.5–1.0% deviation for 5 min → monitor</div>
            <div className="bg-white/5 rounded-lg p-3"><span className="text-amber-400 font-mono">🔶 Warning</span> · 1–3% deviation for 5 min → widen spread +1%</div>
            <div className="bg-white/5 rounded-lg p-3"><span className="text-coral font-mono">🔴 Halt</span> · &gt;3% deviation → disable XIDR swaps</div>
            <div className="bg-white/5 rounded-lg p-3"><span className="text-emerald-300 font-mono">🟢 Resume</span> · &lt;0.5% deviation for 30 min</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Risk;
