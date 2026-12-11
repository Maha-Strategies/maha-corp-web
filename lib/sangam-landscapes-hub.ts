/**
 * Search titles and the Five Landscapes hub content.
 *
 * The hub replaces the generic collection page at its path. The gods of the
 * first four landscapes come from the stanza the Identity page already cites
 * (Tolkāppiyam, Poruḷatikāram, Akattiṇaiyiyal, nūṟpā 5), which names no god
 * for pālai. Moods follow the commentary tradition and are labelled so.
 */
export const SANGAM_HUB_PATH = '/clearing/tamil-religion/sangam-landscapes'

export type HubSearchCopy = { title: string; description: string }

/** Collection hubs whose generic title and description are replaced. */
export const HUB_SEARCH_COPY: Readonly<Record<string, HubSearchCopy>> = {
  [SANGAM_HUB_PATH]: {
    title: 'The Five Sangam Landscapes (Tiṇai): Lands, Gods, Moods',
    description: 'Kuṟiñci, Mullai, Marutam, Neytal and Pālai: the land and mood of love in each Sangam landscape, and the four gods the Tolkāppiyam names for them.',
  },
  '/clearing/tamil-religion/kurinji': {
    title: 'Kuṟiñci: The Mountain Landscape of Sangam Poetry',
    description: 'Kuṟiñci, the mountain landscape of Sangam love poetry, and Cēyōṉ, the god the Tolkāppiyam places there: published guides, sources and limits.',
  },
  '/clearing/tamil-religion/mullai': {
    title: 'Mullai: The Forest Landscape and Its God Māyōṉ',
    description: 'Mullai, the forest and pasture landscape of Sangam love poetry, and Māyōṉ, the god the Tolkāppiyam places there: published guides, sources and limits.',
  },
  '/clearing/tamil-religion/marutam': {
    title: 'Marutam: The Farmland Landscape of Sangam Poetry',
    description: 'Marutam, the farmland landscape of Sangam love poetry, and Vēntaṉ, the god the Tolkāppiyam places there: published guides, sources and limits.',
  },
  '/clearing/tamil-religion/neytal': {
    title: 'Neytal: The Seashore Landscape of Sangam Poetry',
    description: 'Neytal, the seashore landscape of Sangam love poetry, and Varuṇaṉ, the god the Tolkāppiyam places there: published guides, sources and limits.',
  },
  '/clearing/tamil-religion/palai': {
    title: 'Pālai: The Wasteland Landscape of Sangam Poetry',
    description: 'Pālai, the dry wasteland of Sangam love poetry, the one landscape the Tolkāppiyam stanza on the gods leaves out: published guides, sources and limits.',
  },
}

export type Landscape = { name: string; path: string; land: string; god: string; mood: string }

export const FIVE_LANDSCAPES: readonly Landscape[] = [
  { name: 'Kuṟiñci', path: '/clearing/tamil-religion/kurinji', land: 'Mountains', god: 'Cēyōṉ, usually read as Murukaṉ', mood: 'Lovers meeting' },
  { name: 'Mullai', path: '/clearing/tamil-religion/mullai', land: 'Forest and pasture', god: 'Māyōṉ', mood: 'Patient waiting' },
  { name: 'Marutam', path: '/clearing/tamil-religion/marutam', land: 'Farmland', god: 'Vēntaṉ', mood: 'Quarrels and sulking' },
  { name: 'Neytal', path: '/clearing/tamil-religion/neytal', land: 'Seashore', god: 'Varuṇaṉ', mood: 'Anxious longing' },
  { name: 'Pālai', path: '/clearing/tamil-religion/palai', land: 'Dry wasteland', god: 'None named in this stanza', mood: 'Separation' },
]

export const SANGAM_STANZA_SOURCE = {
  title: 'Tolkāppiyam III: Poruḷatikāram',
  locator: 'Akattiṇaiyiyal, nūṟpā 5, the complete six-line stanza on gods and landscapes',
  url: 'https://textgridrep.org/browse/49tqk.0',
} as const

export const SANGAM_READING_SOURCE = {
  title: 'Patterns in Religious Thought in Early South India: A Study of Classical Tamil Texts',
  locator: 'printed pp. 64–66, 71–74, 98–114, 150–154, and 218–221',
  url: 'https://macsphere.mcmaster.ca/items/cb7a8643-b50b-447e-8964-7220a7ad2870',
} as const
