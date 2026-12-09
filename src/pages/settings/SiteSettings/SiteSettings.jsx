// Admin → Site Settings: site name and links, logo and icon, access rules, and email (SMTP).
// Every field here is read by the platform; GET/POST /api/admin/settings.
import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Save, Globe, Image as ImageIcon, Mail, KeyRound, Loader2, Send, RotateCcw, Trash2, Upload, ShieldCheck, Wallet } from 'lucide-react';
import { getSettings, saveSettings, sendTestEmail } from './settingsService';
import SettingCard from './SettingCard';
import { useAuth } from '../../../context/AuthContext';
import { STATIC_BASE_URL } from '../../../api/config';
import { toast } from '../../../lib/toast';

const TABS = [
  { id: 'general', label: 'General', icon: Globe },
  { id: 'branding', label: 'Logo & icon', icon: ImageIcon },
  { id: 'access', label: 'Access rules', icon: KeyRound },
  { id: 'email', label: 'Email', icon: Mail }
];

// The fields this page owns; nothing else in the settings document is sent back.
const FIELDS = ['websiteName', 'frontendURL', 'logoutUrl', 'referralCommission',
  'smtpHost', 'smtpPort', 'smtpEncryption', 'smtpUsername', 'smtpMailFromName', 'smtpMailFromAddress'];
// Features the admin can lock behind a deposit (from the server: services/accessRules.js).
const ACCESS_DEFAULTS = {
  trading: { label: 'Trading', defaults: { amount: 500, basis: 'deposits' } },
  copyTrading: { label: 'Copy trading', defaults: { amount: 3000, basis: 'deposits' } },
  mining: { label: 'Mining', defaults: { amount: 5000, basis: 'deposits' } }
};
const ACCESS_HELP = {
  trading: 'Live trading on every market and investment plans.',
  copyTrading: 'Starting to copy a trader.',
  mining: 'Buying machines and starting a mining session.'
};
const accessList = (s) => Object.entries(s?.accessFeatures || ACCESS_DEFAULTS).map(([key, f]) => ({ key, ...f, help: ACCESS_HELP[key] || '' }));

const pick = (s) => ({
  ...Object.fromEntries(FIELDS.map((k) => [k, s?.[k] ?? ''])),
  accessRules: {
    ...Object.fromEntries(accessList(s).map(({ key, defaults }) => [key, {
      amount: s?.accessRules?.[key]?.amount ?? defaults.amount,
      basis: s?.accessRules?.[key]?.basis || defaults.basis
    }])),
    minDeposit: s?.accessRules?.minDeposit ?? 0,
    withdrawalNeedsVerification: s?.accessRules?.withdrawalNeedsVerification !== false
  }
});

const inputCls ='w-full bg-[#303943] border border-[#3A4451] text-[#E2E8F0] placeholder:text-[#6B7280] p-2 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none';
const labelCls = 'block text-sm font-medium text-[#9CA3AF] mb-1';
const hintCls = 'text-xs text-[#6B7280] mt-1';

function Field({ label, hint, children }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
      {hint && <p className={hintCls}>{hint}</p>}
    </div>
  );
}

function ImagePicker({ title, current, file, onPick, onRemove, removed, hint, square }) {
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  const src = preview || (!removed && current ? `${STATIC_BASE_URL}${current}` : null);
  return (
    <SettingCard title={title} icon={<ImageIcon className="h-5 w-5 text-blue-500" />}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <div className={`${square ? 'h-24 w-24' : 'h-24 w-56'} shrink-0 rounded-lg border border-[#3A4451] bg-[#1E252C] flex items-center justify-center overflow-hidden`}>
          {src ? <img src={src} alt="" className="max-h-full max-w-full object-contain" /> : <span className="text-xs text-[#6B7280]">None</span>}
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-2 cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium">
              <Upload className="h-4 w-4" />{src ? 'Replace' : 'Upload'}
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/x-icon,.svg,.ico" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = ''; }} />
            </label>
            {src && (
              <button type="button" onClick={onRemove} className="inline-flex items-center gap-2 bg-[#303943] hover:bg-[#3A4451] text-[#E2E8F0] px-4 py-2 rounded-md text-sm">
                <Trash2 className="h-4 w-4" />Remove
              </button>
            )}
          </div>
          <p className={hintCls}>{hint} PNG, JPG, WebP, GIF, SVG or ICO, up to 2 MB.</p>
          {file && <p className="text-xs text-amber-300">New image selected. Save to apply it.</p>}
          {removed && !file && <p className="text-xs text-amber-300">Will be removed when you save.</p>}
        </div>
      </div>
    </SettingCard>
  );
}

