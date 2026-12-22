import { http, qs } from '@/shared/api/http'

export interface Shelf {
  _id: string
  name: string
  /** How many parts are on it */
  parts: number
}

export const listShelves = (branch: string) =>
  http.get<{ shelves: Shelf[] }>(`/shelves${qs({ branch })}`).then(d => d.shelves)

/** Also moves the parts on it to the new name */
export const renameShelf = (id: string, name: string) => http.patch<{ message: string }>(`/shelves/${id}`, { name })

/** The parts on it stay, without a shelf */
export const removeShelf = (id: string) => http.del<{ message: string }>(`/shelves/${id}`)
