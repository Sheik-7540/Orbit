import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Sparkles, AlertCircle, ArrowRight } from 'lucide-react';

interface AuthPageProps {
  type: 'login' | 'register';
}

export const AuthPage: React.FC<AuthPageProps> = ({ type }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (type === 'login') {
        await login(email, password);
      } else {
        if (!displayName.trim()) {
          throw new Error('Display Name is required');
        }
        await register(email, password, displayName);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-center items-center px-4 relative selection:bg-indigo-500/30 selection:text-white">
      {/* Background radial highlight */}
      <div className="absolute h-[300px] w-[500px] bg-indigo-600/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-md w-full border border-zinc-800 bg-zinc-950 rounded-2xl p-8 shadow-2xl relative z-10 shadow-indigo-500/5">
        <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />

        <div className="text-center mb-8">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 mb-4 animate-pulse">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {type === 'login' ? 'Sign in to Orbit' : 'Create your account'}
          </h2>
          <p className="text-xs text-zinc-400 mt-1.5">
            {type === 'login'
              ? 'Enter email and password to access your real-time workspaces.'
              : 'Collaborate dynamically with Notion-style workspaces.'}
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-center gap-2.5 animate-in fade-in duration-150">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {type === 'register' && (
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Display Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Farook"
                className="w-full bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500 focus:bg-zinc-900 text-xs text-zinc-100 rounded-xl px-4 py-3 outline-none transition-all placeholder:text-zinc-600"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farook@orbit.com"
              className="w-full bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500 focus:bg-zinc-900 text-xs text-zinc-100 rounded-xl px-4 py-3 outline-none transition-all placeholder:text-zinc-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500 focus:bg-zinc-900 text-xs text-zinc-100 rounded-xl px-4 py-3 outline-none transition-all placeholder:text-zinc-600"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-2 shadow-lg shadow-indigo-600/20 border border-indigo-500/30"
          >
            {submitting ? 'Please wait...' : type === 'login' ? 'Sign In' : 'Create Account'}
            {!submitting && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        </form>

        <div className="mt-6 border-t border-zinc-900 pt-5 text-center text-xs">
          {type === 'login' ? (
            <span className="text-zinc-400">
              New to Orbit?{' '}
              <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
                Create an account
              </Link>
            </span>
          ) : (
            <span className="text-zinc-400">
              Already have an account?{' '}
              <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
                Sign in instead
              </Link>
            </span>
          )}
        </div>
      </div>
      <div className="mt-8 text-center text-[11px] text-zinc-600 max-w-sm">
        <p className="leading-relaxed">To test prepopulated mocks, log in with <strong className="text-zinc-500">farook@orbit.com</strong> and password <strong className="text-zinc-500">password123</strong>.</p>
      </div>
    </div>
  );
};
