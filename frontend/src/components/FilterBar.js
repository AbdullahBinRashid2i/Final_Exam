const ICONS = { Food: '🍎', Travel: '🚗', Bills: '🧾', Other: '🛍️' };
export const iconFor = (category) => ICONS[category] ?? '🏷️';

export default function FilterBar({ search, category, person, categories, people, onSearch, onCategory, onPerson }) {
  return (
    <div className="flex flex-wrap gap-3">
      <input className="input lg:!w-auto lg:flex-1" type="search" aria-label="Search by title" placeholder="Search"
        value={search} onChange={(e) => onSearch(e.target.value)} />
      <select className="input !w-auto flex-1 lg:!w-52 lg:flex-none" aria-label="Filter by category"
        value={category} onChange={(e) => onCategory(e.target.value)}>
        <option value="All">All categories</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      {people.length > 0 && (
        <select className="input !w-auto flex-1 lg:!w-44 lg:flex-none" aria-label="Filter by person"
          value={person} onChange={(e) => onPerson(e.target.value)}>
          <option value="">Everyone</option>
          {people.map((p) => <option key={p}>{p}</option>)}
        </select>
      )}
    </div>
  );
}