const SiteSettings = () => {
  const { token } = useAuth();
  const [tab, setTab] = useState('general');
  const [saved, setSaved] = useState(null);      // settings as on the server
  const [form, setForm] = useState(null);        // editable copy
  const [files, setFiles] = useState({});        // { logo, icon }
  const [remove, setRemove] = useState({});      // { logo: true, icon: true }
  const [smtpPassword, setSmtpPassword] = useState('');
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [testTo, setTestTo] = useState('');
  const [testing, setTesting] = useState(false);

  const load = async () => {
    setLoadError('');
    try {
      const s = await getSettings(token);
      setSaved(s);
      setForm(pick(s));
    } catch (e) {
      setLoadError(e.message);
    }
  };
  useEffect(() => { if (token) load(); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setRule = (k, field, v) => setForm((f) => ({ ...f, accessRules: { ...f.accessRules, [k]: { ...f.accessRules[k], [field]: v } } }));

  const dirty = useMemo(() => {
    if (!form || !saved) return false;
    return JSON.stringify(form) !== JSON.stringify(pick(saved)) || !!files.logo || !!files.icon || !!remove.logo || !!remove.icon || smtpPassword !== '';
  }, [form, saved, files, remove, smtpPassword]);

  const reset = () => { setForm(pick(saved)); setFiles({}); setRemove({}); setSmtpPassword(''); };

  const save = async () => {
    setSaving(true);
    try {
      const body = { ...form };
      if (smtpPassword) body.smtpPassword = smtpPassword;
      if (remove.logo && !files.logo) body.removeLogo = true;
      if (remove.icon && !files.icon) body.removeIcon = true;
      const s = await saveSettings(body, files, token);
      setSaved(s);
      setForm(pick(s));
      setFiles({});
      setRemove({});
      setSmtpPassword('');
      toast.success('Settings saved');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const test = async () => {
    if (dirty) { toast.error('Save your changes first, then send a test email'); return; }
    setTesting(true);
    try { toast.success(await sendTestEmail(testTo.trim(), token)); } catch (e) { toast.error(e.message); } finally { setTesting(false); }
  };

  const header = (
    <div className="flex flex-col md:flex-row md:items-center border border-[#2F3944] justify-between mb-6 bg-[#282F36] p-4 rounded-sm">
      <h1 className="text-2xl font-semibold text-[#aab8c5]">Site Settings</h1>
      <div className="flex items-center space-x-2 text-[#aab8c5] bg-[#303943] px-3 py-1 rounded-full text-sm mt-2 md:mt-0">
        <span>Settings</span><ChevronRight size={16} className="text-gray-500" /><span className="font-medium">Site Settings</span>
      </div>
    </div>
  );

  if (loadError) {
    return (
      <div className="flex-1 overflow-y-auto bg-[#1E252C] p-6">
        {header}
        <div className="bg-[#282F36] border border-red-500/30 rounded-lg p-6 text-center">
          <p className="text-red-300 mb-4">{loadError}</p>
          <button type="button" onClick={load} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm font-medium">Try again</button>
        </div>
      </div>
    );
  }
  if (!form) {
    return (
      <div className="flex-1 overflow-y-auto bg-[#1E252C] p-6">
        {header}
        <div className="flex items-center justify-center gap-2 text-[#aab8c5] py-16"><Loader2 className="h-5 w-5 animate-spin" />Loading settings…</div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#1E252C] p-6 pb-28">
      {header}

      <div className="flex mb-6 overflow-x-auto border-b border-[#2F3944]">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => setTab(id)}
            className={`px-4 py-2 font-medium flex items-center gap-2 whitespace-nowrap ${tab === id ? 'text-blue-400 border-b-2 border-blue-400' : 'text-[#A5AFC4] hover:text-blue-300'}`}>
            <Icon className="h-4 w-4" />{label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <>
          <SettingCard title="Website" icon={<Globe className="h-5 w-5 text-blue-500" />}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Website name" hint="Shown in the app header, emails and receipts.">
                <input className={inputCls} value={form.websiteName} onChange={(e) => set('websiteName', e.target.value)} placeholder="e.g. Apex Markets" />
              </Field>
              <Field label="Frontend URL" hint="Address of the user app. Used when you open a user's account from the admin panel.">
                <input className={inputCls} value={form.frontendURL} onChange={(e) => set('frontendURL', e.target.value)} placeholder="https://app.example.com" />
              </Field>
              <Field label="Logout URL" hint="Where users go after signing out. A full link or a path such as /auth.">
                <input className={inputCls} value={form.logoutUrl} onChange={(e) => set('logoutUrl', e.target.value)} placeholder="/auth" />
              </Field>
            </div>
          </SettingCard>
          <SettingCard title="Referrals and limits" icon={<Globe className="h-5 w-5 text-purple-500" />}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Referral commission" hint="Bonus paid for each referred user, in the platform's base currency.">
                <input type="number" min="0" step="any" className={inputCls} value={form.referralCommission} onChange={(e) => set('referralCommission', e.target.value)} />
              </Field>
              <div>
                <p className="block text-sm font-medium text-[#9CA3AF] mb-1">Balance limit for the default package</p>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  Users who haven’t bought a package are limited by the default (Basic) package’s threshold.
                  Change it in <a href="/accounts-package" className="text-blue-400 hover:underline">Accounts Package</a>, so there is only one place to set it.
                </p>
              </div>
            </div>
          </SettingCard>
        </>
      )}

      {tab === 'branding' && (
        <>
          <ImagePicker title="Logo" current={saved.logo} file={files.logo} removed={remove.logo}
            onPick={(f) => { setFiles((x) => ({ ...x, logo: f })); setRemove((x) => ({ ...x, logo: false })); }}
            onRemove={() => { setFiles((x) => ({ ...x, logo: undefined })); setRemove((x) => ({ ...x, logo: true })); }}
            hint="Shown in the app header and sign-in pages." />
          <ImagePicker square title="Icon" current={saved.icon} file={files.icon} removed={remove.icon}
            onPick={(f) => { setFiles((x) => ({ ...x, icon: f })); setRemove((x) => ({ ...x, icon: false })); }}
            onRemove={() => { setFiles((x) => ({ ...x, icon: undefined })); setRemove((x) => ({ ...x, icon: true })); }}
            hint="Browser tab icon. Square images work best." />
        </>
      )}

      {tab === 'access' && (
        <>
          <SettingCard title="Minimum deposit" icon={<Wallet className="h-5 w-5 text-violet-400" />}>
            <Field label="Smallest deposit accepted" hint="Applies to every deposit method (payment methods and crypto), in the platform’s default currency and converted for each user. Set 0 for no minimum.">
              <input type="number" min="0" step="any" className={`${inputCls} max-w-xs`} value={form.accessRules.minDeposit}
                onChange={(e) => setForm((f) => ({ ...f, accessRules: { ...f.accessRules, minDeposit: e.target.value } }))} />
            </Field>
          </SettingCard>
          <SettingCard title="Unlock with a deposit" icon={<KeyRound className="h-5 w-5 text-teal-400" />}>
            <p className="text-sm text-[#9CA3AF] mb-5">
              Each feature stays locked until the user has deposited (or holds) this amount. Amounts are in the platform&rsquo;s
              default currency and converted for each user. Set 0 to remove a requirement. Deposits themselves are always open to everyone,
              including restricted and limited accounts.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {accessList(saved).map(({ key, label, help, defaults }) => (
                <div key={key} className="rounded-lg border border-[#3A4451] p-4 space-y-3">
                  <p className="text-sm font-semibold text-[#E2E8F0]">{label}</p>
                  <Field label="Required amount" hint={`${help} Default ${defaults.amount.toLocaleString()}.`}>
                    <input type="number" min="0" step="any" className={inputCls} value={form.accessRules[key].amount} onChange={(e) => setRule(key, 'amount', e.target.value)} />
                  </Field>
                  <Field label="Counted from">
                    <select className={inputCls} value={form.accessRules[key].basis} onChange={(e) => setRule(key, 'basis', e.target.value)}>
                      <option value="deposits">Total approved deposits</option>
                      <option value="balance">Current account balance</option>
                    </select>
                  </Field>
                </div>
              ))}
            </div>
          </SettingCard>
          <SettingCard title="Withdrawals" icon={<ShieldCheck className="h-5 w-5 text-emerald-400" />}>
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-blue-500" checked={form.accessRules.withdrawalNeedsVerification}
                onChange={(e) => setForm((f) => ({ ...f, accessRules: { ...f.accessRules, withdrawalNeedsVerification: e.target.checked } }))} />
              <span>
                <span className="block text-sm font-medium text-[#E2E8F0]">Require identity verification before any withdrawal</span>
                <span className={hintCls}>Users must have an approved ID (Verification → ID) before they can request a withdrawal.</span>
              </span>
            </label>
          </SettingCard>
        </>
      )}

      {tab === 'email' && (
        <>
          <SettingCard title="SMTP server" icon={<Mail className="h-5 w-5 text-red-400" />}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="SMTP host"><input className={inputCls} value={form.smtpHost} onChange={(e) => set('smtpHost', e.target.value)} placeholder="smtp.example.com" /></Field>
              <Field label="SMTP port" hint="Usually 587 (TLS) or 465 (SSL)."><input type="number" className={inputCls} value={form.smtpPort} onChange={(e) => set('smtpPort', e.target.value)} placeholder="587" /></Field>
              <Field label="Encryption">
                <select className={inputCls} value={form.smtpEncryption || 'tls'} onChange={(e) => set('smtpEncryption', e.target.value)}>
                  <option value="tls">TLS (STARTTLS)</option><option value="ssl">SSL</option><option value="none">None</option>
                </select>
              </Field>
              <Field label="Username"><input className={inputCls} value={form.smtpUsername} onChange={(e) => set('smtpUsername', e.target.value)} autoComplete="off" /></Field>
              <Field label="Password" hint={saved.hasSmtpPassword ? 'A password is saved. Leave blank to keep it.' : 'No password saved yet.'}>
                <input type="password" className={inputCls} value={smtpPassword} onChange={(e) => setSmtpPassword(e.target.value)} autoComplete="new-password" placeholder={saved.hasSmtpPassword ? '••••••••' : ''} />
              </Field>
              <Field label="Mail from name" hint="Leave blank to use the website name."><input className={inputCls} value={form.smtpMailFromName} onChange={(e) => set('smtpMailFromName', e.target.value)} /></Field>
              <Field label="Mail from address"><input type="email" className={inputCls} value={form.smtpMailFromAddress} onChange={(e) => set('smtpMailFromAddress', e.target.value)} placeholder="support@example.com" /></Field>
            </div>
          </SettingCard>
          <SettingCard title="Send a test email" icon={<Send className="h-5 w-5 text-emerald-400" />}>
            <div className="flex flex-col sm:flex-row gap-3">
              <input type="email" className={`${inputCls} sm:max-w-sm`} value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder="you@example.com" />
              <button type="button" onClick={test} disabled={testing || !testTo.trim()}
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-md text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{testing ? 'Sending…' : 'Send test'}
              </button>
            </div>
            <p className={hintCls}>Uses the saved settings above. Password reset codes are sent the same way.</p>
          </SettingCard>
        </>
      )}

      {/* Save bar */}
      <div className="sticky bottom-0 mt-6 -mx-6 px-6 py-3 bg-[#1E252C]/95 backdrop-blur border-t border-[#2F3944] flex items-center justify-end gap-3">
        <span className={`text-sm mr-auto ${dirty ? 'text-amber-300' : 'text-[#6B7280]'}`}>{dirty ? 'You have unsaved changes' : 'All changes saved'}</span>
        {dirty && !saving && (
          <button type="button" onClick={reset} className="inline-flex items-center gap-2 text-[#A5AFC4] hover:text-white px-4 py-2 rounded-md text-sm"><RotateCcw className="h-4 w-4" />Discard</button>
        )}
        <button type="button" onClick={save} disabled={saving || !dirty}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md flex items-center gap-2 text-sm font-medium shadow-md disabled:opacity-50 disabled:cursor-not-allowed">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </div>
  );
};

export default SiteSettings;
