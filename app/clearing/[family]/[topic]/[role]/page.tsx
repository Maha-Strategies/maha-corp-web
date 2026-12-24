import MayonAppBlock from '@/components/mayon/MayonAppBlock'
import { federationMetadata, federationParams, renderFederationPage } from '@/lib/federation-route-page'
import { SANGAM_HUB_PATH } from '@/lib/sangam-landscapes-hub'
type Props = { params: Promise<{ family: string; topic: string; role: string }> }
const pattern = /^\/clearing\/([^/]+)\/([^/]+)\/([^/]+)$/
export const dynamicParams = false
export const generateStaticParams = () => federationParams(pattern, ['family', 'topic', 'role'])
export async function generateMetadata({ params }: Props) { const p = await params; return federationMetadata(`/clearing/${p.family}/${p.topic}/${p.role}`) }
export default async function Page({ params }: Props) {
  const p = await params
  const path = `/clearing/${p.family}/${p.topic}/${p.role}`
  // The Sangam landscape evidence pages lead back to the Five Landscapes hub and into the app.
  const appBlock = path.startsWith(SANGAM_HUB_PATH + '/') ? <MayonAppBlock lead="Walk the five landscapes in Mayon Volcano." campaign="five-landscapes" screen="legends" /> : null
  return renderFederationPage(path, appBlock)
}
