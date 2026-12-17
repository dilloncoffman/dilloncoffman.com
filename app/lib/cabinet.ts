import catalog from "@/data/cabinet.json"

export const GEAR_CATEGORIES = [
  { id: "guitars", label: "Guitars" },
  { id: "amps", label: "Amps" },
  { id: "pedalboard", label: "Pedalboard" },
  { id: "off-board pedals", label: "Off-board pedals" },
  { id: "power and board", label: "Power & board" },
  { id: "recording", label: "Recording" },
  { id: "beat machines", label: "Beat machines" },
] as const

export type GearCategory = (typeof GEAR_CATEGORIES)[number]["id"]
export type CabinetGroup = "gear" | "curiosities"

export type CabinetItem = {
  id: string
  title: string
  note: string
  image: string
  url?: string
  group?: CabinetGroup
  category?: GearCategory
  order?: number
}

export type CabinetCatalog = {
  placeholder: boolean
  source: string
  updatedAt: string
  tag: string
  items: CabinetItem[]
}

const categoryIds = new Set<string>(
  GEAR_CATEGORIES.map((category) => category.id),
)

/** This save has no photograph yet. The bundled file is only a stand-in. */
const PHOTO_COMING_SOON = new Set(["00000001PwL0O55U8J0Twk"])

type RawItem = {
  id: string
  title: string
  note: string
  image: string
  url?: string
  group?: string
  category?: string
  order?: number
}

function asItem(item: RawItem): CabinetItem {
  const group: CabinetGroup | undefined =
    item.group === "gear" || item.group === "curiosities"
      ? item.group
      : undefined
  const category =
    item.category && categoryIds.has(item.category)
      ? (item.category as GearCategory)
      : undefined
  return {
    id: item.id,
    title: item.title,
    note: item.note,
    image: PHOTO_COMING_SOON.has(item.id) ? "" : item.image,
    url: item.url || undefined,
    group,
    category,
    order: typeof item.order === "number" ? item.order : undefined,
  }
}

export function getCabinet(): CabinetCatalog {
  const items = Array.isArray(catalog.items) ? (catalog.items as RawItem[]) : []
  return {
    placeholder: Boolean(catalog.placeholder),
    source: catalog.source,
    updatedAt: catalog.updatedAt,
    tag: catalog.tag,
    items: items.map(asItem),
  }
}

function byOrder(a: CabinetItem, b: CabinetItem) {
  const aOrder = a.order ?? Number.MAX_SAFE_INTEGER
  const bOrder = b.order ?? Number.MAX_SAFE_INTEGER
  return aOrder - bOrder
}

export function gearByCategory(items: CabinetItem[]) {
  const gear = items.filter((item) => item.group === "gear")
  return GEAR_CATEGORIES.map((category) => ({
    ...category,
    items: gear.filter((item) => item.category === category.id).sort(byOrder),
  })).filter((category) => category.items.length > 0)
}

export function curiosityItems(items: CabinetItem[]) {
  return items.filter((item) => item.group !== "gear")
}
