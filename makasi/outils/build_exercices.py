"""Construit app/data/exercices.js a partir de free-exercise-db (donnees JSON, The Unlicense).
Les images de cette base ne sont PAS reprises (droits non confirmes) : l'appli dessine ses propres figures.
Usage : python3 -I build_exercices.py chemin/exercises.json chemin/sortie.js"""
import json, re, sys
src, out = sys.argv[1], sys.argv[2]
d = json.load(open(src))
OK_EQ = {'body only':'corps','dumbbell':'halteres','barbell':'barre','kettlebells':'kettlebell','bands':'elastique','cable':'poulie','machine':'machine'}
GRP = {'abdominals':'abdos','chest':'pectoraux','shoulders':'epaules','biceps':'biceps','triceps':'triceps','forearms':'avantbras',
 'quadriceps':'quadriceps','hamstrings':'ischios','glutes':'fessiers','calves':'mollets','lats':'dos','middle back':'dos',
 'lower back':'lombaires','traps':'trapezes','adductors':'adducteurs','abductors':'abducteurs','neck':'trapezes'}
QUOTA = {'shoulders':22,'quadriceps':24,'abdominals':22,'chest':20,'triceps':16,'hamstrings':16,'biceps':14,'middle back':14,
 'lats':12,'forearms':6,'calves':8,'glutes':12,'lower back':8,'traps':6,'adductors':5,'abductors':4}
BAN = ['smith','chain','leverage','bosu','powerlifting','reverse band','guillotine','gorilla','lying against','deficit','with bands',
 'band suspended','sled','car ','tire','atlas','yoke','log ','keg','axle','board press','pin press','anti-gravity','suspended','partner','technique','linear']
MUST = ['Barbell Squat','Bodyweight Squat','Goblet Squat','Dumbbell Squat','Barbell Deadlift','Romanian Deadlift','Pushups','Push-Up Wide',
 'Incline Push-Up','Decline Push-Up','Pullups','Chin-Up','Wide-Grip Lat Pulldown','Barbell Bench Press - Medium Grip','Dumbbell Bench Press',
 'Barbell Incline Bench Press - Medium Grip','Dumbbell Flyes','Plank','Crunches','Bodyweight Walking Lunge','Dumbbell Lunges','Barbell Lunge',
 'Bent Over Barbell Row','One-Arm Dumbbell Row','Seated Cable Rows','Barbell Shoulder Press','Dumbbell Shoulder Press','Side Lateral Raise',
 'Barbell Curl','Dumbbell Bicep Curl','Hammer Curls','Bench Dips','Dips - Triceps Version','Triceps Pushdown','Butt Lift (Bridge)',
 'Barbell Glute Bridge','Barbell Hip Thrust','Single Leg Glute Bridge','Standing Calf Raises','Jumping Jacks','Freehand Jump Squat','Mountain Climbers',
 'Burpee','Leg Press','Lying Leg Curls','Leg Extensions','Face Pull','Band Pull Apart','Russian Twist','Flutter Kicks','Hanging Leg Raise',
 'Air Bike','Kettlebell One-Legged Deadlift','One-Arm Kettlebell Swings','Dumbbell Step Ups','Superman','Hyperextensions (Back Extensions)',
 'Barbell Shrug','Dumbbell Shrug','Side Bridge','Bottoms Up','Cross-Body Crunch','Front Plate Raise','Arnold Dumbbell Press','Seated Calf Raise',
 'Lying Triceps Press','Standing Dumbbell Triceps Extension','Concentration Curls','Close-Grip Barbell Bench Press','Stiff-Legged Dumbbell Deadlift',
 'Wide-Grip Rear Pull-Up','Inverted Row','Chair Squat','Wall Squat','Rope Jumping','Split Squat with Dumbbells','Bench Jump','Star Jump']
EQ_PRI = {'body only':0,'dumbbell':1,'barbell':2,'kettlebells':3,'bands':3,'cable':4,'machine':4}
cand = [x for x in d if x['equipment'] in OK_EQ and x['category'] in ('strength','stretching','cardio','plyometrics','powerlifting')
        and not any(b in x['name'].lower() for b in BAN)]
bymust = {x['name']:x for x in cand}
sel, seen = [], set()
for n in MUST:
    if n in bymust and n not in seen: sel.append(bymust[n]); seen.add(n)
cnt = {}
for x in sel: cnt[x['primaryMuscles'][0]] = cnt.get(x['primaryMuscles'][0],0)+1
rest = sorted([x for x in cand if x['name'] not in seen and x['level']!='expert'],
              key=lambda x:(x['category']=='stretching', EQ_PRI[x['equipment']], x['level']!='beginner', x['category']=='stretching', len(x['name'])))
