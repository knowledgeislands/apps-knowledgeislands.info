// Progressive enhancement only: every page reads and navigates fully without this file.
;(() => {
  // The compact menu is a <details>, so it already opens and closes without script. Close it on
  // Escape, returning focus to its summary, and when one of its links is followed.
  const menu = document.querySelector('.nav-menu')
  if (menu instanceof HTMLDetailsElement) {
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false
        menu.querySelector('summary')?.focus()
      }
    })
    menu.addEventListener('click', (event) => {
      if (event.target instanceof HTMLAnchorElement) menu.open = false
    })
  }

  // Dark toggle (GDR-KI-DESIGN-025). The page follows the OS until a visitor presses the toggle; a choice
  // is stored in this browser only, and the inline script in the head applies it before paint. Choosing the
  // scheme the OS already shows clears the choice, so the page goes back to following the system.
  const toggle = document.querySelector('.theme-toggle')
  if (toggle instanceof HTMLButtonElement) {
    const root = document.documentElement
    const osDark = window.matchMedia('(prefers-color-scheme: dark)')
    const remember = (theme) => {
      try {
        if (theme) localStorage.setItem('ki-theme', theme)
        else localStorage.removeItem('ki-theme')
      } catch {
        // Storage refused (private mode, blocked site data): the choice lasts for this page only.
      }
    }
    const showsDark = () => {
      const forced = root.getAttribute('data-appearance')
      return forced === 'dark' || (forced !== 'light' && osDark.matches)
    }
    const render = () => toggle.setAttribute('aria-pressed', String(showsDark()))
    toggle.addEventListener('click', () => {
      const dark = !showsDark()
      if (dark === osDark.matches) {
        root.removeAttribute('data-appearance')
        remember(null)
      } else {
        const theme = dark ? 'dark' : 'light'
        root.setAttribute('data-appearance', theme)
        remember(theme)
      }
      render()
    })
    osDark.addEventListener('change', render)
    render()
    toggle.hidden = false
  }

  // Live Stoa stories (the stoaStory and stoaThemes shortcodes), frames of the vendored Storybook. Each frame starts
  // in this page's light or dark, following the toggle and the system, by Storybook's `globals=appearance:<appearance>`; a
  // choice the reader makes inside a frame still wins there. The frame is the same origin, so its height is read
  // from its own content and followed as the story changes, and the story is never cut off or framed in empty space.
  const stories = [...document.querySelectorAll('iframe[data-stoa-story]')]
  const workbenchLinks = [...document.querySelectorAll('a[data-stoa-workbench]')]
  if (stories.length || workbenchLinks.length) {
    const root = document.documentElement
    const osDark = window.matchMedia('(prefers-color-scheme: dark)')
    const scheme = () => {
      const forced = root.getAttribute('data-appearance')
      return forced === 'dark' || (forced !== 'light' && osDark.matches) ? 'dark' : 'light'
    }
    // Storybook reads `globals=theme:<id>;appearance:<appearance>` from the URL of a frame and of the workbench alike, so a frame
    // is re-pointed, and a link to the workbench carries the same choice, by rewriting that one parameter.
    const withGlobals = (href, choice) => {
      const url = new URL(href, location.href)
      const globals = (url.searchParams.get('globals') ?? '')
        .split(';')
        .filter((pair) => pair && !pair.startsWith('theme:') && !pair.startsWith('appearance:'))
      if (choice.theme) globals.push(`theme:${choice.theme}`)
      globals.push(`appearance:${choice.mode}`)
      url.searchParams.set('globals', globals.join(';'))
      return url.href
    }
    const themeOf = (frame) =>
      new URL(frame.getAttribute('src') ?? '', location.href).searchParams
        .get('globals')
        ?.split(';')
        .find((pair) => pair.startsWith('theme:'))
        ?.slice(6) ?? ''
    // A frame is pinned to light or dark once its reader presses one of the caption's mode buttons; until then it
    // follows this page.
    const modeOf = (frame) => (frame.dataset.stoaPinned ? frame.dataset.stoaPinned : scheme())
    const figureOf = (frame) => frame.closest('figure')
    const label = (frame) => {
      const select = figureOf(frame)?.querySelector('select[data-stoa-theme]')
      const theme = select?.value ? (select.selectedOptions[0]?.textContent ?? '') : ''
      const base = frame.dataset.stoaTitle ?? frame.title
      return `${base}, ${theme ? `${theme} theme, ` : ''}${modeOf(frame)} mode`
    }
    const show = (frame) => {
      const figure = figureOf(frame)
      const mode = modeOf(frame)
      const theme = themeOf(frame)
      for (const button of figure?.querySelectorAll('button[data-stoa-mode]') ?? [])
        button.setAttribute(
          'aria-pressed',
          String((button.dataset.stoaMode || '') === (frame.dataset.stoaPinned ?? ''))
        )
      const link = figure?.querySelector('a[data-stoa-workbench]')
      if (link) link.href = withGlobals(link.getAttribute('href') ?? '', { theme, mode })
    }
    const point = (frame) => {
      const next = withGlobals(frame.getAttribute('src') ?? '', { theme: themeOf(frame), mode: modeOf(frame) })
      if (next !== new URL(frame.getAttribute('src') ?? '', location.href).href) frame.setAttribute('src', next)
      frame.title = label(frame)
      show(frame)
    }
    const pointAll = () => {
      for (const frame of stories) point(frame)
      for (const link of workbenchLinks)
        if (!link.closest('figure'))
          link.href = withGlobals(link.getAttribute('href') ?? '', { theme: '', mode: scheme() })
    }
    const fit = (frame) => {
      const body = frame.contentDocument?.body
      if (body)
        frame.style.height = `${Math.min(Math.max(Math.ceil(body.getBoundingClientRect().height), 160), 2400)}px`
    }
    const observers = new WeakMap()
    for (const frame of stories) {
      frame.addEventListener('load', () => {
        const body = frame.contentDocument?.body
        if (!body) return
        fit(frame)
        observers.get(frame)?.disconnect()
        const observer = new ResizeObserver(() => fit(frame))
        observer.observe(body)
        observers.set(frame, observer)
      })
      const figure = figureOf(frame)
      const controls = figure?.querySelector('[data-stoa-controls]')
      if (!controls) continue
      controls.hidden = false
      controls.querySelector('select[data-stoa-theme]')?.addEventListener('change', (event) => {
        const url = new URL(frame.getAttribute('src') ?? '', location.href)
        const value = event.target.value
        const globals = (url.searchParams.get('globals') ?? '')
          .split(';')
          .filter((pair) => pair && !pair.startsWith('theme:'))
        if (value) globals.push(`theme:${value}`)
        url.searchParams.set('globals', globals.join(';'))
        frame.setAttribute('src', url.href)
        point(frame)
      })
      for (const button of controls.querySelectorAll('button[data-stoa-mode]'))
        button.addEventListener('click', () => {
          if (button.dataset.stoaMode) frame.dataset.stoaPinned = button.dataset.stoaMode
          else delete frame.dataset.stoaPinned
          point(frame)
        })
    }
    new MutationObserver(pointAll).observe(root, { attributes: true, attributeFilter: ['data-appearance'] })
    osDark.addEventListener('change', pointAll)
    pointAll()
  }

  // Field Guide: filter the symbol groups by category. Without script the filter row is hidden and
  // every group shows.
  const filters = document.querySelector('.guide-filters')
  if (filters) {
    filters.hidden = false
    const chips = filters.querySelectorAll('.chip[data-filter]')
    const groups = document.querySelectorAll('.guide-section[data-category]')
    for (const chip of chips) {
      chip.addEventListener('click', () => {
        const want = chip.getAttribute('data-filter')
        for (const other of chips) other.setAttribute('aria-pressed', String(other === chip))
        for (const group of groups) {
          group.hidden = want !== 'all' && group.getAttribute('data-category') !== want
        }
      })
    }
  }
})()
