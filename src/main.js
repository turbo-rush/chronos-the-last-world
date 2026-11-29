import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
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
function buildFighter(kind='hero',boss=false){
 const root=new THREE.Group(),hero=kind==='hero',scale=boss?1.38:1;
 const primary=hero?0x267dc0:boss?0x6d253e:0x9b3156,edge=hero?0x8beaff:boss?0xffa05d:0xff7898;
 const armor=mat(primary,.34,hero?0x082b56:0x390b20,.48),dark=mat(hero?0x172b46:0x321727,.5,0,.25),glow=mat(edge,.22,hero?0x168bd0:0xc52c55,.35);
 const sphere=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;root.add(o);return o};
 const limb=(r1,r2,h,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.CapsuleGeometry(r1,h,4,8),m);o.position.set(x,y,z);o.castShadow=true;root.add(o);return o};
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.36,.55,5,12),armor);torso.position.y=1.05;torso.scale.set(1.05,1,.72);torso.castShadow=true;root.add(torso);
 const chest=new THREE.Mesh(new THREE.BoxGeometry(.48,.36,.13),glow);chest.position.set(0,1.12,-.29);chest.castShadow=true;root.add(chest);
 sphere(.29,armor,0,1.82,-.015,1,.94,.9);
 const face=sphere(.205,dark,0,1.82,-.245,1,.68,.32);
 sphere(.19,glow,0,1.88,-.32,.9,.16,.22);
 sphere(.1,mat(0xffffff,.18,0x7adfff),0,1.89,-.39,.8,.24,.18);
 sphere(.22,armor,-.43,1.37,0,1,.8,1);sphere(.22,armor,.43,1.37,0,1,.8,1);
 const armL=limb(.13,.15,.46,dark,-.49,.94,0),armR=limb(.13,.15,.46,dark,.49,.94,0);
 sphere(.16,glow,-.5,.67,-.03);sphere(.16,glow,.5,.67,-.03);
 const legL=limb(.16,.18,.48,armor,-.2,.36,0),legR=limb(.16,.18,.48,armor,.2,.36,0);
 sphere(.19,dark,-.2,.13,-.08,1,.55,1.35);sphere(.19,dark,.2,.13,-.08,1,.55,1.35);
 if(hero){
  const blade=new THREE.Mesh(new THREE.BoxGeometry(.075,.62,.09),glow);blade.position.set(.62,.85,-.16);blade.rotation.z=-.22;root.add(blade);
  const muzzle=new THREE.Mesh(new THREE.ConeGeometry(.1,.23,8),mat(0xdffaff,.2,0x54dfff));muzzle.position.set(.62,1.2,-.18);muzzle.rotation.x=-Math.PI/2;root.add(muzzle);
 }else{
  sphere(.13,glow,0,1.05,-.36,1.2,1.3,.5);
  for(let k=-1;k<=1;k+=2){const horn=new THREE.Mesh(new THREE.ConeGeometry(.105,.32,7),glow);horn.position.set(k*.22,2.12,.02);horn.rotation.z=-k*.35;root.add(horn)}
 }
 root.scale.setScalar(scale);root.userData={torso,armL,armR,legL,legR};return root;
}
const player=buildFighter('hero'); scene.add(player);
const characterLoader=new GLTFLoader();
let characterAsset=null;
function installRiggedCharacter(root,kind='hero',boss=false,archetype='grunt'){
 if(!characterAsset)return;
 const model=cloneSkeleton(characterAsset.scene);
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material=o.material.clone();if(kind!=='hero'&&o.material.color)o.material.color.multiply(new THREE.Color(boss?0x9b4055:archetype==='tank'?0x7770a8:archetype==='runner'?0xb84b69:archetype==='shooter'?0x8c5caa:0xb84b69));}}});
 model.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(model),height=Math.max(.01,bounds.max.y-bounds.min.y);
 model.scale.setScalar((boss?2.45:2.05)/height);model.position.y=-bounds.min.y*model.scale.y;
 root.clear();root.add(model);if(root===player){root.add(playerGlow);root.add(shadow);}
 const mixer=new THREE.AnimationMixer(model),clips=characterAsset.animations;
 const idle=clips.find(c=>c.name.toLowerCase()==='idle')||clips[0];
 const run=clips.find(c=>c.name.toLowerCase()==='run')||clips.find(c=>c.name.toLowerCase()==='walk')||idle;
 const idleAction=idle?mixer.clipAction(idle):null,runAction=run?mixer.clipAction(run):null;
 if(idleAction)idleAction.play();
 root.userData={mixer,idleAction,runAction,activeAction:idleAction,usingRig:true};
}
characterLoader.setCrossOrigin('anonymous');
characterLoader.load('https://cdn.jsdelivr.net/npm/three@0.180.0/examples/models/gltf/Soldier.glb',gltf=>{characterAsset=gltf;installRiggedCharacter(player,'hero');for(const e of enemies)installRiggedCharacter(e.mesh,'enemy',e.boss);console.info('CHRONOS character rig loaded:',gltf.animations.map(a=>a.name));if(!started)$('#startBtn').textContent='НАЧАТЬ БОЙ →';},progress=>{if(progress.total>0)console.info('Character model:',Math.round(progress.loaded/progress.total*100)+'%')},error=>{console.error('Character model could not be loaded; procedural fallback remains active.',error);toast('МОДЕЛЬ ПЕРСОНАЖА НЕДОСТУПНА')});

