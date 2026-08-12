'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', label: 'Candidates' },
  { href: '/jobs', label: 'Job Postings' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 shrink-0 border-r border-border bg-surface h-screen sticky top-0 flex flex-col">
      <div className="px-5 py-6">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center">
            <span className="text-white text-xs font-bold">AH</span>
          </div>
          <span className="font-semibold tracking-tight">AutoHire</span>
        </div>
        <p className="text-xs text-muted mt-1">AI Screening Agent</p>
      </div>

      <nav className="px-3 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                active
                  ? 'bg-accentSoft text-accent'
                  : 'text-ink/70 hover:bg-canvas hover:text-ink'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-5 py-4 text-xs text-muted border-t border-border">
        Human-in-the-loop enabled
      </div>
    </aside>
  );
}
