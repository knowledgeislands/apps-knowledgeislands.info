// @ts-check
// The two types a site's source registers share. The Page Foot and the Calendar
// both take them, and neither package may import the other, so the one definition
// lives here in base and each package imports it for its types only. Types only:
// this module exports nothing.

/**
 * @typedef {object} SourceRef
 * @property {string} source  The site's own source id.
 * @property {string} [at]    Where in the source, e.g. a row or a section.
 */

/**
 * @typedef {object} ResolvedSource
 * @property {string} title
 * @property {string} [url]
 * @property {string} [asOf]  The date the source speaks for.
 */

export {}
