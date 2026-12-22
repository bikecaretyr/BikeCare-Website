import * as Dialog from '@radix-ui/react-dialog'
import { Moon, Search, Sun, UserRound, type LucideIcon } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '@/shared/theme'
import type { Navigation } from '../../navigation'

interface Command {
  label: string
  group: string
  icon: LucideIcon
  run: () => void
}

function useCommands(navigation: Navigation, query: string) {
  const navigate = useNavigate()
  const { theme, toggle } = useTheme()
  const open = (path: string) => () => navigate(path)

  const commands: Command[] = [
    ...navigation.sections.flatMap(section =>
      section.items.map(item => ({
        label: item.title ?? item.label,
        group: section.label,
        icon: item.icon,
        run: open(item.path),
      }))
    ),
    { label: navigation.profile.title, group: 'Account', icon: UserRound, run: open(navigation.profile.path) },
    {
      label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`,
      group: 'Account',
      icon: theme === 'dark' ? Sun : Moon,
      run: toggle,
    },
  ]
  const text = query.trim().toLowerCase()
  return commands.filter(c => `${c.group} ${c.label}`.toLowerCase().includes(text))
}

/** Jump to any page by typing part of its name */
function Results({ navigation, onDone }: { navigation: Navigation; onDone: () => void }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const commands = useCommands(navigation, query)

  const run = (command?: Command) => {
    if (!command) return
    command.run()
    onDone()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') return run(commands[index])
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const step = event.key === 'ArrowDown' ? 1 : -1
    if (commands.length) setIndex((index + step + commands.length) % commands.length)
  }

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Search size={18} aria-hidden className="text-subtle" />
        <input
          className="h-14 w-full bg-transparent text-base outline-none placeholder:text-subtle"
          placeholder="Where to?"
          role="combobox"
          aria-expanded
          aria-controls="command-list"
          aria-activedescendant={commands[index] ? `command-${index}` : undefined}
          aria-label="Search pages"
          value={query}
          onChange={e => {
            setQuery(e.target.value)
            setIndex(0)
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <ul id="command-list" role="listbox" className="max-h-80 overflow-y-auto p-2">
        {commands.map((command, i) => (
          <li
            key={`${command.group}-${command.label}`}
            id={`command-${i}`}
            role="option"
            aria-selected={i === index}
            ref={i === index ? node => node?.scrollIntoView?.({ block: 'nearest' }) : undefined}
            onMouseMove={() => setIndex(i)}
            onClick={() => run(command)}
            className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm ${i === index ? 'bg-brand/15 text-brand-ink' : ''}`}
          >
            <command.icon size={17} aria-hidden />
            <span className="flex-1">{command.label}</span>
            <span className="text-xs text-subtle">{command.group}</span>
          </li>
        ))}
        {!commands.length && <li className="px-3 py-6 text-center text-sm text-subtle">No matching page</li>}
      </ul>
    </>
  )
}

export function CommandPalette(props: {
  navigation: Navigation
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog.Root open={props.open} onOpenChange={props.onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 animate-fade-in bg-black/60 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-4 top-[12dvh] z-50 mx-auto max-w-lg animate-rise-in overflow-hidden rounded-2xl border border-border bg-surface text-fg shadow-pop outline-none"
        >
          <Dialog.Title className="sr-only">Search pages</Dialog.Title>
          <Results navigation={props.navigation} onDone={() => props.onOpenChange(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
