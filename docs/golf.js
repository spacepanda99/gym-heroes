// Golf exercises (from Mike's TikTok favorites and golf training articles) and the Golf 1-7 routines.
// name: [muscle targets, picture, sets and cue]
const golfMoves={
 'Trap bar deadlift':['Hamstrings Glutes Quads Back','trapbar','3 sets · 6 reps · flat back, push the floor away'],
 'Med ball rear-foot split squat':['Quads Glutes Core','ball','3 sets · 8 reps each leg · back foot on bench, turn the ball over the front leg'],
 'Standing crossed-arm turns':['Core Glutes','mat','2 sets · 10 reps each way · arms crossed, turn from the hips'],
 '90/90 cable row with reach':['Back Core Arms','band','3 sets · 10 reps each side · sit 90/90, reach forward, then row and rotate'],
 'Band rotational pull':['Back Core Shoulders','stabilityball','3 sets · 10 reps each side · golf posture, lead hand on a ball, pull back and turn'],
 'Banded bridge pullover':['Glutes Hamstrings Core Back','band','3 sets · 8 reps each leg · hold bridge, pull band overhead, extend one leg'],
 '90/90 rib breathing':['Core Glutes','mat','1 set each side · chest over lead leg, rest on elbows, breathe into lower ribs'],
 'Wall-braced lead-leg rotation':['Quads Glutes Core','kettlebell','3 sets · 8 reps each side · back foot on wall, hinge, coil over front leg'],
 'Pallof press':['Core Shoulders','band','3 sets · 10 reps each side · press straight out, do not let it turn you'],
 'Med ball rotational throw':['Core Glutes Shoulders','ball','4 sets · 6 reps each side · throw hard into a wall'],
 '90/90 hip flow':['Glutes Adductors','mat','2 sets · 8 reps each side · switch hips side to side'],
 'Open books':['Back Core','mat','2 sets · 8 reps each side · lie on side, open top arm'],
 'Half-kneeling hip flexor reach':['Quads Core','mat','2 sets · 8 reps each side · squeeze back glute, reach up'],
 'Hip airplanes':['Glutes Hamstrings','mat','3 sets · 5 reps each leg · hinge on one leg, open and close hips'],
 'Rotational cable hip load':['Glutes Core Quads','band','3 sets · 10 reps each side · load into the trail hip'],
 'Step-out torso rotation':['Core Glutes','band','3 sets · 8 reps each side · step out and turn against cable or band'],
 'Squat rotations':['Quads Glutes Back','mat','1 set · 20 reps · deep squat, rotate and reach'],
 'Banded windmills':['Back Shoulders Hamstrings','band','1 set · 20 reps · hinge, hold band, rotate arm to the sky'],
 'Thread the needle':['Back Shoulders','mat','2 sets · 10 reps each side · slide arm under, then open'],
 'Lying leg windshield wipers':['Core Adductors','mat','3 sets · 12 reps · on back, legs straight up, lower side to side'],
 'Wall hip drops':['Glutes Adductors Core','mat','3 sets · 12 reps · on back, feet on wall, drop knees side to side'],
 'Bent-over stick rotations':['Back Core','stick','3 sets · 12 reps · stick across shoulders, hinge, rotate'],
 'Forearm T-spine rotations':['Back Shoulders','mat','3 sets · 8 reps each side · on knees and one forearm, open elbow up'],
 'Stick follow-through turns':['Back Core Shoulders','stick','3 sets · 12 reps · hinge, turn stick to a full finish'],
 'Speed swings':['Core Shoulders Arms','stick','4 sets · 5 reps each side · swing a club or speed stick as fast as you can'],
 'Med ball slam':['Core Back Shoulders','ball','3 sets · 8 reps · reach tall, slam hard'],
 'Med ball chest pass':['Chest Arms Core','ball','3 sets · 8 reps · explosive pass into a wall'],
 'Lateral bound':['Glutes Quads Calves','mat','3 sets · 5 reps each side · jump sideways, stick the landing'],
 'Half-kneeling cable chop':['Core Shoulders','band','3 sets · 10 reps each side · pull high to low'],
 'Half-kneeling cable lift':['Core Shoulders','band','3 sets · 10 reps each side · pull low to high'],
 'Suitcase carry':['Core Arms','kettlebell','3 sets each side · 30 seconds · one weight, stay tall'],
 'Dead bug':['Core','mat','3 sets · 10 reps each side · low back on the floor'],
 'Bird dog':['Core Back Glutes','mat','3 sets · 8 reps each side · reach long, hips level'],
 'Side plank':['Core Shoulders','mat','3 sets each side · 20 to 30 seconds'],
 'Band lateral steps':['Glutes','band','3 sets · 15 reps each way · band above knees, stay low'],
 'Band external rotation':['Shoulders','band','2 sets · 15 reps each arm · elbow at your side'],
 'Push-up':['Chest Arms Core','mat','3 sets · 10 reps'],
 'Wrist curls':['Arms','dumbbell','2 sets · 15 reps each way · curl and reverse curl']
}
library.push(Object.keys(golfMoves))
const golfArtCache={
 mat:'<path d="M8 72H112" stroke="#39e0ff" stroke-width="7"/><circle cx="34" cy="31" r="8" fill="#cbecff"/><path d="M40 39L62 52L88 66M62 52L45 67M47 42L72 26M62 52L84 43L103 66" stroke="#cbecff" stroke-width="6" fill="none"/>',
 band:'<path d="M13 10V78" stroke="#738bad" stroke-width="7"/><path d="M17 38Q62 12 103 36Q112 45 101 52Q61 40 17 46Z" stroke="#ff9453" stroke-width="5" fill="none"/><path d="M98 30L106 57" stroke="#ffd04a" stroke-width="8"/>',
 ball:'<circle cx="60" cy="45" r="30" fill="#263d60" stroke="#39e0ff" stroke-width="3"/><path d="M32 34Q60 52 88 34M32 58Q60 40 88 58M60 15V75" stroke="#738bad" stroke-width="3" fill="none"/>',
 stabilityball:'<circle cx="78" cy="47" r="29" fill="#263d60" stroke="#cbecff" stroke-width="2"/><path d="M52 47Q78 60 106 47" stroke="#738bad" stroke-width="3" fill="none"/><path d="M8 24Q40 30 58 66" stroke="#ff9453" stroke-width="5" fill="none"/><path d="M52 71L64 62" stroke="#ffd04a" stroke-width="7"/>',
 stick:'<path d="M18 70L101 14" stroke="#cbecff" stroke-width="5"/><path d="M101 14l8 9" stroke="#ffd04a" stroke-width="8"/><path d="M22 28Q55 2 88 20M98 55Q70 84 36 74" stroke="#39e0ff" stroke-width="3" stroke-dasharray="6 6" fill="none"/>',
 trapbar:'<path d="M5 45H32L45 25H75L88 45H115M32 45L45 65H75L88 45" stroke="#cbecff" stroke-width="5" fill="none"/><path d="M13 23V67M107 23V67" stroke="#263d60" stroke-width="11"/><path d="M49 25H71M49 65H71" stroke="#ffd04a" stroke-width="7"/>',
 kettlebell:'<path d="M46 40Q36 12 60 12Q84 12 74 40" stroke="#738bad" stroke-width="9" fill="none"/><circle cx="60" cy="53" r="25" fill="#0b152b" stroke="#39e0ff" stroke-width="3"/>',
 dumbbell:'<path d="M30 45H90" stroke="#cbecff" stroke-width="8"/><path d="M30 25V65M90 25V65" stroke="#263d60" stroke-width="14"/><path d="M19 32V58M101 32V58" stroke="#39e0ff" stroke-width="7"/>'
}
function golfArt(name){
 const move=golfMoves[name]
 return move&&`<svg viewBox="0 0 120 88" width="100%" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${golfArtCache[move[1]]}</svg>`
}
// [name, minutes, notes]. Notes default to the move's sets and cue.
const golfPlans=[
 [['Bike',5],['90/90 hip flow',3],['Open books',3],['Half-kneeling hip flexor reach',3],['Squat rotations',2],['Banded windmills',2],['Thread the needle',3],['Wall hip drops',4],['Lying leg windshield wipers',4],['90/90 rib breathing',4]],
 [['Bike',5],['Squat rotations',2],['Trap bar deadlift',8],['Split squat',7,'3 sets · 8 reps each leg · hold dumbbells'],['Romanian deadlift',6,'3 sets · 8 reps'],['Goblet squat',5,'3 sets · 10 reps'],['Banded bridge pullover',5],['Band lateral steps',4],['Farmer carry',4,'3 sets · 40 seconds']],
 [['Rowing machine',5],['Open books',3],['Med ball rotational throw',6],['Med ball rear-foot split squat',7],['Rotational cable hip load',5],['Band rotational pull',5],['Med ball slam',4],['Kettlebell swing',5,'3 sets · 12 reps · snap the hips'],['Step-out torso rotation',5]],
 [['Elliptical',5],['Dead bug',4],['Bird dog',4],['Pallof press',5],['Side plank',4],['Half-kneeling cable chop',5],['Half-kneeling cable lift',5],['Suitcase carry',4],['Hip airplanes',5]],
 [['Arm bike',5],['Band external rotation',4],['Lat pulldown',6,'3 sets · 10 reps'],['One-arm dumbbell row (bench-supported)',6,'3 sets · 10 reps each arm'],['90/90 cable row with reach',6],['Push-up',4],['Dumbbell shoulder press',5,'3 sets · 8 reps'],['Cable face pull',4,'3 sets · 12 reps'],['Wrist curls',3],['Forearm T-spine rotations',4]],
 [['Bike',6],['Bent-over stick rotations',4],['Stick follow-through turns',4],['Standing crossed-arm turns',3],['Lateral bound',4],['Med ball chest pass',4],['Wall-braced lead-leg rotation',6],['Speed swings',8]],
 [['Rowing machine',6],['90/90 hip flow',3],['Dumbbell step-up',6,'3 sets · 8 reps each leg'],['Incline dumbbell press',6,'3 sets · 8 reps'],['Cable row',6,'3 sets · 10 reps'],['Hip thrust',6,'3 sets · 10 reps'],['Cable woodchop',5,'3 sets · 10 reps each side'],['Pallof press',5],['Hip airplanes',4],['Thread the needle',3]]
]
const golfRoutines=()=>golfPlans.map((plan,k)=>({id:'golf'+(k+1),name:'Golf '+(k+1),items:plan.map(([name,minutes,notes])=>({name,seconds:minutes*60,notes:notes||golfMoves[name]?.[2]||''}))}))
// Adds Golf 1-7 to Mike's battle plans once per phone, so later edits and deletes stick.
function applyGolf(){
 const store='gym-heroes:v1:'+key
 const old=JSON.parse(localStorage.getItem(store)||'{}')
 if(old.golf)return
 const next=update(old,{i:0,op:'read'},Date.now())
 const mine=next.heroes[0],have=mine.lists||[]
 const add=golfRoutines().filter(r=>!have.some(x=>x.id===r.id)).slice(0,Math.max(0,20-have.length))
 mine.lists=[...have,...add]
 next.golf=1
 localStorage.setItem(store,JSON.stringify(next))
}
