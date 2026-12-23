export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'];

export default function FilterBar({ search, category, onSearch, onCategory }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <input className="input" type="search" aria-label="Search by title" placeholder="Search by title..."
        value={search} onChange={(e) => onSearch(e.target.value)} />
      <select className="input sm:w-48" aria-label="Filter by category"
        value={category} onChange={(e) => onCategory(e.target.value)}>
        <option value="All">All categories</option>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
    </div>
  );
}