for x in rest:
    g = x['primaryMuscles'][0]
    if g in QUOTA and cnt.get(g,0) < QUOTA[g]:
        sel.append(x); cnt[g]=cnt.get(g,0)+1; seen.add(x['name'])
# quelques etirements
st = [x for x in cand if x['category']=='stretching' and x['level']=='beginner' and x['name'] not in seen][:14]
sel += st

# --- traduction approximative des noms (le nom anglais reste affiche) ---
EQW = [('Dumbbells',' aux haltères'),('Dumbbell',' aux haltères'),('DB',' aux haltères'),('Barbell',' à la barre'),
       ('Kettlebells',' au kettlebell'),('Kettlebell',' au kettlebell'),('Cable',' à la poulie'),('Band',' à l\'élastique'),('Bands',' à l\'élastique')]
PH = [('off of a','sur un'),(' with ',' avec '),('With','avec'),('Stiff-Legged','jambes tendues'),('Stiff Leg','jambes tendues'),('Grip','prise'),('Bench Press','Développé couché'),('Shoulder Press','Développé épaules'),('Military Press','Développé militaire'),('Push Press','Push press'),
 ('Push-Ups','Pompes'),('Pushups','Pompes'),('Push-Up','Pompes'),('Push-up','Pompes'),('Push Up','Pompes'),('Pull-Up','Traction'),('Pullups','Tractions'),('Chin-Up','Traction supination'),
 ('Lat Pulldown','Tirage vertical'),('Pulldown','Tirage vertical'),('Deadlift','Soulevé de terre'),('Squat','Squat'),('Lunges','Fentes'),('Lunge','Fente'),
 ('Glute Bridge','Pont fessier'),('Hip Thrust','Hip thrust'),('Bridge','Pont'),('Calf Raises','Extensions mollets'),('Calf Raise','Extension mollets'),
 ('Lateral Raise','Élévations latérales'),('Side Lateral Raise','Élévations latérales'),('Front Raise','Élévations frontales'),('Rear Delt','Deltoïde arrière'),
 ('Flyes','Écarté'),('Fly','Écarté'),('Row','Rowing'),('Rows','Rowing'),('Curls','Curl'),('Hammer','Marteau'),('Shrug','Haussement d\'épaules'),
 ('Crunches','Crunchs'),('Crunch','Crunch'),('Plank','Gainage'),('Side Bridge','Gainage latéral'),('Sit-Up','Relevé de buste'),('Leg Raise','Relevé de jambes'),
 ('Leg Press','Presse à cuisses'),('Leg Extensions','Extensions de jambes'),('Leg Curls','Leg curl'),('Step Ups','Montées sur banc'),('Step-up','Montée sur banc'),
 ('Jumping Jacks','Jumping jacks'),('Jump Squat','Squat sauté'),('Mountain Climbers','Grimpeur'),('Stretch','Étirement'),('Extension','Extension'),
 ('Triceps','Triceps'),('Dips','Dips'),('Incline','incliné'),('Decline','décliné'),('Seated','assis'),('Standing','debout'),('Lying','allongé'),
 ('One-Arm','un bras'),('One Arm','un bras'),('Single Leg','une jambe'),('One-Legged','une jambe'),('Alternate','alterné'),('Alternating','alterné'),
 ('Close-Grip','prise serrée'),('Wide-Grip','prise large'),('Reverse','inversé'),('Bent Over','buste penché'),('Walking','marchées'),('Bodyweight','au poids du corps'),
 ('Front','avant'),('Rear','arrière'),('Side','latéral'),('Kneeling','à genoux'),('Overhead','au-dessus de la tête'),('Medium Grip',''),(' - ',' ')]
MOD = [('Bodyweight','au poids du corps'),('Incline','incliné'),('Decline','décliné'),('Seated','assis'),('Standing','debout'),('Lying','allongé'),
 ('One-Arm','un bras'),('One Arm','un bras'),('Single Leg','une jambe'),('Single-Leg','une jambe'),('One-Legged','une jambe'),('Alternate','alterné'),('Alternating','alterné'),
 ('Close-Grip','prise serrée'),('Wide-Grip','prise large'),('Wide','prise large'),('Reverse','inversé'),('Bent Over','buste penché'),('Bent-Over','buste penché'),('Walking','en marchant'),
 ('Kneeling','à genoux'),('Overhead','au-dessus de la tête'),('Romanian','roumain'),('Front','avant'),('Rear','arrière'),('Side','latéral'),('Medium Grip',''),('Freehand','')]
