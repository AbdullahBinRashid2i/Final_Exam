'use client';
import { useEffect, useState } from 'react';
import Dashboard from '@/components/Dashboard';
import Login from '@/components/Login';
import { getSession, logout } from '@/lib/api';

export default function Home() {
  const [session, setSession] = useState(undefined); // undefined = still checking, null = logged out

  useEffect(() => { setSession(getSession()); }, []);

  function leave() {
    logout();
    setSession(null);
  }

  if (session === undefined) return null;
  if (!session) return <Login onLogin={setSession} />;
  return <Dashboard key={session.user.id} user={session.user} onLogout={leave} />;
}
