// @ts-check
// The sky between the solar phases, shared by the Solar Dial and the Sun Dial. A leaf module so that neither element
// imports the other's module for it.

import { SOLAR_PHASES, solarState } from './solar.js'

/**
 * The sky at any point along the dial, between the phases' held moments: elevation and the position through the day
 * or night are interpolated between the two neighbouring phases. A preview for drawing only; nothing is held.
 * @param {number} position 0 (solar midnight) to the last phase, fractional while dragging
 * @param {'simulated' | 'accurate'} [sky]
 * @returns {import('./solar.js').SolarState}
 */
export function solarScrub(position, sky = 'simulated') {
  // Positions run from 0 (solar midnight) to the number of phases, which is the next solar midnight: the track
  // covers the whole day, so the evening runs on through the night to midnight instead of stopping at twilight.
  const count = SOLAR_PHASES.length
  const p = Math.max(0, Math.min(count, position))
  const at = (/** @type {number} */ i) => solarState(new Date(), { sky, held: SOLAR_PHASES[i % count].code })
  // One continuous angle round the sky: 0 at sunrise, π at sunset, 2π at the next sunrise. Unwrapped so the dial
  // runs forward from solar midnight (1.5π) through sunrise (2π) and sunset (3π) to late evening twilight.
  const angle = (/** @type {import('./solar.js').SolarState} */ s) => {
    const a = s.daylight ? Math.PI * s.fraction : Math.PI + Math.PI * s.fraction
    return a < Math.PI * 1.5 ? a + 2 * Math.PI : a
  }
  const i = Math.min(count - 1, Math.floor(p))
  const j = i + 1
  const a = at(i)
  const b = at(j)
  const t = p - i
  // The next midnight is a full turn on from this one.
  const end = angle(b) + (j === count ? 2 * Math.PI : 0)
  const ang = angle(a) + (end - angle(a)) * t
  const turn = ((ang % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  const daylight = turn <= Math.PI + 1e-9
  const near = SOLAR_PHASES[Math.round(p) % count].code
  return {
    ...a,
    phase: /** @type {import('./solar.js').SolarPhase} */ (near),
    held: null,
    elevation: a.elevation + (b.elevation - a.elevation) * t,
    daylight,
    rising: turn >= Math.PI * 1.5 || turn < Math.PI * 0.5,
    fraction: daylight ? turn / Math.PI : (turn - Math.PI) / Math.PI
  }
}
