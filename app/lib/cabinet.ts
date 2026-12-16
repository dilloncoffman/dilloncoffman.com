import catalog from "@/data/cabinet.json"

export type CabinetItem = {
  id: string
  title: string
  note: string
  image: string
  url?: string
}

export type CabinetCatalog = {
  placeholder: boolean
  source: string
  updatedAt: string
  tag: string
  items: CabinetItem[]
}

export function getCabinet(): CabinetCatalog {
  const items = Array.isArray(catalog.items) ? catalog.items : []
  return {
    placeholder: Boolean(catalog.placeholder),
    source: catalog.source,
    updatedAt: catalog.updatedAt,
    tag: catalog.tag,
    items: items.map((item) => ({
      id: item.id,
      title: item.title,
      note: item.note,
      image: item.image,
      url: item.url || undefined,
    })),
  }
}
