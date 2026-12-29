import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ───────── STORY ─────────
   Speakers: me (your soul), other (the soul you follow), marker, or any name.
   {me} and {other} are filled in with the names. */
const PROLOGUE=[
 ['','The Regal shut in 1964. They took the chairs, the bar and most of the light bulbs. Nobody could get the table down the stairs.'],
 ['','So it stayed. Things moved in.'],
 ['other','I\'m going to look down the last pocket. Back by tea.'],
 ['me','{other} said that eleven days ago.'],
 ['marker','Oi. There\'s something on my cloth.'],
 ['me','Oh no.'],
];
const CHAPTERS=[
 {name:'The Morning Nap',ball:'Yellow',game:'Snooker',css:'#d8a522',weather:'Dry, bit of lint',
  intro:[['Pell, sells chalk','You\'re off the spot. You can\'t be off the spot, he\'s up.'],
         ['Pell, sells chalk','Right, listen. He won\'t hit you with the white, that\'s a foul and he\'d die first. He hits the white into something else and THAT hits you. Took my shop out twice.'],
         ['me','I\'m looking for {other}.'],
         ['Pell, sells chalk','Went that way. Owes me for a sandwich.']],
  lamps:[[['other','"{me}. Knew you\'d come. Don\'t eat the sandwiches here, they\'re chalk. All of it is chalk."']],
         [['marker','Missed. Must be the light.'],['me','It wasn\'t the light.'],['marker','...It talks.']]],
  end:[['Pell, sells chalk','You got past the yellow? Hang on, I\'ll walk you to the... no, actually, I won\'t. Good luck.']],
  barks:['Two points. Easy.','Stand still, would you.','I\'ve potted flies off this table.']},
 {name:'Rain on the Green',ball:'Green',game:'English billiards',css:'#3b8f5c',weather:'The skylight leaks',
  intro:[['Tamsin, mends the cloth','Watch your feet, it\'s soaked. Skylight went in \'71 and it\'s been raining on us since.'],
         ['me','Why doesn\'t he fix it?'],
         ['Tamsin, mends the cloth','He put a bucket out. That\'s our lake.'],
         ['Tamsin, mends the cloth','You can run on wet cloth. You can\'t stop on it. Plan ahead.']],
  lamps:[[['other','"Stayed two nights with Tamsin. She sews all day and never says what for. Ask her about the coat."']],
         [['marker','My wife kept score from that end. She\'d have had something to say about you.'],['me','Like what?'],['marker','Never you mind. My shot.']]],
  end:[['me','{other} said to ask about a coat.'],['Tamsin, mends the cloth','It\'s a lady\'s coat. Left on the hook the night they closed. I keep the moths off it, that\'s all.']],
  barks:['Off the wet one.','Billiards. Now that\'s a proper game.','You\'ll catch cold down there.']},
 {name:'The Chalk Storm',ball:'Brown',game:'Eight-ball',css:'#a8673a',weather:'Windy. Close your mouth.',
  intro:[['marker','Eight-ball. My brother-in-law\'s game. You just hit it hard and shout.'],
         ['Brakk, digs up cues','WHAT?'],
         ['me','I didn\'t say anything.'],
         ['Brakk, digs up cues','CAN\'T HEAR YOU, IT\'S THE WIND. IF YOU SEE HIM RACK UP A WHOLE TRIANGLE, GET BEHIND SOMETHING.']],
  lamps:[[['other','"I walked into the same candle four times. Didn\'t tell anyone. Telling you."']],
         [['marker','Where is it you lot think you\'re going?'],['me','The last pocket.'],['marker','There\'s nothing down there. It\'s a bag on a hook. I emptied it for forty years.']]],
  end:[['Brakk, digs up cues','HE STOPPED TO CLEAN HIS GLASSES. GO. GO NOW.']],
  barks:['Right, rack them up.','Can\'t see a thing. Doesn\'t matter.','That one\'s for Dennis.']},
 {name:'The Frozen Cloth',ball:'Blue',game:'Nine-ball',css:'#3f78b8',weather:'Heating\'s off',
  intro:[['me','Is that snow?'],['marker','Ceiling plaster. Boiler went and then the ceiling went.'],
         ['me','You could go home, you know. It\'s freezing.'],
         ['marker','Nine-ball. One ball knocks the next one into you. Mind out.']],
  lamps:[[['other','"He comes in every night. I counted. He never brings anyone. {me}, I don\'t think it\'s about the snooker."']],
         [['marker','Ada wanted to be off by ten. I was on a hundred and twelve. You don\'t walk away from a hundred and twelve.'],['me','Did you get the rest?'],['marker','Missed the next red. She\'d gone by then.']]],
  end:[['me','Is it her coat? On the hook?'],['marker','Your side of the table, please.']],
  barks:['Fast tonight.','One ball into the other.','My hands are cold, that\'s all.']},
 {name:'Three Cushions at Dusk',ball:'Pink',game:'Three-cushion carom',css:'#cf7590',weather:'Mild. Raffle tickets everywhere.',
  intro:[['Lume, does the lights','That\'s not blossom, it\'s raffle tickets. They had a big do here the last night. Never drew the winner.'],
         ['Lume, does the lights','He plays it off the walls this end. Don\'t watch him, watch where the chalk line goes.'],
         ['me','Some of them bend.'],['Lume, does the lights','Yeah, he\'s showing off now. He likes you.']],
  lamps:[[['other','"Found ticket 112. It\'s got Ada written on the back in biro. It\'s in the lamp, you carry it."']],
         [['marker','You go down that hole and that\'s it, table\'s empty. I\'d be a man in a dark room with a stick.'],['me','You could come and have a look for yourself.'],['marker','Hm. Maybe.']]],
  end:[['Lume, does the lights','Just the black left. I\'ve never seen him miss a black. I\'ve been here since it was a cinema.']],
  barks:['Round the houses.','Bit of side on this.','Watch the wall.']},
 {name:'The Last Frame',ball:'Black',game:'All the colours',css:'#cfc8b4',weather:'Power cut',
  intro:[['marker','Fuse has gone. I\'ve one lamp. It\'ll do.'],['me','You could just let me past.'],['marker','I could. Never have, though.']],
  lamps:[[['other','"I can see it from here. There\'s a light on down there. Somebody\'s got the kettle going, I swear."']],
         [['marker','Yellow, green, brown, blue, pink, black. In that order. Get past those and I\'ll shake your hand.'],['me','I haven\'t got hands your size.'],['marker','Then I\'ll wave.']]],
  end:[],
  barks:['Still there, are you.','I don\'t miss blacks.','Slow down a minute, would you.']},
];
const ENDING=[
 ['','The black goes past and keeps rolling until it runs out of table. There isn\'t a lot of table left.'],
 ['marker','Well. I missed.'],
 ['me','By quite a lot.'],
 ['marker','Haven\'t done that since 1964.'],
 ['me','{other} found this. It\'s a raffle ticket. It says Ada on the back.'],
 ['marker','That\'s her sevens. She always put the line through.'],
 ['me','That\'s a phone number.'],
 ['','He reads it twice. Then he puts the cue in the rack, takes the coat off the hook, and remembers to wave.'],
];
const EPILOGUE=[
 ['','It is not a bag on a hook. It goes on for miles, and everyone who ever fell down it is still up, talking.'],
 ['other','I said back by tea.'],
 ['me','It\'s been eleven days.'],
 ['other','It\'s still tea.'],
 ['','Upstairs, somebody finally turns the lamp off. You can hear him going down the steps, not quickly, dialling.'],
];
/* said just before the table goes. One per chapter, null where it holds together */
const BREAK=[null,null,
 [['Brakk, digs up cues','THAT\'S THE SLATE GONE! JUMP! JUMP!'],['marker','Oh, now look what you\'ve done.']],
 [['marker','That table is older than me!'],['me','You\'re the one hitting it!']],
 [['Lume, does the lights','It\'s coming apart. Follow my lights and don\'t look down.'],['me','I looked down.']],
 [['marker','It\'s going. The whole thing\'s going. Well don\'t stand there, you daft article, run!'],['me','Whose side are you on?'],['marker','I haven\'t finished my frame!']]];
