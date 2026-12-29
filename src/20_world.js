
/* ───────── WORLD ───────── */
const $=id=>document.getElementById(id), V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const W=17, SL=58, R=1.5, PR=.55, PK=2.7;          // half width, section length, ball radius, soul radius, pocket radius
const LOOK=[
 {top:'#6f9a94',hor:'#ead7a0',fog:'#d8c490',dens:.0062,ground:'#33683f',base:'#2b5a36',tip:'#6f9550',sun:'#ffe3b0',sunI:3.1,hemi:1.05,lamp:9,blade:.26,wx:'lint',edge:'hills',land:['#7f9457','#5d7a4d','#a99a5c']},
 {top:'#3c5550',hor:'#93a596',fog:'#76897c',dens:.0088,ground:'#27523d',base:'#1f4735',tip:'#4f7d5e',sun:'#dbe6da',sunI:1.9,hemi:1.0,lamp:7,blade:.3,wx:'rain',edge:'pines',land:['#3f6250','#2f4d43','#5b7a68']},
 {top:'#8f6038',hor:'#d9a868',fog:'#bd8c58',dens:.0125,ground:'#7a5636',base:'#6a4a2e',tip:'#a98254',sun:'#ffd6a0',sunI:2.6,hemi:.95,lamp:7,blade:.2,wx:'dust',edge:'dunes',land:['#a8713f','#8a5830','#c89658']},
 {top:'#7893a8',hor:'#e3e4dc',fog:'#c3ced2',dens:.0075,ground:'#a9b9c0',base:'#8fa5b0',tip:'#e8ebe6',sun:'#fff6e6',sunI:2.4,hemi:1.05,lamp:8,blade:.17,wx:'snow',edge:'bergs',land:['#dfe4e2','#a9bfca','#7f9db0']},
 {top:'#574a72',hor:'#e39a7e',fog:'#a96f70',dens:.0068,ground:'#6d3f50',base:'#5c3445',tip:'#a96a74',sun:'#ffbd92',sunI:2.7,hemi:.9,lamp:8,blade:.27,wx:'petal',edge:'orchard',land:['#8f4f63','#6b3a58','#c47a72']},
 {top:'#0b1013',hor:'#2b3736',fog:'#182021',dens:.0088,ground:'#22493a',base:'#1b3d30',tip:'#4a7259',sun:'#ffe6b8',sunI:2.1,hemi:.32,lamp:12,blade:.26,wx:'storm',edge:'roofs',land:['#26302f','#1b2425','#343c38']},
];
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const renderer=new THREE.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(50,1,.1,420);
const sun=new THREE.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-30,right:30,top:34,bottom:-30,near:1,far:120});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;
const hemi=new THREE.HemisphereLight('#fff','#234',1), heart=new THREE.PointLight('#ffc27a',18,13,1.7);
scene.add(sun,sun.target,hemi,heart);

const composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:matchMedia('(pointer:coarse)').matches?2:4}));
composer.addPass(new RenderPass(scene,camera));
composer.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',   // tame single-pixel glare before the bloom
 fragmentShader:'uniform sampler2D tDiffuse;varying vec2 v;void main(){vec3 c=texture2D(tDiffuse,v).rgb;if(!(c.r+c.g+c.b<1e5))c=vec3(1.);gl_FragColor=vec4(clamp(c,0.,3.5),1.);}'}));
const bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.14,.4,1.1);composer.addPass(bloom);composer.addPass(new OutputPass());
const lens=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},blur:{value:.5},hush:{value:0},px:{value:new THREE.Vector2(.001,.001)}},   // photographed like a small model: shallow focus, warm print, paper grain
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float t,blur,hush;uniform vec2 px;varying vec2 v;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2))+t)*43758.5);}
 void main(){float k=smoothstep(.2,.52,abs(v.y-.46))*blur*7.+hush*1.5*dot(v-.5,v-.5)*8.;vec3 c=texture2D(tDiffuse,v).rgb;float w=1.;
 if(k>.3){for(int i=0;i<10;i++){float a=float(i)*2.4,q=sqrt(float(i)+.6)/3.2;c+=texture2D(tDiffuse,v+vec2(cos(a),sin(a))*q*k*px).rgb;w+=1.;}}c/=w;
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.86-hush*.6);c=c*vec3(1.03,.995,.93)+vec3(.022,.015,.012);c=mix(c,c*vec3(1.12,.98,.72),hush*.7);
 float g=h(floor(gl_FragCoord.xy/1.5));c+=(g-.5)*.05*(1.-l*.5);vec2 d=v-.5;c*=1.-dot(d,d)*.42;gl_FragColor=vec4(c,1.);}`});
composer.addPass(lens);
const PHONE=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<1100;   // lighter picture on phones and tablets
let ratio=Math.min(devicePixelRatio||1,PHONE?1.3:1.6);if(PHONE)sun.shadow.mapSize.set(1024,1024);
function size(){const w=innerWidth||800,h=innerHeight||600,a=w/h;camera.aspect=a;
 camera.fov=camera.userData.f=clamp(2*Math.atan(Math.tan(.44)*Math.max(1,1.12/a))*57.3,48,78);camera.updateProjectionMatrix();
 renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);composer.setPixelRatio(ratio);composer.setSize(w,h);lens.uniforms.px.value.set(1/w,1/h)}
addEventListener('resize',size);size();

/* textures drawn in code */
function canvasTex(w,h,draw,rep,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
const clothTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#ddd';g.fillRect(0,0,w,h);
 for(let i=0;i<26000;i++){const v=170+rnd(85)|0;g.strokeStyle=`rgba(${v},${v},${v},.5)`;const x=rnd(w),y=rnd(h);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-3,3),y+rnd(3,9));g.stroke()}
 for(let i=0;i<40;i++){const x=rnd(w),y=rnd(h),r=rnd(20,90),k=g.createRadialGradient(x,y,0,x,y,r);const d=rnd()<.5?'0,0,0':'255,255,255';k.addColorStop(0,`rgba(${d},.09)`);k.addColorStop(1,`rgba(${d},0)`);g.fillStyle=k;g.fillRect(0,0,w,h)}},[6,60]);
// brush marks and thumbprints: laid over nearly everything so nothing is perfectly smooth
const paintTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#e6e6e6';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=195+rnd(60)|0;g.strokeStyle=`rgba(${v},${v},${v},.5)`;g.lineWidth=rnd(2,9);const x=rnd(w),y=rnd(h),a=rnd(-.5,.5);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*rnd(20,70),y+Math.sin(a)*40);g.stroke()}
 for(let k=0;k<9;k++){const x=rnd(w),y=rnd(h),a=rnd(6);g.strokeStyle='rgba(120,110,100,.28)';g.lineWidth=2;for(let q=4;q<36;q+=5){g.beginPath();g.ellipse(x,y,q*.7,q,a,rnd(.6),rnd(4.6,6.2));g.stroke()}}},[1,1]);
const weaveTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#c9c9c9';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=5)for(let x=0;x<w;x+=5){const v=((x+y)/5%2?150:235)+rnd(-22,22)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,4.4,4.4)}for(let i=0;i<500;i++){g.strokeStyle=`rgba(${rnd()<.5?'255,255,255':'70,70,70'},.35)`;const x=rnd(w),y=rnd(h);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+rnd(-9,9),y+rnd(-9,9),x+rnd(-12,12),y+rnd(-12,12));g.stroke()}},[5,3]);
const NZ=(x,y,z)=>Math.sin(x*1.7+y*2.3)*.5+Math.sin(y*3.1+z*2.7+1.3)*.3+Math.sin(z*4.3+x*3.7+.7)*.2;
function lump(g,a=.05,f=1){const q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),l=Math.hypot(x,y,z)||1,n=NZ(x*f,y*f,z*f)*a;q.setXYZ(i,x+x/l*n,y+y/l*n,z+z/l*n)}g.computeVertexNormals();return g}   // hand-shaped, not lathe-perfect
const woodTex=canvasTex(256,1024,(g,w,h)=>{g.fillStyle='#6d3820';g.fillRect(0,0,w,h);
 for(let i=0;i<420;i++){const x=rnd(w);g.strokeStyle=`rgba(${rnd()<.6?'30,10,4':'190,110,60'},${rnd(.05,.2)})`;g.lineWidth=rnd(.5,3);g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rnd(-22,22),h*.3,x+rnd(-22,22),h*.7,x,h);g.stroke()}},[1,12]);
const ashTex=canvasTex(128,1024,(g,w,h)=>{g.fillStyle='#dcb57c';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=`rgba(110,64,24,${rnd(.1,.35)})`;g.lineWidth=rnd(.6,2);const y=rnd(h),x=rnd(w);g.beginPath();g.moveTo(x-9,y+120);g.lineTo(x,y);g.lineTo(x+9,y+120);g.stroke()}});

/* reflections: every ball mirrors the long table lamp */
const pmrem=new THREE.PMREMGenerator(renderer);let envRT;
function makeEnv(L){const s=new THREE.Scene();
 const dome=new THREE.Mesh(new THREE.SphereGeometry(60,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{a:{value:new THREE.Color(L.top)},b:{value:new THREE.Color(L.hor)},c:{value:new THREE.Color(L.ground)}},
  vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 a,b,c;varying vec3 p;void main(){vec3 k=mix(b,a,smoothstep(0.,.7,p.y));gl_FragColor=vec4(mix(c*.5,k,smoothstep(-.12,.03,p.y)),1.);}'}));
 s.add(dome);for(const x of[-9,0,9]){const m=new THREE.Mesh(new THREE.PlaneGeometry(5,16),new THREE.MeshBasicMaterial({color:new THREE.Color('#fff0cf').multiplyScalar(L.lamp),side:THREE.DoubleSide}));m.position.set(x,24,-6);m.rotation.x=Math.PI/2;s.add(m)}
 envRT?.dispose();envRT=pmrem.fromScene(s,.01);scene.environment=envRT.texture;scene.environmentIntensity=L.wx==='storm'?.75:.62}

/* sky */
const skyC=document.createElement('canvas');skyC.width=2048;skyC.height=1024;const skyT=new THREE.CanvasTexture(skyC);skyT.colorSpace=THREE.SRGBColorSpace;
const sky=new THREE.Mesh(new THREE.SphereGeometry(380,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{m:{value:skyT},fl:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;uniform float fl;varying vec2 v;void main(){vec3 c=texture2D(m,v).rgb;gl_FragColor=vec4(c+fl*(c+.12)*vec3(1.6,1.8,2.2),1.);}'}));sky.renderOrder=-1;scene.add(sky);
function paintSky(top,hor,low,stars){const g=skyC.getContext('2d'),w=2048,h=1024,T=new THREE.Color(top),H=new THREE.Color(hor),F=new THREE.Color(low),c=new THREE.Color();   // a backdrop, painted with a wide brush
 const at=y=>{const e=(.5-y/h)*2;return e<.03?c.copy(F):e<.12?c.copy(F).lerp(H,(e-.03)/.09):c.copy(H).lerp(T,Math.min(1,(e-.12)/.5))};
 for(let y=0;y<h;y+=8){g.fillStyle='#'+at(y).getHexString();g.fillRect(0,y,w,9)}g.lineCap='round';
 for(let i=0;i<5200;i++){const y=rnd(h*.56),x=rnd(-60,w);at(y+rnd(-46,46));c.offsetHSL(rnd(-.012,.012),0,rnd(-.03,.035));g.strokeStyle='#'+c.getHexString();g.globalAlpha=.55;g.lineWidth=rnd(5,22);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+60,y+rnd(-14,14),x+rnd(70,190),y+rnd(-12,12));g.stroke()}
 g.globalAlpha=1;if(stars)for(let i=0;i<260;i++){g.fillStyle='#d9d3bd';g.beginPath();g.arc(rnd(w),rnd(h*.42),rnd(.8,2.6),0,7);g.fill()}skyT.needsUpdate=true}

/* the nap: thousands of cloth fibres that bend away from balls and from you */
const NB=16, FIB={uC:{value:new THREE.Vector2()},uT:{value:0},uH:{value:.6},uPush:{value:Array.from({length:NB},()=>V(0,0,0))},uPk:{value:Array.from({length:8},()=>new THREE.Vector2(999,999))},uBase:{value:new THREE.Color()},uTip:{value:new THREE.Color()},uWind:{value:.12}};
const fibres=(()=>{const g=new THREE.InstancedBufferGeometry(),N=PHONE?17000:42000,w=.032;
 g.setAttribute('position',new THREE.Float32BufferAttribute([-w,0,0,w,0,0,-w*.75,.5,0,w*.75,.5,0,0,1,0],3));
 g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,2,1,3,2,3,4]);
 const o=new Float32Array(N*4);for(let i=0;i<N;i++){o[i*4]=rnd(36);o[i*4+1]=rnd(54);o[i*4+2]=rnd(6.28);o[i*4+3]=rnd()}
 g.setAttribute('off',new THREE.InstancedBufferAttribute(o,4));g.instanceCount=N;
 const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,FIB);
  s.vertexShader='attribute vec4 off;uniform vec2 uC;uniform float uT,uH,uWind;uniform vec3 uPush['+NB+'];uniform vec2 uPk[8];varying float vY,vR;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  vec2 box=vec2(36.,54.);vec2 b=vec2(off.x-18.,mod(off.y-uC.y+27.,54.)-27.+uC.y);
  float h=uH*(.55+off.w*.7);if(abs(b.x)>${(W-.15).toFixed(2)})h=0.;
  for(int i=0;i<8;i++){if(distance(b,uPk[i])<${(PK+.15).toFixed(2)})h=0.;}
  h*=1.-smoothstep(22.,27.,abs(b.y-uC.y));
  float a=off.z,y=position.y;vec2 bend=vec2(sin(uT*1.7+b.x*.35+b.y*.22),cos(uT*1.3+b.y*.3))*uWind+vec2(cos(a*3.),sin(a*5.))*.22;
  float flat_=0.;for(int i=0;i<${NB};i++){vec2 d=b-uPush[i].xy;float l=length(d),r=uPush[i].z;if(l<r){float k=1.-l/r;bend+=normalize(d+.001)*k*1.5;flat_=max(flat_,k);}}
  h*=1.-flat_*.55;vec3 transformed=vec3(b.x+cos(a)*position.x+bend.x*y*y*h,y*h,b.y+sin(a)*position.x+bend.y*y*y*h);vY=y;vR=off.w;`);
  s.fragmentShader='uniform vec3 uBase,uTip;varying float vY,vR;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=mix(uBase,uTip,vY*vY*(.45+vR*.55));').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
 const M=new THREE.Mesh(g,m);M.frustumCulled=false;M.receiveShadow=true;scene.add(M);return M})();

