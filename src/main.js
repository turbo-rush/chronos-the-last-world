import * as THREE from 'three';
import './style.css';

const mount=document.querySelector('#world');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x090d18);
scene.fog=new THREE.Fog(0x090d18,28,58);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,100);
camera.position.set(0,24,21); camera.lookAt(0,0,0);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.2;
renderer.outputColorSpace=THREE.SRGBColorSpace; mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9cbaff,0x21172c,2));
const keyLight=new THREE.DirectionalLight(0xffd5a0,3.2); keyLight.position.set(-8,18,10); keyLight.castShadow=true; keyLight.shadow.mapSize.set(1024,1024); scene.add(keyLight);
const rimLight=new THREE.PointLight(0x3c8dff,35,34); rimLight.position.set(8,7,-8); scene.add(rimLight);
const arena=new THREE.Group(); scene.add(arena);
const mat=(color,roughness=.65,emissive=0,metalness=.1)=>new THREE.MeshStandardMaterial({color,roughness,emissive,emissiveIntensity:emissive?1.1:0,metalness});
const floor=new THREE.Mesh(new THREE.CylinderGeometry(15,15,.8,64),mat(0x182338,.9)); floor.position.y=-.55; floor.receiveShadow=true; arena.add(floor);
const floorTop=new THREE.Mesh(new THREE.CircleGeometry(14.75,64),mat(0x202c42,.85)); floorTop.rotation.x=-Math.PI/2; floorTop.position.y=-.13; arena.add(floorTop);
const grid=new THREE.GridHelper(29,29,0x31517b,0x273b5b); grid.position.y=-.115; arena.add(grid);
const ring=new THREE.Mesh(new THREE.TorusGeometry(14.7,.22,10,96),new THREE.MeshStandardMaterial({color:0x45baff,emissive:0x1674d9,emissiveIntensity:1.6,metalness:.7,roughness:.25})); ring.rotation.x=Math.PI/2; ring.position.y=.12; arena.add(ring);
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const p=new THREE.Mesh(new THREE.CylinderGeometry(.42,.58,2.4,8),mat(0x35445d,.5));p.position.set(Math.cos(a)*14.25,1,Math.sin(a)*14.25);p.castShadow=true;arena.add(p);const cap=new THREE.Mesh(new THREE.SphereGeometry(.48,12,8),mat(0x54c8ff,.3,0x1265b8));cap.position.set(p.position.x,2.25,p.position.z);arena.add(cap)}
for(let i=0;i<36;i++){const a=i/36*Math.PI*2;const dot=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),mat(0x8beaff,.25,0x39aaff));dot.position.set(Math.cos(a)*12.7,.04,Math.sin(a)*12.7);arena.add(dot)}
const player=new THREE.Group(); scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,.65,5,10),mat(0x57b9ff,.35,0x124d9b,.35)); body.position.y=.82; body.castShadow=true; player.add(body);
const visor=new THREE.Mesh(new THREE.SphereGeometry(.38,16,10),mat(0xc9f6ff,.2,0x58caff,.55)); visor.scale.set(1,.48,.65); visor.position.set(0,1.28,-.18); player.add(visor);
const core=new THREE.Mesh(new THREE.SphereGeometry(.19,12,8),mat(0xffd27a,.25,0xff9d32)); core.position.y=.82; player.add(core);
const playerGlow=new THREE.PointLight(0x36aaff,2.2,5); playerGlow.position.y=1.2; player.add(playerGlow);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.85,24),new THREE.MeshBasicMaterial({color:0x020611,transparent:true,opacity:.45}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-.08;player.add(shadow);
const projectiles=[],enemies=[],gems=[],effects=[];
const projectileGeo=new THREE.SphereGeometry(.16,10,8),gemGeo=new THREE.OctahedronGeometry(.22,0);
let started=false,paused=false,dead=false,elapsed=0,spawnClock=0,shotClock=0,enemyId=0;
let hp=100,maxHp=100,xp=0,nextXp=6,level=1,kills=0,wave=1,damage=18,fireRate=.48,moveSpeed=6.2;
const keys={}; let joyX=0,joyY=0,joyPointer=null;
const $=s=>document.querySelector(s);
function hud(){ $('#hp').textContent=Math.ceil(hp)+'/'+maxHp;$('#hpFill').style.width=(hp/maxHp*100)+'%';$('#xp').textContent=xp+'/'+nextXp;$('#xpFill').style.width=(xp/nextXp*100)+'%';$('#level').textContent=level;$('#kills').textContent=kills;$('#wave').textContent=wave;$('#clock').textContent=Math.floor(elapsed/60).toString().padStart(2,'0')+':'+Math.floor(elapsed%60).toString().padStart(2,'0');}
function toast(s){const el=$('#toast');el.textContent=s;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1500)}
function addEnemy(boss=false){const a=Math.random()*Math.PI*2,r=14.1;const g=new THREE.Group();const size=boss?1.12:.52+Math.random()*.16;const shell=new THREE.Mesh(new THREE.IcosahedronGeometry(size,1),mat(boss?0xff7b45:0xd64d70,.42,boss?0x9b2717:0x5b122e,.15));shell.position.y=size; shell.castShadow=true;g.add(shell);const eye=new THREE.Mesh(new THREE.SphereGeometry(size*.22,10,8),mat(0xffd8a1,.25,0xff5b28));eye.position.set(0,size*1.12,-size*.78);g.add(eye);const glow=new THREE.PointLight(boss?0xff572b:0xe83268,boss?2.8:1,3.5);glow.position.y=size;g.add(glow);g.position.set(Math.cos(a)*r,0,Math.sin(a)*r);scene.add(g);const hpBase=boss?360:38+wave*8;enemies.push({mesh:g,hp:hpBase,maxHp:hpBase,speed:(boss?1.35:1.55+Math.random()*.45)+wave*.035,damage:boss?22:9,boss,hit:0,id:++enemyId});}
function burst(pos,color=0x5ecbff){for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.07,6,5),new THREE.MeshBasicMaterial({color}));m.position.copy(pos);scene.add(m);effects.push({mesh:m,life:.35,v:new THREE.Vector3((Math.random()-.5)*4,Math.random()*3,(Math.random()-.5)*4)})}}
function dropGem(pos){const g=new THREE.Mesh(gemGeo,mat(0x6ef4d4,.22,0x18bba0,.3));g.position.copy(pos);g.position.y=.45;scene.add(g);gems.push({mesh:g,value:1})}
function removeEnemy(index){const e=enemies[index];burst(e.mesh.position,e.boss?0xffa05a:0xf15b8b);dropGem(e.mesh.position);scene.remove(e.mesh);enemies.splice(index,1);kills++;if(e.boss)toast('БОСС ПОВЕРЖЕН!');hud()}
function fire(){if(!enemies.length)return;let target=null,best=8.5;for(const e of enemies){const d=player.position.distanceTo(e.mesh.position);if(d<best){best=d;target=e}}if(!target)return;const start=player.position.clone();start.y=1.05;const dir=target.mesh.position.clone().add(new THREE.Vector3(0,.65,0)).sub(start).normalize();const m=new THREE.Mesh(projectileGeo,mat(0x9ceeff,.18,0x3abaff,.25));m.position.copy(start);scene.add(m);projectiles.push({mesh:m,velocity:dir.clone().multiplyScalar(16),life:1.25,damage:damage})}
function levelUp(){level++;xp=0;nextXp=Math.ceil(nextXp*1.42);paused=true;const options=[{name:'ПЕРЕЗАРЯДКА',desc:'Атакуй на 18% быстрее',apply:()=>fireRate*=.82},{name:'УСИЛЕННЫЙ ИМПУЛЬС',desc:'Урон снарядов +35%',apply:()=>damage*=1.35},{name:'ЭНЕРГОЩИТ',desc:'Максимум здоровья +20 и лечение',apply:()=>{maxHp+=20;hp=Math.min(maxHp,hp+35)}},{name:'ЛЁГКИЙ КОРПУС',desc:'Скорость движения +15%',apply:()=>moveSpeed*=1.15},{name:'МЕДИКАМЕНТ',desc:'Восстановить 45 здоровья',apply:()=>hp=Math.min(maxHp,hp+45)}];const chosen=[];while(chosen.length<3){const o=options[Math.floor(Math.random()*options.length)];if(!chosen.includes(o))chosen.push(o)}$('#upgradeChoices').innerHTML=chosen.map((o,i)=>'<button class="upgrade" data-choice="'+i+'"><b>0'+(i+1)+' · '+o.name+'</b><span>'+o.desc+'</span></button>').join('');$('#upgradeChoices').querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{chosen[i].apply();$('#levelScreen').classList.remove('visible');paused=false;hud();toast('УЛУЧШЕНИЕ ПОЛУЧЕНО')}));$('#levelScreen').classList.add('visible');hud()}
function takeDamage(amount){if(dead)return;hp-=amount;$('#flash').classList.remove('hit');void $('#flash').offsetWidth;$('#flash').classList.add('hit');if(hp<=0){hp=0;dead=true;paused=true;$('#finalKills').textContent=kills;$('#finalWave').textContent=wave;$('#gameOver').classList.add('visible')}hud()}
function start(){if(dead){location.reload();return}started=true;$('#intro').classList.add('hidden');toast('ВЫЖИВИ. СТАНЬ СИЛЬНЕЕ.');}
$('#startBtn').addEventListener('click',start);$('#restartBtn').addEventListener('click',()=>location.reload());
document.addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});
document.addEventListener('keyup',e=>keys[e.code]=false);
function setJoy(e){const r=$('#stick').getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=r.width*.34;if(len>max){dx=dx/len*max;dy=dy/len*max}joyX=dx/max;joyY=dy/max;$('#knob').style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))'}
$('#stick').addEventListener('pointerdown',e=>{e.preventDefault();joyPointer=e.pointerId;$('#stick').setPointerCapture(e.pointerId);setJoy(e)});
$('#stick').addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)setJoy(e)});
function resetJoy(){joyPointer=null;joyX=joyY=0;$('#knob').style.transform='translate(-50%,-50%)'}
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>$('#stick').addEventListener(ev,resetJoy));
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
const clock=new THREE.Clock();
function update(dt){
 if(!started||paused||dead)return;
 elapsed+=dt;spawnClock+=dt;shotClock+=dt;
 const desiredWave=1+Math.floor(elapsed/32);if(desiredWave>wave){wave=desiredWave;toast('ВОЛНА '+wave+' · ВРАГОВ БОЛЬШЕ');if(wave%5===0){addEnemy(true);toast('БОСС ВЫШЕЛ НА АРЕНУ!')}}
 const spawnGap=Math.max(.42,1.55-wave*.085);if(spawnClock>spawnGap){spawnClock=0;addEnemy(false);if(wave>=8&&Math.random()<.16)addEnemy(false)}
 const ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joyX;
 const iz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joyY;
 const v=new THREE.Vector3(ix,0,iz);if(v.lengthSq()>1)v.normalize();player.position.addScaledVector(v,moveSpeed*dt);player.position.x=THREE.MathUtils.clamp(player.position.x,-13.1,13.1);player.position.z=THREE.MathUtils.clamp(player.position.z,-13.1,13.1);if(v.lengthSq()>.01){player.rotation.y=Math.atan2(v.x,v.z);body.position.y=.82+Math.sin(elapsed*13)*.07}
 if(shotClock>fireRate){shotClock=0;fire()}
 for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];const dir=player.position.clone().sub(e.mesh.position);dir.y=0;const dist=dir.length();if(dist>1.45){dir.normalize();e.mesh.position.addScaledVector(dir,e.speed*dt);e.mesh.rotation.y=Math.atan2(dir.x,dir.z)}else{e.hit-=dt;if(e.hit<=0){takeDamage(e.damage);e.hit=1.05}}}
 for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=-1;for(let j=0;j<enemies.length;j++){if(p.mesh.position.distanceTo(enemies[j].mesh.position.clone().add(new THREE.Vector3(0,.65,0)))<.72){hit=j;break}}if(hit>=0){const e=enemies[hit];e.hp-=p.damage;burst(p.mesh.position,0x8deaff);if(e.hp<=0)removeEnemy(hit);scene.remove(p.mesh);projectiles.splice(i,1)}else if(p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}
 for(let i=gems.length-1;i>=0;i--){const g=gems[i];g.mesh.rotation.y+=dt*2.5;const d=player.position.distanceTo(g.mesh.position);if(d<4.2){g.mesh.position.lerp(player.position.clone().add(new THREE.Vector3(0,.5,0)),Math.min(1,dt*4.5))}if(d<.85){scene.remove(g.mesh);gems.splice(i,1);xp++;if(xp>=nextXp){levelUp();break}}}
 for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.life-=dt;e.mesh.position.addScaledVector(e.v,dt);e.v.y-=8*dt;if(e.life<=0){scene.remove(e.mesh);effects.splice(i,1)}}
 hud();
}
function render(){requestAnimationFrame(render);const dt=Math.min(clock.getDelta(),.04);update(dt);const target=new THREE.Vector3(player.position.x,0,player.position.z);const camTarget=new THREE.Vector3(target.x,24,target.z+21);camera.position.lerp(camTarget,.08);camera.lookAt(target);renderer.render(scene,camera)}
for(let i=0;i<4;i++)addEnemy(false);
hud();render();
