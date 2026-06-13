import React, { useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { Wallet, Menu, X, LogOut, Copy } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { fmtAddress } from "@/lib/format";
import WalletModal from "@/components/WalletModal";
import { NAV } from "@/constants/testIds";
import { toast } from "sonner";

const navItems = [
  { to: "/swap", label: "Swap", testId: NAV.swap },
  { to: "/pools", label: "Pools", testId: NAV.pools },
  { to: "/history", label: "History", testId: NAV.history },
  { to: "/docs", label: "API", testId: NAV.api },
  { to: "/status", label: "Status", testId: NAV.status },
];

const Logo = () => (
  <Link to="/" data-testid={NAV.logo} className="flex items-center gap-2.5 group">
    <div className="relative w-9 h-9 rounded-xl flex items-center justify-center"
         style={{ background: "linear-gradient(135deg, #0A6E6E 0%, #0F4F4F 100%)" }}>
      <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none">
        <path d="M4 7h11l-3-3M20 17H9l3 3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-xidr border-2 border-white" />
    </div>
    <div className="leading-tight">
      <div className="font-semibold text-[17px] text-navy tracking-tight">StraitsSwap</div>
      <div className="text-[10px] text-muted-foreground uppercase tracking-[0.14em] -mt-0.5">XIDR Liquidity Venue</div>
    </div>
  </Link>
);

const WalletPill = () => {
  const { wallet, disconnect, openModal } = useWallet();
  const [open, setOpen] = useState(false);

  if (!wallet) {
    return (
      <button
        data-testid={NAV.connectWallet}
        onClick={openModal}
        className="btn-secondary inline-flex items-center gap-2"
      >
        <Wallet className="w-4 h-4" />
        Connect Wallet
      </button>
    );
  }

  const copy = async () => {
    await navigator.clipboard.writeText(wallet.address);
    toast.success("Address copied");
  };

  return (
    <div className="relative">
      <button
        data-testid={NAV.walletMenu}
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2 h-10 px-3 rounded-lg border border-soft bg-white hover:bg-surface transition"
      >
        <span className="w-6 h-6 rounded-full bg-teal flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-white pulse-dot" />
        </span>
        <span className="font-mono text-[13px] text-navy">{fmtAddress(wallet.address)}</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-64 card-elev p-1.5 z-50" onMouseLeave={() => setOpen(false)}>
          <button onClick={copy} className="w-full text-left px-3 py-2 rounded-md hover:bg-surface flex items-center gap-2 text-sm">
            <Copy className="w-4 h-4" /> Copy address
          </button>
          <button
            data-testid={NAV.walletDisconnect}
            onClick={() => { disconnect(); setOpen(false); toast.success("Wallet disconnected"); }}
            className="w-full text-left px-3 py-2 rounded-md hover:bg-surface flex items-center gap-2 text-sm text-destructive">
            <LogOut className="w-4 h-4" /> Disconnect
          </button>
        </div>
      )}
    </div>
  );
};

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const onLanding = location.pathname === "/";

  return (
    <>
      <header className={`sticky top-0 z-40 backdrop-blur-md ${onLanding ? "bg-white/70" : "bg-white/90"} border-b border-soft`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                data-testid={n.testId}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-md text-[14px] font-medium transition ${
                    isActive
                      ? "text-teal bg-teal/5"
                      : "text-navy/70 hover:text-navy hover:bg-surface"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <WalletPill />
            </div>
            <button
              data-testid={NAV.mobileToggle}
              className="md:hidden btn-ghost !h-10 !w-10 !p-0 flex items-center justify-center"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="md:hidden border-t border-soft bg-white">
            <div className="px-4 py-3 space-y-1">
              {navItems.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-md text-sm font-medium ${
                      isActive ? "text-teal bg-teal/5" : "text-navy/80 hover:bg-surface"
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
              <div className="pt-2"><WalletPill /></div>
            </div>
          </div>
        )}
      </header>
      <WalletModal />
    </>
  );
};

export default Navbar;
