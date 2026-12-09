// Settings → Deposit Settings: the two deposit systems side by side.
//   Dynamic Deposit System: the existing payment methods; funds the fiat balance (unchanged).
//   Crypto Deposit System:  coin deposit addresses; funds each coin's wallet.
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Landmark, Bitcoin, Power, Save } from 'lucide-react';
import { Page, Tabs, Card, Button, Loading, ErrorBox, inputCls, useApi, useLoad, useAction } from '../../products/kit';
import DepositSettings from './DepositSettings';
import { CryptoDepositSettings } from '../../products/CryptoAdmin';

/** On/off switch for bank-transfer and other payment-method deposits, with the users' message. */
function DynamicDepositSwitch() {
  const api = useApi();
  const { busy, run } = useAction();
  const { data, loading, error, reload } = useLoad(() => api.get('/admin/payments/deposit-system').then((r) => r.data.data), [api]);
  const [msg, setMsg] = useState('');
  useEffect(() => { if (data) setMsg(data.disabledMessage || ''); }, [data]);
  if (loading && !data) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  const save = (body, key, text) => run(key, () => api.put('/admin/payments/deposit-system', body).then((r) => { reload(); return r; }), (r) => text || r.data.message);
  const changed = msg.trim() !== (data.disabledMessage || '');
  return (
    <Card title="Dynamic Deposit System" className="mb-4"
      actions={<Button variant={data.enabled ? 'danger' : 'success'} busy={busy === 'power'} disabled={!!busy} onClick={() => save({ enabled: !data.enabled, ...(changed ? { disabledMessage: msg } : {}) }, 'power')}><Power size={13} />{data.enabled ? 'Turn off' : 'Turn on'}</Button>}>
      <p className={`text-xs ${data.enabled ? 'text-emerald-400' : 'text-amber-400'}`}>
        {data.enabled
          ? 'On: users can deposit with the payment methods below (bank transfer and others).'
          : 'Off: users who pick bank transfer or another payment method see the message below and cannot deposit. Upgrades and other payments are not affected.'}
      </p>
      <label className="block mt-4">
        <span className="block text-xs font-medium text-[#9CA3AF] mb-1">Message shown while it is off</span>
        <textarea className={`${inputCls} !h-24 py-2`} value={msg} maxLength={1000} onChange={(e) => setMsg(e.target.value)} placeholder={data.defaultMessage} />
        <span className="block text-[11px] text-[#6B7280] mt-1">Leave empty to use: “{data.defaultMessage}”</span>
      </label>
      <div className="mt-3"><Button variant="secondary" busy={busy === 'msg'} disabled={!!busy || !changed} onClick={() => save({ disabledMessage: msg }, 'msg', 'Message saved')}><Save size={13} />Save message</Button></div>
    </Card>
  );
}

export default function DepositSystems() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('system') === 'crypto' ? 'crypto' : 'dynamic';
  return (
    <Page title="Deposit Settings" subtitle="Two deposit systems: payment methods that fund the fiat balance, and crypto addresses that fund each coin wallet." icon={tab === 'crypto' ? Bitcoin : Landmark}>
      <Tabs value={tab} onChange={(v) => setParams(v === 'crypto' ? { system: 'crypto' } : {})} tabs={[
        { value: 'dynamic', label: 'Dynamic Deposit System' },
        { value: 'crypto', label: 'Crypto Deposit System' }
      ]} />
      {tab === 'dynamic' ? <><DynamicDepositSwitch /><div className="-mx-4 md:-mx-6"><DepositSettings /></div></> : <CryptoDepositSettings />}
    </Page>
  );
}