/* said just before the room turns over */
const FLIP=[null,null,null,
 [['marker','Right. I\'ll turn the whole thing over. See how you like that.'],['me','You can\'t just turn over a table!'],['marker','I\'ve got a bad back and I\'m doing it anyway.']],
 [['Lume, does the lights','He\'s picked it up. He has actually picked up the table.'],['me','So which way is down?'],['Lume, does the lights','Whichever way your feet are, love.']],
 [['marker','I\'ve lost track of which way up this goes.'],['me','Then leave it alone!'],['marker','I can\'t leave it alone, it\'s in the air!']]];
const SAY={
 pace:['Faster!','Quick, quick, quick!','Right. Now I\'m trying.','Is that all you\'ve got?','Keep up!'],
 storm:['Not the big switch!','That\'s the whole street gone!'],
 flip:['Over she goes!','Other way up!','Hold on to something.','Is that the bottom or the top?'],
 drum:['Round and round!','I\'m getting dizzy myself.'],
 moth:['Moths! In my cloth!','Oh, they\'re eating the good bit.'],
 bolt:['Who touched the fuse box?','Mind the electrics!'],
 ride:['That\'s my ball!','You can\'t drive that!'],
 pot:['In off! That\'s not even your turn!','Good pot. I hate it.'], // things he shouts during play, and what the souls shout back
 tilt:['Hang on. I\'ll just lean on it.','This leg was always short.','Whoops. Mind the balls.','Dennis sawed that leg for a bet.'],
 other:['And the other way!','Steady. Steady.','Here comes the rest of them.'],
 level:['There. Level. Nearly.','That\'s going to need a beer mat.'],
 run:['Left a bit! No, your left!','Don\'t you dare fall down there.','That\'s the good slate!','Keep going, keep going!','I can\'t watch.'],
 stab:['Hold still!','Got you. No.','Mind your head!'],
 fire:['Who let that in here?','That\'s my best cloth!','Right. That\'s going on your bill.'],
 trick:['Got you! Oh. No.','That was an ornament.','There\'s two of you?'],
 clap:['Lucky.','Who\'s clapping?','Quiet in the cheap seats.']};
