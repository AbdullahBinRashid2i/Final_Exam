'use client';
import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import SummaryCards from '@/components/SummaryCards';
import FilterBar from '@/components/FilterBar';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseList from '@/components/ExpenseList';
import Stats from '@/components/Stats';
import Insights from '@/components/Insights';
import { categoriesOf, peopleOf } from '@/lib/insights';
import { getExpenses, createExpense, updateExpense, deleteExpense } from '@/lib/api';

export default function Home() {
  const [expenses, setExpenses] = useState(null); // null = not loaded yet
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [person, setPerson] = useState('');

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

  const categories = categoriesOf(expenses ?? []);
  const people = peopleOf(expenses ?? []);
  // a filter whose last record is gone falls back to showing everything
  const activeCategory = categories.includes(category) ? category : 'All';
  const activePerson = people.includes(person) ? person : '';
  const shown = (expenses ?? []).filter(
    (x) =>
      x.title.toLowerCase().includes(search.trim().toLowerCase()) &&
      (activeCategory === 'All' || x.category === activeCategory) &&
      (!activePerson || x.person === activePerson)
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
        <FilterBar search={search} category={activeCategory} person={activePerson} categories={categories} people={people}
          onSearch={setSearch} onCategory={setCategory} onPerson={setPerson} />
        {loading && <p className="soft text-center text-sm text-slate-500">Loading...</p>}
        {expenses && <ExpenseList expenses={shown} onEdit={edit} onDelete={remove} />}
      </div>
      <div id="form" className="phone">
        <ExpenseForm key={editing?.id ?? 'new'} editing={editing} categories={categories} people={people} onSave={save} onCancel={() => setEditing(null)} />
      </div>
      {expenses && (
        <div className="phone">
          <Stats expenses={expenses} />
        </div>
      )}
      {expenses && (
        <section className="phone lg:col-span-3" aria-label="Insights">
          <h2 className="text-lg font-semibold">Monthly and yearly insights</h2>
          <Insights expenses={expenses} />
        </section>
      )}
      <a href="#form" aria-label="Add transaction"
        className="fixed right-5 bottom-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-3xl text-white shadow-lg lg:hidden">+</a>
    </main>
  );
}
