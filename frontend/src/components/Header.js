export default function Header() {
  return (
    <header className="flex items-center gap-3">
      <span className="dot bg-emerald-100" aria-hidden="true">💰</span>
      <div>
        <h1 className="font-bold">Personal Expense Tracker</h1>
        <p className="text-xs text-slate-500">Hello! Here is your money today</p>
      </div>
    </header>
  );
}