const CRY={oren:{storm:['All of it! Now!','Come on then!'],charged:['I can feel that in my teeth.'],swing:['Have that!','Shift!','Out of it!'],bolt:['Lights on!','Hit it!'],ride:['My turn now!','Mind out, I\'m rolling!'],flip:['Oh, my stomach.','That was the floor!'],circle:['Stay out.','Not in here.'],fire:['Right, that is it!','Everybody move!'],hurt:['Ow, that hurt!','Hey, watch it!','That really hurt.'],ward:['Nope.','Get off!'],fly:['I\'m flying! I hate it!','Don\'t look down!'],hand:['Got it!','Grab on!'],land:['Still here!'],fall:['No no no!'],full:['I\'ve had enough of this.']},
 isha:{storm:['Let it pour!','Everything at once!'],charged:['Ooh, that tickles.'],swing:['Move along!','Excuse me!','And stay down!'],bolt:['Bright idea!','Strike!'],ride:['Let me drive!','Rolling, rolling!'],flip:['Again, again!','Upside down!'],echo:['I\'m over here!','Which one\'s me?'],hush:['Hush now.','Quiet, please.'],hurt:['Ow, that hurt!','That was rude!','Not the face.'],ward:['No thank you.','Off you go!'],fly:['Oh, I like this!'],hand:['Got you!','Come here!'],land:['Did you see that?'],fall:['Oh no, no!'],full:['Oh, I\'m ready.']}};

/* little ink portraits for the dialogue slip */
const FACES={
 oren:'<path d="M20 34 78 28 84 78 24 86Z" fill="#4f86b4"/><path d="M33 46 71 42 74 71 36 76Z" fill="#241a13"/><path d="M44 52v13M62 50v13" stroke="#f6d58a" stroke-width="7"/><path d="M50 30C38 18 52 12 50 3c14 9 16 19 6 27Z" fill="#df7a22"/>',
 isha:'<circle cx="50" cy="54" r="31" fill="#f2e6c9"/><path d="M50 9v10M20 22l8 8M80 22l-8 8M8 50h9M92 50h-9" /><path d="M66 27 58 38l8 7-5 9" stroke="#b98618" stroke-width="4"/><ellipse cx="40" cy="56" rx="5" ry="8" fill="#241a13"/><ellipse cx="62" cy="56" rx="5" ry="8" fill="#241a13"/><path d="M46 72q6 4 11-1"/>',
 marker:'<path d="M24 40q-4 46 27 48 30-3 26-48Z" fill="#d7ad8b"/><path d="M14 40q36-24 74-2l-8 7q-30-8-58 2Z" fill="#3f7a55"/><circle cx="38" cy="55" r="10" fill="#f6ecd0"/><circle cx="63" cy="54" r="10" fill="#f6ecd0"/><path d="M48 54h5M38 55v2M63 54v2" stroke-width="4"/><path d="M29 74q10-9 21-3 12-6 22 2-11 7-22 3-10 5-21-2Z" fill="#efe9da"/>',
 folk:'<path d="M37 92q-9-30 6-42-10-34 8-38 17 4 7 38 15 14 6 42Z" fill="#d9b57c"/><path d="M35 72q15 6 30 0l1 20H36Z" fill="var(--accent)"/><path d="M45 29v3M56 28v3" stroke-width="5"/><path d="M46 39q5 3 9-1"/>'};
