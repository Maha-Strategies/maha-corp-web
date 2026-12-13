import { TrackedExternalLink } from '@/components/MayonMedia'
import { MAYON_IOS_ANY_STOREFRONT, mayonPlayLink, mayonWebLink } from '@/lib/mayon-app-links'
import { MAYON_EVENTS } from '@/lib/mayon-hub'

type Props = {
  /** One line written for the page the block sits on. */
  lead: string
  /** Names the page in the Google Play referrer, e.g. "five-landscapes". */
  campaign: string
  /** The app screen the browser link opens, e.g. "legends" or "learn/pressure". */
  screen?: string
}

const button = 'inline-block border border-[var(--border-strong)] px-4 py-3 text-center text-sm text-[var(--text-primary)] transition hover:border-[var(--status-sourced)] hover:text-[var(--status-sourced)]'

/** The one way into Mayon Volcano that every stage one page shares. */
export default function MayonAppBlock({ lead, campaign, screen }: Props) {
  return (
    <aside aria-label="Mayon Volcano app" className="evidence-card my-10">
      <p className="text-lg text-[var(--text-primary)]">{lead}</p>
      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
        Mayon Volcano: Living Mountain lets you predict what the mountain will do, then shows you the evidence. Free on Android, iPhone, iPad and the web.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <TrackedExternalLink event={MAYON_EVENTS.android} href={mayonPlayLink(campaign)} className={`${button} bg-[var(--status-sourced)] font-medium text-[var(--background)] hover:text-[var(--background)]`}>
          Get it on Google Play ↗
        </TrackedExternalLink>
        <TrackedExternalLink event={MAYON_EVENTS.ios} href={MAYON_IOS_ANY_STOREFRONT} className={button}>
          Download on the App Store ↗
        </TrackedExternalLink>
        <TrackedExternalLink event={MAYON_EVENTS.browser} href={mayonWebLink(screen)} className={button}>
          Open in your browser ↗
        </TrackedExternalLink>
      </div>
    </aside>
  )
}
