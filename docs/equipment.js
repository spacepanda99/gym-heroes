// Standalone side-view illustrations. Coordinates stay independent of user-entered names.
const library = [
  ['Treadmill walk','Treadmill run','Incline walk','Treadmill intervals'],
  ['Stair climber','Stair intervals'],
  ['Seated row','Lat pulldown','Chest press','Smith machine bench press','Shoulder press','Leg press','Leg extension','Leg curl','Pec fly','Cable row','Ab crunch','Hip abduction','Hip adduction','Triceps press','Biceps curl','Back extension','Rear delt fly','Assisted pull-up','Assisted dip','Calf raise','Glute kickback','Cable face pull','Cable crossover','Torso rotation','Smith machine squat','Smith machine lunge','Hack squat','Cable pushdown','Cable woodchop','Hip thrust'],
  ['One-arm dumbbell row (bench-supported)','Barbell curl','Dumbbell press','Dumbbell row','Biceps curls','Bench press','Goblet squat','Lunges','Deadlift','Kettlebell swing','Triceps extensions','Dumbbell shoulder press','Lateral raise','Front raise','Hammer curl','Romanian deadlift','Bent-over row','Dumbbell fly','Incline dumbbell press','Dumbbell shrug','Split squat','Dumbbell step-up','Farmer carry','Kettlebell deadlift','Kettlebell squat','Barbell row','EZ-bar curl'],
  ['Rowing machine','Bike','Elliptical','Arc trainer','Recumbent bike','Spin bike','Arm bike','Indoor walk','Jump rope','Battle ropes']
]
// Four 4x4 sheets in row-major order. Custom exercises retain the SVG fallback.
const equipmentTiles=new Map([
  ['Treadmill walk',24],
  ['Treadmill run',24],
  ['Incline walk',24],
  ['Treadmill intervals',24],
  ['Stair climber',25],
  ['Stair intervals',25],
  ['Seated row',0],
  ['Lat pulldown',1],
  ['Chest press',2],
  ['Smith machine bench press',3],
  ['Shoulder press',4],
  ['Leg press',5],
  ['Leg extension',6],
  ['Leg curl',7],
  ['Pec fly',8],
  ['Cable row',9],
  ['Ab crunch',10],
  ['Hip abduction',11],
  ['Hip adduction',12],
  ['Triceps press',13],
  ['Biceps curl',14],
  ['Back extension',15],
  ['Rear delt fly',8],
  ['Assisted pull-up',16],
  ['Assisted dip',16],
  ['Calf raise',17],
  ['Glute kickback',18],
  ['Cable face pull',19],
  ['Cable crossover',19],
  ['Torso rotation',20],
  ['Smith machine squat',21],
  ['Smith machine lunge',21],
  ['Hack squat',22],
  ['Cable pushdown',19],
  ['Cable woodchop',19],
  ['Hip thrust',23],
  ['One-arm dumbbell row (bench-supported)',32],
  ['Barbell curl',33],
  ['Dumbbell press',48],
  ['Dumbbell row',49],
  ['Biceps curls',35],
  ['Bench press',36],
  ['Goblet squat',37],
  ['Lunges',38],
  ['Deadlift',39],
  ['Kettlebell swing',40],
  ['Triceps extensions',41],
  ['Dumbbell shoulder press',34],
  ['Lateral raise',42],
  ['Front raise',50],
  ['Hammer curl',51],
  ['Romanian deadlift',52],
  ['Bent-over row',43],
  ['Dumbbell fly',53],
  ['Incline dumbbell press',54],
  ['Dumbbell shrug',55],
  ['Split squat',56],
  ['Dumbbell step-up',57],
  ['Farmer carry',58],
  ['Kettlebell deadlift',59],
  ['Kettlebell squat',37],
  ['Barbell row',43],
  ['EZ-bar curl',60],
  ['Rowing machine',26],
  ['Bike',27],
  ['Elliptical',28],
  ['Arc trainer',29],
  ['Recumbent bike',30],
  ['Spin bike',31],
  ['Arm bike',44],
  ['Indoor walk',45],
  ['Jump rope',46],
  ['Battle ropes',47],
])
function equipment(name=''){
  const drawn=typeof golfArt==='function'&&golfArt(name)
  if(drawn)return drawn
  const tile=equipmentTiles.get(name)
  if(tile!==undefined){
    const sheet=['strength','cardio','moves','lifts'][tile>>4]
    return `<svg aria-hidden="true" width="100%" viewBox="0 0 100 100" style="border-radius:9px"><svg width="100" height="100" overflow="hidden"><image href="./${sheet}.webp" width="400" height="400" x="${-100*(tile%4)}" y="${-100*((tile>>2)%4)}"/></svg></svg>`
  }
  const n=name.toLowerCase(),is=r=>r.test(n)
  const metal='#738bad',rim='#cbecff',ink='#0b152b',cyan='#39e0ff',pad='#263d60',gold='#ffd04a'
  const line=(d,c=metal,w=5)=>`<path d="M${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`
  const plate=(d,c=pad,b=rim)=>`<path d="M${d}Z" fill="${c}" stroke="${b}" stroke-width="1.4"/>`
  const block=(x,y,w,h,c=pad,b=rim)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="${b}" stroke-width="1.4"/>`
  const wheel=(x,y,r,c=cyan)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r*.5}" fill="${pad}" stroke="${metal}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2" fill="${rim}"/>`
  const consolePanel= `<g transform="rotate(-15 90 17)">${block(75,9,26,15,ink)}${block(79,12,13,6,cyan,ink)}${line('95 13h2m-2 4h2',gold,2)}</g>`
  const base=line('15 77H110')+line('13 78h13m73 0h13',ink,5)+line('17 75H106',rim,1)
  const tower=block(13,10,26,64,ink)+block(16,15,20,56,pad,metal)+line('20 20v46m12 0V20',rim,1)+Array.from({length:7},(_,j)=>block(18,65-j*4,16,3,ink,metal)).join('')+line('27 49h7',gold,2)+line('17 12h18',cyan,2)
  const seat=line('63 75V57h19')+block(55,50,32,8,pad,cyan)
  const bar=(x,y,size,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">${line('-42 0H42',rim,7)}${line('-40 2h80',metal,2)}${[-1,1].map(s=>`<g transform="scale(${s} 1)">${block(15,-16,9,32,pad)}${block(25,-14,8,28,ink,cyan)}${block(34,-10,4,20,metal)}${line('17 -10v17',metal,2)}</g>`).join('')}</g>`
  let art
  if(is(/treadmill|incline walk|indoor walk/)){
    art=line('88 72l10 -50M97 33H68l-9 6')+line('96 31H69',rim,2)+line('95 35L80 70',cyan,2)+consolePanel+
    `<g transform="rotate(${is(/incline/)?-10:0} 16 72)">${block(7,64,107,13,ink)}${line('13 67h73',cyan,2)}${plate('84 64l8 -10h15l7 10')}${wheel(15,71,4,metal)}${wheel(103,71,4,metal)}</g>`
  }else if(is(/stair/)){
    art=base+line('23 73V50L72 15H90V62')+line('26 49L72 14',rim,2)+plate('26 73L84 26H95L107 73',ink)+Array.from({length:5},(_,j)=>block(18+j*12,69-j*9,18,7,pad,cyan)).join('')+consolePanel+wheel(90,59,9)
  }else if(is(/rowing machine/)){
    art=base+line('19 74l7 -16H88M95 49L47 37',metal,3)+line('24 57h55',rim,3)+block(27,47,23,8,pad,cyan)+line('48 33l-3 8M66 63l-7 -17',gold,4)+line('95 45L86 23')+wheel(95,54,20)+consolePanel
  }else if(is(/bike|elliptical|arc trainer/)){
    const ellipse=is(/elliptical|arc trainer/),low=is(/recumbent/)
    art=base+line('26 74L56 57L88 70L96 19M96 29H80L77 21')+wheel(85,59,15)+wheel(52,59,10,metal)+consolePanel
    art+=ellipse?line('83 12L91 43L50 70H20M64 14L82 46L36 62H15',rim,3)+line('26 70H50M18 62H36',cyan,5):line(low?'25 74V48':'35 74L27 30L50 57')+block(13,low?42:25,26,6,ink,cyan)+(low?line('13 44L8 23',cyan,7):'')+line('61 49L41 69m15 -20h11m-31 20h10',gold,3)
  }else if(is(/kettlebell|goblet/)){
    art=line('44 44Q21 5 60 11Q99 5 76 44',metal,10)+line('39 23Q46 5 78 15',rim,2)+plate('44 34C17 46 29 74 43 79H77C96 67 96 44 76 34',ink,cyan)+plate('61 42L48 58H58L54 70L74 53H63L69 42',gold,gold)
  }else if(is(/jump rope|battle ropes/)){
    art=line('15 44C42 -53 111 88 63 75S18 12 98 30',cyan,5)+line('15 44l-4 19M98 30l12 8',gold,8)
  }else if(is(/smith|bench press/)){
    art=base+line('28 74V9H92V74')+line('32 72V12H88V72',rim,2)+bar(60,27,1,0)+(is(/squat|lunge/)?'':line('42 74V60H85V74')+block(32,52,62,9,pad,cyan))
  }else if(is(/one-arm dumbbell row/)){
    art=line('30 46L22 75M90 46L98 75M17 75H31M89 75H104')+block(10,36,100,12,pad,cyan)+line('14 39H106',rim,2)+bar(60,63,.65,-7)
  }else if(library[3].some(v=>v.toLowerCase()===n)||is(/dumbbell|barbell/)){
    art=is(/barbell|ez-bar|deadlift/)?bar(60,44,1.28,-18):bar(44,29,.8,-21)+bar(76,58,.8,-21)
  }else if(is(/leg press|hack squat/)){
    art=base+line('21 73L10 46M39 71L103 17M57 73L109 31')+line('16 47L26 66H49',cyan,10)+line('67 25L95 59',rim,8)+wheel(87,39,12)
  }else{
    art=base+tower
    if(is(/seated row/)){
      art+=seat+line('86 75V42L70 30')+line('70 26L76 40',cyan,8)+line('86 43L107 23V44')+line('107 31V45',gold,5)+wheel(87,43,6)
    }else if(is(/pec fly|rear delt/)){
      art+=line('72 75V12M48 15H99M49 15V51M99 15V51')+wheel(72,14,6)+block(64,22,16,30,pad,cyan)+block(58,54,29,7)+line(is(/rear/)?'43 32V47M105 32V47':'51 31V47M97 31V47',gold,6)
    }else if(is(/leg curl/)){
      art+=line('50 74V45H93V74')+line('44 45L68 36L94 43',cyan,10)+line('91 43L109 24')+wheel(91,43,6)+wheel(108,24,8,gold)
    }else if(is(/hip abduction|hip adduction/)){
      art+=line('75 75V26')+block(62,13,26,29,pad,cyan)+block(57,44,36,9)+line(is(/abduction/)?'75 53L47 67M75 53L105 67':'75 53L63 67M75 53L88 67')+wheel(75,53,5)+line(is(/abduction/)?'51 47L45 60M100 47L106 60':'60 46L64 60M91 46L88 60',gold,7)
    }else if(is(/assisted/)){
      art+=line('51 74V10H99V74M40 11H111M52 36H68M83 36H99')+block(61,48,28,8,pad,cyan)+line('74 56V74')+line(is(/dip/)?'55 36H68M83 36H96':'40 11H56M94 11H111',gold,6)
    }else if(is(/cable row/)){
      art+=line('44 72L55 44M67 75V58H108')+block(66,54,40,8,pad,cyan)+line('31 57L67 40',rim,2)+line('63 34L70 46',gold,4)+wheel(34,56,5)
    }else if(is(/cable/)){
      const y=is(/pushdown/)?11:is(/face/)?28:is(/wood/)?60:18
      art+=line('35 10H94V74M88 13V72')+wheel(91,y,6)+line('91 '+y+'L60 38',rim,2)+line(is(/pushdown/)?'49 38H71':'60 38L49 32M60 38L48 46',gold,4)
      if(is(/crossover/))art+=line('32 18L55 38',rim,2)+wheel(32,18,6)
    }else if(is(/biceps curl/)){
      art+=seat+line('90 74V35L105 45')+line('68 23L93 40',cyan,10)+wheel(91,37,5)+line('103 43V54',gold,5)
    }else if(is(/back extension|hip thrust/)){
      art+=line('52 74L81 34M65 58L102 74')+line(is(/back/)?'70 29L91 39':'64 40H97',cyan,10)+wheel(52,59,7,gold)
    }else if(is(/ab crunch|torso rotation/)){
      art+=seat+line('51 74V24L78 14L99 33')+wheel(76,16,7)+line('49 24V44',cyan,8)+line(is(/torso/)?'81 26H102':'83 19L101 36',gold,7)
    }else if(is(/lat pull/)){
      art+=line('26 12H88V19')+wheel(84,15,6)+line(is(/cable row/)?'28 68L83 55':'84 16V28',rim,2)+line(is(/cable row/)?'81 50L85 60':'58 34L66 28H102L110 34',cyan,4)+(is(/lat pull|cable row/)?seat:'')
    }else if(is(/leg|glute|hip|calf/)){
      art+=seat+line('42 73V34L54 51M84 55L101 64')+line('46 31L54 47',cyan,9)+wheel(84,53,5)+wheel(101,64,7,gold)
    }else{
      art+=seat+line('48 74V17H77')+block(50,26,8,23,ink,cyan)+wheel(77,18,6)+line(is(/shoulder/)?'76 19L101 10H108':is(/row|curl|triceps/)?'76 18L101 50H90':'76 18L98 39H85')+line(is(/shoulder/)?'99 10H109':is(/row|curl|triceps/)?'90 50H99':'86 39H96',gold,5)
    }
  }
  return `<svg viewBox="0 0 120 88" width="100%" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="60" cy="78" rx="55" ry="5" fill="#000819" opacity=".6"/>${art}</svg>`
}
function muscleTargets(name=''){
 if(typeof golfMoves==='object'&&Object.hasOwn(golfMoves,name))return golfMoves[name][0].split(' ')
 const n=name.toLowerCase()
 for(const [re,list] of [
   [/rowing machine/,'Back Arms Quads Glutes'],
   [/hip adduction/,'Adductors'],
   [/leg extension/,'Quads'],
   [/leg curl/,'Hamstrings'],
   [/deadlift|swing|back extension/,'Hamstrings Glutes Back'],
   [/biceps|curl|triceps|pushdown|dip|arm bike/,'Arms'],
   [/shoulder|lateral|front raise|battle ropes/,'Shoulders Arms'],
   [/rear delt|face pull|shrug/,'Shoulders Back'],
   [/row|lat pull|pull-up/,'Back Arms'],
   [/leg press|hack squat|stair|squat|step-up|lung|incline walk|elliptical|arc trainer/,'Quads Glutes Calves'],
   [/calf|jump rope/,'Calves'],
   [/hip|glute/,'Glutes'],
   [/press|fly|crossover/,'Chest Arms'],
   [/torso|ab crunch|woodchop|farmer/,'Core'],
   [/bike|walk|treadmill|leg extension/,'Quads Calves']
 ])if(re.test(n))return list.split(' ')
 return []
}
function muscles(name){
 const targets=muscleTargets(name)
 const view=(x,back)=> {
  const area=(part,d)=>`<path d="M${d}Z" fill="${targets.includes(part)?'#ff9453':'#57718e'}"/>`
  const half=area('Shoulders','9 25Q25 24 23 41L15 37L11 31')+
   area('Arms','23 39L27 55L22 58L16 42L16 37')+
   area('Arms','27 54Q32 60 33 76L30 77L22 58')+
   area('Calves','5 105L15 105Q19 116 12 135L9 135L6 117')+
   (back?area('Back','0 20L15 28L17 43L9 58L0 47')+area('Back','0 47L10 57L12 66L0 70')+
   area('Glutes','0 68L12 64L16 76Q7 85 0 77')+area('Hamstrings','2 79L16 78L14 104L6 104'):
   area('Chest','0 28L11 27L17 39Q8 46 0 42')+area('Core','0 43L15 42L11 62L0 72')+
   area('Quads','1 74L12 64Q20 74 14 101L6 101L2 87')+area('Adductors','1 74L8 76L5 95L2 87'))
  return `<g transform="translate(${x} 0)" stroke="#0a1d34" stroke-width="1.2"><ellipse cx="0" cy="13" rx="8" ry="10" fill="#85a0b9"/>${[1,-1].map(side=>`<g transform="scale(${side} 1)"><path fill="#93abc1" d="M0 18H5L7 24L17 27L24 39L28 55L34 77L32 85L28 78L21 58L16 45L12 61L17 76L15 104L16 115L13 135L17 142H8L4 103L0 79Z"/>${half}</g>`).join('')}</g>`
 }
 return `<svg viewBox="0 0 224 166" width="100%" role="img" aria-label="Primary areas: ${targets.join(', ')||'unspecified'}">${view(63,false)}${view(161,true)}<g fill="#c8e1f5" font-size="10" font-family="system-ui" text-anchor="middle"><text x="63" y="157">FRONT</text><text x="161" y="157">BACK</text></g></svg>`
}
