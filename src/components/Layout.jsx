// Admin shell: a top bar of sections (each opens a menu of its pages), a tab row for the
// current section, sub-page links, and a jump-to-page search ("/" or Ctrl+K). No sidebar.
import { useEffect, useMemo, useRef, useState } from "react";
import { Outlet, useLocation, Link, useNavigate } from "react-router-dom";
import { Menu, X, Search, LogOut, ChevronDown, CornerDownLeft } from "lucide-react";
import useBrand, { BrandLogo } from "../hooks/useBrand";
import { useAuth } from "../context/AuthContext";
import { NAV, locate, itemOn, childOn, ALL_PAGES } from "./navigation";

const firstPage = (item) => (item.children ? item.children[0][1] : item.to);

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  return <span className="ax-clock" title="Coordinated Universal Time"><i />{now.toISOString().slice(11, 16)} UTC</span>;
}

/** Jump to any page by name. */
function Jump({ open, onClose }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (t ? ALL_PAGES.filter((p) => `${p.text} ${p.where}`.toLowerCase().includes(t)) : ALL_PAGES).slice(0, 12);
  }, [q]);
  useEffect(() => { if (open) { setQ(""); setSel(0); setTimeout(() => inputRef.current?.focus(), 0); } }, [open]);
  useEffect(() => setSel(0), [q]);
  if (!open) return null;
  const go = (p) => { if (!p) return; navigate(p.to); onClose(); };
  return (
    <div className="ax-jump-wrap" onMouseDown={onClose}>
      <div className="ax-jump" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-label="Jump to a page">
        <div className="ax-jump-input">
          <Search size={16} />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Jump to a page…"
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, list.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
              if (e.key === "Enter") go(list[sel]);
            }} />
          <kbd>Esc</kbd>
        </div>
        <ul>
          {list.map((p, i) => (
            <li key={p.to + p.text}>
              <button type="button" onMouseEnter={() => setSel(i)} onClick={() => go(p)} className={i === sel ? "is-sel" : ""}>
                <p.icon size={15} strokeWidth={1.8} /><span className="flex-1 truncate text-left">{p.text}</span><small>{p.where}</small>
                {i === sel && <CornerDownLeft size={13} className="opacity-60" />}
              </button>
            </li>
          ))}
          {!list.length && <li className="ax-jump-none">No page matches “{q}”.</li>}
        </ul>
      </div>
    </div>
  );
}

