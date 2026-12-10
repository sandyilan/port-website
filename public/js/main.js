const S=[...document.querySelectorAll('.slide')],D=document.getElementById('dots');let cur=-1,lock=0;
S.forEach((s,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',s.id);b.onclick=()=>go(i);D.appendChild(b)});
function go(i){i=Math.max(0,Math.min(S.length-1,i));if(i===cur)return;cur=i;lock=Date.now();
S.forEach((s,k)=>{s.classList.toggle('on',k===i);s.classList.toggle('past',k<i)});[...D.children].forEach((b,k)=>b.classList.toggle('on',k===i));
document.getElementById('cur').textContent=document.getElementById('bigNum').textContent=String(i+1).padStart(2,'0');if(location.hash!=='#'+S[i].id)history.replaceState(null,'','#'+S[i].id);window.slideIdx=i;document.body.dataset.s=i;}
const busy=()=>document.body.classList.contains('loading')||Date.now()-lock<900;
const inner=(t,dir)=>{const p=t.closest&&t.closest('.panel');if(!p||p.scrollHeight<=p.clientHeight+2)return false;return dir>0?p.scrollTop+p.clientHeight<p.scrollHeight-2:p.scrollTop>0};
addEventListener('wheel',e=>{if(inner(e.target,e.deltaY))return;if(!busy()&&Math.abs(e.deltaY)>20)go(cur+(e.deltaY>0?1:-1))},{passive:true});
addEventListener('keydown',e=>{if(['ArrowDown','PageDown',' '].includes(e.key))go(cur+1);if(['ArrowUp','PageUp'].includes(e.key))go(cur-1)});
let ty=0;addEventListener('touchstart',e=>ty=e.touches[0].clientY,{passive:true});
addEventListener('touchend',e=>{const d=ty-e.changedTouches[0].clientY;if(inner(e.target,d))return;if(Math.abs(d)>50&&!busy())go(cur+(d>0?1:-1))});
const fromHash=()=>{const k=S.findIndex(s=>'#'+s.id===location.hash);go(k<0?0:k)};addEventListener('hashchange',fromHash);fromHash();
addEventListener('mousemove',e=>{const p=S[cur]&&S[cur].querySelector('.panel');if(!p)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;p.style.transform=`perspective(1200px) rotateY(${x*6}deg) rotateX(${-y*6}deg)`});
document.querySelector('.mark').onclick=e=>{e.preventDefault();go(0)};

const mob=innerWidth<760,N=mob?16384:131072,DPR=Math.min(devicePixelRatio,2);
const r=new THREE.WebGLRenderer({canvas:bg,antialias:false});r.setPixelRatio(DPR);r.setClearColor(0);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,1000),base=new THREE.Vector3(-1.17,0,6);cam.position.copy(base);
const g=new THREE.Group();g.position.set(.343,.16,-1);g.rotation.set(-28.4*Math.PI/180,390*Math.PI/180,4.92*Math.PI/180);g.scale.set(5,5,6);scene.add(g);
const geo=new THREE.BufferGeometry(),p=new Float32Array(N*3),rn=new Float32Array(N*4);
for(let i=0;i<N;i++){for(let k=0;k<3;k++)p[i*3+k]=Math.random()*2-1;for(let k=0;k<4;k++)rn[i*4+k]=Math.random();}
geo.setAttribute('position',new THREE.BufferAttribute(p,3));geo.setAttribute('random',new THREE.BufferAttribute(rn,4));
const U={time:{value:0},form:{value:0},mouse:{value:new THREE.Vector3(9,9,9)},push:{value:0},dpr:{value:DPR}};
const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
vertexShader:`attribute vec4 random;uniform float time,form,push,dpr;uniform vec3 mouse;varying vec4 vR;varying float vS;
vec3 curl(vec3 p){return vec3(sin(p.y*3.1+time)+cos(p.z*2.3),sin(p.z*2.7+time*.8)+cos(p.x*3.3),sin(p.x*2.9-time*.6)+cos(p.y*2.1));}
void main(){vR=random;float a=random.x*6.2832,b=random.y*6.2832;
float tw=a+sin(a*2.)*.35, rr=.13+.07*sin(a*3.+1.)+.02*sin(b*3.);
vec3 s=vec3((.42+rr*cos(b))*cos(tw),(.42+rr*cos(b))*sin(tw),rr*sin(b)*.8+.08*sin(a*2.));
s+=(random.wzy-.5)*.03;vec3 pos=mix(position*.7,s,form)+curl(s*3.)*.012;
vec4 w=modelMatrix*vec4(pos,1.);vec3 d=w.xyz-mouse;float f=exp(-dot(d.xy,d.xy)*1.6)*push;
w.xyz+=vec3(normalize(d.xy+1e-4)*1.,0.)*f*.6+vec3(-d.y,d.x,0.)*f*.5;
w.xyz*=mix(1.,1.04,pow(random.y,150.));vec4 mv=viewMatrix*w;float dist=-mv.z;
vS=smoothstep(3.,15.,dist)*mix(.5,1.,random.z);gl_PointSize=.04*dpr*2.*vS*(1000./dist)*.12;gl_Position=projectionMatrix*mv;}`,
fragmentShader:`uniform float time;varying vec4 vR;varying float vS;void main(){vec2 c=gl_PointCoord-.5;float l=length(c);if(l>.5||vS<.1)discard;
vec3 col=vec3(mix(.0,.2,vR.x));col=mix(col,vec3(.6,.45,1.),pow(vR.z,100.));
col*=.5+(.4+sin(time*4.+vR.y*20.))*pow(vR.z,10.)*2.5;col*=1.2-l*1.4;col+=vec3(.06)*(1.-l*2.);gl_FragColor=vec4(col,1.);}`});
g.add(new THREE.Points(geo,m));
let mx=innerWidth/2,my=innerHeight/2,lx=mx,ly=my;const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,0,1),1),hit=new THREE.Vector3();
function mv(x,y){mx=x;my=y}addEventListener('mousemove',e=>mv(e.clientX,e.clientY));
['touchstart','touchmove'].forEach(t=>addEventListener(t,e=>mv(e.touches[0].clientX,e.touches[0].clientY),{passive:true}));
function rs(){r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();
const clk=new THREE.Clock();(function loop(){const dt=Math.min(clk.getDelta(),.05);U.time.value+=dt;U.form.value=Math.min(1,U.form.value+dt/3);
const len=Math.hypot(mx-lx,my-ly);lx=mx;ly=my;U.push.value=Math.min(1,U.push.value*.96+len*.01);
ray.setFromCamera({x:mx/innerWidth*2-1,y:-(my/innerHeight)*2+1},cam);if(ray.ray.intersectPlane(pl,hit))U.mouse.value.lerp(hit,.3);
const tx=base.x+(mx/innerWidth*2-1)*-1,ty=base.y+(my/innerHeight*2-1)*2;cam.position.x+=(tx-cam.position.x)*.05;cam.position.y+=(ty-cam.position.y)*.05;g.rotation.y+=((390+(window.slideIdx||0)*25)*Math.PI/180-g.rotation.y)*.03;cam.lookAt(0,0,0);
r.render(scene,cam);requestAnimationFrame(loop)})();

(()=>{const P=document.getElementById('photo');if(innerWidth<760)return;addEventListener('pointermove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;P.style.transform=`translateY(-50%) perspective(900px) rotateY(${x*14}deg) rotateX(${-y*10}deg)`})})();

(()=>{const sp=document.getElementById('splash'),W=sp.querySelectorAll('.w');let done=0,T=[];
const end=()=>{if(done)return;done=1;T.forEach(clearTimeout);sp.classList.add('go');document.body.classList.remove('loading');setTimeout(()=>sp.remove(),1200)};
W.forEach((w,i)=>T.push(setTimeout(()=>w.classList.add('in'),i*1250)));T.push(setTimeout(end,3750));
document.getElementById('skip').onclick=end;addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Enter')end()},{once:true});})();
