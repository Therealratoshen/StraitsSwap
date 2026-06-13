import React from "react";
import { Link } from "react-router-dom";
import { FOOTER } from "@/constants/testIds";
import { ExternalLink, ShieldCheck } from "lucide-react";

const linkCol = (title, links) => (
  <div>
    <div className="text-[12px] uppercase tracking-[0.14em] text-navy/50 font-semibold mb-3">{title}</div>
    <ul className="space-y-2">
      {links.map((l) => (
        <li key={l.label}>
          <Link to={l.to} className="text-[14px] text-navy/80 hover:text-teal transition inline-flex items-center gap-1.5">
            {l.label}
            {l.external && <ExternalLink className="w-3 h-3 opacity-60" />}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const Footer = () => {
  return (
    <footer data-testid={FOOTER.root} className="bg-navy text-white/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-2 md:grid-cols-5 gap-10">
        <div className="col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-teal flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none">
                <path d="M4 7h11l-3-3M20 17H9l3 3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div className="font-semibold text-[17px]">StraitsSwap</div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-white/50">On-Chain Liquidity for XIDR</div>
            </div>
          </div>
          <p className="text-[14px] leading-relaxed text-white/65 max-w-md">
            The professional on-chain FX venue for XIDR. Non-custodial swaps, transparent fees, institutional-grade depth.
          </p>
          <div className="mt-5 flex items-center gap-2 text-[12px] text-white/55">
            <ShieldCheck className="w-4 h-4 text-xidr" />
            Smart contracts audited by Ottersec & Sec3 · Built on Solana
          </div>
        </div>

        {linkCol("Product", [
          { to: "/swap", label: "Swap" },
          { to: "/pools", label: "Liquidity Pools" },
          { to: "/history", label: "Transactions" },
          { to: "/docs", label: "API & Docs" },
        ])}

        {linkCol("Trust", [
          { to: "/status", label: "Platform Status" },
          { to: "/risk", label: "Risk Disclosures" },
          { to: "/docs", label: "Audit Reports" },
          { to: "/docs", label: "Smart Contracts" },
        ])}

        {linkCol("Company", [
          { to: "/docs", label: "About" },
          { to: "/docs", label: "Market Makers" },
          { to: "/docs", label: "Careers" },
          { to: "/docs", label: "Contact" },
        ])}
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-3 text-[12px] text-white/55 leading-relaxed">
          <p data-testid={FOOTER.disclosureIssuer}>
            <span className="text-xidr font-medium">XIDR Issuer Notice:</span> XIDR is issued by StraitsX Pte Ltd, a MAS-regulated entity. StraitsSwap is an independent platform and is <span className="underline decoration-dotted">not affiliated with, endorsed by, or sponsored by StraitsX</span>. StraitsSwap does not issue, mint, or redeem XIDR.
          </p>
          <p data-testid={FOOTER.disclosureAffiliation}>
            <span className="text-coral font-medium">Risk Notice:</span> Trading digital assets involves significant risk including possible loss of principal. In extreme market conditions a stablecoin peg may not hold. StraitsSwap does not guarantee price stability or liquidity under all market conditions. Not available to users in prohibited jurisdictions.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div>© {new Date().getFullYear()} StraitsSwap Labs. All rights reserved.</div>
            <div className="flex items-center gap-4">
              <Link to="/risk" className="hover:text-white">Terms</Link>
              <Link to="/risk" className="hover:text-white">Privacy</Link>
              <Link to="/risk" className="hover:text-white">Compliance</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
