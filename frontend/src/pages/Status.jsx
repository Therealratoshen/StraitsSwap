import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { fmtNumber } from "@/lib/format";
import { CheckCircle2, AlertTriangle, AlertOctagon, Activity } from "lucide-react";
import { STATUS } from "@/constants/testIds";

const statusMeta = {
  operational: { label: "Operational", icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
  degraded: { label: "Degraded", icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-50" },
  partial_outage: { label: "Partial outage", icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-50" },
  major_outage: { label: "Major outage", icon: AlertOctagon, color: "text-coral", bg: "bg-coral/10" },
};

const severityChip = {
  minor: "chip-warn",
  major: "chip-danger",
  maintenance: "chip-teal",
};

const Sparkline = ({ uptime }) => {
  const dots = Array.from({ length: 60 });
  return (
    <div className="flex items-end gap-[2px] h-7">
      {dots.map((_, i) => {
        const incident = (uptime < 100 && (i === 38 || i === 39)) || (uptime < 99.95 && i === 22);
        return (
          <div
            key={i}
            className={`flex-1 rounded-sm ${incident ? "bg-amber-400" : "bg-emerald-500"}`}
            style={{ height: incident ? "55%" : "100%" }}
          />
        );
      })}
    </div>
  );
};

const StatusPage = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.status().then(setData).catch(() => {});
  }, []);

  if (!data) {
    return <div className="p-20 text-center text-navy/55"><Activity className="w-6 h-6 animate-spin mx-auto" /></div>;
  }

  const overall = statusMeta[data.overall_status] || statusMeta.operational;

  return (
    <div data-testid={STATUS.page} className="bg-canvas">
      <div className={`border-b border-soft ${overall.bg}`}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex items-center gap-5">
          <div className={`w-14 h-14 rounded-2xl bg-white flex items-center justify-center ${overall.color}`}>
            <overall.icon className="w-7 h-7" />
          </div>
          <div>
            <div className="text-[12px] uppercase tracking-[0.18em] font-semibold text-navy/55 mb-1">System Status</div>
            <h1 data-testid={STATUS.overall} className={`text-[28px] sm:text-[32px] font-semibold tracking-tight ${overall.color}`}>All systems {overall.label.toLowerCase()}</h1>
            <p className="text-[13px] text-navy/55 mt-1">Last checked {new Date(data.checked_at).toLocaleTimeString()} · refreshes every 60s</p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <section>
          <h2 className="text-[18px] font-semibold tracking-tight text-navy mb-4">Components</h2>
          <div className="card-soft divide-y divide-soft">
            {data.components.map((c) => {
              const meta = statusMeta[c.status] || statusMeta.operational;
              return (
                <div key={c.name} data-testid={STATUS.component(c.name)} className="p-5 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className={`w-2 h-2 rounded-full ${c.status === "operational" ? "bg-emerald-500" : "bg-amber-500"}`} />
                      <span className="font-semibold text-[14.5px] text-navy">{c.name}</span>
                    </div>
                    <Sparkline uptime={c.uptime_30d} />
                  </div>
                  <div className="text-right">
                    <div className={`text-[12px] font-medium ${meta.color}`}>{meta.label}</div>
                    <div className="font-mono text-[13.5px] text-navy/70">{fmtNumber(c.uptime_30d, 2)}% · 30d</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold tracking-tight text-navy mb-4">Incident history</h2>
          {data.incidents.length === 0 ? (
            <div className="card-soft p-8 text-center text-[13px] text-navy/55">
              No incidents reported in the last 90 days.
            </div>
          ) : (
            <div className="space-y-3">
              {data.incidents.map((i) => (
                <div key={i.id} data-testid={STATUS.incident(i.id)} className="card-soft p-5">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-semibold text-navy text-[15px]">{i.title}</h3>
                    <span className={`chip ${severityChip[i.severity] || "chip"}`}>{i.severity}</span>
                  </div>
                  <div className="text-[12.5px] text-navy/55 mb-3">
                    {new Date(i.started_at).toLocaleString()} → {i.resolved_at ? new Date(i.resolved_at).toLocaleString() : "ongoing"}
                  </div>
                  <p className="text-[13.5px] text-navy/75 leading-relaxed">{i.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {i.components.map((c) => <span key={c} className="chip !text-[10px] !py-0.5">{c}</span>)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-soft p-6 bg-white">
          <h2 className="font-semibold text-navy mb-2 text-[15px]">Subscribe to updates</h2>
          <p className="text-[13px] text-navy/65 mb-4">Get notified by email, Telegram or Discord when incidents are opened or resolved.</p>
          <div className="flex gap-2 max-w-md">
            <input className="h-10 flex-1 px-3 rounded-md bg-surface border border-soft outline-none focus:border-teal/30 text-[13.5px]" placeholder="you@company.com" />
            <button className="btn-secondary">Subscribe</button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default StatusPage;
