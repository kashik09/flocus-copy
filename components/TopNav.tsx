import Link from 'next/link';

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/focus', label: 'Focus' },
  { href: '/history', label: 'History' },
  { href: '/settings', label: 'Settings' },
];

export function TopNav() {
  return (
    <header className="relative z-10">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl border border-border bg-card text-lg font-semibold shadow-soft">
            F
          </div>
          <div>
            <p className="text-sm font-semibold">Flocus</p>
            <p className="text-xs text-muted">Aesthetic focus dashboard</p>
          </div>
        </div>
        <nav className="hidden items-center gap-4 text-sm font-medium text-muted sm:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-1 transition hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mx-auto mt-4 flex w-full max-w-6xl items-center gap-3 px-6 text-xs font-medium text-muted sm:hidden">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-full border border-border px-3 py-1"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
