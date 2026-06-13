import React, { useState } from "react";
import { Copy, Terminal, Webhook, Zap, KeyRound } from "lucide-react";
import { DOCS } from "@/constants/testIds";
import { toast } from "sonner";

const Code = ({ children, lang = "bash" }) => {
  const text = typeof children === "string" ? children : "";
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    toast.success("Copied");
  };
  return (
    <div className="relative group">
      <pre className="bg-[#0F1E3D] text-[#D5E1F2] rounded-xl p-4 overflow-auto text-[12.5px] leading-relaxed font-mono">{children}</pre>
      <button onClick={copy} className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition bg-white/10 hover:bg-white/20 text-white/80 rounded-md p-1.5">
        <Copy className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

const EndpointRow = ({ method, path, desc }) => {
  const colors = {
    GET: "text-emerald-600 bg-emerald-50",
    POST: "text-blue-600 bg-blue-50",
    DELETE: "text-coral bg-coral/10",
  };
  return (
    <div className="flex items-center gap-3 py-3 border-t border-soft text-[13.5px]">
      <span className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${colors[method]}`}>{method}</span>
      <span className="font-mono text-navy">{path}</span>
      <span className="text-navy/55 ml-auto">{desc}</span>
    </div>
  );
};

const Docs = () => {
  const [active, setActive] = useState("quickstart");

  const nav = [
    { id: "quickstart", label: "Quickstart" },
    { id: "auth", label: "Authentication" },
    { id: "rest", label: "REST endpoints" },
    { id: "ws", label: "WebSocket" },
    { id: "webhooks", label: "Webhooks" },
    { id: "errors", label: "Errors" },
  ];

  return (
    <div data-testid={DOCS.page} className="bg-canvas">
      <div className="bg-white border-b border-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="text-[12px] uppercase tracking-[0.18em] text-teal font-semibold mb-2">API Reference</div>
          <h1 className="text-[34px] sm:text-[42px] font-semibold tracking-tight text-navy">Build with StraitsSwap.</h1>
          <p className="mt-3 text-[16px] text-navy/65 max-w-2xl">
            REST + WebSocket access to live XIDR liquidity. Audited contracts, signed quotes, institutional-grade uptime.
          </p>
          <div className="mt-6 flex gap-3">
            <a href="#quickstart" className="btn-primary px-6 inline-flex items-center gap-2"><Zap className="w-4 h-4" /> Quickstart</a>
            <a href="#rest" className="btn-ghost">View endpoints</a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-[220px_1fr] gap-10">
        <aside className="lg:sticky lg:top-20 self-start">
          <div className="text-[11px] uppercase tracking-[0.14em] text-navy/45 font-semibold mb-3">Reference</div>
          <nav className="space-y-1">
            {nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={() => setActive(n.id)} className={`block px-3 py-2 rounded-md text-[13.5px] ${active === n.id ? "bg-teal/10 text-teal" : "text-navy/65 hover:bg-surface"}`}>
                {n.label}
              </a>
            ))}
          </nav>
        </aside>

        <main className="space-y-10">
          <section id="quickstart">
            <h2 className="text-[22px] font-semibold tracking-tight text-navy mb-2 flex items-center gap-2"><Terminal className="w-5 h-5 text-teal" /> Quickstart</h2>
            <p className="text-navy/70 text-[14px] mb-4">Fetch a live XIDR/USDC quote in under 30 seconds.</p>
            <Code>{`curl -X POST https://api.straitsswap.com/v1/quote \\
  -H "Content-Type: application/json" \\
  -d '{
    "from_asset": "XIDR",
    "to_asset": "USDC",
    "amount": 10000000,
    "slippage_bps": 50
  }'`}</Code>
            <div className="mt-3"><Code>{`{
  "quote_id": "q_29kf...",
  "from_amount": 10000000,
  "to_amount": 631.85,
  "rate": 0.0000632,
  "spread_bps": 18,
  "protocol_fee_bps": 5,
  "min_output": 628.69,
  "expires_at": "2026-06-13T08:21:15Z"
}`}</Code></div>
          </section>

          <section id="auth">
            <h2 className="text-[22px] font-semibold tracking-tight text-navy mb-2 flex items-center gap-2"><KeyRound className="w-5 h-5 text-teal" /> Authentication</h2>
            <p className="text-navy/70 text-[14px] mb-4">Quotes are public. Swap execution requires a signed message from the wallet executing the trade — proving custody without ever surrendering the private key.</p>
            <Code>{`Authorization: Wallet <base58_pubkey>:<base58_signature>`}</Code>
          </section>

          <section id="rest">
            <h2 className="text-[22px] font-semibold tracking-tight text-navy mb-4">REST endpoints</h2>
            <div className="card-soft px-5">
              <EndpointRow method="GET" path="/v1/quote" desc="Get swap quote — rate, fees, output, expiry" />
              <EndpointRow method="POST" path="/v1/swap" desc="Execute a quoted swap with signed wallet" />
              <EndpointRow method="GET" path="/v1/pools" desc="List active pools with live stats" />
              <EndpointRow method="GET" path="/v1/pools/{id}" desc="Single pool depth and recent trades" />
              <EndpointRow method="GET" path="/v1/transactions/{hash}" desc="Lookup transaction status" />
              <EndpointRow method="GET" path="/v1/health" desc="Platform uptime and component status" />
            </div>
          </section>

          <section id="ws">
            <h2 className="text-[22px] font-semibold tracking-tight text-navy mb-2 flex items-center gap-2"><Zap className="w-5 h-5 text-teal" /> WebSocket streams</h2>
            <p className="text-navy/70 text-[14px] mb-4">Sub-second price updates and pool events.</p>
            <Code>{`wss://stream.straitsswap.com/v1
> { "op": "subscribe", "channel": "quote", "pair": "XIDR/USDC" }

< { "channel": "quote", "pair": "XIDR/USDC",
    "rate": 0.0000632, "spread_bps": 18, "ts": 1718265675423 }`}</Code>
          </section>

          <section id="webhooks">
            <h2 className="text-[22px] font-semibold tracking-tight text-navy mb-2 flex items-center gap-2"><Webhook className="w-5 h-5 text-teal" /> Webhooks</h2>
            <p className="text-navy/70 text-[14px] mb-4">Subscribe to transaction confirmations and pool liquidity events. Payloads are signed with HMAC-SHA256.</p>
            <Code>{`POST /v1/webhooks
{
  "url": "https://your-app.com/straitsswap",
  "events": ["swap.confirmed", "pool.liquidity_low"],
  "secret": "whsec_..."
}`}</Code>
          </section>

          <section id="errors">
            <h2 className="text-[22px] font-semibold tracking-tight text-navy mb-2">Errors</h2>
            <div className="card-soft divide-y divide-soft">
              {[
                ["400", "Bad request — invalid params or unsupported asset"],
                ["404", "Quote not found or expired"],
                ["410", "Quote expired — request a new one"],
                ["429", "Rate limited — back off and retry"],
                ["503", "Pool halted — depeg or oracle failure"],
              ].map(([code, msg]) => (
                <div key={code} className="flex items-center gap-4 px-5 py-3 text-[13.5px]">
                  <span className="font-mono font-bold text-coral w-12">{code}</span>
                  <span className="text-navy/75">{msg}</span>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Docs;
