import { traces } from './recordings.mjs'
import { comparePair } from './analysis.mjs'

export { analyze } from './analysis.mjs'
export { traces }

export function compare(trace, reference = traces[0]) {
  return comparePair(trace, reference)
}
