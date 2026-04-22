// client/app/register/page.js
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message); return; }

      const loginRes = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const loginData = await loginRes.json();
      localStorage.setItem('token', loginData.token);
      localStorage.setItem('user', JSON.stringify(loginData.user));
      router.push('/');
    } catch (err) {
      setError('Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#1a0a2e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#0d0620', border: '0.5px solid #7c3aed', borderRadius: 16, padding: 40, width: '100%', maxWidth: 420 }}>

        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <p style={{ fontSize: 36, margin: '0 0 8px' }}>🧙‍♂️</p>
          <h1 style={{ fontSize: 24, color: '#fbbf24', fontWeight: 500, margin: '0 0 4px', letterSpacing: 2 }}>
            JOIN THE ALLEY
          </h1>
          <p style={{ fontSize: 13, color: '#a78bfa', margin: 0 }}>Create your wizard account</p>
        </div>

        {error && (
          <div style={{ background: '#2d0a0a', color: '#ef4444', border: '0.5px solid #ef4444', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13 }}>
            {error}
          </div>
        )}

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#a78bfa', marginBottom: 6, letterSpacing: 1 }}>FULL NAME</label>
          <input type="text" placeholder="Harry Potter"
            style={{ width: '100%', background: '#1a0a2e', border: '0.5px solid #7c3aed', color: '#f0e6d3', padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#a78bfa', marginBottom: 6, letterSpacing: 1 }}>EMAIL ADDRESS</label>
          <input type="email" placeholder="wizard@hogwarts.edu"
            style={{ width: '100%', background: '#1a0a2e', border: '0.5px solid #7c3aed', color: '#f0e6d3', padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#a78bfa', marginBottom: 6, letterSpacing: 1 }}>PASSWORD</label>
          <input type="password" placeholder="••••••••"
            style={{ width: '100%', background: '#1a0a2e', border: '0.5px solid #7c3aed', color: '#f0e6d3', padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        <button onClick={handleRegister} disabled={loading}
          style={{ width: '100%', background: loading ? '#4c1d95' : '#7c3aed', color: '#f0e6d3', border: 'none', padding: '12px', borderRadius: 8, fontSize: 15, cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 500, letterSpacing: 1 }}>
          {loading ? '✨ Enrolling...' : '🧙‍♂️ Enroll as Wizard'}
        </button>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#a78bfa', marginTop: 20 }}>
          Already a wizard?{' '}
          <Link href="/customer-login" style={{ color: '#fbbf24', textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}