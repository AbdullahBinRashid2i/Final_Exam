const TABS = [['home', '🏠', 'Home'], ['records', '📋', 'Records'], ['insights', '📊', 'Insights']];

// Desktop: a sidebar. Phone: a top bar plus a bottom tab bar.
export default function Header({ tab, email, onTab, onAdd, onLogout }) {
  const tabs = (style) =>
    TABS.map(([id, icon, name]) => (
      <button key={id} onClick={() => onTab(id)} aria-current={tab === id ? 'page' : undefined}
        className={`cursor-pointer rounded-2xl font-medium ${style} ${tab === id ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:bg-slate-50'}`}>
        <span aria-hidden="true">{icon}</span>
        {name}
      </button>
    ));

  return (
    <>
      <header className="flex items-center justify-between px-5 pt-5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:items-stretch lg:justify-start lg:gap-8 lg:bg-white lg:p-6">
        <h1 className="text-lg font-bold">💰 Expense Tracker</h1>
        <button onClick={onAdd} className="btn hidden bg-emerald-600 text-white lg:block">+ Add</button>
        <nav aria-label="Main" className="hidden flex-col gap-2 lg:flex">{tabs('flex gap-3 px-4 py-3 text-left')}</nav>
        <div className="lg:mt-auto">
          <p className="label hidden truncate pb-2 lg:block" title={email}>{email}</p>
          <button onClick={onLogout} className="cursor-pointer text-sm font-semibold text-slate-500 hover:text-red-600">Log out</button>
        </div>
      </header>
      <nav aria-label="Tabs" className="fixed inset-x-0 bottom-0 z-10 flex items-center gap-1 border-t border-slate-200 bg-white px-3 py-2 lg:hidden">
        {tabs('flex flex-1 flex-col items-center py-1 text-xs')}
        <button onClick={onAdd} aria-label="Add transaction"
          className="ml-1 h-14 w-14 shrink-0 cursor-pointer rounded-full bg-emerald-600 text-3xl text-white shadow-lg">+</button>
      </nav>
    </>
  );
}
