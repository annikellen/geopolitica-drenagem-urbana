const points = [
  {
    n: "01",
    title: "A chuva não decide sozinha",
    text: "Uma tempestade forte atinge qualquer cidade. O que muda o resultado é a capacidade de escoar, armazenar e reparar, e isso depende de decisões.",
  },
  {
    n: "02",
    title: "Infraestrutura é escolha política",
    text: "Galerias, bombas e manutenção competem por orçamento com obras visíveis. O que fica enterrado raramente rende voto, até a enchente chegar.",
  },
  {
    n: "03",
    title: "A água atravessa fronteiras",
    text: "Rios compartilhados, deltas e aquíferos ligam países. Uma barragem a montante vira assunto de diplomacia a jusante.",
  },
];

export function Thesis() {
  return (
    <section id="tese" className="border-t border-line py-24 sm:py-32">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted">
          01 — A tese
        </p>
        <h2 className="mt-4 max-w-2xl font-display text-4xl leading-tight sm:text-5xl">
          Drenagem é o lugar onde o poder público <em>aparece ou falha.</em>
        </h2>
        <div className="mt-16 grid gap-10 md:grid-cols-3">
          {points.map((p) => (
            <article key={p.n} className="border-t border-line pt-6">
              <span className="font-mono text-xs text-accent">{p.n}</span>
              <h3 className="mt-4 text-lg font-medium">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{p.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
