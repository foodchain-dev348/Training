'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Dashboard', icon: '🏠' },
  { href: '/training', label: 'Träning', icon: '💪' },
  { href: '/photos', label: 'Foto Analys', icon: '📸' },
  { href: '/nutrition', label: 'Näring', icon: '🥗' },
  { href: '/supplements', label: 'Supplements', icon: '💊' },
  { href: '/progress', label: 'Progress', icon: '📈' },
  { href: '/profile', label: 'Profil', icon: '👤' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="fixed left-0 top-0 h-full w-[280px] flex flex-col"
      style={{
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
      }}
    >
      <div className="p-6 border-b" style={{ borderColor: 'var(--border)' }}>
        <h1 className="text-2xl font-black tracking-tight">
          <span style={{ color: 'var(--accent)' }}>LOOKS</span>MAX
        </h1>
        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
          AI Personal Coach
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200"
              style={{
                background: isActive ? 'var(--bg-card)' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                border: isActive ? '1px solid var(--accent)' : '1px solid transparent',
                boxShadow: isActive ? '0 0 15px var(--accent-glow)' : 'none',
              }}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
        <div
          className="p-4 rounded-xl text-center"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
        >
          <p className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
            POWERED BY CLAUDE AI
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            Evidensbaserade råd
          </p>
        </div>
      </div>
    </aside>
  );
}
