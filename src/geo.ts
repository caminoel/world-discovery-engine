import data from './geography.json' with { type: 'json' }
import type { Place } from './catalog.ts'

export type Point = { lon: number; lat: number }
export type Size = { width: number; height: number }
export type Camera = Point & { zoom: number }
export type Pixel = { x: number; y: number }
export type View = { camera: Camera; place: Place | null; grid: boolean; water: boolean; towns: boolean }
export const initial: View = {
  camera: { lon: 18, lat: 0, zoom: 1 },
  place: null,
  grid: true,
  water: true,
  towns: true,
}
export const maxZoom = 32
export const pins = data.points satisfies Record<
  Place,
  Point & { id: number; source: string; name: string }
>
export const keys = Object.keys(pins) as Place[]
export const notes: Record<Place, string> = {
  Madagascar: 'จุดอ้างอิงภายในเกาะ ไม่ระบุจุดสังเกตการณ์',
  Tambora: 'ตำแหน่งภูเขาไฟตามทะเบียน ไม่ใช้กำหนดเส้นทางขึ้นเขา',
  Patagonia: 'จุดอ้างอิงภายในภูมิภาค ไม่ระบุขอบเขตหรือจุดชมวิว',
  Potosí: 'ตำแหน่งเมืองในโบลิเวีย ไม่ระบุเหมืองหรืออาคาร',
  'Wallace Line': 'ใช้ช่องแคบมากัสซาร์เป็นพื้นที่ตั้งคำถาม หมุดนี้ไม่แสดงแนวเส้นวอลเลซ',
  'Aral Sea': 'จุดอ้างอิงในทะเลอารัลเหนือ ขอบน้ำในชุดข้อมูลอาจต่างจากปัจจุบัน',
  Singapore: 'จุดอ้างอิงของเมือง ไม่ระบุท่าเรือ',
  Samarkand: 'จุดอ้างอิงของเมือง ไม่ระบุอาคาร',
  'Suez Canal': 'จุดบนช่วงหนึ่งของแนวคลอง ไม่ระบุจุดข้ามหรือเส้นทางเรือ',
  Andes: 'จุดอ้างอิงภายในแนวเทือกเขา ไม่ระบุยอดเขาหรือเส้นทาง',
}
export function reference(place: Place) {
  const { source, id, name } = pins[place]
  if (source === 'gvp')
    return {
      label: 'Smithsonian GVP · Tambora 264040 · CC0',
      url: 'https://volcano.si.edu/volcano.cfm?vn=264040',
    }
  const archive = data.sources[source as keyof typeof data.sources]
  return { label: `Natural Earth ${archive.version} · ${name} · NE ${id}`, url: archive.url }
}

const clamp = (x: number, n: number, m: number) => Math.max(n, Math.min(x, m))
export function scale(size: Size, zoom: number) {
  return (Math.max(size.width, size.height * 2) * zoom) / 360
}
export function bound(view: Camera, size: Size): Camera {
  const zoom = clamp(view.zoom, 1, maxZoom)
  const k = scale(size, zoom)
  const dx = Math.max(0, 180 - size.width / (2 * k)),
    dy = Math.max(0, 90 - size.height / (2 * k))
  return { lon: dx ? clamp(view.lon, -dx, dx) : 0, lat: dy ? clamp(view.lat, -dy, dy) : 0, zoom }
}
export function project(point: Point, cam: Camera, size: Size): Pixel {
  const k = scale(size, cam.zoom)
  return { x: size.width / 2 + (point.lon - cam.lon) * k, y: size.height / 2 + (cam.lat - point.lat) * k }
}
// Preserve the geographic point under the old pointer or pinch midpoint.
export function move(cam: Camera, size: Size, from: Pixel, to: Pixel, ratio = 1) {
  const zoom = clamp(cam.zoom * ratio, 1, maxZoom)
  const a = scale(size, cam.zoom),
    b = scale(size, zoom)
  return bound(
    {
      zoom,
      lon: cam.lon + (from.x - size.width / 2) / a - (to.x - size.width / 2) / b,
      lat: cam.lat - (from.y - size.height / 2) / a + (to.y - size.height / 2) / b,
    },
    size,
  )
}
const distance = (a: Point, b: Point) => Math.hypot(a.lon - b.lon, a.lat - b.lat)
export function focus(group: Place[], size: Size, zoom: number): Camera {
  const center = { lon: 0, lat: 0 }
  let nearest = Infinity
  for (const key of group) {
    center.lon += pins[key].lon / group.length
    center.lat += pins[key].lat / group.length
    for (const other of group.length > 1 ? group : keys)
      if (key !== other) nearest = Math.min(nearest, distance(pins[key], pins[other]))
  }
  // Widely spaced members can require an intermediate zoom before smaller pairs separate.
  let fit = maxZoom
  for (const key of group) {
    const dx = Math.abs(pins[key].lon - center.lon),
      dy = Math.abs(pins[key].lat - center.lat)
    fit = Math.min(
      fit,
      (size.width / 2 - 45) / (dx * scale(size, 1)),
      (size.height / 2 - 43) / (dy * scale(size, 1)),
    )
  }
  return bound(
    {
      ...center,
      zoom: Math.max(
        zoom,
        Math.min(fit, Math.max(group.length === 1 ? 4 : 2, 58 / (nearest * scale(size, 1)))),
      ),
    },
    size,
  )
}
export function clusters(cam: Camera, size: Size) {
  const remaining = new Set(keys)
  const groups: { members: Place[]; x: number; y: number }[] = []
  for (const place of keys) {
    if (!remaining.delete(place)) continue
    const members = [place]
    for (const key of members) {
      for (const other of remaining) {
        if (distance(pins[key], pins[other]) * scale(size, cam.zoom) < 44) {
          members.push(other)
          remaining.delete(other)
        }
      }
    }
    const p = members.map((key) => project(pins[key], cam, size))
    const x = p.reduce((a, b) => a + b.x, 0) / p.length,
      y = p.reduce((a, b) => a + b.y, 0) / p.length
    if (x >= 0 && y >= 0 && x <= size.width && y <= size.height) groups.push({ members, x, y })
  }
  return groups
}

export const compareRoute = (a: string, b: string) => 'earth/compare/' + a + '/' + b
