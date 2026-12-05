/**
 * Where the site decides which symbols it presents.
 *
 * The snapshot taken from Tessera's symbol library holds every symbol, proposed ones included (the package
 * repository standard, 4.8). A `proposed` entry is an open question in Tessera, and the site must not publish a
 * proposal beside official entries as if it were settled (GDR-KI-DESIGN-002), so the proposals are withheld here,
 * where the Field Guide's data is made, and nowhere upstream of it. Upstream `notes` are never read: they hold open
 * questions and asides that name proposed vocabulary.
 */

/** The statuses the site publishes. `proposed` is withheld by design. */
export const PUBLISHED_STATUSES = ['official', 'agreed'] as const
export type PublishedStatus = (typeof PUBLISHED_STATUSES)[number]

/** One symbol as the snapshot holds it: every status, the fields the library gives, no notes. */
export interface SnapshotSymbol {
  id: string
  name: string
  meaning: string
  status: string
  category: string
  icon?: string
}

export interface SymbolsSnapshot {
  source: { repository: string; path: string; ref: string }
  /** The library's categories, in its order. */
  categories: string[]
  symbols: SnapshotSymbol[]
}

/** One presented symbol: the fields the Field Guide renders, no more. */
export interface PresentedSymbol {
  id: string
  name: string
  meaning: string
  status: PublishedStatus
  icon?: string
}

export interface PresentedCategory {
  id: string
  symbols: PresentedSymbol[]
}

export interface PresentedSymbols {
  counts: { upstream: number; published: number; withheldProposed: number }
  categories: PresentedCategory[]
}

const isPublished = (status: string): status is PublishedStatus =>
  (PUBLISHED_STATUSES as readonly string[]).includes(status)

/**
 * Filters and groups the snapshot for the Field Guide. Refuses anything it does not recognise (an unknown status, a
 * category outside the declared list, a duplicate id, an entry without a meaning) rather than publishing around it.
 */
export function presentSymbols(snapshot: SymbolsSnapshot): PresentedSymbols {
  const seen = new Set<string>()
  let withheldProposed = 0
  const grouped = new Map<string, PresentedSymbol[]>(snapshot.categories.map((category) => [category, []]))
  for (const entry of snapshot.symbols) {
    if (seen.has(entry.id)) throw new Error(`${entry.id}: duplicate symbol id`)
    seen.add(entry.id)
    if (entry.meaning.trim() === '') throw new Error(`${entry.id}: symbol carries no meaning`)
    const group = grouped.get(entry.category)
    if (!group) throw new Error(`${entry.id}: unknown category "${entry.category}"`)
    if (entry.status === 'proposed') {
      withheldProposed += 1
      continue
    }
    if (!isPublished(entry.status)) throw new Error(`${entry.id}: unknown status "${entry.status}"`)
    group.push({
      id: entry.id,
      name: entry.name,
      meaning: entry.meaning,
      status: entry.status,
      ...(entry.icon ? { icon: entry.icon } : {})
    })
  }
  const published = snapshot.symbols.length - withheldProposed
  if (published === 0) throw new Error('no official or agreed symbols found; refusing to present an empty library')
  return {
    counts: { upstream: snapshot.symbols.length, published, withheldProposed },
    categories: [...grouped.entries()]
      .filter(([, symbols]) => symbols.length > 0)
      .map(([id, symbols]) => ({ id, symbols }))
  }
}
