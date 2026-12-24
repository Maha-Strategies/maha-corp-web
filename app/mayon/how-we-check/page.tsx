import type { Metadata } from 'next'
import Link from 'next/link'

import MayonAppBlock from '@/components/mayon/MayonAppBlock'
import { MAHA_ORGANIZATION_ID, MAHA_SITE_URL } from '@/lib/entity'
import { MAYON_IOS_ANY_STOREFRONT } from '@/lib/mayon-app-links'
import { MAYON_HUB_URL, MAYON_LINKS, MAYON_SOURCES } from '@/lib/mayon-hub'

const path = '/mayon/how-we-check'
const url = `${MAHA_SITE_URL}${path}`
const title = 'How Mayon Volcano Checks Its Facts: Predict, Source, Label'
const description =
  'Mayon Volcano asks you to predict first, then shows the evidence, names every source and marks what is illustrative. The same method tags AI-assisted work.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url, siteName: 'Maha Strategies', type: 'article' },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Article', headline: title, description, url, mainEntityOfPage: url, publisher: { '@id': MAHA_ORGANIZATION_ID }, about: { '@id': 'https://mayonrajan.com/#application' } },
    {
      '@type': 'SoftwareApplication',
      '@id': 'https://mayonrajan.com/#application',
      name: 'Mayon Volcano',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web, Android, iOS',
      isAccessibleForFree: true,
      url: MAYON_LINKS.browser,
      installUrl: [MAYON_LINKS.android, MAYON_IOS_ANY_STOREFRONT],
      publisher: { '@id': MAHA_ORGANIZATION_ID },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Maha Strategies', item: MAHA_SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Mayon Volcano', item: MAYON_HUB_URL },
        { '@type': 'ListItem', position: 3, name: 'How Mayon checks every claim', item: url },
      ],
    },
  ],
}

export default function MayonHowWeCheckPage() {
  return (
    <main className="evidence-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <article className="evidence-container">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-3 text-sm">
          <Link href="/mayon" className="evidence-link">Mayon Volcano</Link>
          <span aria-current="page">How we check</span>
        </nav>

        <header>
          <p className="evidence-kicker">Mayon Volcano · method</p>
          <h1 className="evidence-title">How Mayon checks every claim</h1>
          <p className="evidence-lede mt-5">Mayon Volcano&rsquo;s lessons follow one pattern. You make a prediction, the mountain shows you what happens, and the app tells you where each fact comes from and how sure it is.</p>
        </header>

        <MayonAppBlock lead="Try a prediction in Mayon Volcano." campaign="how-we-check" screen="learn/pressure" />

        <section className="evidence-section" aria-labelledby="predict">
          <h2 id="predict" className="evidence-section-title">Predict before the reveal</h2>
          <p className="evidence-copy mt-4">The pressure lesson asks what happens to gas as magma rises before it shows you the answer. Committing to a guess first makes the evidence worth looking at.</p>
        </section>

        <section className="evidence-section" aria-labelledby="sources">
          <h2 id="sources" className="evidence-section-title">Every fact has a source</h2>
          <p className="evidence-copy mt-4">The app names where its facts come from. These are the main sources behind it:</p>
          <ul className="mt-4 space-y-2">
            {MAYON_SOURCES.map((source) => (
              <li key={source.title}><a href={source.href} rel="noreferrer" className="evidence-link">{source.title}</a></li>
            ))}
          </ul>
        </section>

        <section className="evidence-section" aria-labelledby="labels">
          <h2 id="labels" className="evidence-section-title">Established or illustrative</h2>
          <p className="evidence-copy mt-4">The app keeps what is measured apart from the model that explains it. The crystal lesson sets Kepler&rsquo;s 74.05% packing limit and the measured crystal content of Mayon&rsquo;s lavas beside a classroom model, and says which is which. Where two methods disagree about how deep Mayon stores its magma, the app draws both ranges rather than picking one.</p>
        </section>

        <section className="evidence-section" aria-labelledby="agents">
          <h2 id="agents" className="evidence-section-title">The same method, for AI-assisted work</h2>
          <p className="evidence-copy mt-4">The Maha Provenance Standard applies the same rules to writing made with AI: every substantive claim carries a label that says how it is known, so a reader or an auditor can check it.</p>
          <p className="evidence-copy mt-4"><Link href="/mps" className="evidence-link">Read the Maha Provenance Standard</Link> · <Link href="/audit" className="evidence-link">Run a free claim preflight</Link></p>
        </section>

        <section className="evidence-section" aria-labelledby="limits">
          <h2 id="limits" className="evidence-section-title">What the app is not</h2>
          <p className="evidence-copy mt-4">Mayon Volcano teaches. It does not warn or forecast, and it never shows an alert level. For current status, warnings and instructions, check <a href={MAYON_LINKS.phivolcs} rel="noreferrer" className="evidence-link">PHIVOLCS</a>.</p>
        </section>

        <MayonAppBlock lead="Explore the evidence yourself in Mayon Volcano." campaign="how-we-check" screen="learn/pressure" />
      </article>
    </main>
  )
}
