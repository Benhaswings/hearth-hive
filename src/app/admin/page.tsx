'use client';

import React, { useEffect, useState } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Mail,
  MapPin,
  Users,
  Clock,
  Filter,
  Download,
} from 'lucide-react';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

interface DashboardItem {
  type: 'program_submission' | 'match_request' | 'waitlist';
  id: string;
  title: string;
  city: string;
  status: string;
  created_at: string;
}

function AdminDashboard() {
  const [items, setItems] = useState<DashboardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'program_submission' | 'match_request' | 'waitlist'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  const filtered = items.filter(i => filter === 'all' || i.type === filter);

  useEffect(() => {
    if (!supabase) {
      setError('Supabase not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local');
      setLoading(false);
      return;
    }
    async function load() {
      if (!supabase) return;
      try {
        const { data, error: err } = await supabase.from('admin_dashboard').select('*');
        if (err) throw err;
        setItems((data ?? []) as DashboardItem[]);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function updateStatus(id: string, newStatus: string) {
    setUpdating(id);
    if (!supabase) return;
    try {
      if (newStatus === 'published' || newStatus === 'rejected') {
        await supabase.from('program_submissions').update({ status: newStatus }).eq('id', id);
      } else if (newStatus === 'matched' || newStatus === 'contacted' || newStatus === 'closed') {
        await supabase.from('match_requests').update({ status: newStatus }).eq('id', id);
      }
      setItems(prev => prev.map(i => i.id === id ? { ...i, status: newStatus } : i));
    } catch (e) {
      alert('Failed: ' + (e as Error).message);
    } finally {
      setUpdating(null);
    }
  }

  async function exportCSV() {
    const headers = ['Type', 'ID', 'Title', 'City', 'Status', 'Created At'];
    const rows = items.map(i => [
      i.type.replace('_', ' '),
      i.id,
      i.title,
      i.city,
      i.status,
      new Date(i.created_at).toLocaleString(),
    ]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hearth-hive-admin-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function statusBadge(status: string) {
    const styles: Record<string, string> = {
      pending: 'bg-amber-100 text-amber-800',
      published: 'bg-emerald-100 text-emerald-800',
      rejected: 'bg-rose-100 text-rose-800',
      matched: 'bg-blue-100 text-blue-800',
      contacted: 'bg-purple-100 text-purple-800',
      closed: 'bg-slate-100 text-slate-800',
      waiting: 'bg-indigo-100 text-indigo-800',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
        {status}
      </span>
    );
  }

  function typeIcon(type: string) {
    switch (type) {
      case 'program_submission': return <Users className="w-4 h-4 text-emerald-600" />;
      case 'match_request': return <Mail className="w-4 h-4 text-blue-600" />;
      case 'waitlist': return <Clock className="w-4 h-4 text-indigo-600" />;
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800">
        <p className="font-medium">Supabase not connected</p>
        <p className="text-sm mt-1">{error}</p>
        <p className="text-sm mt-3">Add your Supabase credentials to <code className="bg-rose-100 px-1 rounded">.env.local</code> and reload.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage submissions, match requests, and waitlist</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportCSV}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-700 transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 bg-slate-50 rounded-2xl p-1">
        {(['all', 'program_submission', 'match_request', 'waitlist'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              filter === f
                ? 'bg-white shadow-sm text-slate-900'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {f === 'all' ? 'All' : f.replace('_', ' ')}
            <span className={`ml-2 px-1.5 py-0.5 text-xs rounded-full ${
              filter === f ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {items.filter(i => f === 'all' || i.type === f).length}
            </span>
          </button>
        ))}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['program_submission', 'match_request', 'waitlist'] as const).map(type => {
          const typeItems = items.filter(i => i.type === type);
          const pending = typeItems.filter(i => i.status === 'pending' || i.status === 'waiting').length;
          return (
            <div key={type} className="bg-white border border-slate-200 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                {typeIcon(type)}
                <span>{type.replace('_', ' ')}</span>
              </div>
              <div className="text-3xl font-bold text-slate-900 mt-1">{typeItems.length}</div>
              <div className="text-xs text-amber-600 font-medium mt-1">{pending} pending review</div>
            </div>
          );
        })}
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Filter className="w-4 h-4" />
            <span>Published Programs</span>
          </div>
          <div className="text-3xl font-bold text-emerald-600 mt-1">
            {items.filter(i => i.type === 'program_submission' && i.status === 'published').length}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Title</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">City</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Submitted</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider pr-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                    No {filter === 'all' ? 'items' : filter.replace('_', ' ')} found
                  </td>
                </tr>
              ) : (
                filtered.map(item => (
                  <tr key={item.id} className={`hover:bg-slate-50 transition ${expandedId === item.id ? 'bg-emerald-50' : ''}`}>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-2">{typeIcon(item.type)} <span className="capitalize text-slate-600">{item.type.replace('_', ' ')}</span></div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 truncate max-w-xs">{item.title}</div>
                      <div className="text-xs text-slate-500">ID: {item.id}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {item.city}
                    </td>
                    <td className="px-4 py-3">{statusBadge(item.status)}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right pr-4">
                      <div className="flex items-center justify-end gap-1">
                        {item.type === 'program_submission' && (item.status === 'pending' || item.status === 'rejected') && (
                          <>
                            <button
                              onClick={() => updateStatus(item.id, 'published')}
                              disabled={updating === item.id}
                              className="px-3 py-1.5 bg-emerald-600 text-white text-xs rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition flex items-center gap-1"
                            >
                              <CheckCircle className="w-3 h-3" /> Publish
                            </button>
                            <button
                              onClick={() => updateStatus(item.id, 'rejected')}
                              disabled={updating === item.id}
                              className="px-3 py-1.5 bg-rose-100 text-rose-700 text-xs rounded-lg hover:bg-rose-200 disabled:opacity-50 transition flex items-center gap-1"
                            >
                              <XCircle className="w-3 h-3" /> Reject
                            </button>
                          </>
                        )}
                        {item.type === 'match_request' && item.status === 'pending' && (
                          <>
                            <button
                              onClick={() => updateStatus(item.id, 'matched')}
                              disabled={updating === item.id}
                              className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 disabled:opacity-50 transition flex items-center gap-1"
                            >
                              <CheckCircle className="w-3 h-3" /> Match
                            </button>
                            <button
                              onClick={() => updateStatus(item.id, 'contacted')}
                              disabled={updating === item.id}
                              className="px-3 py-1.5 bg-purple-100 text-purple-700 text-xs rounded-lg hover:bg-purple-200 disabled:opacity-50 transition flex items-center gap-1"
                            >
                              <Mail className="w-3 h-3" /> Contacted
                            </button>
                          </>
                        )}
                        {item.type === 'match_request' && (item.status === 'matched' || item.status === 'contacted') && (
                          <button
                            onClick={() => updateStatus(item.id, 'closed')}
                            disabled={updating === item.id}
                            className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200 disabled:opacity-50 transition flex items-center gap-1"
                          >
                            <XCircle className="w-3 h-3" /> Close
                          </button>
                        )}
                        <button
                          onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
                          title={expandedId === item.id ? 'Collapse' : 'View details'}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Expanded detail rows */}
        {filtered.map(item => expandedId === item.id && (
          <tr key={`detail-${item.id}`} className="bg-emerald-50 border-t-2 border-emerald-200">
            <td colSpan={6} className="px-6 py-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-medium text-slate-700 mb-2">Full Record</h4>
                  <pre className="bg-slate-100 p-3 rounded-lg text-xs overflow-x-auto max-h-64">{JSON.stringify(item, null, 2)}</pre>
                </div>
                <div>
                  <h4 className="font-medium text-slate-700 mb-2">Quick Actions</h4>
                  <div className="space-y-2">
                    {item.type === 'program_submission' && (
                      <>
                        <a href={`/program/${item.id}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-sm transition">
                          <Eye className="w-4 h-4" /> View on site
                        </a>
                        <a href={`mailto:?subject=Re: ${item.title}&body=Hi,`} className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-sm transition">
                          <Mail className="w-4 h-4" /> Email organizer
                        </a>
                      </>
                    )}
                    {item.type === 'match_request' && (
                      <>
                        <a href={`/find-specialist?match=${item.id}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-sm transition">
                          <Eye className="w-4 h-4" /> View match results
                        </a>
                        <a href={`mailto:?subject=Your specialist match&body=Hi,`} className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-sm transition">
                          <Mail className="w-4 h-4" /> Email parent
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </td>
          </tr>
        ))}
      </div>

      {items.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Mail className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="font-medium">No data yet</p>
          <p className="text-sm mt-1">Submissions and match requests will appear here once the site is live</p>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;