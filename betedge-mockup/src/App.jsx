import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  CheckCircle2,
  CreditCard,
  Download,
  Filter,
  Globe,
  LayoutDashboard,
  ListChecks,
  Lock,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X
} from "lucide-react";

const pages = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "bets", label: "Bets", icon: ListChecks },
  { key: "insights", label: "Edge Insights", icon: BarChart3, pro: true },
  { key: "results", label: "Results Page", icon: Globe, pro: true },
  { key: "billing", label: "Billing", icon: CreditCard },
  { key: "settings", label: "Settings", icon: Settings }
];

const seedBets = [
  { id: "b1", date: "2026-01-20", sport: "NBA", type: "spread", pick: "Suns -2.5", odds: -110, stake: 1, result: "win" },
  { id: "b2", date: "2026-01-22", sport: "NFL", type: "total", pick: "Over 45.5", odds: -105, stake: 1, result: "loss" },
  { id: "b3", date: "2026-01-25", sport: "NCAAB", type: "moneyline", pick: "Arizona ML", odds: -145, stake: 1.5, result: "win" },
  { id: "b4", date: "2026-01-28", sport: "NBA", type: "prop", pick: "PTS Over 22.5", odds: +120, stake: 0.75, result: "push" },
  { id: "b5", date: "2026-02-01", sport: "NBA", type: "parlay", pick: "2-leg Parlay", odds: +260, stake: 0.5, result: "pending" }
];

function profitUnits(b) {
  if (b.result === "pending" || b.result === "push" || b.result === "void") return 0;
  if (b.result === "loss") return -b.stake;
  // win
  const o = Number(b.odds);
  if (!Number.isFinite(o) || o === 0) return 0;
  if (o < 0) return b.stake * (100 / Math.abs(o));
  return b.stake * (o / 100);
}

function pct(n) {
  return `${(n * 100).toFixed(1)}%`;
}

function summarize(bets) {
  const settled = bets.filter(b => b.result !== "pending");
  const profit = settled.reduce((s, b) => s + profitUnits(b), 0);
  const staked = settled.reduce((s, b) => s + b.stake, 0);
  const roi = staked ? profit / staked : 0;
  const wins = settled.filter(b => b.result === "win").length;
  const winRate = settled.length ? wins / settled.length : 0;

  const bySport = {};
  for (const b of settled) {
    bySport[b.sport] ??= { key: b.sport, profit: 0, staked: 0, count: 0 };
    bySport[b.sport].profit += profitUnits(b);
    bySport[b.sport].staked += b.stake;
    bySport[b.sport].count += 1;
  }
  const sportRows = Object.values(bySport)
    .map(r => ({ ...r, roi: r.staked ? r.profit / r.staked : 0 }))
    .sort((a, b) => b.roi - a.roi);

  return { profit, staked, roi, winRate, settled: settled.length, sportRows };
}

