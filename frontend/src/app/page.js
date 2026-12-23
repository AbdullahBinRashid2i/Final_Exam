'use client';
import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import SummaryCards from '@/components/SummaryCards';
import FilterBar from '@/components/FilterBar';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseList from '@/components/ExpenseList';
import Stats from '@/components/Stats';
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

  function edit(record) {
    setEditing(record);
    document.getElementById('form').scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <main className="mx-auto grid max-w-6xl items-start gap-6 p-4 lg:grid-cols-3 lg:py-10">
      <div className="phone">
        <Header />
        {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {expenses && <SummaryCards expenses={expenses} />}
        <FilterBar search={search} category={category} onSearch={setSearch} onCategory={setCategory} />
        {loading && <p className="soft text-center text-sm text-slate-500">Loading...</p>}
        {expenses && <ExpenseList expenses={shown} onEdit={edit} onDelete={remove} />}
      </div>
      <div id="form" className="phone">
        <ExpenseForm key={editing?.id ?? 'new'} editing={editing} onSave={save} onCancel={() => setEditing(null)} />
      </div>
      {expenses && (
        <div className="phone">
          <Stats expenses={expenses} />
        </div>
      )}
      <a href="#form" aria-label="Add transaction"
        className="fixed right-5 bottom-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-3xl text-white shadow-lg lg:hidden">+</a>
    </main>
  );
}
