'use client';
import { useState } from 'react';

const NEW = '+ New category';
const EMPTY = { title: '', amount: '', category: 'Food', date: '', type: 'Expense', person: '', newCategory: '' };

function check({ title, amount, date, category, newCategory }) {
  const errors = {};
  if (!title.trim()) errors.title = 'Title is required';
  if (!(Number(amount) >= 0.01 && Number(amount) < 1e10)) errors.amount = 'Enter an amount greater than 0';
  if (!date) errors.date = 'Date is required';
  if (category === NEW && !newCategory.trim()) errors.newCategory = 'Type the new category name';
  return errors;
}

// The parent sets key={record id}, so the fields reset when the record being edited changes.
export default function ExpenseForm({ editing, categories, people, onSave, onCancel }) {
  const [form, setForm] = useState(
    editing ? { ...EMPTY, ...editing, amount: String(editing.amount), person: editing.person ?? '' } : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const found = check(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    const { title, amount, date, type, person, newCategory } = form;
    const category = form.category === NEW ? newCategory.trim() : form.category;
    const saved = await onSave({ title, amount: Number(amount), category, date, type, person });
    if (!saved) setSaving(false); // on success the sheet closes
  }

  const field = (name, label, control) => (
    <label className="block min-w-0">
      <span className="label">{label}</span>
      <div className="mt-1">{control}</div>
      {errors[name] && <span className="text-sm text-red-600">{errors[name]}</span>}
    </label>
  );
  const input = (name, props) => (
    <input className="input" name={name} value={form[name]} onChange={set} aria-invalid={!!errors[name]} {...props} />
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <h2 className="text-xl font-bold">{editing ? 'Edit' : 'New entry'}</h2>
      <fieldset className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
        <legend className="sr-only">Type</legend>
        {['Expense', 'Income'].map((t) => (
          <label key={t} className="cursor-pointer rounded-xl py-2 text-center text-sm font-semibold text-slate-500 has-checked:bg-white has-checked:text-slate-900 has-checked:shadow-sm has-focus-visible:outline-2">
            <input className="sr-only" type="radio" name="type" value={t} checked={form.type === t} onChange={set} />
            {t}
          </label>
        ))}
      </fieldset>
      {field('amount', 'Amount', input('amount', { type: 'number', min: '0.01', step: '0.01', placeholder: '0' }))}
      {field('title', 'Title', input('title', { placeholder: 'e.g. Rent' }))}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {field('category', 'Category', (
          <select className="input" name="category" value={form.category} onChange={set}>
            {[...categories, NEW].map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
        {field('date', 'Date', input('date', { type: 'date' }))}
      </div>
      {form.category === NEW &&
        field('newCategory', 'New category name', input('newCategory', { maxLength: 30, placeholder: 'e.g. Health' }))}
      {field('person', 'Person', input('person', { list: 'people', maxLength: 40, placeholder: 'Optional' }))}
      <datalist id="people">{people.map((p) => <option key={p} value={p} />)}</datalist>
      <div className="flex gap-3 pt-2">
        <button type="button" className="btn bg-slate-100" onClick={onCancel}>Cancel</button>
        <button className="btn flex-1 bg-emerald-600 text-white" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Update' : 'Add'}
        </button>
      </div>
    </form>
  );
}
