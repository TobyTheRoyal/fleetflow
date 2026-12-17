import { useEffect } from 'react'
export function useEntryTitle(title: string) {
  useEffect(() => {
    document.title = `FleetFlow · ${title}`
  }, [title])
}
