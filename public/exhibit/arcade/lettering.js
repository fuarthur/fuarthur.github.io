const letters = `
<path d="M8 112V26Q8 12 24 12H66Q116 12 116 52Q116 94 67 93H52V111Q52 124 37 124H22Q8 124 8 112ZM52 43V64H63Q76 65 76 53Q76 43 64 43Z"/>
<path id="arc-r" transform="translate(4)" d="M125 111V54Q125 42 138 42H149Q160 42 160 53V58Q168 39 186 39Q198 39 198 51V61Q198 73 184 73Q163 73 163 93V111Q163 124 150 124H138Q125 124 125 111Z"/>
<path transform="translate(9)" d="M206 111V54Q206 42 219 42H232Q244 42 244 54V111Q244 124 232 124H219Q206 124 206 111Z"/>
<ellipse cx="234" cy="21" rx="20" ry="14"/>
<path transform="translate(14)" d="M252 110V103Q252 96 262 89L290 67H267Q255 67 255 55V53Q255 42 267 42H323Q335 42 335 53V61Q335 68 327 75L296 98H323Q335 98 335 110V112Q335 124 323 124H265Q252 124 252 110Z"/>
<path transform="translate(20)" d="M342 83Q342 39 391 39Q437 39 437 77Q437 91 425 91H378Q380 104 397 104Q405 104 420 99Q430 95 432 108Q434 119 421 123Q405 128 389 127Q342 127 342 83ZM378 75H403Q403 61 391 61Q379 61 378 75Z"/>
<path d="M12 212Q12 169 51 169Q68 169 77 182Q77 171 89 171H101Q113 171 113 184V239Q113 282 58 282Q41 282 28 278Q17 275 20 263Q22 251 32 254Q43 257 55 257Q77 257 77 241Q71 250 50 250Q12 250 12 212ZM49 209Q49 222 62 222Q76 222 76 209Q76 196 62 196Q49 196 49 209Z"/>
<use href="#arc-r" x="-2" y="129"/>
<path transform="translate(11)" d="M201 212Q201 168 239 168Q256 168 265 182Q266 171 278 171H290Q302 171 302 183V240Q302 253 290 253H278Q266 253 266 242Q256 255 239 255Q201 255 201 212ZM238 212Q238 226 251 226Q265 226 265 212Q265 197 251 197Q238 197 238 212Z"/>
<path transform="translate(15)" d="M312 241V157Q312 143 325 143H339Q352 143 352 157V181Q361 168 379 168Q414 168 414 212Q414 255 378 255Q358 255 350 242Q349 253 338 253H325Q312 253 312 241ZM351 212Q351 226 365 226Q377 226 377 212Q377 197 365 197Q351 197 351 212Z"/>`

const chinese = `
<g stroke-width="15">
  <path d="M14 57H53M35 26V137L20 134M13 99L53 80M125 25L72 42V86Q70 120 57 134M96 40V135M121 32Q116 101 139 135"/>
  <path d="M172 42H212M193 45V109M168 116L211 101M224 28H306M268 31L260 57M233 113V57H298V111M265 82V97Q265 123 222 138M281 118L305 136"/>
  <path d="M347 136V30H439V136M356 64H429M356 98H429M356 130H429"/>
</g>`

const comet = `
<g stroke="#222044" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M163 23Q88 19 13 91Q94 48 179 71Z" fill="#fc603e"/>
  <path d="M162 45Q71 47 29 121Q105 72 173 92Z" fill="#ffcc3e"/>
  <path d="M158 68Q91 67 69 122Q120 96 161 110Z" fill="#62d8c9"/>
  <path d="M170 26C188 1 199 4 202 32L205 44Q247 49 218 71L206 79C211 119 197 128 172 101L165 96C122 115 117 99 137 71C105 27 133 36 157 40Z" fill="#222044" transform="translate(2 5)"/>
  <path d="M170 26C188 1 199 4 202 32L205 44Q247 49 218 71L206 79C211 119 197 128 172 101L165 96C122 115 117 99 137 71C105 27 133 36 157 40Z" fill="#ffcc3e"/>
  <path d="M169 57 168 63M190 62 189 68M168 74Q175 84 184 78"/>
  <path d="M155 65 152 65M201 74 198 74" stroke="#f65a3b"/>
  <path d="M227 25 238 16M242 40 253 37M213 15 217 4M85 18V38M76 28H94M234 85 228 105M220 92 240 98"/>
</g>`

export function lettering(zh) {
  const word = zh
    ? `<g fill="none">
        <use href="#arc-word" stroke="#ff683b" transform="translate(5 8)"/>
        <use href="#arc-word" stroke="#222044"/>
      </g>`
    : `<use href="#arc-word" fill="#222044" stroke="#222044" stroke-width="9" transform="translate(4 6)"/>
       <use href="#arc-word" fill="#ff683b" stroke="#ff683b" stroke-width="3.5" transform="translate(4 6)"/>
       <use href="#arc-word" fill="#222044" stroke="#222044" stroke-width="2.8"/>`
  return `<svg class="arc-wordmark" viewBox="${zh ? '0 0 472 221' : '0 0 566 298'}" aria-hidden="true">
    <defs>
      <g id="arc-word" stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd">${zh ? chinese : letters}</g>
    </defs>
    <g transform="translate(6 2) skewX(-2)">${word}</g>
    <g transform="${zh ? 'translate(242 155) scale(.73 .51)' : 'translate(401 117) scale(.64 .67)'}">${comet}</g>
  </svg>`
}
