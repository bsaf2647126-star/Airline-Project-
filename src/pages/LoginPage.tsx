import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from '../components/AirlineMark';

export const LoginPage: React.FC = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error || 'Unable to sign in.');
      return;
    }
    navigate(result.user?.role === 'admin' ? '/admin' : '/dashboard');
  };

  const quickFill = (role: 'customer' | 'admin') => {
    if (role === 'admin') {
      setEmail('admin@meridiansky.pk');
      setPassword('AdminSky2026!');
    } else {
      setEmail('customer@meridiansky.pk');
      setPassword('Travel2026!');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
        <div className="mb-7">
          <BrandLogo />
          <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] mt-5">
            Sign in to your account
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Access bookings, e-tickets, or the administrator operations portal.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.pk"
              className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2586C7]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2586C7]/40"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full h-11 rounded-lg bg-[#102C4E] hover:bg-[#0B1F38] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            Sign In
          </button>
        </form>

        {/* Demo access helpers */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <p className="text-xs font-medium text-slate-500 mb-2.5">Preview Demo Accounts (Supabase Auth ready)</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickFill('customer')}
              className="py-2 text-xs font-medium rounded-lg border border-slate-200 text-[#102C4E] hover:bg-[#F5F8FC]"
            >
              Fill Customer Demo
            </button>
            <button
              type="button"
              onClick={() => quickFill('admin')}
              className="py-2 text-xs font-medium rounded-lg border border-[#D6AE68]/60 bg-[#FCF4E3]/50 text-[#7A5B22] hover:bg-[#FCF4E3]"
            >
              Fill Admin Demo
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500 mt-6">
          New to Meridian Sky?{' '}
          <Link to="/register" className="text-[#2586C7] font-medium hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};