/* weather: a box of particles that wraps around the camera */
const WX={c:{value:V()},t:{value:0},vel:{value:V()},box:{value:V(56,30,60)},sz:{value:1},col:{value:new THREE.Color()},al:{value:1},sway:{value:0},px:{value:1}};
const wrap=`uniform vec3 c,vel,box;uniform float t,sway;vec3 wr(vec3 p,float s){vec3 q=p*box+vel*t+vec3(sin(t*.9+s*40.),sin(t*.7+s*70.)*.5,cos(t*.8+s*55.))*sway;return mod(q-c+box*.5,box)-box*.5+c;}`;
const flakes=(()=>{const n=1500,g=new THREE.BufferGeometry(),p=new Float32Array(n*3).map(()=>rnd()),s=new Float32Array(n).map(()=>rnd());g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('s',new THREE.BufferAttribute(s,1));
 const P=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:WX,
 vertexShader:wrap+`uniform float sz,px;attribute float s;varying float a,r;void main(){vec4 m=modelViewMatrix*vec4(wr(position,s),1.);gl_Position=projectionMatrix*m;gl_PointSize=min(sz*px*(.4+s)*320./-m.z,46.*px);a=smoothstep(1.5,5.,-m.z);r=s*6.3+t*(s-.5)*3.;}`,
 fragmentShader:`uniform vec3 col;uniform float al,sz;varying float a,r;void main(){vec2 q=gl_PointCoord-.5;q=mat2(cos(r),-sin(r),sin(r),cos(r))*q;if(sz>.19){if(abs(q.x)>.42||abs(q.y)>.24||(abs(q.x)>.3&&abs(fract(q.y*9.)-.5)<.18))discard;q*=.5;}float d=length(q);if(d>(sz>.19?.46:.34+.1*sin(atan(q.y,q.x)*5.+r)))discard;gl_FragColor=vec4(col*(.8+.2*step(.0,q.x+q.y)),al*a);}`}));P.frustumCulled=false;scene.add(P);return P})();
