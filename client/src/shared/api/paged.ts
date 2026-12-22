import type { Paged } from '../types'

export interface ListParams {
  page?: number
  limit?: number
  search?: string
  branch?: string
}

export interface PageResult<T> {
  rows: T[]
  total: number
  page: number
  pages: number
}

/** Also reads an unpaged response (rows and maybe `count`) as a single page */
export function toPage<K extends string, T>(response: Partial<Paged<K, T>> & Record<K, T[]>, key: K): PageResult<T> {
  const rows: T[] = response[key]
  return {
    rows,
    total: response.total ?? response.count ?? rows.length,
    page: response.page ?? 1,
    pages: response.pages ?? 1,
  }
}
