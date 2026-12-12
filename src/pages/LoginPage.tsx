import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      navigate(loggedUser.role === 'admin' ? '/admin' : redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="max-w-md mx-auto px-6 py-16 sm:py-24">
      <div className="bg-white border border-[#E7E3DA] p-8 sm:p-10 space-y-6">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Client Portal</p>
          <h1 className="font-editorial text-4xl font-medium text-[#141413]">Sign In</h1>
        </div>

        {error && (
          <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2A2927] transition-colors disabled:opacity-50"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="border-t border-[#E7E3DA] pt-5 space-y-3">
          <p className="text-[11px] uppercase tracking-[0.1em] text-[#57534E]">Quick Demo Access</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('claire@lumistore.com', 'Customer123!')}
              className="px-3 py-2 border border-[#D4CFC4] text-xs text-[#141413] hover:border-[#141413] transition-colors"
            >
              Customer Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@lumistore.com', 'Admin123!')}
              className="px-3 py-2 border border-[#D4CFC4] text-xs text-[#141413] hover:border-[#141413] transition-colors"
            >
              Admin Demo
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-[#57534E] pt-2">
          New to LUMI STORE?{' '}
          <Link to="/register" className="text-[#141413] font-medium underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}
