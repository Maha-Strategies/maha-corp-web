import { APP_STORE_LINKS } from './app-store-links.ts'

/**
 * Links into the Mayon Volcano app from pages outside it.
 *
 * The App Store link carries no country storefront, so each reader opens
 * their own store. The Google Play link carries a referrer tag naming the
 * page that sent the reader, so Play Console can attribute installs.
 */
export const MAYON_IOS_ANY_STOREFRONT = 'https://apps.apple.com/app/id6794775508'

const CAMPAIGN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const SCREEN = /^[a-z0-9]+(?:[/-][a-z0-9]+)*$/

export function mayonPlayLink(campaign: string): string {
  if (!CAMPAIGN.test(campaign)) throw new Error(`mayon-campaign-invalid:${campaign}`)
  const referrer = encodeURIComponent(`utm_source=mahastrategies&utm_campaign=${campaign}`)
  return `${APP_STORE_LINKS.mayon.android}&referrer=${referrer}`
}

export function mayonWebLink(screen?: string): string {
  if (!screen) return APP_STORE_LINKS.mayon.web
  if (!SCREEN.test(screen)) throw new Error(`mayon-screen-invalid:${screen}`)
  return `${APP_STORE_LINKS.mayon.web}/#${screen}`
}
