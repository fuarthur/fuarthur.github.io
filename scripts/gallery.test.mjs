import assert from 'node:assert/strict'
import { once } from 'node:events'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { serve } from '../serve.mjs'

const site = serve()
let browser
let origin

before(async () => {
  site.listen(0, '127.0.0.1')
  await once(site, 'listening')
  origin = 'http://127.0.0.1:' + site.address().port
  const executablePath = process.env.CHROMIUM_PATH
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' })
})

after(async () => {
  site.close()
  await browser?.close()
})

async function visit(t, lang, route, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
  const errors = []
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  page.setDefaultTimeout(10000)
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === origin) return route.continue()
    errors.push('Unexpected external request')
    return route.abort()
  })
  await page.goto(origin + '/?lang=' + lang + '#' + route)
  return page
}

const labs = [
  ['tracetide', 'Shorter wait', '缩短等待', '198 ms', '198 毫秒'],
  ['tilepress', 'Noise', '噪点图', '652 bytes', '652 字节'],
  ['rowsignal', 'Apply correction', '应用修正', 'Main Quad', '中心广场'],
  ['weektrace', 'Half each', '各占一半', 'Repeat', '沿用上周'],
  ['seatrelay', 'Simulate a lost reply', '模拟丢失回执', '#006', '#006'],
  ['pairmargin', 'How it works', '操作说明', 'History', '历史记录'],
  ['graph', 'Open shortcut', '开启捷径', '16', '16'],
  ['planner', 'Mark reading done', '标记阅读已完成', 'A kitten', '小猫'],
  ['topics', 'Huế', 'Huế', 'A city in Vietnam', '越南的一座城市'],
  ['search', 'Words', '关键词', 'Three', '三名'],
]

for (const lang of ['en', 'zh']) {
  test('Collect all ten stars in ' + lang, async t => {
    const zh = lang === 'zh'
    const page = await visit(t, lang, 'gallery', zh ? 390 : 1280, zh ? 844 : 800)
    for (const [id, english, chinese, answer, translated] of labs) {
      await page.locator('[data-key="play-' + id + '"]').click()
      const frame = page.frameLocator('iframe:not([inert])')
      await frame.locator('main[data-demo-ready]').waitFor()
      assert.equal(await frame.locator('html').getAttribute('lang'), zh ? 'zh-CN' : 'en', id)
      const launch = await page.locator('.launch-tab').getAttribute('href')
      assert.equal(launch, await page.locator('iframe').getAttribute('src'))
      assert.equal(new URL(launch, origin).searchParams.get('lang'), lang)
      await frame.getByText(zh ? chinese : english, { exact: true }).first().waitFor()
      await page.locator('.ask').click()
      await page.locator('[data-step="0"]').click()
      await frame.locator('[data-campus-hint]').waitFor()
      const choice = zh ? translated : answer
      await page.locator('.choices').getByRole('button', { name: choice, exact: true }).click()
      assert.equal(await page.locator('#answer.won b').innerText(), choice)
      await page.locator('.go-back').click()
      await page.locator('[data-project="' + id + '"] .arrival.earned').waitFor()
    }
    await page.reload()
    await page.locator('.album').waitFor()
    assert.equal(await page.locator('.arrival.earned').count(), 10)
  })
}

test('A link inside a demo does not trap Back in the frame', async t => {
  const page = await visit(t, 'en', 'gallery', 390, 800)
  const demo = page.locator('[data-key="play-weektrace"]')
  await demo.click()
  await page.frameLocator('iframe:not([inert])').locator('a[href="#method"]').click()
  await page.setViewportSize({ width: 850, height: 390 })
  await page.locator('.go-back').click()
  await page.locator('[data-key="play-weektrace"]:focus').waitFor()
  const visible = await demo.evaluate(el => {
    const { top, bottom } = el.getBoundingClientRect()
    const stage = document.querySelector('main').getBoundingClientRect()
    return top < stage.bottom && bottom > stage.top
  })
  assert.ok(visible)
})

test('The small-screen challenge shows feedback after a wrong answer', async t => {
  const page = await visit(t, 'en', 'demo/rowsignal', 320, 568)
  await page.locator('iframe:not([inert])').waitFor()
  await page.locator('.ask').click()
  await page.locator('[data-step="0"]').click()
  await page.getByRole('button', { name: 'Rec Center', exact: true }).click()
  const answer = page.locator('#answer')
  assert.match(await answer.innerText(), /try again/i)
  assert.ok(await answer.evaluate(el => {
    const rect = el.getBoundingClientRect()
    const bounds = el.closest('section').getBoundingClientRect()
    return rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1
  }))
})

test('Direct links explain how to start each demo without relying on scripts', async t => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  t.after(() => page.close())
  await page.goto(origin + '/exhibit/projects.html')
  const links = await page.locator('a[href$="?lang=zh"]').evaluateAll(nodes => nodes.map(a => a.href))
  assert.equal(links.length, 10)
  links.push(origin + '/exhibit/labs/weektrace/report.html?lang=zh')
  for (const url of links) {
    assert.equal(new URL(url).origin, origin)
    await page.goto(url)
    const message = await page.locator('noscript').allInnerTexts()
    assert.match(message.join(' '), /JavaScript.*[\u4e00-\u9fff]/s, new URL(url).pathname)
  }
})
