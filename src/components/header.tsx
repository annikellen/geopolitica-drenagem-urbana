const links = [
  { href: "#tese", label: "A tese", desktopOnly: true },
  { href: "#globo", label: "Globo" },
  { href: "#explorar", label: "Explorar" },
  { href: "#brasil", label: "Brasil" },
  { href: "#fontes", label: "Fontes", desktopOnly: true },
];

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <a
          href="#top"
          className="whitespace-nowrap font-mono text-xs uppercase tracking-[0.22em] text-foreground"
        >
          Drenagem <span className="text-accent">×</span> Geo
        </a>
        <nav aria-label="Seções" className="flex gap-5 text-sm text-muted sm:gap-8">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`transition-colors hover:text-foreground ${
                "desktopOnly" in link ? "hidden sm:inline" : ""
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
