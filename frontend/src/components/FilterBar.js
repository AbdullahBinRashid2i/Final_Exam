const ICONS = { Food: '🍎', Travel: '🚗', Bills: '🧾', Other: '🛍️' };
export const iconFor = (category) => ICONS[category] ?? '🏷️';

export default function FilterBar({ search, category, person, categories, people, onSearch, onCategory, onPerson }) {
  return (
    <div className="space-y-2">
      <input className="input" type="search" aria-label="Search by title" placeholder="🔍 Search by title..."
        value={search} onChange={(e) => onSearch(e.target.value)} />
      <select className="input" aria-label="Filter by category"
        value={category} onChange={(e) => onCategory(e.target.value)}>
        <option value="All">All categories</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      {people.length > 0 && (
        <select className="input" aria-label="Filter by person" value={person} onChange={(e) => onPerson(e.target.value)}>
          <option value="">Everyone</option>
          {people.map((p) => <option key={p}>{p}</option>)}
        </select>
      )}
    </div>
  );
}
