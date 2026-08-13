import React, { useState, useEffect } from "react";
import axios from 'axios';

export default function Dashboard({ auth, logout }: { auth: any, logout: () => void }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [myClaims, setMyClaims] = useState<any[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<Record<number, any[]>>({});
  const [rejectReason, setRejectReason] = useState('');
  const [rejectingClaimId, setRejectingClaimId] = useState<number | null>(null);
  const [resubmittingClaim, setResubmittingClaim] = useState<any>(null);

  const api = axios.create({
    baseURL: 'http://localhost:3001/api',
    headers: { Authorization: `Bearer ${auth.token}` }
  });

  const fetchData = async () => {
    try {
      const myRes = await api.get('/my-claims');
      setMyClaims(myRes.data);
      const pendRes = await api.get('/pending-approvals');
      setPendingApprovals(pendRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchAuditLogs = async (claimId: number) => {
    if (auditLogs[claimId]) return; // already fetched
    try {
      const res = await api.get(`/claims/${claimId}/audit`);
      setAuditLogs(prev => ({ ...prev, [claimId]: res.data }));
    } catch (err) {
      console.error(err);
    }
  };

  const submitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = resubmittingClaim 
        ? { amount: parseFloat(amount), description, claim_id: resubmittingClaim.id, currency }
        : { amount: parseFloat(amount), description, currency };
      await api.post('/claims', payload);
      setAmount('');
      setDescription('');
      setResubmittingClaim(null);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to submit');
    }
  };

  const approveClaim = async (claimId: number) => {
    try {
      await api.post(`/claims/${claimId}/approve`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to approve');
    }
  };

  const rejectClaim = async (claimId: number) => {
    if (!rejectReason) {
      alert("Please provide a reason");
      return;
    }
    try {
      await api.post(`/claims/${claimId}/reject`, { reason: rejectReason });
      setRejectingClaimId(null);
      setRejectReason('');
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to reject');
    }
  };

  const startResubmit = (claim: any) => {
    setResubmittingClaim(claim);
    setAmount(claim.amount);
    setDescription(claim.description);
  };

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-200 p-4 md:p-8 font-sans selection:bg-indigo-500 selection:text-white relative">
      <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
        {/* Header Navigation */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-slate-800 gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">ExpenseOS</h1>
              <p className="text-xs text-slate-400 font-medium">Reimbursement & Approval Gateway</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-full px-3 py-1.5 shadow-sm">
            <div className="bg-indigo-600 text-white h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold">
              {auth.user.username.charAt(0).toUpperCase()}
            </div>
            <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
              <span className="text-xs font-medium text-white">{auth.user.username}</span>
              <span className="text-[10px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                {auth.user.role}
              </span>
            </div>
            <button onClick={logout} className="text-xs font-medium text-slate-400 hover:text-white transition-colors pl-1">
              Sign out
            </button>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Submit Claim Section */}
          <div className="lg:col-span-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b border-slate-800/60">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                <h2 className="text-sm font-semibold text-white tracking-wide">
                  {resubmittingClaim ? 'Resubmit Claim' : 'Submit Expense Claim'}
                </h2>
              </div>
              
              <form onSubmit={submitClaim} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Amount & Currency</label>
                  <div className="flex bg-slate-950/80 border border-slate-800 rounded-lg overflow-hidden focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-colors">
                    <select className="bg-transparent px-3 py-2.5 text-xs font-semibold text-slate-300 border-r border-slate-800 focus:outline-none appearance-none cursor-pointer" required
                      value={currency} onChange={e => setCurrency(e.target.value)}>
                      <option value="USD" className="bg-slate-900">USD</option>
                      <option value="EUR" className="bg-slate-900">EUR</option>
                      <option value="GBP" className="bg-slate-900">GBP</option>
                    </select>
                    <input type="number" step="0.01" className="flex-1 bg-transparent px-3.5 py-2.5 text-sm text-white focus:outline-none placeholder:text-slate-600" required placeholder="0.00"
                      value={amount} onChange={e => setAmount(e.target.value)} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Description</label>
                  <input type="text" className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors placeholder:text-slate-600" required
                    placeholder="E.g. Software license renewal"
                    value={description} onChange={e => setDescription(e.target.value)} />
                </div>
                
                <div className="pt-2 flex gap-3">
                  <button type="submit" className="flex-1 h-10 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-all shadow-sm">
                    {resubmittingClaim ? 'Resubmit' : 'Submit Claim'}
                  </button>
                  {resubmittingClaim && (
                    <button type="button" onClick={() => { setResubmittingClaim(null); setAmount(''); setDescription(''); setCurrency('USD'); }} 
                      className="h-10 px-4 bg-transparent border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-medium rounded-lg transition-colors">
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* Pending Approvals Section */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/30">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  <h2 className="text-sm font-semibold text-white tracking-wide">Pending Approvals</h2>
                </div>
                <span className="text-xs text-slate-400 font-medium">{pendingApprovals.length} pending</span>
              </div>
              
              {pendingApprovals.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-500">
                  <svg className="w-8 h-8 mb-2 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-xs font-medium">Inbox clear. No pending approval reviews.</p>
                </div>
              ) : (
                <div className="flex-1 overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-950/60 text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-3">Details</th>
                        <th className="px-6 py-3">Amount</th>
                        <th className="px-6 py-3">AI Audit Policy</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {pendingApprovals.map((claim) => (
                        <tr key={claim.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-semibold text-white">{claim.description}</p>
                            <p className="text-xs text-slate-400 mt-0.5">Submitted by <span className="text-slate-300 font-medium">{claim.submitter_name}</span></p>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-mono text-xs font-semibold text-slate-200 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded">
                              {claim.amount} {claim.currency || 'USD'}
                            </span>
                          </td>
                          <td className="px-6 py-4 max-w-[220px] whitespace-normal">
                            {claim.ai_audit_status ? (
                              <div className="space-y-1">
                                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                                  claim.ai_audit_status === 'FLAGGED' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${claim.ai_audit_status === 'FLAGGED' ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                                  AI {claim.ai_audit_status}
                                </span>
                                <p className="text-xs text-slate-400 leading-snug line-clamp-2" title={claim.ai_audit_reason}>{claim.ai_audit_reason}</p>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-500 italic">Not audited</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {rejectingClaimId === claim.id ? (
                              <div className="flex flex-col gap-2 items-end min-w-[200px]">
                                <input type="text" placeholder="Reason for rejection..." className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-rose-500" 
                                  value={rejectReason} onChange={e => setRejectReason(e.target.value)} autoFocus />
                                <div className="flex gap-2">
                                  <button onClick={() => rejectClaim(claim.id)} className="bg-rose-600 hover:bg-rose-500 text-white font-medium px-3 py-1 rounded text-xs transition-colors">Confirm Reject</button>
                                  <button onClick={() => setRejectingClaimId(null)} className="text-slate-400 hover:text-slate-200 px-2 py-1 text-xs">Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex gap-2 justify-end">
                                <button onClick={() => approveClaim(claim.id)} className="bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all">Approve</button>
                                <button onClick={() => setRejectingClaimId(claim.id)} className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors">Reject</button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Claims History Section */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/30">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-slate-400"></span>
              <h2 className="text-sm font-semibold text-white tracking-wide">My Claims History</h2>
            </div>
            <span className="text-xs text-slate-400 font-medium">{myClaims.length} records</span>
          </div>
          
          {myClaims.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No claims submitted yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-slate-950/60 text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3 w-20">ID</th>
                    <th className="px-6 py-3">Description</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {myClaims.map((claim) => (
                    <React.Fragment key={claim.id}>
                      <tr className="hover:bg-slate-800/40 transition-colors">
                        <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                          #{claim.id.toString().padStart(4, '0')}
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-200">
                          {claim.description}
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-slate-300">
                          {claim.amount} {claim.currency || 'USD'}
                        </td>
                        <td className="px-6 py-4 flex items-center gap-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                            claim.status === 'approved' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                            claim.status === 'rejected' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
                            'bg-amber-500/10 border-amber-500/20 text-amber-400'
                          }`}>
                            {claim.status}
                          </span>
                          {claim.ai_audit_status && (
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                              claim.ai_audit_status === 'FLAGGED' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}>
                              AI {claim.ai_audit_status}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-3 items-center">
                            <button onClick={() => fetchAuditLogs(claim.id)} className="text-xs font-medium text-slate-400 hover:text-white transition-colors">
                              {auditLogs[claim.id] ? 'Hide Activity' : 'View Activity'}
                            </button>
                            {claim.status === 'rejected' && (
                              <button onClick={() => startResubmit(claim)} className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
                                Resubmit
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {auditLogs[claim.id] && (
                        <tr className="bg-slate-950/40">
                          <td colSpan={5} className="p-0 border-t border-slate-800/50">
                            <div className="px-8 py-5 space-y-3">
                              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Claim Activity Trail</h4>
                              <div className="space-y-3">
                                {auditLogs[claim.id].map((log) => (
                                  <div key={log.id} className="flex items-start gap-3 text-xs">
                                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0"></div>
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <span className="font-semibold text-white">{log.username} <span className="text-slate-400 font-normal">({log.role})</span></span>
                                        <span className="text-slate-500 text-[10px] font-mono">{new Date(log.created_at).toLocaleString()}</span>
                                      </div>
                                      <p className="text-slate-300 mt-0.5">
                                        <span className="font-medium">{log.action}</span>
                                        {log.comment && <span className="text-slate-400 italic ml-1">"{log.comment}"</span>}
                                      </p>
                                      {log.usd_amount && log.currency !== 'USD' && (
                                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">Threshold calculated at ${log.usd_amount} USD</p>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