function Modal({ open, title, onClose, children, footer }) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div className="fixed inset-0 z-50 grid place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
          <motion.div
            className="relative w-[95vw] max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl"
            initial={{ y: 18, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5">
              <div>
                <div className="text-base font-semibold text-slate-900">{title}</div>
                <div className="mt-1 text-sm text-slate-500">Mockup form. Saves to in-memory list.</div>
              </div>
              <button className="rounded-xl p-2 hover:bg-slate-100" onClick={onClose}><X className="h-5 w-5" /></button>
            </div>
            <div className="p-5">{children}</div>
            <div className="flex justify-end gap-2 border-t border-slate-100 p-5">{footer}</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function Paywall({ onUpgrade }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-lg font-semibold"><Lock className="h-5 w-5" /> Pro feature</div>
          <div className="mt-2 text-sm text-slate-600">Upgrade to unlock Edge Insights and your Public Results Page.</div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {["Unlimited bets", "Edge Insights", "Public results page", "CSV import/export"].map(t => (
              <span key={t} className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">{t}</span>
            ))}
          </div>
        </div>
        <button onClick={onUpgrade} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Upgrade</button>
      </div>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("dashboard");
  const [pro, setPro] = useState(false);
  const [bets, setBets] = useState(seedBets);
  const [addOpen, setAddOpen] = useState(false);

  const stats = useMemo(() => summarize(bets), [bets]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="mx-auto flex max-w-7xl gap-4 p-4 md:p-6">
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-900 text-white"><Sparkles className="h-5 w-5" /></div>
                <div>
                  <div className="text-sm font-semibold">BetEdge</div>
                  <div className="text-xs text-slate-500">SaaS mockup</div>
                </div>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${pro ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>
                {pro ? "Pro" : "Free"}
              </span>
            </div>

            <div className="mt-4 flex gap-2">
              <button onClick={() => setAddOpen(true)} className="flex-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
                <span className="inline-flex items-center gap-2"><Plus className="h-4 w-4" /> Add bet</span>
              </button>
              <button onClick={() => setPro(p => !p)} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-200" title="Toggle Pro">
                <ShieldCheck className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-1">
              {pages.map(p => {
                const Icon = p.icon;
                const locked = p.pro && !pro;
                const isActive = active === p.key;
                return (
                  <button
                    key={p.key}
                    onClick={() => setActive(p.key)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium ${isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"}`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? "" : "text-slate-500"}`} />
                    {p.label}
                    <span className="ml-auto">{locked ? <Lock className="h-4 w-4 opacity-80" /> : null}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              Tip: toggle Pro to preview paywalled screens.
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-sm font-semibold">{pages.find(p => p.key === active)?.label}</div>
                <div className="text-xs text-slate-500">Clickable prototype you can deploy as a website.</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative hidden md:block">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input className="w-64 rounded-xl border border-slate-200 py-2 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" placeholder="Search (mock)" />
                </div>
                <button className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-200">
                  <span className="inline-flex items-center gap-2"><Filter className="h-4 w-4" /> Filters</span>
                </button>
                <button onClick={() => setAddOpen(true)} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
                  <span className="inline-flex items-center gap-2"><Plus className="h-4 w-4" /> Add bet</span>
                </button>
                <button onClick={() => setPro(p => !p)} className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-200">
                  <span className="inline-flex items-center gap-2">{pro ? <CheckCircle2 className="h-4 w-4" /> : <Lock className="h-4 w-4" />}{pro ? "Pro" : "Free"}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 md:mt-6">
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.18 }}>
                {active === "dashboard" ? (
                  <div className="grid gap-4">
                    <div className="grid gap-4 md:grid-cols-4">
                      <StatCard label="Profit (units)" value={stats.profit.toFixed(2)} sub={`${stats.settled} settled`} />
                      <StatCard label="ROI" value={pct(stats.roi)} sub="Profit / staked" />
                      <StatCard label="Win rate" value={pct(stats.winRate)} sub="Settled only" />
                      <StatCard label="Volume (units)" value={stats.staked.toFixed(2)} sub="Total staked" />
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-semibold">Best sport</div>
                          <div className="mt-1 text-xs text-slate-500">ROI by sport (settled bets)</div>
                        </div>
                        <TrendingUp className="h-4 w-4 text-slate-500" />
                      </div>
                      <div className="mt-3 grid gap-2">
                        {stats.sportRows.slice(0, 3).map(r => (
                          <div key={r.key} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                            <div>
                              <div className="text-sm font-semibold">{r.key}</div>
                              <div className="text-xs text-slate-500">{r.count} bets • {r.staked.toFixed(2)}u</div>
                            </div>
                            <div className="text-right">
                              <div className={`text-sm font-semibold ${r.profit >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                                {r.profit >= 0 ? "+" : ""}{r.profit.toFixed(2)}u
                              </div>
                              <div className="text-xs text-slate-500">ROI {pct(r.roi)}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}

                {active === "bets" ? (
                  <div className="grid gap-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
                      <div>
                        <div className="text-sm font-semibold">Your bets</div>
                        <div className="text-xs text-slate-500">Add, edit, export (mock).</div>
                      </div>
                      <button className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-200">
                        <span className="inline-flex items-center gap-2"><Download className="h-4 w-4" /> Export CSV</span>
                      </button>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                      <table className="min-w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
                          <tr>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Bet</th>
                            <th className="px-4 py-3">Odds</th>
                            <th className="px-4 py-3">Stake</th>
                            <th className="px-4 py-3">Result</th>
                            <th className="px-4 py-3">Profit</th>
                            <th className="px-4 py-3"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {bets.slice().sort((a,b)=>a.date<b.date?1:-1).map(b => {
                            const p = b.result === "pending" ? null : profitUnits(b);
                            return (
                              <tr key={b.id} className="hover:bg-slate-50">
                                <td className="px-4 py-3 text-slate-600">{b.date}</td>
                                <td className="px-4 py-3">
                                  <div className="font-semibold">{b.pick}</div>
                                  <div className="text-xs text-slate-500">{b.sport} • {b.type}</div>
                                </td>
                                <td className="px-4 py-3 text-slate-600">{b.odds > 0 ? `+${b.odds}` : b.odds}</td>
                                <td className="px-4 py-3 text-slate-600">{b.stake.toFixed(2)}</td>
                                <td className="px-4 py-3">
                                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                    b.result === "win" ? "bg-emerald-100 text-emerald-800" :
                                    b.result === "loss" ? "bg-rose-100 text-rose-800" :
                                    b.result === "pending" ? "bg-amber-100 text-amber-900" :
                                    "bg-slate-100 text-slate-700"
                                  }`}>{b.result}</span>
                                </td>
                                <td className="px-4 py-3">
                                  {p === null ? <span className="text-slate-400">-</span> :
                                    <span className={`font-semibold ${p >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                                      {p >= 0 ? "+" : ""}{p.toFixed(2)}u
                                    </span>
                                  }
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <button onClick={() => setBets(prev => prev.filter(x => x.id !== b.id))} className="rounded-xl p-2 hover:bg-slate-100">
                                    <X className="h-4 w-4" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {!pro ? (
                      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm text-sm text-slate-600">
                        Free plan: up to 30 bets. (This mockup doesn’t block you yet, but your real SaaS will.)
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {active === "insights" ? (
                  !pro ? <Paywall onUpgrade={() => setPro(true)} /> : (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                      <div className="text-sm font-semibold">Edge Insights</div>
                      <div className="mt-1 text-sm text-slate-600">In V1, show ROI by sport, bet type, and odds buckets.</div>
                      <div className="mt-4 grid gap-3 md:grid-cols-3">
                        <InsightBlock title="ROI by sport" rows={stats.sportRows} />
                        <InsightBlock title="ROI by bet type" rows={groupBy(bets.filter(b=>b.result!=='pending'), b=>b.type)} />
                        <InsightBlock title="ROI by odds range" rows={groupBy(bets.filter(b=>b.result!=='pending'), b=>oddsBucket(b.odds))} />
                      </div>
                    </div>
                  )
                ) : null}

                {active === "results" ? (
                  !pro ? <Paywall onUpgrade={() => setPro(true)} /> : (
                    <div className="grid gap-4">
                      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="text-sm font-semibold">Public Results Page</div>
                            <div className="mt-1 text-sm text-slate-600">Share performance without screenshots.</div>
                            <div className="mt-3 text-xs text-slate-500">Mock URL: betedge.app/r/finnm</div>
                          </div>
                          <button className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-200">Copy link</button>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-semibold">Preview</div>
                            <div className="text-xs text-slate-500">What the public page shows</div>
                          </div>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">Pro</span>
                        </div>

                        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
                          <div className="text-sm font-semibold">Finn M. • Betting results</div>
                          <div className="mt-2 flex flex-wrap gap-2 text-xs">
                            <span className={`rounded-full px-3 py-1 font-medium ${stats.profit >= 0 ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                              Profit {stats.profit >= 0 ? "+" : ""}{stats.profit.toFixed(2)}u
                            </span>
                            <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">ROI {pct(stats.roi)}</span>
                            <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">Win rate {pct(stats.winRate)}</span>
                          </div>
                          <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Data tracked in BetEdge</span>
                            <button className="rounded-xl bg-white px-3 py-2 text-xs font-medium hover:bg-slate-100">Download PDF</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                ) : null}

                {active === "billing" ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold">Billing</div>
                        <div className="mt-1 text-sm text-slate-600">Stripe checkout would go here.</div>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${pro ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>
                        Active: {pro ? "Pro" : "Free"}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                      <Plan title="Free" price="$0" features={["Up to 30 bets", "Basic dashboard"]} active={!pro} onClick={() => setPro(false)} />
                      <Plan title="Pro" price="$9.99/mo" features={["Unlimited bets", "Edge Insights", "Public results page"]} active={pro} onClick={() => setPro(true)} />
                    </div>
                  </div>
                ) : null}

                {active === "settings" ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="text-sm font-semibold">Settings</div>
                    <div className="mt-1 text-sm text-slate-600">Timezone, currency, export/import (mock).</div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-200">
                        <span className="inline-flex items-center gap-2"><Download className="h-4 w-4" /> Export CSV</span>
                      </button>
                      <button className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-200">
                        <span className="inline-flex items-center gap-2"><Download className="h-4 w-4" /> Import CSV</span>
                      </button>
                    </div>
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-10 pb-10 text-center text-xs text-slate-400">Mockup only. No betting advice.</div>
        </main>
      </div>

      <AddBetModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreate={(b) => setBets(prev => [{...b, id: `b_${Math.random().toString(16).slice(2)}`}, ...prev])}
      />
    </div>
  );
}

function StatCard({ label, value, sub }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-xs text-slate-500">{sub}</div>
    </div>
  );
}

function Plan({ title, price, features, active, onClick }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm font-semibold">{title}</div>
          <div className="mt-2 text-3xl font-semibold">{price}</div>
        </div>
        {active ? <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">Current</span> : null}
      </div>
      <div className="mt-4 grid gap-2 text-sm text-slate-700">
        {features.map(f => (
          <div key={f} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> {f}</div>
        ))}
      </div>
      <div className="mt-5">
        <button onClick={onClick} className={`w-full rounded-xl px-4 py-2 text-sm font-medium ${active ? "bg-slate-100 text-slate-500" : "bg-slate-900 text-white hover:bg-slate-800"}`}>
          {active ? "Selected" : "Choose"}
        </button>
      </div>
    </div>
  );
}

function oddsBucket(o) {
  if (o <= -200) return "-200 or worse";
  if (o <= -130) return "-199 to -130";
  if (o <= -101) return "-129 to -101";
  if (o >= 200) return "+200 or better";
  if (o >= 130) return "+130 to +199";
  return "+100 to +129";
}

function groupBy(items, keyFn) {
  const m = {};
  for (const b of items) {
    const k = keyFn(b) ?? "Unknown";
    m[k] ??= { key: k, profit: 0, staked: 0, count: 0 };
    m[k].profit += profitUnits(b);
    m[k].staked += b.stake;
    m[k].count += 1;
  }
  return Object.values(m)
    .map(r => ({ ...r, roi: r.staked ? r.profit / r.staked : 0 }))
    .sort((a, b) => b.roi - a.roi);
}

function InsightBlock({ title, rows }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
      <div className="text-sm font-semibold">{title}</div>
      <div className="mt-3 grid gap-2">
        {rows.slice(0, 5).map(r => (
          <div key={r.key} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-3 py-2">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{r.key}</div>
              <div className="text-xs text-slate-500">{r.count} bets • {r.staked.toFixed(2)}u</div>
            </div>
            <div className="text-right">
              <div className={`text-sm font-semibold ${r.profit >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                {r.profit >= 0 ? "+" : ""}{r.profit.toFixed(2)}u
              </div>
              <div className="text-xs text-slate-500">ROI {pct(r.roi)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AddBetModal({ open, onClose, onCreate }) {
  const [date, setDate] = useState("2026-02-01");
  const [sport, setSport] = useState("NBA");
  const [type, setType] = useState("spread");
  const [pick, setPick] = useState("");
  const [odds, setOdds] = useState(-110);
  const [stake, setStake] = useState(1);
  const [result, setResult] = useState("pending");

  const canSave = pick.trim().length > 0;

  return (
    <Modal
      open={open}
      title="Add a bet"
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className="rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Cancel</button>
          <button
            disabled={!canSave}
            onClick={() => {
              onCreate({ date, sport, type, pick, odds: Number(odds), stake: Number(stake), result });
              setPick("");
              setResult("pending");
              onClose();
            }}
            className={`rounded-xl px-4 py-2 text-sm font-medium text-white ${canSave ? "bg-slate-900 hover:bg-slate-800" : "bg-slate-300"}`}
          >
            <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Save</span>
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <div className="grid gap-3 md:grid-cols-3">
          <Field label="Date">
            <input type="date" value={date} onChange={(e)=>setDate(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </Field>
          <Field label="Sport">
            <select value={sport} onChange={(e)=>setSport(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
              {["NBA","NFL","NCAAB","MLB","NHL","Soccer"].map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Bet type">
            <select value={type} onChange={(e)=>setType(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
              {["spread","moneyline","total","prop","parlay"].map(t => <option key={t}>{t}</option>)}
            </select>
          </Field>
        </div>

        <Field label="Selection">
          <input value={pick} onChange={(e)=>setPick(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder='Example: "Suns -2.5"' />
        </Field>

        <div className="grid gap-3 md:grid-cols-3">
          <Field label="Odds (American)">
            <input value={odds} onChange={(e)=>setOdds(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </Field>
          <Field label="Stake (units)">
            <input value={stake} onChange={(e)=>setStake(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </Field>
          <Field label="Result">
            <select value={result} onChange={(e)=>setResult(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
              {["pending","win","loss","push","void"].map(r => <option key={r}>{r}</option>)}
            </select>
          </Field>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
          Profit is calculated automatically when the bet is settled.
        </div>
      </div>
    </Modal>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-2">{children}</div>
    </div>
  );
}
