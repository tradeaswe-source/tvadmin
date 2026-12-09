// Connected wallets: the wallets users linked, with copy and remove.
import { useState } from 'react';
import { Wallet, Trash2, Copy } from 'lucide-react';
import { toast } from '../lib/toast';
import {
  Page, Card, Button, Table, Pager, Badge, Loading, ErrorBox, Empty, SearchBox,
  useApi, useLoad, useAction, shortDate, who, confirmAction
} from './kit';

const UserCell = ({ u }) => <div><p className="text-white">{who(u)}</p><p className="text-[10px] text-[#6B7280]">{u?.email}</p></div>;

export function WalletsAdmin() {
  const api = useApi();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const w = useLoad(() => api.get('/admin/products/wallets', { params: { page, limit: 25 } }).then((r) => r.data.data), [page]);
  const { busy, run } = useAction();
  const rows = (w.data?.items || []).filter((x) => !q || `${x.address} ${x.user?.email} ${x.label || x.provider || ''}`.toLowerCase().includes(q.toLowerCase()));
  const remove = (x) => confirmAction('Disconnect this wallet from the user’s account?') && run(x._id, () => api.delete(`/admin/ops/wallets/${x._id}`).then(w.reload), 'Wallet disconnected');
  const copy = (t) => { navigator.clipboard?.writeText(t); toast.info('Address copied'); };
  return (
    <Page title="Connected wallets" subtitle="Public addresses users linked. Seed phrases and private keys are never collected." icon={Wallet} actions={<SearchBox value={q} onChange={setQ} placeholder="Address or email" />}>
      <Card>
        {w.error && <ErrorBox message={w.error} onRetry={w.reload} />}
        {w.loading && !w.data ? <Loading /> : (
          <>
            <Table rows={rows} empty={<Empty icon={Wallet} title="No wallets connected" />} columns={[
              { key: 'user', label: 'User', render: (r) => <UserCell u={r.user} /> },
              { key: 'wallet', label: 'Wallet', render: (r) => <span className="capitalize">{r.label || r.provider || '—'}</span> },
              { key: 'chain', label: 'Network', render: (r) => <span className="uppercase">{r.network}{r.chainId ? ` · ${r.chainId}` : ''}</span> },
              { key: 'address', label: 'Address', render: (r) => <button type="button" onClick={() => copy(r.address)} className="font-mono text-[11px] text-[#DDE3EC] hover:text-blue-400 inline-flex items-center gap-1">{r.address?.slice(0, 8)}…{r.address?.slice(-6)}<Copy size={10} /></button> },
              { key: 'verified', label: 'Ownership', render: (r) => <Badge tone={r.verified ? 'green' : 'gray'}>{r.verified ? 'Signed' : 'Watch only'}</Badge> },
              { key: 'createdAt', label: 'Linked', render: (r) => shortDate(r.createdAt) },
              { key: 'x', label: '', render: (r) => <Button size="sm" variant="ghost" className="text-red-400" busy={busy === r._id} onClick={() => remove(r)}><Trash2 size={12} /></Button> }
            ]} />
            <Pager page={page} total={w.data?.total} limit={w.data?.limit} onPage={setPage} />
          </>
        )}
      </Card>
    </Page>
  );
}
