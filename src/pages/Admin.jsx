import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { supabase } from '../lib/supabaseClient';

const API        = import.meta.env.VITE_API_URL || '';
const ADMIN_KEY  = import.meta.env.VITE_ADMIN_KEY;
const POLL_MS    = 30000; // fallback only — realtime pings drive the instant updates

function statusLine(loading, count, lastPoll) {
  if (loading) return 'Loading…';
  const plural = count === 1 ? 'signup' : 'signups';
  const time = lastPoll ? ' · updated ' + lastPoll.toLocaleTimeString() : '';
  return `${count} ${plural}${time}`;
}

export default function Admin() {
  const [password, setPassword]   = useState('');
  const [authed, setAuthed]       = useState(false);
  const [emails, setEmails]       = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [newIds, setNewIds]       = useState(new Set());
  const [lastPoll, setLastPoll]   = useState(null);
  const [live, setLive]           = useState(false);
  const prevIds                   = useRef(new Set());

  /* ── Login ── */
  const login = (e) => {
    e.preventDefault();
    if (password === ADMIN_KEY) {
      setAuthed(true);
    } else {
      setError('Wrong password.');
    }
  };

  /* ── Fetch emails ── */
  const fetchEmails = (isFirst = false) => {
    if (isFirst) setLoading(true);
    axios
      .get(`${API}/api/emails`, { headers: { 'x-admin-key': ADMIN_KEY } })
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : [];
        const incoming = new Set(data.map((e) => e.id));
        const fresh = new Set([...incoming].filter((id) => !prevIds.current.has(id)));
        if (fresh.size > 0) {
          setNewIds(fresh);
          setTimeout(() => setNewIds(new Set()), 4000);
        }
        prevIds.current = incoming;
        setEmails(data);
        setError('');
        setLastPoll(new Date());
      })
      .catch((err) => {
        const status = err.response?.status;
        const msg = err.response?.data?.error;
        if (status === 401) setError('Wrong admin key — check VITE_ADMIN_KEY matches ADMIN_KEY in Vercel.');
        else if (status === 500) setError(msg || 'Server error — check Supabase env vars in Vercel.');
        else setError(`Failed to load signups (${status || 'network error'}).`);
      })
      .finally(() => { if (isFirst) setLoading(false); });
  };

  /* ── Fallback poll on auth + interval ── */
  useEffect(() => {
    if (!authed) return;
    fetchEmails(true);
    const id = setInterval(() => fetchEmails(false), POLL_MS);
    return () => clearInterval(id);
  }, [authed]);

  /* ── Realtime: instant refetch the moment a new signup lands ──
     Listens to a lightweight "signup_pings" table (no PII) so the
     public anon key never gets read access to the emails table. */
  useEffect(() => {
    if (!authed || !supabase) return;

    const channel = supabase
      .channel('signup-pings')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'signup_pings' },
        () => fetchEmails(false),
      )
      .subscribe((status) => setLive(status === 'SUBSCRIBED'));

    return () => {
      supabase.removeChannel(channel);
      setLive(false);
    };
  }, [authed]);

  /* ── Export CSV ── */
  const exportCSV = () => {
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
    const csv  = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `quickie-signups-${Date.now()}.csv`;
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
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-gray-900">Quickie Admin</h1>
              {live ? (
                <span className="flex items-center gap-1 bg-green-50 text-green-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-200">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse inline-block"></span>
                  <span>LIVE</span>
                </span>
              ) : (
                <span
                  className="flex items-center gap-1 bg-gray-100 text-gray-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-gray-200"
                  title="Realtime not connected — falling back to polling every 30s"
                >
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full inline-block"></span>
                  <span>POLLING</span>
                </span>
              )}
            </div>
            <p className="text-gray-400 text-sm">{statusLine(loading, emails.length, lastPoll)}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchEmails(false)}
              className="text-gray-400 hover:text-gray-700 text-sm px-3 py-2 rounded-xl border border-gray-200 hover:border-gray-300 transition"
              title="Refresh now"
            >
              ↻
            </button>
            <button
              onClick={exportCSV}
              disabled={emails.length === 0}
              className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold text-sm px-4 py-2 rounded-xl transition"
            >
              Export CSV ↓
            </button>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="max-w-4xl mx-auto px-6 py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total signups',    value: emails.length },
            { label: 'Points committed', value: `${emails.length * 50}` },
            { label: 'Launch ready',     value: emails.length >= 50 ? '✅ Yes' : `${emails.length}/50` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white rounded-2xl p-4 shadow-sm">
              <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">{label}</p>
              <p className="text-2xl font-black text-gray-900">{value}</p>
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-600 rounded-xl p-4 text-sm mb-6">
            {error}
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="text-center py-16 text-gray-400">Loading signups…</div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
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
                    <td
                      colSpan={5}
                      className="px-4 py-12 text-center text-gray-300"
                    >
                      No signups yet. Share your link!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
