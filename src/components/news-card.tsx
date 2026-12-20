"use client";

import { useCallback, useState } from "react";
import type { City } from "@/lib/cities";
import { fmtDate } from "@/lib/format";
import { fetchNews, type Article, type Topic } from "@/lib/news";
import { useRemote, type Remote } from "@/lib/use-remote";
import { Card, Failure, Skeleton } from "./card";

const TOPICS: { id: Topic; label: string }[] = [
  { id: "drenagem", label: "Drenagem" },
  { id: "politica", label: "Política e verba" },
];

export function TopicToggle({ topic, onChange }: { topic: Topic; onChange: (t: Topic) => void }) {
  return (
    <div role="group" aria-label="Tema das notícias" className="flex gap-1 rounded-full border border-line p-0.5">
      {TOPICS.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={topic === t.id}
          onClick={() => onChange(t.id)}
          className={`rounded-full px-3 py-1 text-xs transition-colors ${
            topic === t.id ? "bg-foreground text-background" : "text-muted hover:text-foreground"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function NewsBody({ news, onRetry }: { news: Remote<Article[]>; onRetry: () => void }) {
  if (news.status === "loading") {
    return (
      <ul className="space-y-5">
        {[0, 1, 2, 3].map((i) => (
          <li key={i}>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="mt-2 h-3 w-1/3" />
          </li>
        ))}
      </ul>
    );
  }
  if (news.status === "error") {
    return <Failure message="Não foi possível carregar as notícias agora." onRetry={onRetry} />;
  }
  if (news.data.length === 0) {
    return <p className="text-sm text-muted">Nenhuma manchete recente para este tema.</p>;
  }
  return (
    <ul className="divide-y divide-line">
      {news.data.map((a) => (
        <li key={a.url} className="py-3 first:pt-0 last:pb-0">
          <a href={a.url} target="_blank" rel="noopener noreferrer" className="group block">
            <span className="leading-snug transition-colors group-hover:text-accent">{a.title}</span>
            <span className="mt-1 block text-xs text-muted">
              {a.source && `${a.source} · `}
              {fmtDate(a.date)}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function NewsCard({ city }: { city: City }) {
  const [topic, setTopic] = useState<Topic>("drenagem");
  const [attempt, setAttempt] = useState(0);
  const load = useCallback(() => fetchNews(city, topic), [city, topic]);
  const news = useRemote(`${city.id}:${topic}:${attempt}`, load);

  return (
    <Card title="Notícias" aside={<TopicToggle topic={topic} onChange={setTopic} />}>
      <NewsBody news={news} onRetry={() => setAttempt((n) => n + 1)} />
    </Card>
  );
}
