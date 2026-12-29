export const zh = new URLSearchParams(location.search).get('lang') === 'zh'
export const t = (english, chinese) => (zh ? chinese : english)

function localize(root) {
  for (const el of root.querySelectorAll('[data-zh]')) el.textContent = el.dataset.zh
  for (const attr of ['label', 'title', 'placeholder', 'alt', 'content']) {
    const key = 'data-zh-' + attr
    for (const el of root.querySelectorAll('[' + key + ']')) {
      el.setAttribute(attr === 'label' ? 'aria-label' : attr, el.getAttribute(key))
    }
  }
  for (const template of root.querySelectorAll('template')) localize(template.content)
}

if (zh) {
  document.documentElement.lang = 'zh-CN'
  localize(document)
}
