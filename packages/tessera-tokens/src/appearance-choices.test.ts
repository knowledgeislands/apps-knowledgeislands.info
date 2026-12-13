import { expect, test } from 'bun:test'
import { appearanceChoices } from './tokens.ts'

test('Solar is off by default: System, Light and Dark only', () => {
  expect(appearanceChoices().map((c) => c.label)).toEqual(['System', 'Light', 'Dark'])
  expect(appearanceChoices({ solar: false }).map((c) => c.value)).toEqual(['system', 'light', 'dark'])
})

test('a surface that opts in gets Solar as the fourth choice', () => {
  expect(appearanceChoices({ solar: true })).toEqual([
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'solar', label: 'Solar' }
  ])
})

test('a palette that fixes the appearance offers that value alone, never Solar', () => {
  expect(appearanceChoices({ solar: true, supported: ['dark'] })).toEqual([{ value: 'dark', label: 'Dark' }])
  expect(appearanceChoices({ solar: true, supported: ['light'] })).toEqual([{ value: 'light', label: 'Light' }])
})
