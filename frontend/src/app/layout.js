import './globals.css';

export const metadata = {
  title: 'Personal Expense Tracker',
  description: 'Track income and expenses',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#bdd3cb] text-slate-900">{children}</body>
    </html>
  );
}
