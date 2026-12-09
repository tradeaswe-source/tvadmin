// Admin navigation: sections of pages with a quick filter on top ("/" focuses it).
// Pages with sub-pages open inline along a guide line; the section you are in opens by itself.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import useBrand, { BrandLogo } from "../hooks/useBrand";
import { useAuth } from "../context/AuthContext";
import {
  X, Home, User, MessageSquare, Repeat, Package, AlertCircle, DollarSign, Clipboard,
  LifeBuoy, Settings, ChevronDown, UserCheck, History, Cpu, Users, Bell, LayoutGrid, Newspaper,
  HelpCircle, Trophy, Search, LogOut, KeyRound,
} from "lucide-react";

export const NAV = [
  { title: "Overview", items: [
    { text: "Dashboard", to: "/", icon: Home, exact: true },
    { text: "Products", to: "/products", icon: LayoutGrid, children: [
      ["Overview", "/products"], ["Staking", "/products/staking"], ["Stocks", "/products/stocks"],
      ["Tradable markets", "/products/instruments"], ["Cold storage", "/products/cold-storage"], ["Card settings", "/card-settings"],
      ["AI Smart Trader", "/ai-smart-trader"], ["Connected wallets", "/products/wallets"],
    ] },
  ] },
  { title: "People", items: [
    { text: "Users", to: "/users", icon: User },
    { text: "Verification", to: "/verification", icon: UserCheck, children: [
      ["ID", "/verification/id"], ["Face", "/verification/facial"], ["Address", "/verification/address"],
    ] },
    { text: "Messaging", to: "/messaging", icon: MessageSquare },
    { text: "Support", to: "/support", icon: LifeBuoy },
    { text: "Browsing history", to: "/browsinghistory", icon: History },
    { text: "Notifications", to: "/notifications", icon: Bell },
  ] },
  { title: "Money", items: [
    { text: "Transactions", to: "/transactions", icon: DollarSign, also: ["/card-invoices"], children: [
      ["Deposits", "/transactions/deposit"], ["Crypto deposits", "/transactions/crypto-deposits"], ["Withdrawals", "/transactions/withdrawal"],
      ["Upgrade invoices", "/transactions/upgrade-invoice"], ["Other invoices", "/transactions/other-invoice"], ["Bot invoices", "/transactions/bot-invoice"],
      ["Card invoices", "/card-invoices"],
    ] },
    { text: "Withdrawal tokens", to: "/withdrawal-token", icon: KeyRound },
    { text: "Account packages", to: "/accounts-package", icon: Package },
  ] },
  { title: "Markets", items: [
    { text: "Trades", to: "/trades", icon: Repeat, children: [
      ["Package trades", "/trades/packages"], ["Live markets", "/trades/markets"], ["Trade settings", "/trades/settings"],
    ] },
    { text: "Copy trading", to: "/copy-trading", icon: Users, children: [
      ["Traders", "/copy-trading"], ["Copied trades", "/copy-trading/copied-trades"], ["Trader management", "/copy-trading/trader-management"],
    ] },
    { text: "Mining", to: "/mining", icon: Cpu, children: [
      ["Overview", "/mining/overview"], ["Shop catalog", "/mining/catalog"], ["Pools", "/mining/pools"], ["Equipment", "/mining/equipment"],
      ["Sessions", "/mining/sessions"], ["Rewards", "/mining/rewards"], ["Boosters", "/mining/boosters"], ["Analytics", "/mining/analytics"], ["User stats", "/mining/user-stats"],
    ] },
    { text: "Trader rewards", to: "/rewards", icon: Trophy, also: ["/reward-invoices"], children: [
      ["Milestones & settings", "/rewards"], ["Reward invoices", "/reward-invoices"],
    ] },
  ] },
  { title: "Engagement", items: [
    { text: "Popups", to: "/popup", icon: AlertCircle, children: [
      ["Forms", "/popup/form"], ["Invoices", "/popup/invoice"], ["Messages", "/popup/messages"],
    ] },
    { text: "Assignments", to: "/assignments", icon: Clipboard, children: [
      ["Popups", "/assignments/popup"], ["Forms", "/assignments/forms"], ["Invoices", "/assignments/invoice"],
    ] },
    { text: "Blog", to: "/blog", icon: Newspaper },
    { text: "FAQ", to: "/faq", icon: HelpCircle },
  ] },
  { title: "System", items: [
    { text: "Settings", to: "/settings", icon: Settings, children: [
      ["Site & access rules", "/settings/sitesettings"], ["Deposits", "/settings/depositsettings"], ["Withdrawals", "/settings/withdrawalsettings"],
      ["Currencies", "/settings/currency"], ["Appearance", "/settings/appearance"], ["Trading mode", "/settings/trading-mode"],
    ] },
  ] },
];

const under = (path, to) => path === to || path.startsWith(`${to}/`);
const itemOn = (path, it) => (it.exact ? path === it.to : under(path, it.to) || (it.also || []).some((p) => under(path, p)) || (it.children || []).some(([, to]) => under(path, to)));

