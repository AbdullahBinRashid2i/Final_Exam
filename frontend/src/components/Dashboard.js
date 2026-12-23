'use client';
import { useEffect, useRef, useState } from 'react';
import Header from '@/components/Header';
import SummaryCards from '@/components/SummaryCards';
import FilterBar from '@/components/FilterBar';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseList from '@/components/ExpenseList';
import Stats from '@/components/Stats';
import Insights from '@/components/Insights';
import ImportCsv from '@/components/ImportCsv';
import { categoriesOf, peopleOf } from '@/lib/insights';
import { getExpenses, createExpense, updateExpense, deleteExpense, importExpenses } from '@/lib/api';

export default function Dashboard({ user, onLogout }) {
  const [expenses, setExpenses] = useState(null); // null = not loaded yet
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState(null); // null = closed, {} = new entry, a record = edit it
  const [tab, setTab] = useState('home');
  const dialog = useRef(null);
  const editing = sheet?.id ? sheet : null;
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [person, setPerson] = useState('');

  // an expired login goes back to the login page, anything else is shown
  const fail = (e) => (e.status === 401 ? onLogout() : setError(e.message));

  const load = () =>
    getExpenses()
      .then(setExpenses)
      .catch(fail)
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (sheet) dialog.current.showModal();
    else dialog.current.close();
  }, [sheet]);

  // Runs an API change, then reloads the list. Returns true on success.
  async function change(action) {
    setError('');
    try {
      await action();
    } catch (e) {
      fail(e);
      return false;
    }
    await load();
    return true;
  }

  async function save(fields) {
    const saved = await change(() => (editing ? updateExpense(editing.id, fields) : createExpense(fields)));
    if (saved) setSheet(null);
    return saved;
  }

  async function remove(id) {
    await change(() => deleteExpense(id));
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

  function open(record) {
    setError('');
    setSheet(record);
  }

  function go(next) {
    setTab(next);
    window.scrollTo(0, 0);
  }

  const banner = error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</p>;

  return (
    <div className="lg:flex">
      <Header tab={tab} email={user.email} onTab={go} onAdd={() => open({})} onLogout={onLogout} />
      <main className="mx-auto w-full max-w-5xl min-w-0 space-y-4 p-5 pb-28 lg:space-y-6 lg:p-10">
        <h2 className="text-2xl font-bold tracking-tight capitalize">{tab === 'home' ? `Hi, ${user.email.split('@')[0]} 👋` : tab}</h2>
        {!sheet && banner}
        {loading && <p className="card label text-center">Loading...</p>}

        {expenses && tab === 'home' && (
          <>
            <SummaryCards expenses={expenses} />
            <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
              <Stats expenses={expenses} />
              <section className="card lg:col-span-3" aria-label="Recent">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="font-semibold">Recent</h3>
                  <button className="cursor-pointer text-sm font-semibold text-emerald-700" onClick={() => go('records')}>See all</button>
                </div>
                <ExpenseList expenses={expenses.slice(0, 4)} onEdit={open} onDelete={remove} />
              </section>
            </div>
          </>
        )}

        {expenses && tab === 'records' && (
          <>
            <FilterBar search={search} category={activeCategory} person={activePerson} categories={categories} people={people}
              onSearch={setSearch} onCategory={setCategory} onPerson={setPerson} />
            <section className="card">
              <ExpenseList expenses={shown} onEdit={open} onDelete={remove} />
            </section>
          </>
        )}

        {expenses && tab === 'insights' && <Insights expenses={expenses} />}

        {expenses && <ImportCsv onImport={(rows) => change(() => importExpenses(rows))} />}
      </main>

      {/* bottom sheet on phones, centred box on desktop */}
      <dialog ref={dialog} onClose={() => setSheet(null)} aria-label="Entry form"
        className="m-0 mt-auto max-h-[92dvh] w-full max-w-none rounded-t-3xl bg-white p-6 text-slate-900 backdrop:bg-slate-900/40 lg:m-auto lg:w-[30rem] lg:rounded-3xl lg:p-8">
        {sheet && (
          <div className="space-y-4">
            {banner}
            <ExpenseForm key={editing?.id ?? 'new'} editing={editing} categories={categories} people={people} onSave={save} onCancel={() => setSheet(null)} />
          </div>
        )}
      </dialog>
    </div>
  );
}
