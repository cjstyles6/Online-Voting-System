import { Moon, Sun } from 'lucide-react';

export default function ThemeTogglePlaceholder() {
  return (
    <button
      type="button"
      className="group relative hidden h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/70 bg-white/70 text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-[#0b2d63] md:flex"
      aria-label="Theme toggle placeholder"
      title="Theme toggle placeholder"
    >
      <Sun size={18} className="transition group-hover:scale-105" />
      <Moon size={11} className="absolute right-2.5 top-2.5 text-[#0b2d63]" />
    </button>
  );
}
