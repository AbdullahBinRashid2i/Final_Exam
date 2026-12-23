export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'];
export const ICONS = { Food: '🍎', Travel: '🚗', Bills: '🧾', Other: '🛍️' };

export default function FilterBar({ search, category, onSearch, onCategory }) {
  return (
    <div className="space-y-2">
      <input className="input" type="search" aria-label="Search by title" placeholder="🔍 Search by title..."
        value={search} onChange={(e) => onSearch(e.target.value)} />
      <select className="input" aria-label="Filter by category"
        value={category} onChange={(e) => onCategory(e.target.value)}>
        <option value="All">All categories</option>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
    </div>
  );
}