const rain=(()=>{const n=1700,g=new THREE.BufferGeometry(),p=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){const a=[rnd(),rnd(),rnd()];p.set(a,i*6);p.set(a,i*6+3);e[i*2+1]=1}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(e,1));
 const M=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:WX,vertexShader:wrap+'attribute float e;varying float a;void main(){vec3 q=wr(position,0.)-vel*.022*e;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);a=(1.-e)*.38+.05;}',fragmentShader:'uniform vec3 col;varying float a;void main(){gl_FragColor=vec4(col,a);}'}));M.frustumCulled=false;scene.add(M);return M})();
function setWeather(k){rain.visible=k==='rain'||k==='storm';flakes.visible=!rain.visible;const s=(v,sz,col,al,sw,n)=>{WX.vel.value.set(...v);WX.sz.value=sz;WX.col.value.set(col);WX.al.value=al;WX.sway.value=sw;flakes.geometry.setDrawRange(0,n)};
 ({lint:()=>s([.6,.1,.3],.07,'#efe6cc',.9,1.2,260),rain:()=>s([-3,-34,2],1,'#d5efe6',1,0,0),dust:()=>s([26,-.6,5],.1,'#d8b98a',.8,1.4,1500),snow:()=>s([1.4,-3.6,.8],.12,'#ffffff',.95,.9,1500),petal:()=>s([1.8,-1.7,.8],.2,'#e8c9a0',1,1.8,420),storm:()=>s([-9,-38,3],1,'#8fb0b8',1,0,0)})[k]()}

/* ───────── BALLS ───────── */
const SNK={red:['#97231c',1],yellow:['#d9a521',2],green:['#0e7a46',3],brown:['#6e3a1c',4],blue:['#28559a',5],pink:['#d98a96',6],black:['#0d0d10',7]};
const POOL=['#d9a521','#28508f','#b02c1f','#54316e','#cf6a26','#23694a','#6d2224','#17161a'];
const matCache={},ballGeo=new THREE.SphereGeometry(R,48,32);
function ballMat(kind){if(matCache[kind])return matCache[kind];
 const map=canvasTex(1024,512,(g,w,h)=>{
  const num=/^n/.test(kind)?+kind.slice(1):0,base=num?POOL[(num-1)%8]:kind==='white'?'#f5efdd':kind==='spot'?'#ecd98d':SNK[kind][0];
  g.fillStyle=num>8?'#f3ecd9':base;g.fillRect(0,0,w,h);if(num>8){g.fillStyle=base;g.fillRect(0,h*.27,w,h*.46)}
  if(num)for(const x of[w*.25,w*.75]){g.fillStyle='#f6f0df';g.beginPath();g.ellipse(x,h/2,66,66,0,0,7);g.fill();g.fillStyle='#15120f';g.font='bold 78px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(num,x,h/2+5)}
  if(kind==='white'||kind==='spot'){g.fillStyle='#b3121d';for(const[x,y]of[[.12,.5],[.37,.5],[.62,.5],[.87,.5],[.5,.12],[.5,.88]]){g.beginPath();g.ellipse(x*w,y*h,y===.5?11:40,11,0,0,7);g.fill()}}
  for(let i=0;i<26;i++){g.strokeStyle=`rgba(${rnd()<.5?'255,255,255':'0,0,0'},${rnd(.03,.1)})`;g.lineWidth=rnd(1,3);g.beginPath();const x=rnd(w),y=rnd(h);g.arc(x,y,rnd(10,50),rnd(6),rnd(6));g.stroke()}
  for(let i=0;i<7;i++){const x=rnd(w),y=rnd(h*.2,h*.8),r=rnd(10,34),k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,'rgba(120,175,220,.32)');k.addColorStop(1,'rgba(120,175,220,0)');g.fillStyle=k;g.fillRect(x-r,y-r,r*2,r*2)}});
 return matCache[kind]=new THREE.MeshPhysicalMaterial({map,roughness:.34,clearcoat:.85,clearcoatRoughness:.12,envMapIntensity:1,bumpMap:paintTex,bumpScale:.35})}
const valueOf=k=>k==='white'?0:k==='spot'?2:k[0]==='n'?((+k.slice(1)-1)%7)+1:SNK[k][1];
const colourOf=k=>k==='white'?'#fff6df':k==='spot'?'#ecd98d':k[0]==='n'?POOL[(+k.slice(1)-1)%8]:SNK[k][0];
const balls=[];
function addBall(kind,x,z,drop=0){const m=new THREE.Mesh(ballGeo,ballMat(kind));m.castShadow=m.receiveShadow=true;m.rotation.set(rnd(6),rnd(6),rnd(6));
 const b={kind,val:valueOf(kind),x,z,y:R+drop,vx:0,vz:0,vy:0,m,st:drop?'drop':'live',born:0};m.position.set(x,b.y,z);scene.add(m);balls.push(b);return b}
function killBall(b){scene.remove(b.m);b.dead=true;const i=balls.indexOf(b);if(i>=0)balls.splice(i,1)}

