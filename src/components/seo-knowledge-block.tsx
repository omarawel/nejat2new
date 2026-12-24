'use client';

import Link from 'next/link';
import { useLanguage } from '@/components/language-provider';
import { cn } from '@/lib/utils';

export interface BilingualQaItem {
  question: { de: string; en: string };
  answer: { de: string; en: string };
}

export interface BilingualFactItem {
  label: { de: string; en: string };
  value: { de: string; en: string };
}

export interface BilingualRelatedLink {
  href: string;
  label: { de: string; en: string };
}

export interface SeoKnowledgeBlockProps {
  id?: string;
  heading: { de: string; en: string };
  summary: { de: string; en: string };
  questions: BilingualQaItem[];
  facts?: BilingualFactItem[];
  citationNote?: { de: string; en: string };
  relatedLinks?: BilingualRelatedLink[];
  className?: string;
}

/**
 * Bilingual Answer-Engine-Optimized (AEO) & Citation-Friendly Knowledge Section.
 * Uses semantic <section>, <h2>, <h3> question headers, concise 40-60 word direct summaries,
 * and structured <dl> key facts so search engines (Google, Bing) and generative AI models
 * (ChatGPT, Gemini, Perplexity) can accurately parse and cite Nejat Pro.
 */
export function SeoKnowledgeBlock({
  id,
  heading,
  summary,
  questions,
  facts,
  citationNote,
  relatedLinks,
  className,
}: SeoKnowledgeBlockProps) {
  const { language } = useLanguage();
  const lang: 'de' | 'en' = language === 'en' ? 'en' : 'de';

  const quickFactsHeading =
    lang === 'de' ? 'Kompakte Fakten & Quellenübersicht' : 'Key Facts & Reference Summary';
  const relatedHeading = lang === 'de' ? 'Weiterführende Bereiche' : 'Related Resources';

  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-heading` : undefined}
      className={cn(
        'w-full max-w-6xl mx-auto mt-16 text-left rounded-2xl border border-border bg-card/60 p-6 sm:p-8 lg:p-10',
        className
      )}
    >
      <div className="max-w-3xl">
        <h2
          id={id ? `${id}-heading` : undefined}
          className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground"
        >
          {heading[lang]}
        </h2>
        <p className="mt-3 text-base text-muted-foreground leading-relaxed">
          {summary[lang]}
        </p>
      </div>

      {facts && facts.length > 0 && (
        <div className="mt-6 rounded-xl border border-border/80 bg-background/80 p-4 sm:p-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
            {quickFactsHeading}
          </h3>
          <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {facts.map((fact, idx) => (
              <div key={idx} className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  {fact.label[lang]}
                </dt>
                <dd className="text-sm font-semibold text-foreground leading-snug">
                  {fact.value[lang]}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {questions.map((item, idx) => (
          <article
            key={idx}
            className="rounded-xl border border-border/70 bg-background/70 p-5 space-y-2"
          >
            <h3 className="text-base sm:text-lg font-semibold text-foreground leading-snug">
              {item.question[lang]}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {item.answer[lang]}
            </p>
          </article>
        ))}
      </div>

      {(citationNote || (relatedLinks && relatedLinks.length > 0)) && (
        <div className="mt-6 pt-5 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {citationNote && (
            <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
              {citationNote[lang]}
            </p>
          )}
          {relatedLinks && relatedLinks.length > 0 && (
            <nav aria-label={relatedHeading} className="flex flex-wrap gap-2 shrink-0">
              {relatedLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-xs font-medium text-primary hover:underline px-2.5 py-1.5 rounded-md border border-border bg-background"
                >
                  {link.label[lang]}
                </Link>
              ))}
            </nav>
          )}
        </div>
      )}
    </section>
  );
}
