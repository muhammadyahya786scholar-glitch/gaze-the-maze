
/* ───────── FLOW: nobody stops talking, nothing stops playing ───────── */
const BQ=[];let BW=0,FD=.016;
const whoName=w=>w==='me'?HERO[G.hero].name:w==='other'?names('{other}'):w==='marker'?'The Marker':w;
function banter(lines){BQ.push(...lines)}
function hushBanter(){BQ.length=0;BW=0;$('sub').classList.remove('on')}
const talking=()=>BQ.length>0||BW>0;
function stepBanter(dt){if(BW>0){BW-=dt;if(BW<=0&&!BQ.length)$('sub').classList.remove('on');return}if(!BQ.length||!['play','run','tally'].includes(G.state))return;const[w,s]=BQ.shift(),t=names(s);$('sub-w').textContent=whoName(w);$('sub-t').textContent=t;$('sub').classList.add('on');const d=1.4+t.length/17;BW=d;speak(cast(w),t).then(q=>{if(q&&BW>0)BW=Math.max(.2,q-(d-BW)+.3)})}
/* strips of paper slide over the picture while the next place is being built */
function wipe(fn){const w=$('wipe');if(w.classList.contains('on'))return;w.className='on';setTimeout(()=>{fn();lastT=performance.now();setTimeout(()=>{w.className='off'},90)},reduced?30:430)}
let autoNext=0,autoFn=null;
function stepAuto(dt){if(G.state!=='tally'||autoNext<=0)return;autoNext-=dt;$('t-next').textContent='Keep going ('+Math.max(1,Math.ceil(autoNext))+')';if(autoNext<=0)autoFn?.()}

/* your own song for the courses. It is read on this device and goes nowhere else */
const OWN={buf:null,raw:null,name:''};
const idb=(m,f)=>new Promise(r=>{try{const q=indexedDB.open('baize',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onerror=()=>r(null);q.onsuccess=()=>{try{const t=q.result.transaction('s',m),k=f(t.objectStore('s'));t.oncomplete=()=>r(k.result);t.onerror=()=>r(null)}catch(e){r(null)}}}catch(e){r(null)}});
function ownLabel(){for(const id of['own-b'])$(id).textContent=OWN.raw||OWN.buf?'Courses play your song. Remove it':'Use my own song'}
async function ownDecode(){if(!OWN.raw||!snd.ctx)return;const r=OWN.raw;OWN.raw=null;try{OWN.buf=await snd.ctx.decodeAudioData(r);
 const b=OWN.buf,d=b.getChannelData(0),n=d.length,loud=i=>Math.abs(d[i])>.012;let a=0,z=n-1;while(a<n&&!loud(a))a+=32;while(z>a&&!loud(z))z-=32;OWN.a=a>=z?0:a/b.sampleRate;OWN.z=a>=z?b.duration:z/b.sampleRate;MUS.set=''}catch(e){OWN.buf=null;bark('That file would not play. Try an MP3, WAV or MP4.',4)}ownLabel()}
$('own-f').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;audio();OWN.name=f.name;OWN.raw=await f.arrayBuffer();idb('readwrite',s=>s.put({n:f.name,b:f},'song'));await ownDecode()};
$('own-b').onclick=()=>{audio();if(OWN.buf||OWN.raw){OWN.buf=OWN.raw=null;idb('readwrite',s=>s.delete('song'));ownLabel()}else $('own-f').click()};
idb('readonly',s=>s.get('song')).then(async v=>{if(v?.b){OWN.name=v.n;OWN.raw=await v.b.arrayBuffer();ownLabel();ownDecode()}});

