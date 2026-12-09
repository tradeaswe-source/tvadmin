// Small UI kit for the product-management screens (staking,
// stocks, wallets, live markets, mining catalog, FX…).
// Flat, ruled styling: classes ax-* in index.css (no boxed cards).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { X, Loader2, Inbox, RefreshCw, Search } from 'lucide-react';
import { toast } from '../lib/toast';
import { API_BASE_URL } from '../api/config';
import { useAuth } from '../context/AuthContext';

/* ------------------------------------------------------------------ data */

/** Authenticated axios instance for /api. */
export function useApi() {
  const { token } = useAuth();
  return useMemo(() => {
    const t = token || localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
    return axios.create({ baseURL: API_BASE_URL, headers: { Authorization: `Bearer ${t}` } });
  }, [token]);
}

export const apiError = (e) => e?.response?.data?.message || e?.response?.data?.error || e?.message || 'Something went wrong';

/** Load data with loading / error state; `reload()` refetches. */
export function useLoad(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const seq = useRef(0);
  const run = useCallback(async () => {
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const data = await fn();
      if (id === seq.current) setState({ data, loading: false, error: '' });
    } catch (e) {
      if (id === seq.current) setState((s) => ({ ...s, loading: false, error: apiError(e) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { run(); }, [run]);
  return { ...state, reload: run };
}

/** Wrap an async action with a busy flag and toasts. */
export function useAction() {
  const [busy, setBusy] = useState(null);
  const run = async (key, fn, success) => {
    setBusy(key);
    try {
      const r = await fn();
      if (success) toast.success(typeof success === 'function' ? success(r) : success);
      return r;
    } catch (e) {
      toast.error(apiError(e));
      return undefined;
    } finally {
      setBusy(null);
    }
  };
  return { busy, run };
}

/* ------------------------------------------------------------------ format */

export const money = (v, cur = 'USD') => {
  const n = Number(v || 0);
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur || 'USD', maximumFractionDigits: 2 }).format(n);
  } catch {
    return `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${cur || ''}`;
  }
};
export const num = (v, d = 2) => Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: d });
export const date = (v) => (v ? new Date(v).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
export const shortDate = (v) => (v ? new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—');
export const who = (u) => (u ? `${[u.firstName, u.lastName].filter(Boolean).join(' ') || 'User'}` : 'Deleted user');

/* ------------------------------------------------------------------ layout */

export function Page({ title, subtitle, icon: Icon, actions, children }) {
  return (
    <div className="ax-page pk-fade">
      <header className="ax-head">
        <div className="min-w-0">
          {Icon && <p className="ax-eyebrow"><Icon size={13} />{title}</p>}
          <h1 className="ax-title">{title}</h1>
          {subtitle && <p className="ax-sub">{subtitle}</p>}
        </div>
        {actions && <div className="ax-actions">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

/** An open section: a ruled heading over its content. No box. */
export function Card({ className = '', children, title, actions, pad = true }) {
  return (
    <section className={`ax-section ${className}`}>
      {(title || actions) && (
        <header className="ax-section-head">
          {title && <h2>{title}</h2>}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={pad ? 'ax-section-body' : ''}>{children}</div>
    </section>
  );
}

const TONE = { default: '', up: 'is-up', down: 'is-down', warn: 'is-warn', blue: 'is-accent' };

/** A figure in a ruled row of figures. */
export function Stat({ label, value, hint, tone = 'default', i = 0 }) {
  return (
    <div className="ax-stat pk-rise" style={{ animationDelay: `${i * 45}ms` }}>
      <p className="ax-stat-label">{label}</p>
      <p className={`ax-stat-value ${TONE[tone]}`}>{value}</p>
      {hint && <p className="ax-stat-hint">{hint}</p>}
    </div>
  );
}

const STATUS_TONE = {
  active: 'green', open: 'green', completed: 'blue', matured: 'blue', approved: 'green', enabled: 'green',
  pending: 'amber', paused: 'amber', 'in-progress': 'blue', closing: 'amber',
  rejected: 'red', cancelled: 'gray', closed: 'gray', terminated: 'gray', stopped: 'gray', disabled: 'gray', liquidated: 'red'
};
export function Badge({ children, tone }) {
  const t = tone || STATUS_TONE[String(children).toLowerCase()] || 'gray';
  return <span className={`ax-badge is-${t}`}>{String(children).replace(/_/g, ' ')}</span>;
}

export function Button({ variant = 'primary', busy, className = '', children, size = 'md', ...rest }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={busy || rest.disabled}
      className={`ax-btn is-${variant} ${size === 'sm' ? 'is-sm' : ''} ${className}`}
    >
      {busy && <Loader2 size={13} className="animate-spin" />}
      {children}
    </button>
  );
}

export const inputCls = 'ax-input';

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="ax-label">{label}</span>
      {children}
      {hint && <span className="ax-hint">{hint}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)} className="ax-toggle">
      <span className={`ax-switch ${checked ? 'is-on' : ''}`}><span /></span>
      {label}
    </button>
  );
}

export function Tabs({ value, onChange, tabs }) {
  return (
    <div className="ax-tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.value} type="button" role="tab" aria-selected={value === t.value} onClick={() => onChange(t.value)} className={value === t.value ? 'is-on' : ''}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = 'Search…' }) {
  return (
    <div className="ax-search">
      <Search size={14} />
      <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function Loading({ label = 'Loading…' }) {
  return <div className="ax-loading"><Loader2 size={15} className="animate-spin" />{label}</div>;
}

export function Empty({ icon: Icon = Inbox, title = 'Nothing here yet', text }) {
  return (
    <div className="ax-empty pk-fade">
      <Icon size={20} strokeWidth={1.5} />
      <p className="ax-empty-title">{title}</p>
      {text && <p className="ax-empty-text">{text}</p>}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="ax-error">
      <span>{message}</span>
      {onRetry && <Button size="sm" variant="secondary" onClick={onRetry}><RefreshCw size={12} />Retry</Button>}
    </div>
  );
}

/**
 * Data table.
 * columns: [{ key, label, render?(row), className?, align? }]
 */
export function Table({ columns, rows, rowKey = (r) => r._id || r.id, empty, onRowClick }) {
  if (!rows?.length) return empty || <Empty />;
  return (
    <div className="ax-table-wrap">
      <table className="ax-table">
        <thead>
          <tr>
            {columns.map((c) => <th key={c.key} className={c.align === 'right' ? 'text-right' : ''}>{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={rowKey(r)} onClick={onRowClick ? () => onRowClick(r) : undefined} className={`pk-row ${onRowClick ? 'is-link' : ''}`} style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}>
              {columns.map((c) => (
                <td key={c.key} className={`${c.align === 'right' ? 'text-right tabular-nums' : ''} ${c.className || ''}`}>
                  {c.render ? c.render(r) : r[c.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pager({ page, total, limit, onPage }) {
  const pages = Math.max(1, Math.ceil((total || 0) / (limit || 20)));
  if (pages <= 1) return null;
  return (
    <div className="ax-pager">
      <span>{total} total</span>
      <div className="flex items-center gap-1">
        <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>Prev</Button>
        <span className="px-2 tabular-nums">{page} / {pages}</span>
        <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</Button>
      </div>
    </div>
  );
}

export function Modal({ open, title, onClose, children, footer, wide }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="ax-scrim pk-fade" onClick={onClose} />
      <aside className={`ax-drawer ${wide ? 'is-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="ax-drawer-head">
          <h3>{title}</h3>
          <button type="button" onClick={onClose} className="ax-icon" aria-label="Close"><X size={16} /></button>
        </header>
        <div className="ax-drawer-body">{children}</div>
        {footer && <footer className="ax-drawer-foot">{footer}</footer>}
      </aside>
    </div>
  );
}

/** Ask for confirmation; resolves true/false. Uses the native dialog to stay dependency-free. */
export const confirmAction = (text) => window.confirm(text);
