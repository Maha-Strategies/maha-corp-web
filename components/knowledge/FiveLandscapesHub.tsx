import Link from 'next/link'
import MayonAppBlock from '@/components/mayon/MayonAppBlock'
import { COLLECTION_ORIGIN, collectionLabel } from '@/lib/collection-hubs'
import { FIVE_LANDSCAPES, HUB_SEARCH_COPY, SANGAM_HUB_PATH, SANGAM_READING_SOURCE, SANGAM_STANZA_SOURCE } from '@/lib/sangam-landscapes-hub'

type Props = { ancestors: string[]; evidencePages: string[] }

const copy = HUB_SEARCH_COPY[SANGAM_HUB_PATH]
const url = COLLECTION_ORIGIN + SANGAM_HUB_PATH

/** The Five Landscapes hub, served at the Sangam landscapes collection path. */
export default function FiveLandscapesHub({ ancestors, evidencePages }: Props) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', headline: copy.title, description: copy.description, url, mainEntityOfPage: url, inLanguage: 'en', about: FIVE_LANDSCAPES.map((l) => l.name) },
      { '@type': 'BreadcrumbList', itemListElement: [...ancestors, SANGAM_HUB_PATH].map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p === SANGAM_HUB_PATH ? 'The five landscapes' : collectionLabel(p), item: COLLECTION_ORIGIN + p })) },
    ],
  }
  return <main className="evidence-page"><div className="evidence-container">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll('<', '\\u003c') }} />
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-3 text-sm">{ancestors.map(p => <Link key={p} href={p} prefetch={false} className="evidence-link">{collectionLabel(p)}</Link>)}<span aria-current="page">The five landscapes</span></nav>

    <header>
      <p className="evidence-kicker">Sangam poetry · tiṇai</p>
      <h1 className="evidence-title">The five landscapes of Sangam poetry</h1>
      <p className="evidence-lede mt-5">Sangam love poems are set in one of five landscapes, called tiṇai. Each landscape has its own land, season, flowers, god and mood of love, so naming the place tells the reader what the lovers feel. The Tolkāppiyam, the oldest surviving Tamil grammar, names the gods of four of them in one six-line stanza.</p>
    </header>

    <MayonAppBlock lead="Walk the five landscapes in Mayon Volcano." campaign="five-landscapes" screen="legends" />

    <section className="evidence-section" aria-labelledby="at-a-glance">
      <h2 id="at-a-glance" className="evidence-section-title">The five at a glance</h2>
      <div className="evidence-table-wrap mt-6"><table className="evidence-table">
        <thead><tr><th scope="col">Landscape</th><th scope="col">Land</th><th scope="col">God in the Tolkāppiyam</th><th scope="col">Mood of love (commentary)</th></tr></thead>
        <tbody>{FIVE_LANDSCAPES.map(l => <tr key={l.name}><th scope="row"><Link href={l.path} prefetch={false} className="evidence-link">{l.name}</Link></th><td>{l.land}</td><td>{l.god}</td><td>{l.mood}</td></tr>)}</tbody>
      </table></div>
      <p className="evidence-copy mt-4">The gods come from the stanza named below, which leaves pālai out. The moods follow the later commentary tradition, not the stanza.</p>
    </section>

    <section className="evidence-section" aria-labelledby="exact-lines">
      <h2 id="exact-lines" className="evidence-section-title">Where the gods are named</h2>
      <p className="evidence-copy mt-4">The edition prints Māyōṉ, Cēyōṉ, Vēntaṉ and Varuṇaṉ in order beside four literary landscapes, in <a href={SANGAM_STANZA_SOURCE.url} rel="noreferrer" className="evidence-link">{SANGAM_STANZA_SOURCE.title}</a>, {SANGAM_STANZA_SOURCE.locator}.</p>
      <p className="evidence-copy mt-4">For an attributed reading of the stanza, see <a href={SANGAM_READING_SOURCE.url} rel="noreferrer" className="evidence-link">{SANGAM_READING_SOURCE.title}</a>, {SANGAM_READING_SOURCE.locator}.</p>
    </section>

    <section className="evidence-section" aria-labelledby="mayon-name">
      <h2 id="mayon-name" className="evidence-section-title">Māyōṉ of the forest and Mayon the volcano</h2>
      <p className="evidence-copy mt-4">Two different things share this name. Māyōṉ is the god the Tolkāppiyam places in mullai, the forest landscape. Mayon is an active volcano in Albay, in the Philippines, and the app named for it. The app&rsquo;s Five Landscapes lesson covers the Tamil Māyōṉ.</p>
      <p className="evidence-copy mt-4"><Link href="/clearing/tamil-religion/mayon" prefetch={false} className="evidence-link">Read the Māyōṉ collection</Link> · <Link href="/mayon/how-we-check" prefetch={false} className="evidence-link">How the app checks its facts</Link></p>
    </section>

    {evidencePages.length > 0 && <section className="evidence-section" aria-labelledby="evidence-pages">
      <h2 id="evidence-pages" className="evidence-section-title">The evidence pages</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">{evidencePages.map(p => <li key={p}><Link href={p} prefetch={false} className="evidence-card block break-words">{collectionLabel(p)}</Link></li>)}</ul>
    </section>}

    <section className="evidence-section" aria-labelledby="limits">
      <h2 id="limits" className="evidence-section-title">What this page does not show</h2>
      <p className="evidence-copy mt-4">The stanza establishes its wording and literary classification only. It does not prove chronology, a complete pantheon, ethnic ownership, universal historical worship, or a later theological identity.</p>
    </section>

    <MayonAppBlock lead="See the five landscapes, and the volcano that shares Māyōṉ’s name, in Mayon Volcano." campaign="five-landscapes" screen="legends" />
  </div></main>
}
