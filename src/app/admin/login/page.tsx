'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [shown, setShown] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        router.push('/admin');
        router.refresh();
      } else {
        let errorMessage = 'Login failed';
        try {
          const data = await res.json();
          errorMessage = data.error || errorMessage;
        } catch {
          errorMessage = `Server Error (${res.status})`;
        }
        setError(errorMessage);
      }
    } catch (err) {
      console.error("Client login fetch error:", err);
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="sign-in">
      <div>
        <Image src="/zhico-itera.webp" alt="Zhico Pradita" width={76} height={76} />
        <h1>Portfolio admin</h1>
        <p>Sign in to manage your portfolio.</p>
        <form onSubmit={handleLogin}>
          <label htmlFor="password">Password</label>
          <div className="password-field">
            <input id="password" type={shown ? 'text' : 'password'} autoComplete="current-password"
              value={password} onChange={event => setPassword(event.target.value)} required />
            <button type="button" aria-label={shown ? 'Hide password' : 'Show password'} onClick={() => setShown(!shown)}>
              {shown ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="solid" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} />
          </button>
        </form>
        <Link href="/"><ArrowLeft size={16} />Back to portfolio</Link>
      </div>
    </main>
  );
}
