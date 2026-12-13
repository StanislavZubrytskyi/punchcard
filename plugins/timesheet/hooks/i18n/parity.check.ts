// Compile-time proof that dictionaries cannot drift: tsc fails if any line
// marked @ts-expect-error below stops being an error. Imported by nothing.

import { en } from './en'
import type { Messages } from './types'

const { durM: _dropped, ...missingOne } = en
// @ts-expect-error a dictionary missing a key is refused
export const missing: Messages = { ...missingOne }

// @ts-expect-error a dictionary with a key uk.ts does not have is refused
export const extra: Messages = { ...en, notInUk: 'x' }

// @ts-expect-error a plural without `other` is refused
export const noOther: Messages = { ...en, records: { one: '{n} record' } }

// @ts-expect-error a string where uk.ts has a list is refused
export const wrongShape: Messages = { ...en, monthsNom: 'January' }
