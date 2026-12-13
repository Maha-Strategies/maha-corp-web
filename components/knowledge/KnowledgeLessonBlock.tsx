import Link from 'next/link'

import type { KnowledgeLesson, LessonConnection } from '@/lib/knowledge-lessons'
import { MAYON_IOS_ANY_STOREFRONT, mayonPlayLink } from '@/lib/mayon-app-links'

/**
 * Renders a knowledge page in the shape of a Mayon Volcano lesson: predict
 * first, work one example, label what is established and what is
 * illustrative, show where the idea leads, and keep a source register.
 * Server-rendered; the reveals use <details>, so no client script is needed.
 */

type Palette = 'night' | 'paper'

const STYLES: Record<Palette, Record<string, string>> = {
  night: {
    frame: 'border-zinc-800',
    heading: 'text-white',
    body: 'text-zinc-300',
    muted: 'text-zinc-500',
    accent: 'text-emerald-300',
    panel: 'border-zinc-800 bg-zinc-950/60',
    strong: 'border-emerald-700/60',
    soft: 'border-amber-700/60',
    link: 'text-emerald-300 underline decoration-zinc-700 underline-offset-4 hover:text-white',
  },
  paper: {
    frame: 'border-[var(--border-default)]',
    heading: 'text-[var(--text-primary)]',
    body: 'text-[var(--text-secondary)]',
    muted: 'text-[var(--text-muted)]',
    accent: 'text-[var(--status-sourced)]',
    panel: 'border-[var(--border-default)]',
    strong: 'border-[var(--status-sourced)]',
    soft: 'border-[var(--border-strong)]',
    link: 'evidence-link',
  },
}

const CONNECTION_LABEL: Record<LessonConnection['kind'], string> = {
  mountain: 'On the mountain',
  'ai-infrastructure': 'In AI infrastructure',
  next: 'Next',
}

export function KnowledgeLessonBlock({ lesson, palette = 'night' }: { lesson: KnowledgeLesson; palette?: Palette }) {
  const s = STYLES[palette]
  const label = `font-mono text-[10px] uppercase tracking-widest ${s.accent}`
  return (
    <section id="lesson" aria-label="Lesson" className={`mt-12 border-t ${s.frame} pt-10`}>
      <p className={label}>The short answer</p>
      <h2 className={`mt-3 text-2xl font-semibold ${s.heading}`}>{lesson.question}</h2>
      <p className={`mt-4 max-w-3xl text-lg leading-8 ${s.body}`}>{lesson.shortAnswer}</p>

      <div className="mt-10 space-y-6">
        {lesson.predictions.map((prediction, index) => (
          <div key={prediction.prompt} className={`border ${s.panel} p-6`}>
            <p className={label}>Predict first{lesson.predictions.length > 1 ? ` · ${index + 1} of ${lesson.predictions.length}` : ''}</p>
            <p className={`mt-3 text-lg leading-8 ${s.heading}`}>{prediction.prompt}</p>
            <ol className={`mt-4 list-none space-y-2 p-0 text-sm ${s.body}`}>
              {prediction.options.map((option, optionIndex) => (
                <li key={option} className={`border-l ${s.soft} pl-3`}>
                  <span className={`mr-2 font-mono ${s.muted}`}>{String.fromCharCode(65 + optionIndex)}</span>
                  {option}
                </li>
              ))}
            </ol>
            <details className="mt-5">
              <summary className={`cursor-pointer font-mono text-[11px] uppercase tracking-widest ${s.accent}`}>Show the answer</summary>
              <p className={`mt-3 leading-7 ${s.body}`}>
                <strong className={s.heading}>{String.fromCharCode(65 + prediction.answer)}. {prediction.options[prediction.answer]}.</strong> {prediction.reveal}
              </p>
            </details>
          </div>
        ))}
      </div>

      <div className={`mt-10 border-l-2 ${s.strong} pl-6`}>
        <p className={label}>Work it through</p>
        <h3 className={`mt-3 text-xl font-semibold ${s.heading}`}>{lesson.worked.title}</h3>
        <ol className={`mt-4 list-decimal space-y-2 pl-5 leading-7 ${s.body}`}>
          {lesson.worked.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <p className={`mt-4 leading-7 ${s.heading}`}>{lesson.worked.result}</p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className={`border ${s.strong} p-6`}>
          <p className={label}>Established</p>
          <ul className={`mt-4 list-none space-y-3 p-0 text-sm leading-6 ${s.body}`}>
            {lesson.established.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div className={`border border-dashed ${s.soft} p-6`}>
          <p className={`font-mono text-[10px] uppercase tracking-widest ${s.muted}`}>Illustrative</p>
          <ul className={`mt-4 list-none space-y-3 p-0 text-sm leading-6 ${s.body}`}>
            {lesson.illustrative.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>

      <div className="mt-10">
        <p className={label}>Where this leads</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {lesson.connections.map((connection) => (
            <div key={connection.title} className={`border ${s.panel} p-5`}>
              <p className={`font-mono text-[9px] uppercase tracking-widest ${s.muted}`}>{CONNECTION_LABEL[connection.kind]}</p>
              <p className={`mt-2 font-semibold ${s.heading}`}>{connection.title}</p>
              <p className={`mt-2 text-sm leading-6 ${s.body}`}>{connection.text}</p>
              {connection.href ? (
                <Link href={connection.href} className={`mt-3 inline-block text-sm ${s.link}`}>{connection.linkLabel ?? 'Open'} →</Link>
              ) : connection.kind === 'mountain' ? (
                <p className="mt-3 text-sm">
                  <span className={s.body}>Explore the volcano in Mayon Volcano: </span>
                  <a href={mayonPlayLink(`lesson-${lesson.path.split('/').pop()}`)} className={s.link} rel="noopener">Google Play</a>
                  <span className={s.muted}> · </span>
                  <a href={MAYON_IOS_ANY_STOREFRONT} className={s.link} rel="noopener">App Store</a>
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10">
        <p className={label}>Source register for this lesson</p>
        <ol className="mt-4 list-none space-y-4 p-0">
          {lesson.sources.map((source, index) => (
            <li key={source.id} className={`border-l ${s.soft} pl-4 text-sm leading-6 ${s.body}`}>
              <span className={`mr-2 font-mono text-xs ${s.accent}`}>[{index + 1}]</span>
              <a href={source.url} target="_blank" rel="noopener noreferrer" className={s.link}>{source.title}</a>
              <span className={s.muted}> · {source.publisher}</span>
              <p className={`mt-1 text-xs ${s.muted}`}>Supports: {source.supports}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** JSON-LD for a lesson-shaped page. */
export function lessonJsonLd(lesson: KnowledgeLesson, siteUrl: string, name: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name,
    url: `${siteUrl}${lesson.path}`,
    learningResourceType: 'Lesson',
    teaches: lesson.question,
    isAccessibleForFree: true,
    citation: lesson.sources.map((source) => source.url),
    hasPart: lesson.predictions.map((prediction) => ({
      '@type': 'Question',
      name: prediction.prompt,
      acceptedAnswer: { '@type': 'Answer', text: `${prediction.options[prediction.answer]}. ${prediction.reveal}` },
    })),
  }
}
