import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API        = import.meta.env.VITE_API_URL || '';
const ADMIN_KEY  = import.meta.env.VITE_ADMIN_KEY;
const POLL_MS    = 30000;

function statusLine(loading, count, noun, lastPoll) {
  if (loading) return 'Loading…';
  const plural = count === 1 ? noun : `${noun}s`;
  const time = lastPoll ? ' · updated ' + lastPoll.toLocaleTimeString() : '';
  return `${count} ${plural}${time}`;
}

export default function Admin() {
  const [password, setPassword]   = useState('');
  const [authed, setAuthed]       = useState(false);
  const [tab, setTab]             = useState('signups'); // 'signups' | 'checkouts' | 'rawdb'

  const [emails, setEmails]       = useState([]);
  const [carts, setCarts]         = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [newIds, setNewIds]       = useState(new Set());
  const [lastPoll, setLastPoll]   = useState(null);
  const prevIds                   = useRef(new Set());

  /* ── Raw DB tab state ── */
  const [dbTables, setDbTables]     = useState([]);
  const [dbTable, setDbTable]       = useState('');
  const [dbColumns, setDbColumns]   = useState([]);
  const [dbRows, setDbRows]         = useState([]);
  const [dbLoading, setDbLoading]   = useState(false);
  const [dbError, setDbError]       = useState('');
  const [dbLoadedAt, setDbLoadedAt] = useState(null);

  /* ── Login ── */
  const login = (e) => {
    e.preventDefault();
    if (password === ADMIN_KEY) {
      setAuthed(true);
    } else {
      setError('Wrong password.');
    }
  };

  /* ── Fetch signups + checkouts ── */
  const fetchData = (isFirst = false) => {
    if (isFirst) setLoading(true);
    Promise.all([
      axios.get(`${API}/api/emails`, { headers: { 'x-admin-key': ADMIN_KEY } }),
      axios.get(`${API}/api/cart`,   { headers: { 'x-admin-key': ADMIN_KEY } }),
    ])
      .then(([emailsRes, cartsRes]) => {
        const emailData = Array.isArray(emailsRes.data) ? emailsRes.data : [];
        const cartData  = Array.isArray(cartsRes.data) ? cartsRes.data : [];

        const incoming = new Set(emailData.map((e) => e.id));
        const fresh = new Set([...incoming].filter((id) => !prevIds.current.has(id)));
        if (fresh.size > 0) {
          setNewIds(fresh);
          setTimeout(() => setNewIds(new Set()), 4000);
        }
        prevIds.current = incoming;

        setEmails(emailData);
        setCarts(cartData);
        setError('');
        setLastPoll(new Date());
      })
      .catch((err) => {
        const status = err.response?.status;
        const msg = err.response?.data?.error;
        if (status === 401) setError('Wrong admin key — check VITE_ADMIN_KEY matches ADMIN_KEY on the backend.');
        else if (status === 500) setError(msg || 'Server error — check the backend logs.');
        else setError(`Failed to load data (${status || 'network error'}).`);
      })
      .finally(() => { if (isFirst) setLoading(false); });
  };

  /* ── Poll on auth + interval ── */
  useEffect(() => {
    if (!authed) return;
    fetchData(true);
    const id = setInterval(() => fetchData(false), POLL_MS);
    return () => clearInterval(id);
  }, [authed]);

  /* ── Raw DB: load table list, then rows for the selected table ── */
  const loadDbTables = () => {
    axios
      .get(`${API}/api/db/tables`, { headers: { 'x-admin-key': ADMIN_KEY } })
      .then((res) => {
        const tables = Array.isArray(res.data) ? res.data : [];
        setDbTables(tables);
        setDbTable((current) => current || tables[0] || '');
      })
      .catch(() => setDbError('Failed to load table list.'));
  };

  const loadDbTable = (name) => {
    if (!name) return;
    setDbLoading(true);
    setDbError('');
    axios
      .get(`${API}/api/db/tables/${encodeURIComponent(name)}`, { headers: { 'x-admin-key': ADMIN_KEY } })
      .then((res) => {
        setDbColumns(res.data.columns || []);
        setDbRows(res.data.rows || []);
        setDbLoadedAt(new Date());
      })
      .catch((err) => {
        setDbError(err.response?.data?.error || 'Failed to load table.');
      })
      .finally(() => setDbLoading(false));
  };

  useEffect(() => {
    if (authed && tab === 'rawdb' && dbTables.length === 0) loadDbTables();
  }, [authed, tab]);

  useEffect(() => {
    if (dbTable) loadDbTable(dbTable);
  }, [dbTable]);

  /* ── Export CSV ── */
  const exportSignupsCSV = () => {
    const rows = [
      ['#', 'Name', 'Email', 'Points', 'Signed Up'],
      ...emails.map((e, i) => [
        i + 1,
        e.name || '',
        e.email,
        e.points ?? 50,
        new Date(e.created_at).toLocaleString(),
      ]),
    ];
    downloadCSV(rows, `quickie-signups-${Date.now()}.csv`);
  };

  const exportCheckoutsCSV = () => {
    const rows = [
      ['#', 'Name', 'Email', 'Items', 'Subtotal', 'Delivery', 'Tax', 'Total', 'Checked out'],
      ...carts.map((c, i) => [
        i + 1,
        c.name || '',
        c.email || '',
        c.items.reduce((s, it) => s + it.qty, 0),
        c.subtotal.toFixed(2),
        c.delivery.toFixed(2),
        c.tax.toFixed(2),
        c.total.toFixed(2),
        new Date(c.created_at).toLocaleString(),
      ]),
    ];
    downloadCSV(rows, `quickie-checkouts-${Date.now()}.csv`);
  };

  const downloadCSV = (rows, filename) => {
    const csv  = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  /* ── Login gate ── */
  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6" style={{ background: '#1a1a2e' }}>
        <div className="w-full max-w-sm">
          {/* Image */}
          <div className="flex justify-center mb-6">
            <img
              src="/admin-bg.jpg"
              alt="Admin"
              className="w-48 h-48 object-cover rounded-3xl shadow-2xl"
            />
          </div>

          {/* Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-8">
            <p className="text-white font-black text-xl text-center mb-1">Saab avo avo</p>
            <p className="text-white/40 text-xs text-center mb-7">Hukum code Please</p>

            <form onSubmit={login} className="space-y-4">
              <input
                type="password"
                placeholder="Admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                className="w-full bg-white/10 border border-white/20 focus:border-orange-400 outline-none rounded-xl px-4 py-3 text-white placeholder-white/30 transition"
              />

              {error && (
                <p className="text-red-400 text-sm text-center">{error}</p>
              )}

              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black py-3 rounded-xl transition-all"
              >
                Login →
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  /* ── Dashboard ── */
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-gray-900">Quickie Admin</h1>
            <p className="text-gray-400 text-sm">
              {statusLine(loading, tab === 'signups' ? emails.length : carts.length, tab === 'signups' ? 'signup' : 'checkout', lastPoll)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => (tab === 'rawdb' ? loadDbTable(dbTable) : fetchData(false))}
              className="text-gray-400 hover:text-gray-700 text-sm px-3 py-2 rounded-xl border border-gray-200 hover:border-gray-300 transition"
              title="Refresh now"
            >
              ↻
            </button>
            {tab !== 'rawdb' && (
              <button
                type="button"
                onClick={tab === 'signups' ? exportSignupsCSV : exportCheckoutsCSV}
                disabled={(tab === 'signups' ? emails : carts).length === 0}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold text-sm px-4 py-2 rounded-xl transition"
              >
                Export CSV ↓
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-4xl mx-auto px-6 pt-6 flex gap-2">
        {[
          { key: 'signups',   label: `Signups (${emails.length})` },
          { key: 'checkouts', label: `Checkouts (${carts.length})` },
          { key: 'rawdb',     label: 'Raw DB' },
        ].map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`text-sm font-bold px-4 py-2 rounded-xl transition ${
              tab === key ? 'bg-gray-900 text-white' : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6">
        {/* Stats */}
        {tab !== 'rawdb' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
            {(tab === 'signups' ? (
              [
                { label: 'Total signups',    value: emails.length },
                { label: 'Points committed', value: `${emails.length * 50}` },
                { label: 'Launch ready',     value: emails.length >= 50 ? '✅ Yes' : `${emails.length}/50` },
              ]
            ) : (
              [
                { label: 'Total checkouts', value: carts.length },
                { label: 'Revenue reserved', value: `$${carts.reduce((s, c) => s + c.total, 0).toFixed(2)}` },
                { label: 'Tax collected',    value: `$${carts.reduce((s, c) => s + c.tax, 0).toFixed(2)}` },
              ]
            )).map(({ label, value }) => (
              <div key={label} className="bg-white rounded-2xl p-4 shadow-sm">
                <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">{label}</p>
                <p className="text-2xl font-black text-gray-900">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && tab !== 'rawdb' && (
          <div className="bg-red-50 text-red-600 rounded-xl p-4 text-sm mb-6">
            {error}
          </div>
        )}

        {/* Signups table */}
        {tab === 'signups' && (loading ? (
          <div className="text-center py-16 text-gray-400">Loading signups…</div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="text-left px-4 py-3 text-gray-500 font-semibold">#</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-semibold">Name</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-semibold">Email</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-semibold hidden sm:table-cell">Signed up</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-semibold">Points</th>
                </tr>
              </thead>
              <tbody>
                {emails.map((e, i) => (
                  <tr
                    key={e.id}
                    className={`border-b last:border-0 transition ${newIds.has(e.id) ? 'bg-green-50' : 'hover:bg-gray-50'}`}
                  >
                    <td className="px-4 py-3 text-gray-300 font-mono">{i + 1}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{e.name || <span className="text-gray-300 italic">—</span>}</td>
                    <td className="px-4 py-3 text-gray-600">{e.email}</td>
                    <td className="px-4 py-3 text-gray-400 hidden sm:table-cell">
                      {new Date(e.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="bg-orange-100 text-orange-600 font-bold text-xs px-2.5 py-1 rounded-full">
                        {e.points ?? 50} pts
                      </span>
                    </td>
                  </tr>
                ))}
                {emails.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-gray-300">
                      No signups yet. Share your link!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ))}

        {/* Checkouts table */}
        {tab === 'checkouts' && (loading ? (
          <div className="text-center py-16 text-gray-400">Loading checkouts…</div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="text-left px-4 py-3 text-gray-500 font-semibold">#</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-semibold">Name</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-semibold">Email</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-semibold">Items</th>
                  <th className="text-right px-4 py-3 text-gray-500 font-semibold">Subtotal</th>
                  <th className="text-right px-4 py-3 text-gray-500 font-semibold hidden sm:table-cell">Tax</th>
                  <th className="text-right px-4 py-3 text-gray-500 font-semibold">Total</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-semibold hidden sm:table-cell">Checked out</th>
                </tr>
              </thead>
              <tbody>
                {carts.map((c, i) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-gray-300 font-mono">{i + 1}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{c.name || <span className="text-gray-300 italic">—</span>}</td>
                    <td className="px-4 py-3 text-gray-600">{c.email || <span className="text-gray-300 italic">—</span>}</td>
                    <td className="px-4 py-3 text-gray-600">{c.items.reduce((s, it) => s + it.qty, 0)}</td>
                    <td className="px-4 py-3 text-right text-gray-600 font-mono">${c.subtotal.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-gray-600 font-mono hidden sm:table-cell">${c.tax.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right font-bold text-gray-900 font-mono">${c.total.toFixed(2)}</td>
                    <td className="px-4 py-3 text-gray-400 hidden sm:table-cell">
                      {new Date(c.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {carts.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-gray-300">
                      No checkouts yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ))}

        {/* Raw DB tab */}
        {tab === 'rawdb' && (
          <div>
            <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <select
                  value={dbTable}
                  onChange={(e) => setDbTable(e.target.value)}
                  className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold text-gray-700"
                >
                  {dbTables.length === 0 && <option value="">Loading tables…</option>}
                  {dbTables.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => loadDbTable(dbTable)}
                  className="text-gray-400 hover:text-gray-700 text-sm px-3 py-2 rounded-xl border border-gray-200 hover:border-gray-300 transition"
                  title="Load / refresh this table from quickie.db"
                >
                  ↻ Load
                </button>
              </div>
              <p className="text-gray-400 text-xs">
                {dbLoading ? 'Loading…' : `${dbRows.length} row${dbRows.length === 1 ? '' : 's'}${dbLoadedAt ? ' · loaded ' + dbLoadedAt.toLocaleTimeString() : ''}`}
              </p>
            </div>

            {dbError && (
              <div className="bg-red-50 text-red-600 rounded-xl p-4 text-sm mb-4">{dbError}</div>
            )}

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    {dbColumns.map((col) => (
                      <th key={col} className="text-left px-4 py-3 text-gray-500 font-semibold whitespace-nowrap">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dbRows.map((row, i) => (
                    <tr key={i} className="border-b last:border-0 hover:bg-gray-50 transition">
                      {dbColumns.map((col) => (
                        <td key={col} className="px-4 py-3 text-gray-600 whitespace-nowrap">
                          {row[col] === null || row[col] === undefined ? <span className="text-gray-300 italic">null</span> : String(row[col])}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {!dbLoading && dbRows.length === 0 && (
                    <tr>
                      <td colSpan={dbColumns.length || 1} className="px-4 py-12 text-center text-gray-300">
                        No rows in this table.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