/** A section's pages, shown when its name in the top bar is opened. */
function SectionMenu({ section, pathname, onPick }) {
  return (
    <div className="ax-menu" role="menu">
      {section.items.map((it) => (
        <div key={it.to} className="ax-menu-col">
          <Link to={firstPage(it)} onClick={onPick} className={`ax-menu-item ${itemOn(pathname, it) ? "is-on" : ""}`}>
            <it.icon size={15} strokeWidth={1.8} />{it.text}
          </Link>
          {it.children && (
            <ul>
              {it.children.map((c) => (
                <li key={c[1]}><Link to={c[1]} onClick={onPick} className={childOn(pathname, c) ? "is-on" : ""}>{c[0]}</Link></li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

export default function Layout() {
  const brand = useBrand(); // also titles the browser tab
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const here = locate(pathname);
  const [menu, setMenu] = useState(null);       // open section key
  const [mobile, setMobile] = useState(false);
  const [jump, setJump] = useState(false);
  const [me, setMe] = useState(false);
  const barRef = useRef(null);

  useEffect(() => { setMenu(null); setMobile(false); setMe(false); }, [pathname]);
  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(document.activeElement?.tagName || "") || document.activeElement?.isContentEditable;
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) { e.preventDefault(); setJump(true); }
      if (e.key === "Escape") { setMenu(null); setMe(false); }
    };
    const onDown = (e) => { if (barRef.current && !barRef.current.contains(e.target)) { setMenu(null); setMe(false); } };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onDown); };
  }, []);

  const name = user?.name || user?.email || "Administrator";
  const initials = (user?.name || user?.email || "A").split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
  const open = NAV.find((s) => s.key === menu);

  return (
    <div className="ax-shell">
      <header className="ax-bar" ref={barRef}>
        <div className="ax-bar-row">
          <Link to="/" className="ax-brand"><BrandLogo className="w-6 h-6" /><span>Console</span></Link>

          <nav className="ax-sections" aria-label="Sections">
            {NAV.map((s) => (
              <button key={s.key} type="button" aria-expanded={menu === s.key} onClick={() => setMenu(menu === s.key ? null : s.key)}
                className={`ax-section-btn ${here.section?.key === s.key ? "is-here" : ""} ${menu === s.key ? "is-open" : ""}`}>
                {s.title}<ChevronDown size={12} />
              </button>
            ))}
          </nav>

          <div className="ax-bar-tools">
            <button type="button" className="ax-jump-btn" onClick={() => setJump(true)}><Search size={14} /><span>Jump to…</span><kbd>/</kbd></button>
            <Clock />
            <div className="relative">
              <button type="button" className="ax-avatar" onClick={() => setMe((v) => !v)} aria-label="Account" aria-expanded={me}>{initials}</button>
              {me && (
                <div className="ax-me">
                  <p className="ax-me-name">{name}</p>
                  <p className="ax-me-sub">{brand ? `${brand} administrator` : "Administrator"}</p>
                  <button type="button" onClick={() => logout?.()}><LogOut size={14} />Sign out</button>
                </div>
              )}
            </div>
            <button type="button" className="ax-icon ax-only-mobile" onClick={() => setMobile(true)} aria-label="Open menu"><Menu size={18} /></button>
          </div>
        </div>

        {open && <SectionMenu section={open} pathname={pathname} onPick={() => setMenu(null)} />}

        {here.section && (
          <div className="ax-tabsbar">
            <span className="ax-tabsbar-title">{here.section.title}</span>
            <nav className="ax-page-tabs" aria-label={`${here.section.title} pages`}>
              {here.section.items.map((it) => (
                <Link key={it.to} to={firstPage(it)} className={itemOn(pathname, it) ? "is-on" : ""} aria-current={itemOn(pathname, it) ? "page" : undefined}>{it.text}</Link>
              ))}
            </nav>
          </div>
        )}
        {here.item?.children && (
          <nav className="ax-subtabs" aria-label={`${here.item.text} pages`}>
            {here.item.children.map((c) => (
              <Link key={c[1]} to={c[1]} className={here.child && here.child[1] === c[1] ? "is-on" : ""}>{c[0]}</Link>
            ))}
          </nav>
        )}
      </header>

      <main key={pathname} className="ax-main ax-enter">
        <Outlet />
      </main>

      {mobile && (
        <div className="ax-mobile">
          <div className="ax-mobile-head">
            <span className="ax-brand"><BrandLogo className="w-6 h-6" /><span>Console</span></span>
            <button type="button" className="ax-icon" onClick={() => setMobile(false)} aria-label="Close menu"><X size={18} /></button>
          </div>
          <button type="button" className="ax-jump-btn w-full" onClick={() => { setMobile(false); setJump(true); }}><Search size={14} /><span>Jump to…</span></button>
          {NAV.map((s) => (
            <div key={s.key} className="ax-mobile-section">
              <p>{s.title}</p>
              {s.items.map((it) => (
                <Link key={it.to} to={firstPage(it)} className={itemOn(pathname, it) ? "is-on" : ""}><it.icon size={15} strokeWidth={1.8} />{it.text}</Link>
              ))}
            </div>
          ))}
          <button type="button" className="ax-mobile-out" onClick={() => logout?.()}><LogOut size={14} />Sign out</button>
        </div>
      )}

      <Jump open={jump} onClose={() => setJump(false)} />
    </div>
  );
}
