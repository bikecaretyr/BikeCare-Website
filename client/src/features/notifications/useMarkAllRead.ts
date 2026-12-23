import { useQueryClient } from '@tanstack/react-query'
import { useSave } from '@/shared/api/useSave'
import type { Summary } from '@/shared/types'
import { markAllRead } from './api'

const SUMMARY_KEY = ['notifications', 'summary']

const allRead = (summary: Summary): Summary => ({
  ...summary,
  unreadCount: 0,
  notifications: summary.notifications.map(n => ({ ...n, isRead: true })),
})

/** Shows everything as read at once, and puts it back if the server refuses */
export function useMarkAllRead() {
  const queryClient = useQueryClient()

  return useSave({
    mutationFn: markAllRead,
    onMutate: async () => {
      // A poll already in flight would bring the unread count back
      await queryClient.cancelQueries({ queryKey: SUMMARY_KEY })
      const previous = queryClient.getQueryData<Summary>(SUMMARY_KEY)
      if (previous) queryClient.setQueryData(SUMMARY_KEY, allRead(previous))
      return { previous }
    },
    onError: (_error, _input, context) => queryClient.setQueryData(SUMMARY_KEY, context?.previous),
    // Not awaited: the button need not wait for the refresh
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })
}
