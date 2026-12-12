// The header's Appearance Switch: Stoa's Theme Engine reads the stored choice, sets data-appearance on <html> and keeps
// the switch's chosen option marked. The inline pre-paint script in the head has already applied the choice before paint.
// Progressive enhancement: without script the page follows the operating system and the switch is not shown.

import { defineStoaAppearanceSwitch } from '/assets/stoa/theme-engine/element.js'
import { initStoaTheme } from '/assets/stoa/theme-engine/engine.js'

initStoaTheme()
defineStoaAppearanceSwitch()
