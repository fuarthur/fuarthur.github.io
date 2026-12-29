const ink = '#222044'

export const slots = [
  ['tracetide', 'cloud', '#99ddff', '#458ae3', 172, 295, -12],
  ['pairmargin', 'bunny', '#ffabcc', '#df6292', 292, 297, 7],
  ['topics', 'frog', '#a1ef86', '#53b869', 408, 293, 10],
  ['graph', 'ghost', '#d1afff', '#926ace', 151, 360, -11],
  ['weektrace', 'duck', '#ffdf58', '#ee943b', 245, 361, 13],
  ['search', 'bear', '#efb583', '#ba6b53', 346, 363, -10],
  ['planner', 'strawberry', '#ff8d74', '#eb4357', 437, 358, 12],
  ['tilepress', 'squid', '#92b7ff', '#6971d2', 188, 434, -12],
  ['seatrelay', 'cat', '#fffaf2', '#ffa84b', 293, 433, -5],
  ['rowsignal', 'sprout', '#74e8c1', '#28b8a1', 411, 439, 13]
].map(([id, kind, light, dark, x, y, angle]) => ({id, kind, light, dark, x, y, angle}))

const loop = (count, render) => Array.from({length: count}, (_, i) => render(i)).join('')
const rect = (x,y,w,h,r,fill,width=4,stroke=ink) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const circle = (x,y,r,fill,width=3,stroke=ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const ellipse = (x,y,rx,ry,fill,width=3,stroke=ink) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const path = (d,fill='none',width=4,stroke=ink) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const use = (id,x,y,s=1) => `<use href="#arc-${id}" transform="translate(${x} ${y}) scale(${s})"/>`
const grad = (id,colors,x=0,y=1) =>
  `<linearGradient id="arc-${id}" x1="0" y1="0" x2="${x}" y2="${y}">${colors.map((c,i) => `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const shine = (d,width=4) => path(d,'none',width,'#fff9dc')
const star = (x,y,size,fill='#fff8cc') => `<g transform="translate(${x} ${y}) scale(${size})">${path('M0 -20Q3 -3 17 0Q3 3 0 21Q-3 3 -17 0Q-3 -3 0 -20Z',fill,2.8)}</g>`

function face(kind) {
  const mouth = {
    duck:path('M-13 4Q-1 -4 12 4Q15 14 0 13Q-15 14 -13 4Z','#ff8832',2.5),
    cat:path('M-10 6Q-7 14 0 6Q6 13 10 6M0 6V4M-2 3H2','none',3),
    bear:path('M-8 9Q0 15 8 9M-4 1Q0 -2 4 1L0 5Z',ink,2),
    frog:path('M-10 6Q-4 24 9 6Z','#ff826b',2.5),
    ghost:ellipse(0,10,4,6,ink,0),
    strawberry:path('M-6 7Q0 14 6 7','none',3),
    squid:ellipse(0,7,7,7,'#ffa6a2',2.5),
  }
  return `<g transform="translate(0,${kind==='frog'?-2:2})">
    <g class="arc-blush" opacity=".68">${ellipse(-28,8,7,4,'#ff6b75',0)}${ellipse(28,8,7,4,'#ff6b75',0)}</g>
    <g class="arc-eyes">${[-1,1].map(side => `<g transform="scale(${side} 1)">${ellipse(17,-2,4.3,6.5,ink,0)}${circle(16,-4,1.4,'white',0)}</g>`).join('')}</g>
    ${mouth[kind]||path('M-7 6Q0 16 7 6','none',3)}
  </g>`
}

function toyShape({kind, id, light, dark}) {
  const g = `url(#arc-toy-${id})`
  const mirror = art => art+`<g transform="scale(-1 1)">${art}</g>`
  const base = path('M-49 2Q-49 -40 -2 -42Q44 -43 48 -2Q54 38 6 41Q-51 44 -49 2Z',g,4)
  const hand = mirror(ellipse(28,30,13,9,g,3))
  const animals = {
    cat:() => path('M-52 6L-48 -43Q-46 -61 -32 -49L-14 -34Q1 -39 15 -35L34 -49Q49 -60 49 -41L52 1Q54 42 0 42Q-55 42 -52 6Z',g)+mirror(path('M23 -30 39 -42 40 -20Z','#ff8b8b',2))+path('M-19 -34Q-15 -13 -10 -25L-8 -35M-4 -35Q1 -11 6 -34M10 -33Q14 -16 18 -34','#fc9130',2.2,'#fa8f34')+hand,
    cloud:() => path('M-42 26Q-73 0 -43 -21Q-41 -43 -21 -41Q8 -65 31 -37Q57 -36 49 -10Q67 9 45 27Q30 45 3 33Q-25 43 -42 26Z',g)+shine('M-34 -27Q-28 -36 -20 -32',4),
    bear:() => mirror(circle(33,-32,19,g,3.5)+circle(33,-32,11,dark,0))+base+ellipse(0,8,15,13,'#ffe8c6',0)+hand,
    duck:() => path('M-10 -32Q-34 -62 -11 -48L-2 -41Q0 -65 11 -54Q22 -42 8 -34Z',g,3)+base+mirror(path('M39 8Q59 -4 54 15Q51 27 38 24',g,3)),
    strawberry:() => path('M-45 4Q-62 -39 -9 -41Q43 -47 46 -17Q56 4 22 35Q4 55 -14 39Q-39 17 -45 4Z',g)+path('M-28 -36L-40 -49L-13 -45Q4 -75 10 -43L36 -51L30 -36Q45 -18 15 -27Q6 -7 -6 -27Q-34 -16 -28 -36Z','#80d567',3)+mirror(ellipse(28,-16,2,4,'#fff2c0',0)+ellipse(17,23,2,4,'#fff2c0',0)),
    squid:() => path('M-48 16Q-60 -5 -34 -35Q0 -65 34 -35Q61 -4 47 18Q56 47 28 35Q19 54 0 37Q-18 51 -26 35Q-54 47 -48 16Z',g)+mirror(ellipse(38,-15,4,6,light,0))+shine('M-28 -26Q-22 -32 -16 -33'),
    sprout:() => path('M0 -27Q-7 -57 -39 -55Q-28 -79 -4 -63L0 -56Q10 -86 38 -66Q28 -49 12 -49L6 -29Z','#97dc48',3.4)+base+hand,
    bunny:() => mirror(path('M-34 -22Q-53 -75 -37 -72Q-20 -72 -11 -25Z',g,3.5)+ellipse(-35,-53,5,12,'#f1789b',0))+base+hand,
    frog:() => mirror(circle(28,-31,20,g,3.8))+base+hand,
    ghost:() => path('M-46 32Q-62 -45 -3 -47Q51 -53 49 33Q49 47 30 35Q20 29 15 39Q6 51 -11 38Q-23 30 -29 39Q-41 47 -46 32Z',g)+shine('M-32 -18Q-26 -32 -12 -33'),
  }
  return `<g class="arc-toy">${animals[kind]()} ${face(kind)}</g>`
}


function defs() {
  return `<defs>
  ${grad('red',['#ffac68','#ff7746','#ff5e3b','#fc4a2b','#df3928'],.2,1)}
  ${grad('side',['#fd673e','#db382e','#be2c32','#9d2440'],.5,1)}
  ${grad('cream',['#fffcdd','#fff2b7','#fcc464'])}
  ${grad('sky',['#2494c2','#5edcd9','#a8f3df','#f5ffcf'])}
  ${grad('chrome',['#44496a','#9fbbda','#ffffff','#b8d2e9','#6083b1','#333759'],1,0)}
  ${grad('chrome-v',['#e4f3f5','#fffef1','#89a3c2','#777bad'])}
  ${grad('lemon',['#fff185','#ffc936','#ffa12d'])}
  ${grad('inside',['#151837','#4b4979','#776689'])}
  ${grad('redball',['#ff9c58','#ff663b','#f53032','#ae273a'],.48,1)}
  ${slots.map(project => grad('toy-'+project.id,[project.light,project.light,project.dark],.36,1)).join('')}
  <clipPath id="arc-window"><rect x="99" y="153" width="395" height="341" rx="21"/></clipPath>
  <pattern id="arc-grid" patternUnits="userSpaceOnUse" width="25" height="25"><path d="M0 0H25V25" fill="none" stroke="#eefffe" stroke-width="1.5" opacity=".42"/></pattern>
  <pattern id="arc-dots" patternUnits="userSpaceOnUse" width="7" height="7"><circle cx="2" cy="2" r="1.5" fill="#ad3b20" opacity=".38"/></pattern>
  <g id="arc-screw">${circle(0,0,6,'url(#arc-chrome-v)',2.5)}${path('M-2 2 2 -2','none',2.5)}</g>
  <g id="arc-light">${circle(0,0,11,'#cc371f',3)}${circle(-1,-2,8,'url(#arc-lemon)',2)}${circle(-3,-4,3,'#ffffd8',0)}</g>
  <g id="arc-wing">${path('M-1 -5Q-26 -23 -70 -21Q-68 -10 -55 -6Q-62 4 -42 8Q-43 18 -12 17Z','url(#arc-cream)',3)}${path('M-55 -6 -31 -3M-43 8 -26 8','none',2.5)}</g>
  <g id="arc-marquee">${use('wing',-35,-4,1.12)}<g transform="scale(-1 1)">${use('wing',-35,-4,1.12)}</g>
    ${path('M-49 12Q-54 -7 -48 -21L-49 -43Q-50 -58 -34 -50L-17 -39Q-1 -43 14 -39L31 -49Q48 -58 47 -39L46 -20Q63 13 32 28Q7 40 -28 30Q-45 24 -49 12Z',ink,4)}
    ${path('M-38 -32 -39 -41 -26 -33ZM37 -32 37 -41 26 -33Z','#ffbb3a',0)}
    ${path('M-29 -5H-11M-20 -15V4M-8 12Q0 19 8 12','none',6,'#fff7df')}${circle(16,-1,5,'#fff5ce',0)}${circle(28,-11,5,'#ff8752',0)}
  </g>
  <g id="arc-bonus">${star(-10,-8,1.2)}${star(22,8,.6,'#fff3cf')}</g>
  </defs>`
}

function chassis() {
  return `<g aria-hidden="true">
    ${ellipse(314,703,267,22,'#d18b34',0)}
    ${rect(121,654,67,50,17,ink,4)}
    ${rect(422,661,67,46,16,ink,4)}
    ${rect(100,664,68,40,15,'url(#arc-side)',5)}
    ${rect(425,669,68,38,15,'url(#arc-side)',5)}
    ${path('M477 49L541 66Q575 71 575 110V631Q573 674 516 676L473 671Z','url(#arc-side)',6)}
    ${path('M546 154L574 162V536L546 550Z','#ab2842',3)}
    ${path('M548 175L565 179V447L548 451Z','#594c8b',3)}
    ${path('M548 190L554 191V405L548 407Z','#8c91cf',0)}
    ${path('M542 554L574 540V614L546 625Z','url(#arc-dots)',0)}
    ${rect(65,60,475,621,42,'url(#arc-red)',6)}
    ${rect(83,513,440,154,26,'#dd4332',3)}
    ${rect(85,126,427,383,27,'url(#arc-cream)',5)}
    ${rect(98,141,396,354,20,'url(#arc-sky)',5)}
    <g clip-path="url(#arc-window)">
      ${rect(97,143,400,363,15,'url(#arc-grid)',0)}
      ${path('M87 165 118 186V480L85 504ZM494 170 471 188V472L500 501Z','#2992af',2.5)}
      ${rect(119,176,353,300,4,'none',3,'#328fa4')}
      ${path('M108 285Q126 263 138 285Q157 266 184 289Q212 274 216 302Q254 254 288 304Q318 270 370 297Q431 239 487 297V502H100Z','#e0fbeb',0)}
      ${star(169,208,.63,'#fff5a8')}${star(197,225,.27)}${star(408,233,.53,'#fff5a8')}${star(392,251,.3)}
      ${path('M100 143H492V170H100Z','url(#arc-chrome-v)',3)}
      ${path('M98 167H495','none',4)}
    </g>
    ${rect(43,43,507,120,40,'url(#arc-red)',6)}
    ${path('M44 122Q44 163 88 163H509Q548 162 550 122L573 132V150L545 177H80Q42 174 44 122Z','#cd3432',5)}
    ${path('M50 70Q59 49 88 49H508Q536 49 543 71L529 89H60Z','#ff9660',0)}
    ${rect(62,64,468,79,29,'url(#arc-cream)',4)}
    ${rect(77,77,438,53,22,'url(#arc-lemon)',3.5)}
    ${path('M87 99Q114 67 161 100L168 124H90Z','url(#arc-dots)',0)}
    ${[102,131,160,431,460,489].map((x,i) => `<g class="arc-bulb" style="--arc-step:${i}">${use('light',x,104,.95)}</g>`).join('')}
    ${ellipse(296,98,67,48,'url(#arc-red)',4)}
    ${use('marquee',296,100,.98)}
    ${shine('M62 62Q68 54 89 54H181M193 54H212M78 195V314M78 327V343M78 373V396',5)}
    ${path('M523 188V477','none',6,'#de312a')}
    ${[201,463].map(y => use('screw',77,y,.75)+use('screw',523,y,.75)).join('')}
    ${path('M523 203V355','none',3,'#ff9371')}
    ${use('bonus',48,225,.92)}${use('bonus',585,421,1)}
    ${star(594,189,.67,'#ff845e')}${star(35,404,.65,'#f76b57')}
    ${path('M568 51 585 27M583 69 606 62M37 121 17 114M45 101 29 79','none',5)}
  </g>`
}

function crane() {
  const finger = path('M-16 -6Q-47 5 -51 22Q-53 31 -33 43L-29 36Q-41 26 -39 22Q-34 12 -9 4Z','url(#arc-chrome-v)',3.5)
  return `<g id="arc-crane" pointer-events="none" aria-hidden="true">
    <g>${rect(-33,154,66,24,6,'url(#arc-chrome-v)',3.5)}${rect(-20,163,40,19,5,'url(#arc-chrome)',3.5)}
      ${circle(-24,166,3.5,ink,0)}${circle(24,166,3.5,ink,0)}</g>
    <path id="arc-cable" stroke="${ink}" stroke-width="12"/>
    <path id="arc-wire" stroke="#b1cee5" stroke-width="4" stroke-dasharray="3 4"/>
    <g id="arc-pinch">
      ${path('M-6 0V27Q-5 33 3 34H8L5 0Z','url(#arc-chrome)',3)}
      <g id="arc-left">${finger}</g>
      <g transform="scale(-1 1)"><g id="arc-right">${finger}</g></g>
      ${rect(-14,-29,28,19,7,'url(#arc-chrome)',3)}
      ${path('M-29 2Q-25 -23 -16 -23H16Q27 -22 29 2Z','url(#arc-red)',3.5)}
      ${rect(-32,-4,64,12,4,'url(#arc-cream)',3)}
      ${circle(0,-12,5,'#fffcae',2)}
      ${shine('M-19 -12 -16 -17',3)}
    </g>
  </g>`
}

function controls(zh) {
  return `<g aria-hidden="true" pointer-events="none">
    <g clip-path="url(#arc-window)" opacity=".26">
      ${path('M99 288 198 149H175L98 253ZM99 333 230 149H211L99 304ZM382 488 495 312V356L410 499ZM438 500 495 413V431L449 498Z','#ffffff',0)}
      ${shine('M104 215V459Q103 485 126 486H203',4)}
    </g>
    ${rect(104,595,240,64,13,'url(#arc-red)',4)}
    ${rect(120,607,208,40,10,'url(#arc-inside)',4)}
    ${path('M124 634V616Q124 610 132 610H316Q324 610 324 616V634Q317 622 306 622H141Q132 622 124 634Z','#181935',0)}
    ${path('M217 622H235L226 631Z','#ffe89b',0)}
    ${rect(374,595,63,65,9,'url(#arc-chrome-v)',4)}
    ${rect(383,602,44,50,8,'#868bd0',2.5)}
    ${circle(405,627,17,'url(#arc-lemon)',3)}
    ${rect(401,614,8,26,3,ink,0)}
    ${loop(4,i => rect(458+14*i,611,6,32,3,ink,0))}
    ${use('screw',90,639,.78)}${use('screw',515,639,.78)}
    ${path('M54 527 66 493H532L567 529L562 568Q559 584 527 587H70Q42 587 42 560V540Z','url(#arc-side)',5)}
    ${rect(41,529,511,51,15,'url(#arc-red)',4.5)}
    ${rect(48,550,497,10,3,'#ffd66d',0)}
    ${path('M45 524L68 484Q70 480 82 480H512Q521 480 526 486L548 525Q552 538 535 538H56Q37 537 45 524Z','url(#arc-cream)',5)}
    ${shine('M82 488H505',3)}
    ${[59,532].map(x => use('screw',x,565,.75)).join('')}
    ${rect(233,493,130,32,11,'#17213d',3)}
    ${loop(3,i => `<path transform="translate(${265+i*33} 509) scale(.72)" fill="#ff8164" d="M0 13C-25 -3 -10 -19 0 -8C10 -19 25 -3 0 13Z"/>`)}
  </g>
  <g transform="translate(-19 0)">
    ${path('M112 495 96 503 111 511ZM192 495 208 503 193 511Z',ink,0)}
    ${ellipse(152,508,35,12,'#3a3352',3)}
    ${ellipse(152,502,28,10,'#686288',3)}
    ${ellipse(152,499,18,7,'#29284d',2)}
    <g id="arc-stick" transform="rotate(-12 152 498)">
      ${rect(143,456,18,45,7,'url(#arc-chrome)',3)}
      ${circle(152,454,26,'url(#arc-redball)',4)}
      ${shine('M135 452Q136 442 147 438',6)}${circle(154,437,2.7,'#fff9dc',0)}
    </g>
  </g>
  <g>
    ${ellipse(448,506,48,17,'#252444',4)}
    ${ellipse(448,502,44,15,'#6d5676',3.5)}
    <g id="arc-gokey">
      ${path('M410 485V501Q413 514 448 514Q486 514 486 500V485Z','url(#arc-side)',3)}
      ${ellipse(448,485,38,15,'url(#arc-redball)',3)}
      ${shine('M418 481Q430 475 439 475',3)}
      <text x="448" y="492" text-anchor="middle" font-size="17" font-family="inherit" font-weight="900" fill="#fff5ca">${zh ? '抓' : 'GO'}</text>
    </g>
  </g>`
}

function pile(slot) {
  return `<g data-slot="${slot.id}" transform="translate(${slot.x} ${slot.y})">
    <g transform="rotate(${slot.angle})">${toyShape(slot)}</g>
    <g class="arc-mark" transform="translate(29 -21)">
      ${circle(0,0,14,'#7ce9bc',3)}
      ${path('M-6 0L-2 5L7 -5','none',4)}
    </g>
  </g>`
}

function confetti(index) {
  return index % 2 === 0
    ? star(0, 0, .77, '#ffdb4f')
    : rect(-4,-8,8,16,4,['#ff9162','#fff5dd','#ffa8ba'][index%3],1.6)
}

export function cabinet(zh) {
  return `<svg viewBox="0 0 620 740" class="arc-art" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
    ${defs()}${chassis()}
    <g clip-path="url(#arc-window)">
      ${slots.map(pile).join('')}
      <rect id="arc-shade" x="99" y="174" width="395" height="325" fill="#15204e" opacity="0"/>
      <g id="arc-prize"></g>
      <g id="arc-burst" visibility="hidden">
        ${loop(14, i => `<g>${confetti(i)}</g>`)}
      </g>
      ${crane()}
    </g>
    ${controls(zh)}
  </svg>`
}