/* ───────── THE TWO SOULS ───────── */
const souls=[],STEP={value:0};   // characters are posed 12 times a second, like a puppet film
function stitches(p,r,y,n,col){for(let i=0;i<n;i++){const a=i/n*6.283,m=mesh(new THREE.CapsuleGeometry(.012,.05,2,5),std(col),Math.cos(a)*r,y+Math.sin(i*2.1)*.012,Math.sin(a)*r,p);m.rotation.set(0,-a,.5);m.castShadow=false}}
const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.9,...o});
function soulMat(color,rim,o={}){const{flutter,...rest}=o,m=new THREE.MeshStandardMaterial({color,roughness:.95,map:weaveTex,bumpMap:weaveTex,bumpScale:1.4,side:THREE.DoubleSide,...rest});
 m.onBeforeCompile=s=>{s.uniforms.uT=STEP;s.uniforms.rim={value:new THREE.Color(rim).multiplyScalar(.22)};
  s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.flutter===false?'':'float fl=smoothstep(.75,.0,position.y);transformed.x+=sin(uT*5.+position.y*7.+position.z*4.)*.06*fl;transformed.z+=cos(uT*4.3+position.y*6.+position.x*5.)*.07*fl;'));
  s.fragmentShader='uniform vec3 rim;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=rim*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.6);')};return m}
const lathe=(p,seg=40,scal=0)=>{const g=new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),seg),q=g.attributes.position;
 if(scal)for(let i=0;i<q.count;i++){const y=q.getY(i);if(y<.35){const a=Math.atan2(q.getZ(i),q.getX(i));q.setY(i,y+Math.abs(Math.sin(a*scal))*.2*(1-y/.35))}}g.computeVertexNormals();return g};
