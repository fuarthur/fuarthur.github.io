import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { projects, destination, routeOf } from '../public/exhibit/ui/flight.js'

const root = 'public'
const expected = JSON.parse(readFileSync('scripts/files.json', 'utf8'))
const seen = {}
const privateReferences = /mailto:|tel:\+|linkedin\.|github\.io|github\.com|[\/#]resume\b|résumé|简历|\.pdf\b|property=["']og:(?:url|image)|name=["']author|\/Users\//i
const thirdParty = /https?:\/\/(?!www\.w3\.org\/)/i

for (const item of readdirSync(root, { recursive: true, withFileTypes: true })) {
  const file = join(item.parentPath, item.name)
  const path = relative(root, file)
  assert.ok(!item.isSymbolicLink() && !item.name.startsWith('.'), path)
  if (item.isDirectory()) continue
  assert.ok(item.isFile() && Object.hasOwn(expected, path), path)
  const bytes = readFileSync(file)
  assert.ok(bytes.length, path)
  seen[path] = createHash('sha256').update(bytes).digest('hex')
  if (!/\.(?:html|m?js|css|json|svg|csv|sql)$/.test(path)) continue
  const text = bytes.toString()
  assert.ok(!privateReferences.test(text) && !thirdParty.test(text), path)
  if (path.endsWith('.html')) {
    assert.match(text, /<meta name="robots" content="noindex,nofollow,noarchive,nosnippet,noimageindex">/)
    assert.match(text, /<meta name="referrer" content="no-referrer">/)
  }
}
assert.deepEqual(seen, expected)

assert.equal(new Set(projects.map(p => p.id)).size, 10)
assert.equal(projects.length, 10)
assert.equal(routeOf('#unknown').page, 'map')
assert.equal(routeOf('#gallery').page, 'gallery')
for (const project of projects) {
  for (const locale of ['en', 'zh']) {
    const example = destination(project.id, locale).split('?')[0]
    assert.match(example, /^\/exhibit\/(labs|play)\/[a-z]+\/$/)
    assert.ok(seen[example.slice(1) + 'index.html'])
    assert.ok(project[locale].hook && project[locale].summary && project[locale].limit)
    assert.equal(routeOf('#demo/' + project.id).id, project.id)
  }
}
console.log('Verified the complete static file list, language variants and all ten local demos.')