const playerGlow=new THREE.PointLight(0x36aaff,2.2,5); playerGlow.position.y=1.2; player.add(playerGlow);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.85,24),new THREE.MeshBasicMaterial({color:0x020611,transparent:true,opacity:.45}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-.08;player.add(shadow);
const projectiles=[],hostileShots=[],enemies=[],gems=[],effects=[];
const projectileGeo=new THREE.SphereGeometry(.16,10,8),gemGeo=new THREE.OctahedronGeometry(.22,0);
let started=false,paused=false,dead=false,elapsed=0,spawnClock=0,shotClock=0,enemyId=0;
let dashTime=0,dashCooldown=0,dashRequested=false,dashVector=new THREE.Vector3(0,0,-1),dashInvulnerable=0;
let hp=100,maxHp=100,xp=0,nextXp=6,level=1,kills=0,wave=1,damage=18,fireRate=.48,moveSpeed=6.2,shards=0,weaponLevel=1,piercing=false,spreadLevel=0;
const keys={}; let joyX=0,joyY=0,joyPointer=null;
const $=s=>document.querySelector(s);
function hud(){ $('#shards').textContent=shards;$('#weaponLevel').textContent=weaponLevel;$('#hp').textContent=Math.ceil(hp)+'/'+maxHp;$('#hpFill').style.width=(hp/maxHp*100)+'%';$('#xp').textContent=xp+'/'+nextXp;$('#xpFill').style.width=(xp/nextXp*100)+'%';$('#level').textContent=level;$('#kills').textContent=kills;$('#wave').textContent=wave;$('#clock').textContent=Math.floor(elapsed/60).toString().padStart(2,'0')+':'+Math.floor(elapsed%60).toString().padStart(2,'0');}
function toast(s){const el=$('#toast');el.textContent=s;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1500)}
function addEnemy(boss=false){const a=Math.random()*Math.PI*2,r=14.1;const type=boss?'boss':wave>=3&&Math.random()<.2?'shooter':wave>=2&&Math.random()<.27?'tank':Math.random()<.34?'runner':'grunt';const g=buildFighter('enemy',boss);g.position.set(Math.cos(a)*r,0,Math.sin(a)*r);scene.add(g);if(characterAsset)installRiggedCharacter(g,'enemy',boss,type);const hpBase=boss?680:type==='tank'?105+wave*12:type==='shooter'?48+wave*7:type==='runner'?28+wave*5:42+wave*8;const bar=new THREE.Group();const width=boss?2.1:1.05;const bg=new THREE.Mesh(new THREE.PlaneGeometry(width,.095),new THREE.MeshBasicMaterial({color:0x160d1b,transparent:true,opacity:.9,depthWrite:false}));const fill=new THREE.Mesh(new THREE.PlaneGeometry(width,.065),new THREE.MeshBasicMaterial({color:boss?0xffa05d:type==='tank'?0xb09aff:type==='shooter'?0xd18cff:0xff557e,depthWrite:false}));bar.add(bg,fill);fill.position.z=.006;bar.position.y=boss?3.65:2.55;g.add(bar);bar.visible=boss||type==='tank';g.userData.hpBar={group:bar,fill,width};enemies.push({mesh:g,type,hp:hpBase,maxHp:hpBase,speed:(boss?1.05:type==='runner'?2.65:type==='tank'?.95:type==='shooter'?1.25:1.7)+wave*.03,damage:boss?26:type==='tank'?16:type==='runner'?7:9,boss,hit:0,shot:1+Math.random()*1.5,id:++enemyId});}
function burst(pos,color=0x5ecbff){for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.07,6,5),new THREE.MeshBasicMaterial({color}));m.position.copy(pos);scene.add(m);effects.push({mesh:m,life:.35,v:new THREE.Vector3((Math.random()-.5)*4,Math.random()*3,(Math.random()-.5)*4)})}}
function dropGem(pos,value=1){const g=new THREE.Mesh(gemGeo,mat(value>1?0xffc66e:0x6ef4d4,.22,value>1?0xc47718:0x18bba0,.3));g.position.copy(pos);g.position.y=.45;scene.add(g);gems.push({mesh:g,value})}
function enemyShoot(e,radial=false){const count=radial?10:1;for(let i=0;i<count;i++){const origin=e.mesh.position.clone().add(new THREE.Vector3(0,1.05,0));let dir;if(radial){const a=i/count*Math.PI*2;dir=new THREE.Vector3(Math.cos(a),0,Math.sin(a))}else dir=player.position.clone().add(new THREE.Vector3(0,.6,0)).sub(origin).normalize();const m=new THREE.Mesh(new THREE.SphereGeometry(radial?.16:.13,8,7),mat(0xff789d,.2,0xd92d66,.15));m.position.copy(origin);scene.add(m);hostileShots.push({mesh:m,velocity:dir.multiplyScalar(radial?5.4:6.5),life:3,damage:radial?10:8})}}
function removeEnemy(index){const e=enemies[index];burst(e.mesh.position,e.boss?0xffa05a:0xf15b8b);dropGem(e.mesh.position,e.boss?7:e.type==='tank'?2:1);shards+=e.boss?12:e.type==='tank'?2:1;if(e.boss){maxHp+=10;hp=Math.min(maxHp,hp+35);toast('БОСС ПОВЕРЖЕН · +12 ОСКОЛКОВ · +35 HP')}scene.remove(e.mesh);enemies.splice(index,1);kills++;hud()}
function fire(){if(!enemies.length)return;let target=null,best=10;for(const e of enemies){const d=player.position.distanceTo(e.mesh.position);if(d<best){best=d;target=e}}if(!target)return;const start=player.position.clone();start.y=1.05;const base=target.mesh.position.clone().add(new THREE.Vector3(0,.65,0)).sub(start).normalize();const count=spreadLevel>0?Math.min(3,1+spreadLevel):1;for(let n=0;n<count;n++){const dir=base.clone();if(count>1)dir.applyAxisAngle(new THREE.Vector3(0,1,0),(n-(count-1)/2)*.18);const m=new THREE.Mesh(projectileGeo,mat(0x9ceeff,.18,0x3abaff,.25));m.scale.setScalar(weaponLevel>2?1.25:1);m.position.copy(start);scene.add(m);projectiles.push({mesh:m,velocity:dir.multiplyScalar(weaponLevel>3?20:16),life:1.25,damage:damage,pierce:piercing?2:0})}}
function levelUp(){level++;xp=0;nextXp=Math.ceil(nextXp*1.42);paused=true;const options=[{name:'ПЕРЕЗАРЯДКА',desc:'Атакуй на 18% быстрее',apply:()=>fireRate*=.82},{name:'УСИЛЕННЫЙ ИМПУЛЬС',desc:'Урон снарядов +35%',apply:()=>damage*=1.35},{name:'РАССЕКАЮЩИЙ ВЫСТРЕЛ',desc:'Снаряды пробивают ещё одного врага',apply:()=>piercing=true},{name:'РАЗДЕЛЁННЫЙ ИМПУЛЬС',desc:'Стреляй веером из 3 снарядов',apply:()=>spreadLevel=Math.min(2,spreadLevel+1)},{name:'МОДУЛЬ ОРУЖИЯ',desc:'Уровень оружия +1 · скорость и мощность',apply:()=>{weaponLevel++;damage*=1.12;fireRate*=.94}},{name:'ЭНЕРГОЩИТ',desc:'Максимум здоровья +20 и лечение',apply:()=>{maxHp+=20;hp=Math.min(maxHp,hp+35)}},{name:'ЛЁГКИЙ КОРПУС',desc:'Скорость движения +15%',apply:()=>moveSpeed*=1.15},{name:'МЕДИКАМЕНТ',desc:'Восстановить 45 здоровья',apply:()=>hp=Math.min(maxHp,hp+45)}];const chosen=[];while(chosen.length<3){const o=options[Math.floor(Math.random()*options.length)];if(!chosen.includes(o))chosen.push(o)}$('#upgradeChoices').innerHTML=chosen.map((o,i)=>'<button class="upgrade" data-choice="'+i+'"><b>0'+(i+1)+' · '+o.name+'</b><span>'+o.desc+'</span></button>').join('');$('#upgradeChoices').querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{chosen[i].apply();$('#levelScreen').classList.remove('visible');paused=false;hud();toast('УЛУЧШЕНИЕ ПОЛУЧЕНО')}));$('#levelScreen').classList.add('visible');hud()}
function takeDamage(amount){if(dead||dashInvulnerable>0)return;hp-=amount;$('#flash').classList.remove('hit');void $('#flash').offsetWidth;$('#flash').classList.add('hit');if(hp<=0){hp=0;dead=true;paused=true;$('#finalKills').textContent=kills;$('#finalWave').textContent=wave;$('#gameOver').classList.add('visible')}hud()}
function start(){if(dead){location.reload();return}started=true;$('#intro').classList.add('hidden');toast('ВЫЖИВИ. СТАНЬ СИЛЬНЕЕ.');}
$('#startBtn').addEventListener('click',start);$('#restartBtn').addEventListener('click',()=>location.reload());
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'){e.preventDefault();dashRequested=true}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});
document.addEventListener('keyup',e=>keys[e.code]=false);
function setJoy(e){const r=$('#stick').getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=r.width*.34;if(len>max){dx=dx/len*max;dy=dy/len*max}joyX=dx/max;joyY=dy/max;$('#knob').style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))'}
$('#stick').addEventListener('pointerdown',e=>{e.preventDefault();joyPointer=e.pointerId;$('#stick').setPointerCapture(e.pointerId);setJoy(e)});
$('#stick').addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)setJoy(e)});
function resetJoy(){joyPointer=null;joyX=joyY=0;$('#knob').style.transform='translate(-50%,-50%)'}
$('#dashBtn').addEventListener('pointerdown',e=>{e.preventDefault();dashRequested=true});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>$('#stick').addEventListener(ev,resetJoy));
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
const clock=new THREE.Clock();
function update(dt){
 if(!started||paused||dead)return;
 elapsed+=dt;spawnClock+=dt;shotClock+=dt;dashCooldown=Math.max(0,dashCooldown-dt);dashTime=Math.max(0,dashTime-dt);dashInvulnerable=Math.max(0,dashInvulnerable-dt);$('#dashBtn').classList.toggle('cooldown',dashCooldown>0);$('#dashBtn').querySelector('small').textContent=dashCooldown>0?dashCooldown.toFixed(1)+'с':'ГОТОВО';
 const desiredWave=1+Math.floor(elapsed/32);if(desiredWave>wave){wave=desiredWave;toast('ВОЛНА '+wave+' · ВРАГОВ БОЛЬШЕ');if(wave%5===0){addEnemy(true);toast('БОСС ВЫШЕЛ НА АРЕНУ!')}}
 const spawnGap=Math.max(.42,1.55-wave*.085);if(spawnClock>spawnGap){spawnClock=0;addEnemy(false);if(wave>=8&&Math.random()<.16)addEnemy(false)}
 const ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joyX;
 const iz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joyY;
 let v=new THREE.Vector3(ix,0,iz);if(v.lengthSq()>1)v.normalize();if(dashRequested&&dashCooldown<=0){dashRequested=false;if(v.lengthSq()>.01)dashVector.copy(v);else dashVector.set(Math.sin(player.rotation.y),0,Math.cos(player.rotation.y));dashTime=.24;dashCooldown=3.2;dashInvulnerable=.34;burst(player.position.clone().add(new THREE.Vector3(0,.7,0)),0x55dfff)}else dashRequested=false;if(dashTime>0)v.copy(dashVector);player.position.addScaledVector(v,moveSpeed*(dashTime>0?3.25:1)*dt);player.position.x=THREE.MathUtils.clamp(player.position.x,-13.1,13.1);player.position.z=THREE.MathUtils.clamp(player.position.z,-13.1,13.1);const moving=v.lengthSq()>.01;if(moving)player.rotation.y=Math.atan2(v.x,v.z);if(player.userData.usingRig){const next=moving?player.userData.runAction:player.userData.idleAction;if(next&&next!==player.userData.activeAction){player.userData.activeAction?.fadeOut(.16);next.reset().fadeIn(.16).play();player.userData.activeAction=next;}}else if(moving){player.userData.torso.position.y=1.05+Math.sin(elapsed*13)*.045;player.userData.legL.rotation.x=Math.sin(elapsed*13)*.42;player.userData.legR.rotation.x=-Math.sin(elapsed*13)*.42;player.userData.armL.rotation.x=-Math.sin(elapsed*13)*.3;player.userData.armR.rotation.x=Math.sin(elapsed*13)*.3}else{player.userData.legL.rotation.x*=.8;player.userData.legR.rotation.x*=.8;player.userData.armL.rotation.x*=.8;player.userData.armR.rotation.x*=.8}
 if(shotClock>fireRate){shotClock=0;fire()}
 for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];const dir=player.position.clone().sub(e.mesh.position);dir.y=0;const dist=dir.length();const keepRange=e.type==='shooter'?6.5:1.45;if(e.type==='shooter'&&dist<5.2){dir.negate();dir.normalize();e.mesh.position.addScaledVector(dir,e.speed*.7*dt)}else if(dist>keepRange){dir.normalize();e.mesh.position.addScaledVector(dir,e.speed*dt);e.mesh.rotation.y=Math.atan2(dir.x,dir.z);if(e.mesh.userData.usingRig){const a=e.mesh.userData.runAction;if(a&&e.mesh.userData.activeAction!==a){e.mesh.userData.activeAction?.fadeOut(.15);a.reset().fadeIn(.15).play();e.mesh.userData.activeAction=a;}}else{e.mesh.userData.legL.rotation.x=Math.sin(elapsed*9+e.id)*.38;e.mesh.userData.legR.rotation.x=-Math.sin(elapsed*9+e.id)*.38;e.mesh.userData.armL.rotation.x=-Math.sin(elapsed*9+e.id)*.22;e.mesh.userData.armR.rotation.x=Math.sin(elapsed*9+e.id)*.22}}else if(e.type!=='shooter'){e.hit-=dt;if(e.hit<=0){takeDamage(e.damage);e.hit=1.05}}if(e.type==='shooter'||e.boss){e.shot-=dt;if(e.shot<=0){enemyShoot(e,e.boss);e.shot=e.boss?3.1:2.4+Math.random()*.7}}const hb=e.mesh.userData.hpBar;if(hb){hb.group.visible=e.boss||e.hp<e.maxHp;hb.fill.scale.x=Math.max(.001,e.hp/e.maxHp);hb.fill.position.x=-(1-e.hp/e.maxHp)*hb.width*.5;hb.group.lookAt(camera.position)}}
 for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=-1;for(let j=0;j<enemies.length;j++){if(p.mesh.position.distanceTo(enemies[j].mesh.position.clone().add(new THREE.Vector3(0,.65,0)))<.72){hit=j;break}}if(hit>=0){const e=enemies[hit];e.hp-=p.damage;burst(p.mesh.position,0x8deaff);if(e.hp<=0)removeEnemy(hit);if(p.pierce>0){p.pierce--;p.damage*=.82;p.life=Math.min(p.life,.5)}else{scene.remove(p.mesh);projectiles.splice(i,1)}}else if(p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}
 for(let i=hostileShots.length-1;i>=0;i--){const p=hostileShots[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;if(p.mesh.position.distanceTo(player.position.clone().add(new THREE.Vector3(0,.7,0)))<.7){takeDamage(p.damage);scene.remove(p.mesh);hostileShots.splice(i,1)}else if(p.life<=0){scene.remove(p.mesh);hostileShots.splice(i,1)}}
 for(let i=gems.length-1;i>=0;i--){const g=gems[i];g.mesh.rotation.y+=dt*2.5;const d=player.position.distanceTo(g.mesh.position);if(d<4.8){g.mesh.position.lerp(player.position.clone().add(new THREE.Vector3(0,.5,0)),Math.min(1,dt*5))}if(d<.85){scene.remove(g.mesh);gems.splice(i,1);xp+=g.value;if(xp>=nextXp){levelUp();break}}}
 for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.life-=dt;e.mesh.position.addScaledVector(e.v,dt);e.v.y-=8*dt;if(e.life<=0){scene.remove(e.mesh);effects.splice(i,1)}}
 for(const actor of [player,...enemies.map(e=>e.mesh)])actor.userData.mixer?.update(dt);
 hud();
}
function render(){requestAnimationFrame(render);const dt=Math.min(clock.getDelta(),.04);update(dt);const target=new THREE.Vector3(player.position.x,0,player.position.z);const camTarget=new THREE.Vector3(target.x,24,target.z+21);camera.position.lerp(camTarget,.08);camera.lookAt(target);renderer.render(scene,camera)}
for(let i=0;i<4;i++)addEnemy(false);
hud();render();