/* ───────── PACE: every course shifts gear, again and again ───────── */
const streaks=(()=>{const n=44,I=new THREE.InstancedMesh(new THREE.PlaneGeometry(.07,5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#f6ecd2',transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),n);I.frustumCulled=false;I.a=Array.from({length:n},()=>[rnd(6.283),rnd(6,17),rnd(90),rnd(.7,1.3)]);scene.add(I);return I})();
function stepPace(rt){const U=RUN,a=U.flipZ<1e8&&U.flipZ>-1e8,inB=P.z<U.flipZ;let p,s;if(!a)p=(U.z0-P.z)/U.len;else p=inB?(U.flipZ-P.z)/(U.flipZ-U.endZ):(U.z0-P.z)/(U.z0-U.flipZ);if(U.flipOnly)p=(U.z0-P.z)/U.len;s=(p>.84?3:p>.55?2:p>.27?1:0)+(inB||U.flipOnly?1:0);
 if(s>U.stage){U.stage=s;if(p>.1){pop(['','Faster!','Faster!!','FASTER!!!','AS FAST AS IT GOES'][s],P.x,P.y+4.2,P.z);sfx.gear(s);if(!talking())shout('pace',1.8);G.shake=Math.max(G.shake,reduced?0:.4);charge(12)}}
 U.pace=damp(U.pace,1+.1*U.stage,1.4,rt)}
function drawPace(dt){const s=RUN&&G.state==='run'?RUN.pace-1:0,k=reduced?0:s*2.1;camera.userData.k=damp(camera.userData.k||0,reduced?0:s*26,2.5,dt);const f=(camera.userData.f||50)+camera.userData.k;if(Math.abs(f-camera.fov)>.02){camera.fov=f;camera.updateProjectionMatrix()}
 streaks.material.opacity=damp(streaks.material.opacity,Math.min(.55,k*.75),3,dt);streaks.visible=streaks.material.opacity>.02;if(streaks.visible){streaks.a.forEach((q,i)=>{q[2]=(q[2]+dt*(46+s*120)*q[3])%100;_m.compose(_a.set(P.x*.7+Math.cos(q[0])*q[1],camY+4+Math.sin(q[0])*q[1]*.8,P.z-82+q[2]),_q.identity(),_v.set(1,1,1+s*4));streaks.setMatrixAt(i,_m)});streaks.instanceMatrix.needsUpdate=true}}

/* ───────── T: strike the ground, and the sky does not stop ───────── */
let STORM=null,CH=null;const shock=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.2),new THREE.MeshBasicMaterial({map:chalkRing,color:'#ffe9a0',transparent:true,depthWrite:false}));shock.rotation.x=-Math.PI/2;shock.visible=false;scene.add(shock);
function thunder(){if(G.state!=='play'&&G.state!=='run'||STORM||RD||P.turn)return;if(G.ch<UNLOCK.bolt||G.pow<BOLT_COST||P.boltCd>0){sfx.nope();return}G.pow-=BOLT_COST;P.boltCd=24;STORM={t:0,hit:0,next:0,z:0,x0:P.x,z0:P.z};P.inv=Math.max(P.inv,.6);sfx.windup();cry('storm')}
function boltAt(x,y,z,w,big,life=.34){zap(x+rnd(-7,7),y+36,z-rnd(5),x,y,z,w,life);sparks.emit(x,y+.3,z,'#ffe38a',big?20:3,big?9:6,.22,big?8:5);const k=RUN?RUN.k:0;for(const o of moths)if(o.st!=='dead'&&here(o)&&Math.hypot(o.x-x,o.z-z)<3.4)killMoth(o);for(const b of bells)if(!b.hit&&here(b)&&(b.on||b.live)&&Math.hypot(b.x-x,b.z-z)<3)ringBell(b);
 if(RUN){for(const s of RUN.slabs)if(s.wall&&!s.wall.down&&s.k===k&&Math.abs(s.z-z)<4&&Math.abs(s.x-x)<s.w/2)topple(s)}else for(const b of balls)if(b.st==='live'&&b!==white&&Math.hypot(b.x-x,b.z-z)<3.4){const q=norm(b.x-P.x,b.z-P.z);b.vx=q[0]*20;b.vz=q[1]*20;b.kap=0;b.bank=0;b.warded=true;if(b.hunt)resolve(b.hunt,'bolt')}}
function seek(r,max){const o=[],d=q=>Math.hypot(q.x-P.x,q.z-P.z);for(const m of moths)if(m.st!=='dead'&&here(m)&&d(m)<r)o.push([d(m),m.x,m.y,m.z]);for(const b of bells)if(!b.hit&&here(b)&&(b.on||b.live)&&d(b)<r)o.push([d(b)-8,b.x,b.y+1.4,b.z]);if(RUN)for(const s of RUN.slabs)if(s.wall&&!s.wall.down&&here(s)&&d(s)<r)o.push([d(s),s.x,s.y+3,s.z]);for(const H of hunters)if(!H.done)o.push([-9,H.main.x,1,H.main.z]);return o.sort((a,b)=>a[0]-b[0]).slice(0,max)}
function stepStorm(rt){if(CH){CH.t-=rt;CH.n-=rt;G.pow=Math.min(100,G.pow+7*rt);const y=RUN?P.y:0;if(CH.n<0){CH.n=.1;const a=rnd(6.28),b=a+rnd(1,2.4);zap(P.x+Math.cos(a)*.9,y+rnd(.3,2.6),P.z+Math.sin(a)*.9,P.x+Math.cos(b)*1.1,y+rnd(.2,2.8),P.z+Math.sin(b)*1.1,.09,.12)}if(CH.t<=0){CH=null;sfx.rideOff()}}
 const S=STORM;if(!S)return;S.t+=rt;const y=RUN?(P.on?P.on.y:P.y):0;
 if(!S.hit){if(!RUN){P.vx*=.86;P.vz*=.86}if(S.t<.44)return;S.hit=1;S.sx=P.x;S.sz=P.z;S.sy=y;sfx.slam();sfx.bolt();bolt=reduced?.15:.75;G.shake=reduced?0:1;slowmo(.3,.12);for(const o of seek(28,6))boltAt(o[1],o[2],o[3],.8,1);boltAt(P.x,y,P.z-2,1,1);sparks.emit(P.x,y+.3,P.z,'#d8d0bd',50,13,.32,7);if(!talking()&&rnd()<.6)setTimeout(()=>shout('storm',2),900);FS={t:14,cd:.9,bcd:0,x:P.x+2,y:y+6,z:P.z,age:0};return}
 if(S.t<3.7){S.next-=rt;S.z-=rt;while(S.next<0){S.next+=reduced?.22:.021;const a=rnd(6.283),r=5+Math.sqrt(rnd())*24;boltAt(P.x+Math.cos(a)*r*.9,y,P.z-11+Math.sin(a)*r,rnd(.2,.62),0,rnd(.3,.5))}if(S.z<0){S.z=rnd(.09,.17);sfx.zap();if(rnd()<.35)sfx.thunder()}G.shake=Math.max(G.shake,reduced?0:.22);return}
 for(let i=0;i<7;i++){const a=i/7*6.283;zap(P.x+Math.cos(a)*9,y+26,P.z+Math.sin(a)*9,P.x,y+1.5,P.z,.5,.4)}sfx.bolt();sfx.charged();bolt=reduced?.15:.6;STORM=null;CH={t:10,n:0};G.pow=100;P.inv=Math.max(P.inv,.8);cry('charged');pop('Charged!',P.x,y+4,P.z);sparks.emit(P.x,y+1.4,P.z,'#ffe38a',50,10,.26,8)}
function chargedHit(){if(!CH||P.chain)return;P.chain=1;const y=(RUN?P.y:0)+1.2,T=seek(19,4);if(!T.length){const[x,z]=faceDir();T.push([0,P.x+x*9,y-1,P.z+z*9])}for(const o of T){zap(P.x,y,P.z,o[1],o[2],o[3],.4,.26);boltAt(o[1],o[2],o[3],.5,1)}sfx.zap()}
function drawStorm(){const S=STORM;shock.visible=!!(S&&S.hit&&S.t<1.3);if(shock.visible){const k=(S.t-.44)/.86;shock.position.set(S.sx,S.sy+.4,S.sz);shock.scale.setScalar(2+k*17);shock.material.opacity=1-k;shock.rotation.z=Math.floor(clock*12)}if(S&&!S.hit){const k=S.t/.44,g=me().g;g.position.y+=Math.sin(Math.min(1,k)*Math.PI)*3.4;g.rotation.x=k<.6?-.5*k:.9*(k-.6)*2;const s=me();if(s.staff){s.staff.rotation.set(k<.65?-1.1:1.9,0,0);s.staff.position.y=k<.65?1.9:.6}if(s.halo){s.halo.scale.setScalar(1+k*1.3);s.halo.position.y=k<.65?1.5:-.6}P.swung=1}}