class Ribbon{static floor=.25;constructor(col,n=11,w=.13,len=.17){this.n=n;this.w=w;this.len=len;this.p=Array.from({length:n},()=>V());this.o=this.p.map(()=>V());
  const g=this.g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));const ix=[];for(let i=0;i<n-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);
  this.m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.35,side:THREE.DoubleSide,roughness:.8}));this.m.frustumCulled=false;this.m.castShadow=true;scene.add(this.m)}
 update(a,t,dt,wind){const p=this.p,o=this.o;if(p[0].distanceTo(a)>4)p.forEach((q,i)=>{q.copy(a);q.z+=i*.1;o[i].copy(q)});p[0].copy(a);const v=V();
  for(let i=1;i<this.n;i++){v.copy(p[i]).sub(o[i]).multiplyScalar(.9);o[i].copy(p[i]);p[i].add(v);p[i].y-=1.6*dt*dt*30;p[i].x+=(Math.sin(t*4+i*.7)*.35+wind)*dt*.6;p[i].z+=(.7+Math.sin(t*3+i)*.3)*dt;if(p[i].y<Ribbon.floor)p[i].y=Ribbon.floor}
  for(let k=0;k<3;k++)for(let i=1;i<this.n;i++){v.copy(p[i]).sub(p[i-1]);const l=v.length()||1;p[i].copy(p[i-1]).addScaledVector(v,this.len/l)}
  const q=this.g.attributes.position;for(let i=0;i<this.n;i++){const w=this.w*(1-i/this.n*.55),c=Math.sin(t*3+i*.6)*.4;q.setXYZ(i*2,p[i].x-w*Math.cos(c),p[i].y+w*Math.sin(c),p[i].z);q.setXYZ(i*2+1,p[i].x+w*Math.cos(c),p[i].y-w*Math.sin(c),p[i].z)}q.needsUpdate=true;this.g.computeVertexNormals()}
}
const glow=(c,k)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)});
const mesh=(g,m,x=0,y=0,z=0,p)=>{const a=new THREE.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;p?.add(a);return a};
const chalkRing=canvasTex(512,512,(g,w)=>{for(let k=0;k<4;k++){g.strokeStyle=`rgba(255,255,255,${.35+k*.15})`;g.lineWidth=6+k*4;g.beginPath();for(let a=0;a<6.6;a+=.09){const q=222+k*3+Math.sin(a*5+k)*5+rnd(-3,3);g.lineTo(w/2+Math.cos(a+k)*q,w/2+Math.sin(a+k)*q)}g.stroke()}g.globalCompositeOperation='destination-out';for(let i=0;i<5200;i++){g.fillStyle=`rgba(0,0,0,${rnd(.3,1)})`;g.fillRect(rnd(w),rnd(w),rnd(1,4),rnd(1,4))}});
function makeSoul(who){const g=new THREE.Group(),head=new THREE.Group();head.position.y=1.5;g.add(head);const s={who,g,head,rib:[],anchors:[],flame:null,hands:[]};
 if(who==='oren'){
  mesh(lathe([[.05,1.22],[.22,1.18],[.33,.95],[.4,.6],[.52,.22],[.6,.02]],40,5),soulMat('#2a3560','#5a78d8'),0,0,0,g);
  mesh(lathe([[.06,1.28],[.3,1.2],[.44,.98],[.5,.82]],32),soulMat('#b8432c','#ff8a4a',{flutter:false}),0,0,0,g);
  stitches(g,.5,.84,22,'#ead9b0');for(const y of[.9,.72,.54]){const b=mesh(new THREE.CylinderGeometry(.05,.05,.025,12),std('#e2c28c'),0,y,.5-y*.06,g);b.rotation.x=1.5}const pt=mesh(new THREE.BoxGeometry(.2,.18,.02),std('#8c8f58',{map:weaveTex}),-.3,.4,.33,g);pt.rotation.set(-.3,-.7,.2);
  const chalk=new THREE.MeshStandardMaterial({color:'#4a86ba',roughness:1,map:paintTex,bumpMap:paintTex,bumpScale:3}),c=mesh(lump(new RoundedBoxGeometry(.8,.72,.76,5,.06),.05,4),chalk,0,.1,0,head);c.rotation.z=.07;
  const q=c.geometry.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i);if(x>.25&&y>.2)q.setXYZ(i,x-.12,y-.13,z);if(x<-.3&&y<-.25&&z<0)q.setXYZ(i,x+.1,y+.08,z+.08)}c.geometry.computeVertexNormals();
  mesh(new THREE.CylinderGeometry(.24,.14,.12,24),new THREE.MeshStandardMaterial({color:'#1b4878',roughness:1}),0,.42,0,head);
  mesh(new RoundedBoxGeometry(.58,.46,.1,3,.05),new THREE.MeshStandardMaterial({color:'#0b1220',roughness:1}),0,.08,.36,head);
  for(const x of[-.14,.14])s['e'+x]=mesh(new THREE.CapsuleGeometry(.045,.1,4,10),glow('#ffd890',1.25),x,.09,.42,head);
  s.flame=new THREE.Group();s.flame.position.y=.44;head.add(s.flame);mesh(lathe([[0,.62],[.05,.42],[.13,.22],[.14,.1],[0,0]],16),glow('#e8802a',1.15),0,0,0,s.flame).castShadow=false;mesh(lathe([[0,.36],[.05,.2],[.07,.1],[0,.02]],12),glow('#ffe39a',1.4),0,.02,.02,s.flame).castShadow=false;
  const st=new THREE.Group();st.position.set(.62,.75,.12);st.rotation.set(.1,0,-.12);g.add(st);mesh(new THREE.CylinderGeometry(.045,.07,1.7,12),new THREE.MeshStandardMaterial({map:ashTex,roughness:.45}),0,0,0,st);mesh(new THREE.CylinderGeometry(.05,.05,.13,12),new THREE.MeshStandardMaterial({color:'#e0b65c',metalness:1,roughness:.25}),0,.9,0,st);mesh(new THREE.SphereGeometry(.052,12,8),chalk,0,.98,0,st);s.staff=st;
  for(const x of[-.52,.58])s.hands.push(mesh(new THREE.SphereGeometry(.1,14,10),soulMat('#ffce8a','#ffb05a',{flutter:false}),x,.78,.14,g));
  s.anchors=[V(-.12,1.22,-.34),V(.14,1.2,-.34)];s.rib=[new Ribbon('#c2452b',13,.13,.16),new Ribbon('#8f2c20',9,.1,.15)];s.light='#ffb469';
 }else{
  const ivory=soulMat('#efe3c6','#ffd98a',{});mesh(lathe([[.05,1.26],[.17,1.2],[.25,.95],[.34,.6],[.56,.2],[.74,.02]],48,6),soulMat('#17635f','#4fe0c8'),0,0,0,g);
  mesh(lathe([[.06,1.27],[.2,1.2],[.3,.98],[.42,.7],[.58,.44]],48),ivory,0,0,0,g);mesh(lathe([[.07,1.3],[.25,1.22],[.36,1.06],[.41,.96]],32),soulMat('#d9a441','#ffdf90',{flutter:false,metalness:.5,roughness:.5}),0,0,0,g);
  stitches(g,.55,.47,26,'#8a5a2a');
  const crack=canvasTex(512,256,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.strokeStyle='#ffc34d';c.lineCap='round';const go=(x,y,a,l,t)=>{if(t<1||l<1)return;c.lineWidth=t;c.beginPath();c.moveTo(x,y);for(let i=0;i<l;i++){a+=rnd(-.7,.7);x+=Math.cos(a)*11;y+=Math.sin(a)*11;c.lineTo(x,y);if(rnd()<.28)go(x,y,a+rnd(-1.3,1.3),l*.45|0,t*.6)}c.stroke()};for(const[x,y,a]of[[330,40,1.4],[60,70,.3],[420,190,-2],[400,60,2.2]])go(x,y,a,17,8)});
  mesh(new THREE.SphereGeometry(.42,40,28),new THREE.MeshPhysicalMaterial({color:'#f6edd8',roughness:.25,clearcoat:1,emissive:'#ffffff',emissiveMap:crack,emissiveIntensity:.8,bumpMap:paintTex,bumpScale:.5}),0,.13,0,head);
  for(const x of[-.15,.15]){const e=mesh(new THREE.SphereGeometry(.1,20,14),new THREE.MeshStandardMaterial({color:'#141d24',roughness:.3}),x,.12,.345,head);e.scale.set(.75,1.25,.5);e.rotation.z=x*1.6;s['e'+x]=mesh(new THREE.SphereGeometry(.036,10,8),glow('#fff6e0',1),x*.98,.13,.4,head)}
  const gold=new THREE.MeshStandardMaterial({color:'#f0c060',metalness:1,roughness:.22,emissive:'#7a4d10'});s.halo=new THREE.Group();s.halo.position.set(0,.2,-.38);head.add(s.halo);mesh(new THREE.TorusGeometry(.56,.022,10,64),gold,0,0,0,s.halo);for(let i=0;i<9;i++){const a=i/9*6.283,n=mesh(new THREE.ConeGeometry(.022,.2,6),gold,Math.cos(a)*.66,Math.sin(a)*.66,0,s.halo);n.rotation.z=a-Math.PI/2}
  for(const x of[-.5,.5])s.hands.push(mesh(new THREE.SphereGeometry(.09,14,10),soulMat('#f6edd8','#8ffff0',{flutter:false}),x,.8,.14,g));
  s.anchors=[V(-.24,1.72,-.34),V(.24,1.72,-.34)];s.rib=[new Ribbon('#1fa39a',16,.09,.16),new Ribbon('#1fa39a',16,.09,.16)];s.light='#8ff0dc';
 }
 const ring=s.ring=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:chalkRing,color:who==='oren'?'#bfe0f5':'#f3cf7a',transparent:true,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.75;ring.visible=false;g.add(ring);
 scene.add(g);souls.push(s);return s}
