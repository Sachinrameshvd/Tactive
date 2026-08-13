import React, { useState } from 'react';
import axios from 'axios';
import { Fingerprint, ArrowRight, ShieldCheck } from 'lucide-react';

export default function Login({ setAuth }: { setAuth: (auth: any) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:3001/api/login', { username, password });
      setAuth(res.data);
    } catch (err) {
      setError('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0f17] text-slate-100 font-sans p-6 selection:bg-indigo-500 selection:text-white relative">
      {/* Soft background subtle radial gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-indigo-950/30 via-[#0b0f17] to-[#0b0f17] pointer-events-none"></div>

      <div className="w-full max-w-[400px] relative z-10 animate-fade-in">
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 rounded-xl bg-indigo-600/10 border border-indigo-500/20 items-center justify-center mb-4 text-indigo-400 shadow-sm">
            <Fingerprint className="w-6 h-6" strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-1">ExpenseOS</h1>
          <p className="text-sm text-slate-400">Enterprise Reimbursement Portal</p>
        </div>

        {/* Card Form */}
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-7 rounded-2xl shadow-xl">
          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs px-4 py-3 rounded-lg flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                {error}
              </div>
            )}
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Select User Account</label>
              <div className="relative">
                <select 
                  className="w-full h-11 pl-3.5 pr-10 bg-slate-950/70 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors appearance-none cursor-pointer"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                >
                  <option value="" className="bg-slate-900 text-slate-400">Choose account...</option>
                  <option value="employee1" className="bg-slate-900 text-white">employee1 (Employee)</option>
                  <option value="manager1" className="bg-slate-900 text-white">manager1 (Manager)</option>
                  <option value="finance1" className="bg-slate-900 text-white">finance1 (Finance)</option>
                  <option value="director1" className="bg-slate-900 text-white">director1 (Director)</option>
                  <option value="employee_manager" className="bg-slate-900 text-white">employee_manager (Manager)</option>
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Password</label>
              <input 
                type="password" 
                className="w-full h-11 px-3.5 bg-slate-950/70 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors placeholder:text-slate-600" 
                placeholder="Enter password" 
                value={password} onChange={e => setPassword(e.target.value)} 
                required
              />
            </div>
            
            <button 
              disabled={loading}
              className="w-full h-11 mt-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-slate-400" />
          <span>Role-Based Access Control</span>
        </div>
      </div>
    </div>
  );
}
