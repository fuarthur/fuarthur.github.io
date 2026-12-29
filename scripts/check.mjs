import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { projects, destination, routeOf } from '../public/exhibit/ui/flight.js'

const root = 'public'
const directory = readFileSync('public/exhibit/projects.html', 'utf8')
const expected = JSON.parse(readFileSync('scripts/files.json', 'utf8'))
const seen = {}
const privateFile = /(?:^|\/)\.env(?:\.|$)|\.(?:pdf|docx?|pages|rtf|vcf|pem|key|zip|tar|tgz|gz|bundle)$/i
const privateReferences = /linkedin\.|github\.io|github\.com|[\/#]resume\b|résumé|简历|\.pdf\b|\/Users\//i
const contact = /\b(?:mailto|tel|sms):|[\w.+%-]@[\w.-]+\.[a-z]{2,}\b/i
const identity = /\b(?:name|property)\s*=\s*["']?(?:author|article:author|og:url|og:image|twitter:creator|twitter:site)\b/i
const thirdParty = /https?:\/\/(?!www\.w3\.org\/)/i
const notice = /(?:^|[/-])(?:OFL|LICENSE|AUTHORS|MIT|credits)\.txt$/i

if (existsSync('.git')) {
  const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0')
  assert.ok(!tracked.some(path => privateFile.test(path)), 'Remove private files or archives from the Git index')
}

for (const item of readdirSync(root, { recursive: true, withFileTypes: true })) {
  const file = join(item.parentPath, item.name)
  const path = relative(root, file).replaceAll('\\', '/')
  assert.ok(!item.isSymbolicLink() && !item.name.startsWith('.'), path)
  if (item.isDirectory()) continue
  assert.ok(!privateFile.test(path), 'Private document or archive in public directory')
  assert.ok(item.isFile() && Object.hasOwn(expected, path), path)
  const bytes = readFileSync(file)
  assert.ok(bytes.length, path)
  const header = bytes.toString('latin1', 0, 5)
  assert.ok(header !== '%PDF-' && !header.startsWith('PK\x03\x04'), 'Unexpected PDF or ZIP content')
  seen[path] = createHash('sha256').update(bytes).digest('hex')
  if (notice.test(path) || /\.(?:ico|mp3|png|wasm|webp|woff2)$/i.test(path)) continue
  const text = bytes.toString()
  assert.ok(!contact.test(text) && !identity.test(text), path)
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
    const link = destination(project.id, locale)
    const [example, query] = link.split('?')
    assert.equal(query, 'lang=' + locale)
    assert.ok(directory.includes('href="' + link + '"'), 'Missing direct link for ' + project.id + ' ' + locale)
    assert.match(example, /^\/exhibit\/(labs|play)\/[a-z]+\/$/)
    assert.ok(seen[example.slice(1) + 'index.html'])
    assert.ok(project[locale].hook && project[locale].summary && project[locale].limit)
    assert.equal(routeOf('#demo/' + project.id).id, project.id)
  }
}
console.log('Verified the complete static file list, language variants and all ten local demos.')