const _a=V();
function animSoul(s,t,dt,mv=0,lean=0){t=Math.floor(t*12)/12;if(!s.g.visible){s.rib.forEach(r=>r.m.visible=false);return}
 s.head.position.y=1.5+Math.sin(t*2.6)*.05;s.head.rotation.set(mv*.12+Math.sin(t*1.3)*.03,Math.sin(t*.7)*.12*(1-mv),-lean*.2);
 if(s.flame){const f=1+Math.sin(t*17)*.1+Math.sin(t*29)*.07;s.flame.scale.set(1/f,f,1/f);s.flame.rotation.x=-mv*.55}if(s.halo)s.halo.rotation.z=t*.35;
 const bl=(t*.31%1)<.03?.1:1;for(const x of[-.15,.15,-.14,.14])if(s['e'+x])s['e'+x].scale.y=bl;
 s.hands.forEach((h,i)=>{h.position.y=.78+Math.sin(t*2.6+i*2)*.05;h.position.z=.14-mv*.3});if(s.staff){s.staff.rotation.x=.1-mv*.5;s.staff.position.z=.12-mv*.25}
 s.g.updateMatrixWorld();s.rib.forEach((r,i)=>{r.m.visible=true;r.update(_a.copy(s.anchors[i]).applyMatrix4(s.g.matrixWorld),t+i*1.7,Math.min(dt,.033),i?.3:-.3)})}

/* ───────── THE MARKER ───────── */
const cloth=(c,r=.95)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const cue=new THREE.Group();{const L=62;
 const shaft=mesh(new THREE.CylinderGeometry(.42,.95,L*.68,24),new THREE.MeshStandardMaterial({map:ashTex,roughness:.32}),0,L*.34+1.1,0,cue),butt=mesh(new THREE.CylinderGeometry(.95,1.3,L*.32,24),new THREE.MeshPhysicalMaterial({color:'#1c0f0c',roughness:.25,clearcoat:1}),0,L*.84+1.1,0,cue);
 for(let i=0;i<4;i++){const p=mesh(new THREE.ConeGeometry(.42,9,4),new THREE.MeshStandardMaterial({color:'#7a2a18',roughness:.3}),Math.cos(i*1.571)*.62,L*.7-3,Math.sin(i*1.571)*.62,cue);p.scale.z=.6}
 mesh(new THREE.CylinderGeometry(.44,.44,1,24),new THREE.MeshStandardMaterial({color:'#e8c272',metalness:1,roughness:.2}),0,.75,0,cue);mesh(new THREE.SphereGeometry(.42,24,12,0,6.3,0,1.5),new THREE.MeshStandardMaterial({color:'#2f6fb5',roughness:1}),0,.25,0,cue).rotation.x=Math.PI}
const cuePivot=new THREE.Group();cuePivot.add(cue);cue.rotation.x=Math.PI/2;scene.add(cuePivot);
const hand=new THREE.Group();{const w=new THREE.MeshStandardMaterial({color:'#e9e0c8',roughness:1,map:weaveTex,bumpMap:weaveTex,bumpScale:2});   // white glove, bridge hand
 const p=mesh(new THREE.SphereGeometry(1.7,28,20),w,-1.5,1.35,3.6,hand);p.scale.set(1.05,.62,1.25);
 const fin=(x,z,a,l,b)=>{const q=[V(-1.2+x*.6,1.7,2.9),V(-1.2+x*.9-Math.sin(a)*l*.4,1.95+b,2.4-Math.cos(a)*l*.4),V(-1.2+x-Math.sin(a)*l,.45,2.4-Math.cos(a)*l)];mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),14,.42,12),w,0,0,z,hand);mesh(new THREE.SphereGeometry(.43,14,10),w,q[2].x,q[2].y,q[2].z+z,hand)};
 fin(-1.3,0,.75,3,.1);fin(-.7,0,.42,3.5,.25);fin(0,0,.12,3.7,.3);fin(.6,0,-.12,3.2,.35);
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.3,1.5,3.6),V(.75,1.75,3),V(.95,2.5,2.2)]),12,.45,12),w,0,0,0,hand);
 const arm=new THREE.Group();arm.position.set(-2,1.6,5);arm.rotation.set(-1.32,0,.2);hand.add(arm);arm.rotation.x=1.32;
 mesh(new THREE.CylinderGeometry(1.55,1.45,1.6,28),cloth('#fbf8ef'),0,1,0,arm);mesh(new THREE.CylinderGeometry(3,1.9,30,28),new THREE.MeshStandardMaterial({color:'#3a332c',roughness:1,map:weaveTex,bumpMap:weaveTex,bumpScale:3}),0,16.6,0,arm);mesh(new THREE.SphereGeometry(.24,14,10),new THREE.MeshStandardMaterial({color:'#f0c060',metalness:1,roughness:.2}),1.5,1.1,0,arm)}
