'use client';
import { useState } from 'react';
import { parseCsv } from '@/lib/csv';

export default function ImportCsv({ onImport }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function pick(e) {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    setMessage('');
    try {
      const rows = parseCsv(await file.text());
      if (window.confirm(`Add ${rows.length} entries from ${file.name}?`)) {
        setBusy(true);
        // a server error shows in the page banner
        if (await onImport(rows)) setMessage(`Added ${rows.length} entries.`);
      }
    } catch (err) {
      setMessage(err.message);
    }
    setBusy(false);
    input.value = ''; // lets the same file be picked again
  }

  return (
    <footer className="label flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-6">
      <label className="cursor-pointer underline-offset-4 hover:underline has-focus-visible:outline-2">
        {busy ? 'Importing...' : '⬆ Import CSV'}
        <input className="sr-only" type="file" accept=".csv,text/csv" onChange={pick} disabled={busy} />
      </label>
      <a className="underline-offset-4 hover:underline" href="/sample-expenses.csv" download>Sample file</a>
      {message && <p role="status" className="w-full text-center text-slate-700">{message}</p>}
    </footer>
  );
}
