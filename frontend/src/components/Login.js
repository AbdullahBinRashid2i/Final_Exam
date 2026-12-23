'use client';
import { useState } from 'react';
import { login, signup } from '@/lib/api';

const PERKS = [['📊', 'See where money goes'], ['🌍', 'Open it on any device'], ['🔒', 'Only you see your data']];

export default function Login({ onLogin }) {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const session = await (isNew ? signup : login)(Object.fromEntries(new FormData(e.target)));
      onLogin(session);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="min-h-dvh bg-white lg:grid lg:grid-cols-2">
      <section className="relative overflow-hidden bg-linear-to-br from-emerald-600 via-emerald-800 to-slate-900 px-6 pt-10 pb-20 text-white lg:flex lg:flex-col lg:justify-center lg:p-16">
        <div aria-hidden="true" className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-teal-300/30 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-lime-300/20 blur-3xl" />
        <div className="relative mx-auto w-full max-w-md">
          <p className="font-semibold">💰 Expense Tracker</p>
          <p className="mt-8 text-4xl leading-tight font-bold lg:text-6xl">Know where your money goes.</p>

          {/* decorative preview */}
          <div aria-hidden="true" className="mt-12 hidden rotate-[-3deg] rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur lg:block">
            <p className="text-sm text-emerald-100">Balance</p>
            <p className="text-3xl font-bold">Rs 48,500</p>
            <div className="mt-5 flex h-24 items-end gap-3">
              {[45, 70, 35, 85, 55, 100].map((h, i) => (
                <div key={i} className="flex-1 rounded-full bg-linear-to-t from-emerald-300/40 to-emerald-200" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>

          <ul className="mt-12 hidden space-y-4 text-emerald-50 lg:block">
            {PERKS.map(([icon, text]) => (
              <li key={text} className="flex gap-3"><span aria-hidden="true">{icon}</span>{text}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative -mt-8 flex items-center justify-center rounded-t-[2rem] bg-white px-6 py-10 lg:mt-0 lg:rounded-none">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5">
          <h1 className="text-3xl font-bold tracking-tight">{isNew ? 'Create account' : 'Welcome back'}</h1>
          {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
          <label className="block">
            <span className="label">Email</span>
            <input className="input mt-1" type="email" name="email" autoComplete="email" required />
          </label>
          <label className="block">
            <span className="label">Password</span>
            <input className="input mt-1" type="password" name="password" minLength={8} maxLength={72} required
              autoComplete={isNew ? 'new-password' : 'current-password'} placeholder={isNew ? 'At least 8 characters' : ''} />
          </label>
          <button className="btn w-full bg-emerald-600 !py-4 !text-base text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-700" disabled={busy}>
            {busy ? 'Please wait...' : isNew ? 'Sign up' : 'Log in'}
          </button>
          <p className="label text-center">
            {isNew ? 'Have an account?' : 'New here?'}{' '}
            <button type="button" className="cursor-pointer font-semibold text-emerald-700"
              onClick={() => { setNew(!isNew); setError(''); }}>
              {isNew ? 'Log in' : 'Create account'}
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}