scene.add(hand);
const marker=new THREE.Group();{const tweed=canvasTex(256,256,(g,w,h)=>{for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){const z=Math.abs((x/4+(y/4|0))%8-4)<2?92:62,v=z+rnd(-16,16)|0;g.fillStyle=`rgb(${v+8},${v},${v-10})`;g.fillRect(x,y,4,4)}},[7,4]),dark=new THREE.MeshStandardMaterial({map:tweed,bumpMap:tweed,bumpScale:4,roughness:1}),skin=new THREE.MeshStandardMaterial({color:'#c99b78',roughness:.8,map:paintTex,bumpMap:paintTex,bumpScale:4}),B=(g,m,x,y,z,sx=1,sy=1,sz=1)=>{const a=mesh(g,m,x,y,z,marker);a.scale.set(sx,sy,sz);a.castShadow=false;return a},S=lump(new THREE.SphereGeometry(1,40,30),.07,2.6);
 B(S,dark,0,7,-10,25,14,12);B(S,dark,-20,2,-5,9,11,9);B(S,dark,20,3,-6,9,11,9);B(S,cloth('#3b1720'),0,6,-2,12,13,8);
 B(S,cloth('#f3eee0'),0,8,2,6.5,10,5);for(const s of[-1,1]){const b=B(new THREE.ConeGeometry(2.1,4.6,4),cloth('#8a1f2a'),s*2.5,11.3,7.6);b.rotation.z=s*1.57}B(S,cloth('#6d1620'),0,11.3,7.9,1,1.1,.9);
 B(S,skin,0,19,5,6.4,8,6.8);B(S,skin,0,17.7,11.6,1.3,2.3,1.7);for(const s of[-1,1]){B(S,skin,s*6.5,18.6,4,1,1.9,1.3);const br=B(S,cloth('#e4e0d6'),s*2.9,22.3,10.7,2.2,.55,.8);br.rotation.z=-s*.16;B(S,cloth('#dcd8ce'),s*5.7,21,2.8,1.8,4,4.6)}
 B(S,cloth('#e4e0d6'),0,14.7,11,3.5,.95,1.3);B(S,cloth('#dcd8ce'),0,24.4,1.6,6.2,3.7,6);
 for(const s of[-1,1]){const r=B(new THREE.TorusGeometry(2.15,.2,10,40),new THREE.MeshStandardMaterial({color:'#d8b060',metalness:1,roughness:.3}),s*2.7,19.8,12);r.castShadow=false;const l=B(new THREE.CircleGeometry(2.05,32),new THREE.MeshBasicMaterial({color:'#fff3cf',transparent:true,opacity:.55}),s*2.7,19.8,11.9);marker['l'+s]=l}
 {const hair=[];for(let i=0;i<210;i++){const t=rnd(-1,1);hair.push([t*4.2,14.9-Math.abs(t)*.9+rnd(-.5,.5),12.1-t*t*1.6,t*1.1+rnd(-.3,.3)])}const H=new THREE.InstancedMesh(new THREE.ConeGeometry(.17,2.5,5).rotateX(Math.PI),std('#e6e0d0'),hair.length),o=new THREE.Object3D();hair.forEach((h,i)=>{o.position.set(h[0],h[1],h[2]);o.rotation.set(-.25,0,h[3]);o.updateMatrix();H.setMatrixAt(i,o.matrix)});marker.add(H)}   // moustache, bristle by bristle
 {const v=mesh(new THREE.CylinderGeometry(6.8,9.6,2.2,40,1,true,-1.25,2.5),new THREE.MeshStandardMaterial({color:'#2f7a4c',transparent:true,opacity:.86,side:THREE.DoubleSide,roughness:.3}),0,23.4,4.4,marker);v.castShadow=false;const b=mesh(new THREE.TorusGeometry(6.75,.45,8,40),std('#2a1d16'),0,24.5,4,marker);b.rotation.x=1.5;b.castShadow=false;for(const y of[4,1])mesh(new THREE.SphereGeometry(.7,14,10),std('#c79a4a',{metalness:.8,roughness:.4}),0,y,8.2,marker)}   // scorer's eyeshade
 const br=B(new THREE.CylinderGeometry(.16,.16,1.4,8),new THREE.MeshStandardMaterial({color:'#d8b060',metalness:1,roughness:.3}),0,20.1,12.2);br.rotation.z=1.57}
scene.add(marker);

/* the table lamp hanging over the world */
const bigLamp=new THREE.Group();{const sh=new THREE.CylinderGeometry(3.4,7,5.4,4,1,true),m=new THREE.MeshStandardMaterial({color:'#1c4a36',roughness:.45,metalness:.3,side:THREE.DoubleSide});
 const a=mesh(sh,m,0,0,0,bigLamp);a.rotation.y=Math.PI/4;a.scale.set(3.1,1,1.2);a.castShadow=false;const b=mesh(new THREE.BoxGeometry(27,.3,10),new THREE.MeshBasicMaterial({color:'#fff'}),0,-2.5,0,bigLamp);b.castShadow=false;b.material.color.set('#fff0cc').multiplyScalar(1.3);bigLamp.bulb=b;
 for(const x of[-9,9])mesh(new THREE.CylinderGeometry(.12,.12,60,6),cloth('#111'),x,32,0,bigLamp).castShadow=false}
scene.add(bigLamp);
