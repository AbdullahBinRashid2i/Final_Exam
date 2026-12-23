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
    setSaving(false);
    if (saved && !editing) setForm(EMPTY);
  }

  const field = (name, label, control) => (
    <label className="block text-sm font-medium">
      {label}
      <div className="mt-1 font-normal">{control}</div>
      {errors[name] && <span className="font-normal text-red-600">{errors[name]}</span>}
    </label>
  );
  const select = (name, options) => (
    <select className="input" name={name} value={form[name]} onChange={set}>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
  const input = (name, props) => (
    <input className="input" name={name} value={form[name]} onChange={set} aria-invalid={!!errors[name]} {...props} />
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <h2 className="text-lg font-semibold">{editing ? 'Edit Transaction' : 'Add Transaction'}</h2>
      {field('title', 'Title', input('title', { placeholder: 'e.g. Monthly Rent' }))}
      {field('amount', 'Amount', input('amount', { type: 'number', min: '0.01', step: '0.01', placeholder: '0.00' }))}
      {field('category', 'Category', select('category', [...categories, NEW]))}
      {form.category === NEW &&
        field('newCategory', 'New category name', input('newCategory', { maxLength: 30, placeholder: 'e.g. Health' }))}
      {field('type', 'Type', select('type', ['Expense', 'Income']))}
      {field('date', 'Date', input('date', { type: 'date' }))}
      {field('person', 'Person (optional)', input('person', { list: 'people', maxLength: 40, placeholder: 'e.g. Ali' }))}
      <datalist id="people">{people.map((p) => <option key={p} value={p} />)}</datalist>
      <div className="flex gap-2">
        <button className="btn flex-1 bg-emerald-500 !py-3 !text-sm text-white" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Update' : 'Add'}
        </button>
        {editing && <button type="button" className="btn bg-slate-100 !px-5 !text-sm" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
