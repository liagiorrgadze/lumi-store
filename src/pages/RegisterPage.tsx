import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register({ firstName, lastName, email, password });
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-16 sm:py-24">
      <div className="bg-white border border-[#E7E3DA] p-8 sm:p-10 space-y-6">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Join the Atelier</p>
          <h1 className="font-editorial text-4xl font-medium text-[#141413]">Create Account</h1>
        </div>

        {error && (
          <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">First Name</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">Last Name</label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
              />
            </div>
          </div>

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
            <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
              Password (min. 6 characters)
            </label>
            <input
              type="password"
              required
              minLength={6}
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
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-[#57534E] pt-2">
          Already have an account?{' '}
          <Link to="/login" className="text-[#141413] font-medium underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
