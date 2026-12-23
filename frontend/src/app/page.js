'use client';
import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import SummaryCards from '@/components/SummaryCards';
import FilterBar from '@/components/FilterBar';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseList from '@/components/ExpenseList';
import { getExpenses, createExpense, updateExpense, deleteExpense } from '@/lib/api';

export default function Home() {
  const [expenses, setExpenses] = useState(null); // null = not loaded yet
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const load = () =>
    getExpenses()
      .then(setExpenses)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  // Runs an API change, then reloads the list. Returns true on success.
  async function change(action) {
    setError('');
    try {
      await action();
    } catch (e) {
      setError(e.message);
      return false;
    }
    await load();
    return true;
  }

  async function save(fields) {
    const saved = await change(() => (editing ? updateExpense(editing.id, fields) : createExpense(fields)));
    if (saved) setEditing(null);
    return saved;
  }

  async function remove(id) {
    if (await change(() => deleteExpense(id))) setEditing((e) => (e?.id === id ? null : e));
  }

  const shown = (expenses ?? []).filter(
    (x) => x.title.toLowerCase().includes(search.trim().toLowerCase()) && (category === 'All' || x.category === category)
  );

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6">
        {error && <p role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-rose-700">{error}</p>}
        {expenses && <SummaryCards expenses={expenses} />}
        <div className="grid items-start gap-4 md:grid-cols-[18rem_1fr]">
          <ExpenseForm key={editing?.id ?? 'new'} editing={editing} onSave={save} onCancel={() => setEditing(null)} />
          <section className="space-y-3">
            <FilterBar search={search} category={category} onSearch={setSearch} onCategory={setCategory} />
            {loading && <p className="card text-center text-slate-500">Loading...</p>}
            {expenses && <ExpenseList expenses={shown} onEdit={setEditing} onDelete={remove} />}
          </section>
        </div>
      </main>
    </>
  );
}