def fr(n):
    s = n; eq = ''; mods = []
    for a,b in [('Bicep Curl','Curl biceps'),('Hammer Curls','Curl marteau'),('Hammer Curl','Curl marteau'),('Side Lateral Raise','Élévations latérales'),
                ('Side Bridge','Gainage latéral'),('Front Raise','Élévations frontales'),('Rear Delt','deltoïde arrière'),('Lat Pulldown','Tirage vertical')]:
        s = s.replace(a,b)
    for a,b in MOD:
        if re.search(r'\b'+re.escape(a)+r'\b', s):
            s = re.sub(r'\b'+re.escape(a)+r'\b','',s)
            if b: mods.append(b)
    for a,b in EQW:
        if re.search(r'\b'+re.escape(a)+r'\b', s):
            s = re.sub(r'\b'+re.escape(a)+r'\b','',s); eq = eq or b
    for a,b in PH:
        s = re.sub(r'\b'+re.escape(a)+r'\b', b, s)
    s = re.sub(r'\s+',' ',s).strip(' -,')
    s = (s + (' ' + ' '.join(mods) if mods else '') + eq).strip()
    return s[:1].upper()+s[1:] if s else n

def pattern(x):
    n = x['name'].lower(); g = x['primaryMuscles'][0]
    R = [(('pull-up','pullup','chin-up','chin up','pulldown'),'traction'),(('swing',),'swing'),
         (('deadlift','good morning','hyperextension','superman'),'charniere'),(('jump','jack','burpee','skip','sprint','bound','hop','climber','bike','running','jog','rope jumping'),'saut'),
         (('lunge','split squat','step up','step-up','step ups'),'fente'),(('squat','leg press','hack'),'squat'),
         (('push-up','pushup','push up'),'pompe'),(('bench press','chest press','fly','flye','floor press','pullover'),'couche'),
         (('row','face pull','pull apart','rear delt'),'rowing'),(('shoulder press','military','overhead press','push press','arnold'),'presse'),
         (('leg curl',),'pont'),(('curl',),'curl'),(('dip',),'dips'),(('triceps','extension','kickback','pushdown','skull'),'triceps'),
         (('lateral','front raise','plate raise','raise') ,'laterale'),(('shrug',),'hausse'),(('calf',),'mollet'),
         (('plank','side bridge'),'gainage'),(('crunch','sit-up','situp','twist','v-up','bottoms up'),'crunch'),
         (('leg raise','knee raise','leg lift','flutter','scissor'),'jambes'),(('bridge','hip thrust','glute','butt lift'),'pont')]
    if x['category']=='stretching' or 'stretch' in n: return 'etirement'
    for keys,p in R:
        if any(k in n for k in keys):
            if p=='laterale' and g not in ('shoulders',): continue
            if p=='triceps' and g not in ('triceps',): continue
            return p
    return {'quadriceps':'squat','hamstrings':'charniere','glutes':'pont','chest':'couche','lats':'rowing','middle back':'rowing',
            'shoulders':'presse','biceps':'curl','triceps':'triceps','abdominals':'crunch','calves':'mollet','forearms':'curl',
            'traps':'hausse','lower back':'charniere','adductors':'fente','abductors':'fente','neck':'hausse'}.get(g,'squat')

LV = {'beginner':1,'intermediate':2,'expert':3}
CAT = {'strength':'force','powerlifting':'force','stretching':'etirement','cardio':'cardio','plyometrics':'cardio'}
res = []
for x in sel:
    res.append({'id':x['id'],'n':fr(x['name']),'en':x['name'],'m':GRP[x['primaryMuscles'][0]],
      'm2':sorted({GRP[m] for m in x['secondaryMuscles'] if m in GRP}-{GRP[x['primaryMuscles'][0]]}),
      'eq':OK_EQ[x['equipment']],'lv':LV[x['level']],'c':CAT[x['category']],'p':pattern(x),
      'cx':1 if x.get('mechanic')=='compound' else 0,'ins':x['instructions']})
with open(out,'w') as f:
    f.write('/* Exercices : données issues de free-exercise-db (github.com/yuhonas/free-exercise-db), domaine public (The Unlicense).\n   Noms français traduits automatiquement ; figures dessinées par APSA. */\n')
    f.write('window.EXOS=' + json.dumps(res, ensure_ascii=False, separators=(',',':')) + ';\n')
from collections import Counter
print(len(res), Counter(r['p'] for r in res), Counter(r['eq'] for r in res))
for r in res[:40]: print(r['n'],'|',r['en'],'|',r['p'])
