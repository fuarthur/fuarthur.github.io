import guides from '../data/guides.js'

export function hintBar(host, id, lang, t) {
  const steps = guides[id]
  const label = t('Locate', '定位')
  host.innerHTML = `<span>${label}</span>${steps
    .map(
      (step, i) =>
        `<button type="button" data-step="${i}" title="${step[lang]}" aria-label="${label} ${i + 1} · ${step[lang]}" aria-pressed="false">${i + 1}</button>`
    )
    .join('')}<span class="hint-text" role="status"></span>`
  const output = host.querySelector('.hint-text')
  const buttons = Array.from(host.querySelectorAll('button'))
  let doc, marked
  function clear() {
    marked?.removeAttribute('data-campus-hint')
    marked = null
    output.textContent = ''
    for (const button of buttons) button.setAttribute('aria-pressed', 'false')
  }
  function start(child) {
    doc = child
    const link = doc.createElement('link')
    link.rel = 'stylesheet'
    link.href = '/exhibit/styles/marker.css'
    doc.head.append(link)
    host.hidden = false
  }
  host.onclick = (event) => {
    const button = event.target.closest('[data-step]')
    if (!button || !doc) return
    const index = Number(button.dataset.step)
    const step = steps[index]
    clear()
    const dialog = doc.querySelector('dialog[open]')
    let target
    try {
      target = doc.querySelector(step.target)
    } catch {
      output.textContent = t('Follow the text above.', '请参照上方提示。')
      return
    }
    if (dialog && !dialog.contains(target)) {
      output.textContent = t('Close the popup first.', '请先关闭弹窗。')
      return
    }
    if (!target?.getClientRects().length || target.matches(':disabled')) {
      output.textContent = t('Try another step.', '请先试试其他步骤。')
      return
    }
    marked = target
    target.setAttribute('data-campus-hint', '')
    button.setAttribute('aria-pressed', 'true')
    target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
    output.textContent = step[lang]
    if (event.detail === 0) {
      const control = target.closest('button,select,a,label')
      if (control?.localName === 'label') control.control?.focus({ preventScroll: true })
      else control?.focus({ preventScroll: true })
    }
  }
  return { start, clear }
}
