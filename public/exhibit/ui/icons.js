const icons = {
  gallery:'M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z',
  play:'M3 1h2v1h2v1h2v1h2v1h2v1h2v4h-2v1h-2v1H9v1H7v1H5v1H3z',
  pause:'M3 2h4v12H3zM9 2h4v12H9z',
  arrow:'M1 7h10V6H9V4H7V2h3v2h2v2h2v1h2v2h-2v1h-2v2h-2v2H7v-2h2v-2h2V9H1z',
  out:'M5 1h10v10h-2V5h-2v2H9v2H7v2H5v2H3v2H1v-3h2v-2h2V8h2V6h2V4h2V3H5z',
  download:'M7 0h2v7h2V5h2v3h-2v2H9v2H7v-2H5V8H3V5h2v2h2zM1 12h2v2h10v-2h2v4H1z',
  sound:'M6 3h3V2h3V1h3v11h-1v1h-3v-1h-1v-2h1V9h2V5h-3v1H8v8H7v1H3v-1H2v-2h1v-1h3z',
  mute:'M1 5h3V4h1V3h2V2h1v12H7v-1H5v-1H4v-1H1zM10 5h2v2h2V5h2v2h-1v2h1v2h-2V9h-2v2h-2V9h1V7h-1z',
  help:'M4 1h8v1h2v5h-2v1h-2v1H9v2H6V8h1V7h2V6h2V4h-1V3H6v1H5v1H2V2h2zM6 13h3v3H6z',
  check:'M1 7h2v2h2v2h1V9h2V7h2V5h2V3h3v3h-2v2h-2v2H9v2H7v2H4v-2H2v-2H1z',
  close:'M2 2h3v2h2v2h2V4h2V2h3v3h-2v2h-2v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z',
  map:'M1 3h2V2h3v1h3v1h2V3h2V2h2v11h-2v1h-2v1H9v-1H6v-1H4v1H2v1H1zM3 5v6h2V4H4v1zm4 0v6h1v1h1V6H8V5zm4 1v6h1v-1h1V5h-1v1z',
  star:'M7 0h2v3h1v2h1v1h2v1h3v2h-3v1h-2v1h-1v2H9v3H7v-3H6v-2H5v-1H3V9H0V7h3V6h2V5h1V3h1z',
  badge:'M7 0h2v2h1v2h1v1h5v2h-1v1h-1v1h-1v1h-1v2h1v3h-2v-1H9v-1H7v1H5v1H3v-3h1v-2H3V9H2V8H1V7H0V5h5V4h1V2h1z',
  lock:'M5 1h6v1h1v1h1v4h2v8H1V7h2V3h1V2h1zm0 6h6V4h-1V3H6v1H5zm2 2v4h2V9z',
  moon:'M6 1h4v1H8v2H7v4h1v2h2v1h4v-1h1v2h-2v2h-2v1H5v-1H3v-2H1V5h1V4h1V3h1V2h2z',
  stick:'M6 1h4v1h1v4h-1v1H9v3h4v1h2v4H1v-4h2v-1h4V7H6V6H5V2h1zM3 12v1h2v-1z',
  mail:'M0 2h16v12H0zm2 2v1h2v1h2v1h4V6h2V5h2V4zm0 3v5h12V7h-2v1h-2v1H6V8H4V7z',
  code:'M4 3h2v2H5v1H4v1H3v2h1v1h1v1h1v2H4v-1H3v-1H2v-1H1V9H0V7h1V6h1V5h1V4h1zM10 3h2v1h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1v1h-2v-2h1v-1h1V9h1V7h-1V6h-1V5h-1zM8 1h2v4H9v5H8v5H6v-5h1V5h1z',
  search:'M3 1h7v1h1v1h1v7h-1v1h2v1h1v1h1v3h-2v-1h-1v-1h-1v-1h-1v-2H9v1H3v-1H2v-1H1V3h1V2h1zm1 2v1H3v5h1v1h5V9h1V4H9V3z',
  copy:'M1 0h10v2H3v10H1zM5 4h10v12H5zm2 2v8h6V6z',
  list:'M1 2h2v2H1zM5 2h10v2H5zM1 7h2v2H1zM5 7h10v2H5zM1 12h2v2H1zM5 12h10v2H5z'
}

export function icon(id){
  const path=icons[id==='back'?'arrow':id]
  if(!path)throw Error('Unknown icon '+id)
  return `<svg class="ico ico-${id}" aria-hidden="true" focusable="false" viewBox="0 0 16 16" fill="currentColor" fill-rule="evenodd"><path d="${path}"/></svg>`
}

export const lettering = {
  Sky: 'M1 0h7v2H2v2h5v1h1v4H7v1H0V8h6V6H1V5H0V1h1Z M10 0h2v5h1V4h1V3h3v1h-1v1h-1v1h-1v1h1v1h1v1h1v1h-3V9h-1V8h-1v2h-2Z M18 3h2v5h3V3h2v9h-1v1h-6v-2h5v-1h-4V9h-1Z',
  Campus:
    'M1 0h7v2H2v6h6v2H1V9H0V1h1Z M10 3h6v1h1v6h-7V9H9V6h1V5h5V4h-5ZM11 7v1h4V7Z M19 3h10v1h1v6h-2V5h-2v5h-3V5h-2v5h-2Z M32 3h7v1h1v5h-1v1h-5v3h-2Z M34 5v3h4V5Z M42 3h2v5h4V3h2v7h-2V9h-1v1h-4V9h-1Z M53 3h6v2h-5v1h4v1h1v2h-1v1h-6V8h5V7h-4V6h-1V4h1Z',
}
