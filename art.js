// Draw each banner in its own paint namespace so the map can show multiple encounters.
(() => {
  let sequence = 0
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
  const mirror = art => art + '<g transform="scale(-1 1)">' + art + '</g>'
  const facet = (fill, d, stroke='none', width=2) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`
  const needle = (x, y, r, a, fill) =>
    `<path transform="translate(${x} ${y}) rotate(${a}) scale(${r})" d="M0 -10L2 0L0 10L-2 0Z" fill="${fill}"/>`
  const dark = '#090e24', white = '#fffbea'
  function scene(title, color, light, deep, paint) {
    const id = 'heroScene'+(++sequence)
    function grad(name, a, b) {
      return `<linearGradient id="${id+name}" x2="0%" y2="100%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
    }
    const fill = name => 'url(#'+id+name+')'
    return `<svg role="img" aria-label="${title}" viewBox="0 0 600 270" width="100%" style="display:block;overflow:hidden" xmlns="http://www.w3.org/2000/svg">
      <defs>${grad('sky',dark,deep)}${grad('metal',light,deep)}${grad('fire',white,color)}
      <radialGradient id="${id}aura"><stop stop-color="${light}"/><stop offset=".4" stop-color="${color}" stop-opacity=".84"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>
      <rect width="600" height="270" fill="${fill('sky')}"/>
      <g transform="translate(300 0)">
        <ellipse cy="170" rx="330" ry="210" fill="${fill('aura')}"/>
        <g opacity=".35">${repeat(50,i=>'<g transform="translate(0 160) rotate('+i*7.2+')">'+needle(0,240+i%5*11,12,0,color)+'</g>')}</g>
        ${repeat(65,i=>needle(i*83%600-300,i*67%270,.15+i%4*.07,40,light))}
        ${mirror(facet(deep,'M0 220L48 190L100 210L155 143L174 154L233 101L257 136L279 121L315 140V280H0Z')+
        facet(dark,'M0 260L109 183L131 217L209 155L224 174L270 132L313 175V280H0Z')+
        facet(color,'M217 169L270 132L299 159L269 137L261 149L263 143Z'))}
        ${paint(fill)}
      </g></svg>`
  }
  window.monster = index => {
    const n = Math.abs(Math.floor(index||0))%4
    const [title,c,h,b] = [
      ['Iron Titan','#ff5327','#ffc25a','#55415d'],
      ['Storm Wyvern','#8664ff','#69faff','#353881'],
      ['Frost Wolf','#0089e6','#91ffff','#28528b'],
      ['Solar Phoenix','#ff2561','#ffe65c','#9b245c']
    ][n]
    return scene(title,c,h,b,fill=>{
      const m=fill('metal'), f=fill('fire')
      const shape = (path, paint=m)=>facet(paint,path,dark,3)
      const beam = d=>facet('none',d,c,8)+facet('none',d,white,2)
      const ring = `<g fill="none" stroke="${h}" opacity=".65"><circle cy="152" r="126"/><circle cy="152" r="119" stroke-width="3" stroke-dasharray="43 7"/><circle cy="152" r="110" stroke-dasharray="2 6" stroke-width="6"/></g>`
      let side=''
      if(n===0) {
        side = shape('M0 82L80 99L148 60L230 104L290 213L255 266L197 248L172 291H0Z',dark)
          +shape('M88 128L120 74L185 54L243 96L263 161L191 136L151 172Z')
          +facet(b,'M120 74L185 81L243 96L185 54Z M151 172L185 81L191 136Z')
          +facet(dark,'M185 81L224 123L243 96L263 161L191 136Z')
          +beam('M212 79L232 110L217 113L232 142')
          +shape('M170 189L197 144L258 174L299 250L273 282L206 266Z')
          +facet(b,'M197 144L222 204L299 250L258 174L260 217Z')
          +shape('M0 149L64 95L147 154L170 225L88 198L36 249L0 231Z')
          +facet(b,'M0 153L100 147L147 154L88 178L36 212L32 171Z')
          +beam('M0 221L59 181L89 190L116 165L157 184')
          +shape('M0 33L36 41L61 72L49 121L20 155H0Z',b)
          +facet(m,'M0 35L36 43L58 72L23 65L0 96Z')
          +facet(dark,'M0 98L60 74L38 117L15 125L0 110Z')
          +facet(f,'M4 101L46 85L28 105L11 109Z')
          +facet(dark,'M0 117L20 130L11 153H0Z')
          +facet(f,'M0 167L37 195L25 232L0 251Z')
          +facet(white,'M0 180L22 199L15 222L0 237Z')
      } else if(n===1) {
        side = shape('M13 243L89 105L238 10L290 134L235 89L240 143L174 122L200 190L112 177L134 244Z')
          +facet(b,'M40 231L235 26L170 118L184 145L114 157L172 94Z')
          +facet(dark,'M238 10L232 68L290 134L235 89L240 143L211 82L134 151Z')
          +beam('M283 32L261 67L274 64L249 110L267 100L226 190')
          +shape('M0 120L114 171L153 266L123 249L129 289H0Z',b)
          +shape('M0 256L112 192L70 255L134 220L95 280H0Z')
          +shape('M16 94L149 2L99 75L73 91L129 69L71 148L40 144Z')
          +facet(b,'M16 94L149 2L83 62L42 107Z')
          +shape('M0 27L39 81L89 54L69 107L92 103L57 163L24 205H0Z')
          +facet(b,'M0 27L8 91L39 81L16 91L0 129Z M81 112L30 135L19 188L57 163Z')
          +facet(dark,'M6 124L77 84L42 131L22 138Z M0 160L39 145L21 176L0 215Z')
          +facet(white,'M4 157L30 149L15 179Z')
          +facet(h,'M12 123L52 105L35 123L17 128Z')
          +beam('M0 175L12 202L2 197L28 233L10 228L46 280')
      } else if(n===2) {
        side = shape('M0 115L102 96L192 55L163 125L244 105L211 163L273 153L227 220L293 274H0Z')
          +facet(b,'M44 180L192 55L119 145L244 105L87 204L210 166L125 222L273 153L167 272H0Z')
          +facet(h,'M132 206L272 155L180 207L218 179Z M139 252L209 213L179 242L197 221Z')
          +shape('M0 230L91 172L171 144L118 213L182 194L127 249L149 243L135 281H0Z')
          +shape('M16 95L84 29L138 5L130 79L88 126Z',white)
          +facet(dark,'M66 88L127 20L113 94L80 110Z')
          +facet(c,'M60 92L113 55L89 109Z')
          +shape('M0 42L43 52L30 38L97 83L142 103L115 113L157 139L106 140L132 166L79 169L89 183L33 210L0 243Z',white)
          +facet(m,'M0 42L41 54L28 61L95 84L130 104L82 113L125 132L71 129L93 159L37 144L15 163L0 161Z')
          +facet(b,'M0 63L28 85L64 93L35 99L8 149Z M58 141L88 139L83 129L120 162L64 154Z')
          +facet(dark,'M13 127L86 100L53 133L29 137L17 155Z M0 162L25 158L20 174L0 186Z M0 186L41 167L24 208L0 227Z')
          +facet(h,'M23 127L66 113L48 128L33 131Z')
          +facet(white,'M14 182L33 173L24 197Z')
          +facet(b,'M0 232L52 201L0 271Z')
      } else {
        side = shape('M0 204L93 115L229 4L203 70L300 22L227 116L299 90L206 191L282 164L188 243L237 235L188 274H0Z',c)
          +facet(b,'M56 215L228 11L155 126L300 22L137 181L299 90L163 220L282 164L145 261Z')
          +facet(f,'M40 227Q105 83 215 22L154 119L182 91Q141 161 75 186L267 54L174 147L268 115L152 202L255 181L146 234L174 230L101 275Z')
          +facet(c,'M96 173L167 123L137 160L178 147L112 198L160 187L114 222L163 215L98 265Z')
          +shape('M0 144L114 194L83 202L142 244L83 232L115 280H0Z',f)
          +facet(c,'M0 180L86 193L45 207L85 233L37 222L59 277H0Z')
          +shape('M0 3L33 62L81 13L67 78L128 48L89 111L102 110L59 153L0 188Z',f)
          +facet(c,'M0 17L22 75L69 38L53 98L106 69L62 123L0 160Z')
          +facet(dark,'M5 124L76 97L32 141L10 142Z')
          +facet(white,'M13 126L47 115L26 132Z')
          +shape('M0 120L28 154L0 203Z',h)
          +facet(white,'M0 125L9 152L0 190Z')
      }
      return ring+mirror(side)+facet(n===0?white:n===1?h:n===2?dark:h,'M0 164L2 202L0 220L-2 202Z')+
        repeat(36,i=>needle((i*131%510-255)+(i%2?45:-45),i*71%252+18,.29+i%6*.22,25,i%3?h:white))
    })
  }
  window.baseArt = level => {
    const tier = Math.max(0,Math.floor(level||0))
    const light=['#54e4ff','#82ffbd','#ffd962','#ff94db'][Math.min(3,Math.floor(tier/2))]
    return scene('Awesome Squad headquarters','#ff7956','#ffcf84','#41416e',fill=>{
      const tower = repeat(7,i=>{
        const x=152+i*24, y=65+(i*47)%95
        return `<rect x="${x}" y="${y}" width="23" height="145" fill="#151b3a"/>`+
          repeat(6,k=>facet('none',`M${x+3} ${y+k*10+7}h12`,k%3?light:'#fd807f'))
      })
      const roof=facet('#182548','M-120 89L0 28L120 89L92 82V93H-92V82Z',dark,4)+
        facet('#435388','M-119 89L0 31L119 89L0 50Z')+
        facet('none','M-112 93L0 45L112 93',light,3)
      const wall=facet('#152341','M0 107H190L218 138V219H0Z',dark,4)+
        facet('#354975','M0 107H196L222 137H0Z')+
        facet('none','M0 134H218',light,4)+
        repeat(7,i=>facet(i<tier+1?light:'#354166',`M${92+i*17} 150h12v41h-12Z`))+
        facet('#11172e','M0 93L83 74V224H0Z')+
        facet('#293c62','M0 101L74 82V216H0Z')+
        facet(dark,'M0 131H49V220H0Z')+
        facet('none','M0 140H40V218',light,4)+
        repeat(4,i=>facet('none',`M0 ${152+i*17}h32`,'#344266',6))+
        facet('#7788a7','M0 218H46L115 270H0Z')+
        repeat(5,i=>facet('none',`M0 ${225+i*10}h${55+i*13}`,'#192642',5))
      const banner=facet('#fc4569','M146 111V38H202L177 51L192 65H146Z',dark)+facet(white,'M154 43H170L161 51H169L152 60L159 53H153Z')
      return mirror(tower)+facet(dark,'M-300 207H300V270H-300Z')+
        mirror(wall+(tier>0?banner:'')) +roof+
        facet('#091129','M-38 76L0 63L38 76L32 113L0 137L-32 113Z','#ffca43',4)+
        facet('#ffcb32','M-4 76H18L2 94H16L-14 122L-5 102H-21Z')+
        (tier>2?mirror(needle(190,40,2,20,white)+needle(125,94,1,0,light)):'')
    })
  }
})()
