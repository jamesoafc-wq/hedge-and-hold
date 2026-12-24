/* Miniature spectators. Share a walk to the stand, then take an aisle to an individual seat. */
(()=>{
const T=THREE,{sin,cos,PI,min,max,abs}=Math,LIMIT=1152,colour=new Map(),matrix=new T.Matrix4();
const clamp=x=>min(1,max(0,x)),hash=i=>{let n=sin(i*23.732+8.91)*48193.28;return n-Math.floor(n)};
const white=0xfff5d9,ink=0x1c2a37,brown=0x573529;
function tint(c){if(!colour.has(c))colour.set(c,new T.Color(c));return colour.get(c)}
let root,sets=[],heads=[],limbs,shoes,skin,shades,wardrobe='',dirty=true,people=[],clock=0,phase=0,previous=-1,lastScore='',cheer=0;
function batch(geo,count,body=false,mat){
 const b=new T.InstancedMesh(geo,mat||new T.MeshLambertMaterial({vertexColors:body,flatShading:true}),count);
 b.castShadow=b.receiveShadow=!mat;b.frustumCulled=false;b.count=0;
 b.instanceMatrix.setUsage(T.DynamicDrawUsage);
 if(!body){b.setColorAt(0,tint(white));b.instanceColor.setUsage(T.DynamicDrawUsage)}
 sets.push(b);root.add(b);return b;
}
const shape={block:new T.BoxGeometry().toNonIndexed(),round:new T.DodecahedronGeometry(.5,0),coat:new T.CylinderGeometry(.5,.43,1,7).toNonIndexed(),band:new T.CylinderGeometry(.5,.5,1,8).toNonIndexed()};
function outfit(i){
 let kit=[S.color,0x333d55,S.trim,S.color,0x478987,0x8c473b,0xe4ceaa,S.color,S.color,0xe7a048,0xff7424,S.color][i],
 face=[0xf4ba8a,0xb37448,0xf4c69c,0x834628,0xebb083,0xd99869,0x6a3724,0xf0c096,0xcb8e69,0xf0c699,0xedaa79,0xc48860][i],
 hair=[ink,brown,0xdf9a42,0x301e1d,0x54372b,0x8d5530,0x281e1b,0x533a30,0x352720,0xddd5c9,ink,brown][i],
 bib=i===10,staff=i===11,beanie=i%4===0,cap=i%5===1||bib;
 const verts=[],cs=[];
 function add(g,x,y,z,w,h,d,c){
  let p=shape[g].attributes.position,cc=tint(c);
  for(let k=0;k<p.count;k++){verts.push(x+w*p.getX(k),y+h*p.getY(k),z+d*p.getZ(k));cs.push(cc.r,cc.g,cc.b)}
 }
 add('coat',0,.30,0,.446,.607,.34,kit);
 add('band',0,.036,0,.402,.062,.313,bib?white:ink);
 add('round',0,.817,.009,.428,.468,.421,face);
 add('round',0,.919,-.034,.465,.322,.45,hair);
 if(i===2||i===4||i===7)add('round',0,.734,-.161,.425,.46,.222,hair);
 for(let side of [-1,1]){
  add('block',side*.08,.825,.193,.034,.042,.027,ink);
  add('block',side*.188,.792,.018,.052,.09,.074,face);
 }
 if(beanie||cap){
  add('round',0,.98,-.012,.488,.31,.474,bib?ink:S.color);
  add('band',0,.934,-.004,.468,.064,.469,bib?ink:S.trim);
  if(cap)add('block',0,.93,.224,.36,.037,.194,bib?ink:S.color);
  else add('round',0,1.14,0,.117,.117,.117,S.trim)
 }
 if(staff||bib){
  add('block',.095,.444,.161,.108,.084,.024,white);
  add('block',0,.317,.157,.025,.55,.02,ink);
  if(bib)add('band',0,.208,0,.459,.082,.348,white)
 }else if(i%3!==2){
  add('band',0,.598,0,.473,.119,.397,S.color);
  add('band',0,.626,0,.48,.036,.402,S.trim);
  add('block',-.09,.43,.174,.126,.348,.065,S.color);
  for(let j=0;j<2;j++)add('block',-.09,.286+.092*j,.128+.051,.128,.045,.07,S.trim);
 }else add('block',.087,.442,.151,.09,.093,.03,S.color);
 let geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.computeVertexNormals();
 return {geo,face,kit}
}
function uniform(){
 wardrobe=S.color+S.trim;
 for(let i=0;i<12;i++){
  let {geo,face,kit}=outfit(i),b=heads[i];
  if(!b)b=heads[i]=batch(geo,LIMIT,true);
  else {b.geometry.dispose();b.geometry=geo}
  b.face=face;b.kit=kit
 }
}
window.createFans=function(){
 root=new T.Group();root.name='Supporters and club staff';sets=[];heads=[];uniform();
 limbs=batch(new T.CylinderGeometry(.5,.46,1,6),LIMIT*6);
 shoes=batch(new T.BoxGeometry(),LIMIT*2);skin=batch(new T.IcosahedronGeometry(.5),LIMIT*2);
 shades=batch(new T.CircleGeometry(.5,8).rotateX(-PI/2),LIMIT,false,new T.MeshBasicMaterial({transparent:true,opacity:.22,depthWrite:false}));
 dirty=true;return root
};
window.invalidateFans=()=>{dirty=true};
function world(b,p){let c=cos(b.r),s=sin(b.r);return {x:b.x+p.x*c+p.z*s,y:(p.y||0)+.034,z:b.z+p.z*c-p.x*s}}
function lane(points){
 let parts=[],len=0;
 for(let i=1;i<points.length;i++){
  let a=points[i-1],b=points[i],dx=b.x-a.x,dy=(b.y||0)-(a.y||0),dz=b.z-a.z,n=Math.hypot(dx,dy,dz);
  if(n<.001)continue;
  len+=n;parts.push({a,dx,dy,dz,n,len,yaw:Math.atan2(dx,dz)})
 }
 return {parts,len}
}
function sample(lane,d){
 let seg=lane.parts,lo=0,hi=seg.length-1;
 while(lo<hi){let m=(lo+hi)>>1;if(seg[m].len<d)lo=m+1;else hi=m}
 let a=seg[lo],v=clamp(1-(a.len-d)/a.n);
 let r=a.yaw;if(seg[lo+1]&&d>a.len-.48){let turn=seg[lo+1].yaw-r;r+=Math.atan2(sin(turn),cos(turn))*clamp(1-(a.len-d)/.48)}
 return {x:a.a.x+a.dx*v,y:max(.135,(a.a.y||0)+a.dy*v),z:a.a.z+a.dz*v,r}
}
function plan(){
 people=[];dirty=false;
 const bs=S.buildings,gates=bs.filter(b=>b.type==='gate'),staff=bs.filter(b=>b.type==='staffgate'),bays=bs.filter(b=>stand(b.type));
 for(let room of bs)if(room.type==='room'&&!room.floor&&room.kind==='entry'){
  room.edges?.forEach((e,i)=>{if(e==='turnstile'&&(typeof nextRoom!=='function'||!nextRoom(room,i)))gates.push({x:room.x+[0,1,0,-1][i],z:room.z+[-1,0,1,0][i],y:.15})})
 }
 const lots=bs.filter(b=>['parking','bus','coachpark'].includes(b.type)&&window.route?.(b)?.length);
 for(let x of [0,-52,52])lots.push({x,z:85});
 const bars=(window.destinations?.(false)||[]).sort((a,b)=>Number(b.kind==='bar'||b.kind==='restaurant')-Number(a.kind==='bar'||a.kind==='restaurant')),offices=(window.destinations?.(true)||[]).sort((a,b)=>Number(b.kind==='changing')-Number(a.kind==='changing'));
 const cache=new Map();
 function link(a,b,isStaff){
  let key=[a.x,a.y,a.z,b.x,b.y,b.z,isStaff].join(',');
  if(!cache.has(key))cache.set(key,window.walkRoute?.(a,b,isStaff)??[a,b]);
  return cache.get(key)
 }
 function approach(end,j,isStaff,visit){
  let lot=lots[j%lots.length],gs=isStaff?staff:gates,g=gs[j%gs.length],arr=[lot],stops=isStaff?offices:bars,stop=visit&&stops[(isStaff?j:Math.floor(j/3))%stops.length];
  if(g){let first=link(lot,g,isStaff);if(first.length)arr=first;else return}
  let from=g||lot,wait=-1;
  if(stop){
   let first=link(from,stop,isStaff),second=link(stop,end,isStaff);
   if(first.length&&second.length){arr=arr.concat(first);wait=lane(arr).len;arr=arr.concat(second)}
  }
  if(wait<0){let last=link(from,end,isStaff);if(!last.length)return;arr=arr.concat(last)}
  const road=lane(arr);return road.len?{road,wait}:null
 }
 const slots=[];
 for(let [j,b] of bays.entries()){
  let seats=nodes.get(b)?.userData.seats;if(!seats?.length)continue;
  let routes=new Map();
  for(let [k,p] of seats.entries()){
   if(!p.route?.length)continue;
   let first=p.route[0],tag=[first.x,first.y,first.z].join('/');
   if(!routes.has(tag)){
    let end=world(b,first),a=approach(end,j*3,false,false),v=approach(end,j*3+1,false,true);
    routes.set(tag,[a||v,v||a])
   }
   let trip=routes.get(tag)[k%2];if(trip)slots.push({b,p,trip,rank:hash(j*1217+k+1)})
  }
 }
 for(let j=0;j<4;j++){
  let b={x:[-36,36,0,0][j],z:[0,0,-55,55][j],r:[PI/2,-PI/2,0,PI][j]};
  if(bays.some(q=>Math.abs(q.r-b.r)<.01))continue;
  let trip=approach(world(b,{x:0,z:-.72}),j,false,j%2===1);if(!trip)continue;
  for(let k=0;k<30;k++){
   let x=(k-14.5)*1.26,p={x,z:0,y:.12,standing:true,route:[{x:0,z:-.72,y:.12},{x,z:-.72,y:.12},{x,z:0,y:.12}]};
   slots.push({b,p,trip,rank:hash(80000+j*30+k)+(bays.length?.5:0)})
  }
 }
 slots.sort((a,b)=>a.rank-b.rank);
 for(let i=0;i<min(slots.length,LIMIT-20);i++){
  let {b,p,trip}=slots[i],chair=world(b,p),stairs=lane(p.route.map(point=>world(b,point)));
  people.push({trip,chair,stairs,r:b.r,stand:p.standing,start:hash(i+301)*.595,duration:.22+hash(i+2)*.18,id:i,style:Math.floor(hash(i+10)*10)})
 }
 if(staff.length){
  let portals=bays.filter(b=>Number.isFinite(b.playerTunnel));
  for(let j=0;j<min(5,max(portals.length,offices.length));j++){
   let b=portals[j%portals.length],end=b?world(b,{x:b.playerTunnel*3,z:-5.25}):offices[j%offices.length],trip=approach(end,j,true,!!b);
   if(!trip)continue;
   let dest=b?world(b,{x:b.playerTunnel*3,z:5.4}):end;
   for(let n=0;n<3;n++)people.push({trip,chair:{...dest,x:dest.x+(n-1)*.58,y:max(.13,dest.y||0)},stairs:lane([end,dest]),r:b?.r||0,stand:true,start:n*.07+j*.025,duration:.35,id:9000+j*3+n,style:n===0?10:11,staff:true})
  }
 }
}
let X,Y,Z,C,F,H;
function part(b,x,y,z,w,h,d,a,col){
 let ca=cos(a),sa=sin(a);
 matrix.set(C*w,F*h*sa,F*d*ca,X+x*C+z*F,0,H*h*ca,-H*d*sa,Y+y*H,-F*w,C*h*sa,C*d*ca,Z+z*C-x*F,0,0,0,1);
 if(col!==undefined)b.setColorAt(b.count,tint(col));b.setMatrixAt(b.count++,matrix)
}
function render(person,t,rev){
 let {trip,stairs,id,chair,style}=person,body=heads[style],seated=!person.stand;
 let sit=seated?clamp((t-.94)/.06):0,walk=t<.94,place=chair,yaw=person.r;
 if(walk){
  let idle=trip.wait>=0?.17:0,walkTime=.94-idle,steps=stairs.len?min(.23,max(.1,stairs.len/(stairs.len+trip.road.len)*walkTime)):0,enter=walkTime-steps;
  let loc;
  if(t>=.94-steps&&steps)loc=sample(stairs,stairs.len*clamp((t-.94+steps)/steps));
  else{
   let stop=trip.wait/trip.road.len*enter,at=t;
   if(idle&&at>stop){walk=at>stop+idle;at=max(stop,at-idle)}
   loc=sample(trip.road,at/enter*trip.road.len);
   let side=(hash(id+211)-.5)*.4*clamp((enter-at)*40);
   loc.x+=cos(loc.r)*side;loc.z-=sin(loc.r)*side;
   let f=window.viewFloor;if(f>=0&&f<3&&loc.y>=(f+1)*4-.12)return
  }
  place=loc;yaw=loc.r+(rev?PI:0)
 }
 let walking=walk?sin(clock*9.5+id*3.3):0,bounce=walk?.04*abs(walking):0;
 let celebrate=cheer>0&&t>.96&&!person.staff&&id%4!==1?min(1,cheer*3):0;
 let lean=celebrate*max(0,sin(clock*8.6+id))*.15;
 H=.83+.13*hash(410+id);C=cos(yaw)*H;F=sin(yaw)*H;X=place.x;Z=place.z;
 let ground=t>=.94?chair.y-(seated?.43:0):place.y;
 Y=ground+bounce+lean;
 if(t<.94&&ground<.25)part(shades,0,.03,0,.78,1,.56,0,ink);
 let hip=.77+sit*(.43/H-.77); 
 part(body,0,hip,0,1,1,1,0);
 let trouser=[ink,0x384769,0x534943,0x244361][id%4];
 for(let side of [-1,1]){
  let thigh=-walking*side*.39-sit*PI*.5,shin=thigh*(1-sit)*.65+.23*max(0,-walking*side);
  let knee=hip-.38*cos(thigh),kz=-.38*sin(thigh);
  part(limbs,.107*side,hip-.19*cos(thigh),kz*.5,.194,.41,.222,thigh,trouser);
  part(limbs,.107*side,knee-.17*cos(shin),kz-.17*sin(shin),.155,.36,.176,shin,trouser);
  part(shoes,.107*side,max(.056,knee-.34*cos(shin)),kz-.34*sin(shin)+.05,.175,.125,.275,0,id%4?ink:white);
  let arm=walking*side*.38-.15-sit*.41-celebrate*2.29;
  part(limbs,.238*side,hip+.476-.22*cos(arm),-.22*sin(arm),.156,.493,.177,arm,body.kit);
  part(skin,.238*side,hip+.476-.494*cos(arm),-.494*sin(arm),.166,.193,.183,0,body.face)
 }
}
window.tickFans=function(dt,m){
 if(!root||!m)return;
 if(wardrobe!==S.color+S.trim){uniform();dirty=true}
 let goal=clamp(m.rush||0),outside=typeof demo!=='undefined'&&demo;
 if(m.score!==lastScore){if(m.playing&&lastScore&&m.score)cheer=2.3;lastScore=m.score}
 if(!dt&&!dirty&&goal===previous)return;
 clock+=dt;cheer=max(0,cheer-dt);
 if(dirty&&goal>0)plan();
 if(!dt||previous<0||abs(goal-phase)>.42||!goal||goal===1&&!m.departing)phase=goal;
 else phase+=(goal-phase)*min(1,dt*5);
 previous=goal;
 for(let b of sets)b.count=0;
 if(phase>0){
  let fill=clamp(((m.departing?S.report?.visitors:S.match?.visitors)??m.attendance??0)/max(1,m.capacity));
  let count=Math.ceil(people.length*fill);
  for(let i=0;i<people.length;i++){
   let p=people[i];if(i>=count&&!p.staff)continue;
   let start=m.departing?hash(p.id+312)*.58:p.start;
   let t=clamp((phase-start)/p.duration);
   if(outside&&i%12===0)t=(clock*.05+hash(i))%1;
   if(t>0)render(p,t,m.departing);
  }
 }
 for(let b of sets){b.visible=b.count>0;if(b.visible){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}}
};
})();