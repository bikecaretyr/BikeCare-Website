import { http, qs } from '@/shared/api/http'
import { toPage, type ListParams } from '@/shared/api/paged'
import type { CreditRow, Paged } from '@/shared/types'

export interface CreditSummary {
  outstanding: number
  count: number
}

export const listCredits = (params: ListParams = {}) =>
  http
    .get<Paged<'credits', CreditRow> & { summary: CreditSummary }>(`/credits${qs(params)}`)
    .then(d => ({ ...toPage(d, 'credits'), summary: d.summary }))
