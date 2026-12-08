/**
 * What the Stoa pages say about the Storybook they frame: the release, its units and its stories.
 *
 * Nothing here is synced. The release and commit come from `stoa-lock.json`, the units from the vendored
 * `packages/stoa/units.json5`, the stories from the built Storybook's own `index.json`, and the sample themes from
 * `stoaThemes.json5`, so a `self:stoa:sync` changes every page that shows them (ADR-STOA-070).
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import JSON5 from 'json5'

const root = resolve(import.meta.dirname, '../../../..')
const read = (path: string) => readFileSync(resolve(root, path), 'utf-8')

interface Lock {
  release: string
  revision: string
  vendored: string
  storybook: { path: string }
}
interface IndexEntry {
  id: string
  type: 'story' | 'docs'
  title: string
  name: string
}

const lock = JSON.parse(read('stoa-lock.json')) as Lock
const { units } = JSON5.parse(read('packages/stoa/units.json5')) as {
  units: { id: string; status: string; summary: string; element?: string }[]
}
const { themes } = JSON5.parse(read('apps/site/src/_data/stoaThemes.json5')) as {
  themes: { id: string; name: string; description: string; detail: string }[]
}
const { entries } = JSON.parse(read('apps/site/vendor/stoa-storybook/index.json')) as {
  entries: Record<string, IndexEntry>
}

export interface Story {
  id: string
  group: string
  component: string
  name: string
  title: string
}

const stories: Story[] = Object.values(entries)
  .filter((entry) => entry.type === 'story')
  .map((entry) => {
    const [group, ...rest] = entry.title.split('/')
    const component = rest.join('/') || group
    return { id: entry.id, group, component, name: entry.name, title: `${component}: ${entry.name}` }
  })

const components: { group: string; component: string; stories: string[] }[] = []
for (const story of stories) {
  const last = components.at(-1)
  if (last && last.group === story.group && last.component === story.component) last.stories.push(story.name)
  else components.push({ group: story.group, component: story.component, stories: [story.name] })
}

export default {
  version: lock.release,
  commit: lock.revision,
  vendored: lock.vendored,
  units,
  stories,
  components,
  themes
}
