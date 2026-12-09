// The admin's page map: sections, their pages, and sub-pages. Used by the top bar,
// the section tabs, the breadcrumb and the jump-to-page search.
import {
  Home, User, MessageSquare, Repeat, Package, AlertCircle, DollarSign, Clipboard, LifeBuoy, Settings,
  UserCheck, History, Cpu, Users, Bell, LayoutGrid, Newspaper, HelpCircle, Trophy, KeyRound,
} from "lucide-react";

export const NAV = [
  { key: "overview", title: "Overview", items: [
    { text: "Dashboard", to: "/", icon: Home, exact: true },
    { text: "Products", to: "/products", icon: LayoutGrid, children: [
      ["Overview", "/products", true], ["Staking", "/products/staking"], ["Stocks", "/products/stocks"],
      ["Tradable markets", "/products/instruments"], ["AI Smart Trader", "/ai-smart-trader"], ["Connected wallets", "/products/wallets"],
    ] },
  ] },
  { key: "people", title: "People", items: [
    { text: "Users", to: "/users", icon: User },
    { text: "Verification", to: "/verification", icon: UserCheck, children: [
      ["ID", "/verification/id"], ["Face", "/verification/facial"], ["Address", "/verification/address"],
    ] },
    { text: "Messaging", to: "/messaging", icon: MessageSquare },
    { text: "Support", to: "/support", icon: LifeBuoy },
    { text: "Browsing history", to: "/browsinghistory", icon: History },
    { text: "Notifications", to: "/notifications", icon: Bell },
  ] },
  { key: "money", title: "Money", items: [
    { text: "Transactions", to: "/transactions", icon: DollarSign, children: [
      ["Deposits", "/transactions/deposit"], ["Crypto deposits", "/transactions/crypto-deposits"], ["Withdrawals", "/transactions/withdrawal"],
      ["Upgrade invoices", "/transactions/upgrade-invoice"], ["Other invoices", "/transactions/other-invoice"], ["Bot invoices", "/transactions/bot-invoice"],
    ] },
    { text: "Withdrawal tokens", to: "/withdrawal-token", icon: KeyRound },
    { text: "Account packages", to: "/accounts-package", icon: Package },
  ] },
  { key: "markets", title: "Markets", items: [
    { text: "Trades", to: "/trades", icon: Repeat, children: [
      ["Package trades", "/trades/packages"], ["Live markets", "/trades/markets"], ["Trade settings", "/trades/settings"],
    ] },
    { text: "Copy trading", to: "/copy-trading", icon: Users, children: [
      ["Traders", "/copy-trading", true], ["Copied trades", "/copy-trading/copied-trades"], ["Trader management", "/copy-trading/trader-management"],
    ] },
    { text: "Mining", to: "/mining", icon: Cpu, children: [
      ["Overview", "/mining/overview"], ["Shop catalog", "/mining/catalog"], ["Pools", "/mining/pools"], ["Equipment", "/mining/equipment"],
      ["Sessions", "/mining/sessions"], ["Rewards", "/mining/rewards"], ["Boosters", "/mining/boosters"], ["Analytics", "/mining/analytics"], ["User stats", "/mining/user-stats"],
    ] },
    { text: "Trader rewards", to: "/rewards", icon: Trophy, also: ["/reward-invoices"], children: [
      ["Milestones & settings", "/rewards", true], ["Reward invoices", "/reward-invoices"],
    ] },
  ] },
  { key: "engage", title: "Engagement", items: [
    { text: "Popups", to: "/popup", icon: AlertCircle, children: [
      ["Forms", "/popup/form"], ["Invoices", "/popup/invoice"], ["Messages", "/popup/messages"],
    ] },
    { text: "Assignments", to: "/assignments", icon: Clipboard, children: [
      ["Popups", "/assignments/popup"], ["Forms", "/assignments/forms"], ["Invoices", "/assignments/invoice"],
    ] },
    { text: "Blog", to: "/blog", icon: Newspaper },
    { text: "FAQ", to: "/faq", icon: HelpCircle },
  ] },
  { key: "system", title: "System", items: [
    { text: "Settings", to: "/settings", icon: Settings, children: [
      ["Site & access rules", "/settings/sitesettings"], ["Deposits", "/settings/depositsettings"], ["Withdrawals", "/settings/withdrawalsettings"],
      ["Currencies", "/settings/currency"], ["Appearance", "/settings/appearance"], ["Trading mode", "/settings/trading-mode"],
    ] },
  ] },
];

export const under = (path, to) => path === to || path.startsWith(`${to}/`);
/** A sub-page is on when its path matches; marked exact ones only on an exact match. */
export const childOn = (path, [, to, exact]) => (exact ? path === to : under(path, to));
export const itemOn = (path, it) => (it.exact ? path === it.to
  : under(path, it.to) || (it.also || []).some((p) => under(path, p)) || (it.children || []).some(([, to]) => under(path, to)));

/** Where a path sits: its section, page and sub-page. */
export function locate(path) {
  for (const section of NAV) {
    for (const item of section.items) {
      if (!itemOn(path, item)) continue;
      const child = (item.children || []).filter((c) => childOn(path, c)).sort((a, b) => b[1].length - a[1].length)[0] || null;
      return { section, item, child };
    }
  }
  return { section: null, item: null, child: null };
}

/** Every page, flat, for the jump-to-page search. */
export const ALL_PAGES = NAV.flatMap((s) => s.items.flatMap((it) => (it.children
  ? it.children.map(([text, to]) => ({ text: text === "Overview" ? `${it.text} overview` : text, to, where: `${s.title} · ${it.text}`, icon: it.icon }))
  : [{ text: it.text, to: it.to, where: s.title, icon: it.icon }])));