/** "Section / Page" for the header breadcrumb. */
export function crumbFor(path) {
  for (const g of NAV) {
    for (const it of g.items) {
      if (!itemOn(path, it)) continue;
      const child = (it.children || []).filter(([, to]) => under(path, to)).sort((a, b) => b[1].length - a[1].length)[0];
      return { section: g.title, page: it.text, sub: child && child[0] !== it.text ? child[0] : null };
    }
  }
  return { section: "Admin", page: "", sub: null };
}

export default function Sidebar({ sidebarOpen, toggleSidebar }) {
  const brand = useBrand(); // also titles the browser tab with the site name
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(() => NAV.flatMap((g) => g.items).find((it) => it.children && itemOn(pathname, it))?.to || null);
  const filterRef = useRef(null);

  useEffect(() => {
    const it = NAV.flatMap((g) => g.items).find((x) => x.children && itemOn(pathname, x));
    if (it) setOpen(it.to);
  }, [pathname]);

  // "/" jumps to the menu filter.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "/" || /input|textarea|select/i.test(document.activeElement?.tagName || "")) return;
      e.preventDefault();
      filterRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Filtering flattens everything into matching links.
  const matches = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return null;
    const out = [];
    for (const g of NAV) {
      for (const it of g.items) {
        if (!it.children && it.text.toLowerCase().includes(term)) out.push({ text: it.text, to: it.to, where: g.title, icon: it.icon });
        for (const [text, to] of it.children || []) {
          if (`${it.text} ${text}`.toLowerCase().includes(term)) out.push({ text, to, where: it.text, icon: it.icon });
        }
      }
    }
    return out;
  }, [q]);

  const name = user?.name || user?.email || "Administrator";
  const initials = (user?.name || user?.email || "A").split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((s) => s[0]).join("").toUpperCase();

  return (
    <aside className={`adm-side ${sidebarOpen ? "is-open" : ""}`} aria-label="Admin navigation">
      <div className="adm-side-head">
        <Link to="/" className="flex items-center gap-2.5 min-w-0">
          <BrandLogo className="w-7 h-7 shrink-0" />
          <span className="adm-side-tag">Admin</span>
        </Link>
        <button type="button" className="adm-icon-btn lg:hidden ml-auto" onClick={toggleSidebar} aria-label="Close menu"><X size={16} /></button>
      </div>

      <div className="adm-filter">
        <Search size={14} className="shrink-0 opacity-60" />
        <input ref={filterRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Jump to a page" aria-label="Filter menu"
          onKeyDown={(e) => { if (e.key === "Escape") { setQ(""); e.currentTarget.blur(); } }} />
        {q ? <button type="button" onClick={() => setQ("")} aria-label="Clear"><X size={12} /></button> : <kbd>/</kbd>}
      </div>

      <nav className="adm-side-nav">
        {matches ? (
          matches.length ? (
            <ul className="space-y-0.5">
              {matches.map((m) => (
                <li key={m.to + m.text}>
                  <Link to={m.to} onClick={() => setQ("")} className={`adm-link ${under(pathname, m.to) ? "is-on" : ""}`}>
                    <m.icon size={15} strokeWidth={1.8} /><span className="flex-1 truncate">{m.text}</span><small>{m.where}</small>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="px-3 py-6 text-xs text-center adm-muted">No page matches “{q}”.</p>
        ) : NAV.map((g) => (
          <div key={g.title} className="adm-group">
            <p className="adm-group-title">{g.title}</p>
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const on = itemOn(pathname, it);
                if (!it.children) {
                  return (
                    <li key={it.to}>
                      <Link to={it.to} className={`adm-link ${on ? "is-on" : ""}`} aria-current={on ? "page" : undefined}>
                        <it.icon size={15} strokeWidth={1.8} /><span className="truncate">{it.text}</span>
                      </Link>
                    </li>
                  );
                }
                const isOpen = open === it.to;
                return (
                  <li key={it.to}>
                    <button type="button" onClick={() => setOpen(isOpen ? null : it.to)} aria-expanded={isOpen} className={`adm-link w-full ${on ? "is-in" : ""}`}>
                      <it.icon size={15} strokeWidth={1.8} /><span className="flex-1 text-left truncate">{it.text}</span>
                      <ChevronDown size={13} className={`adm-chev ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    <div className={`adm-sub ${isOpen ? "is-open" : ""}`}>
                      <ul>
                        {it.children.map(([text, to]) => {
                          const subOn = pathname === to;
                          return (
                            <li key={to}>
                              <Link to={to} tabIndex={isOpen ? undefined : -1} className={`adm-sublink ${subOn ? "is-on" : ""}`} aria-current={subOn ? "page" : undefined}>{text}</Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="adm-side-foot">
        <span className="adm-avatar">{initials}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-semibold truncate adm-strong">{name}</p>
          <p className="text-[11px] truncate adm-muted">{brand ? `${brand} admin` : "Administrator"}</p>
        </div>
        <button type="button" onClick={() => logout?.()} className="adm-icon-btn hover:!text-red-400" aria-label="Sign out" title="Sign out"><LogOut size={15} /></button>
      </div>
    </aside>
  );
}
