/* Modular interiors. One opaque batch and, where needed, one glazed skin per tile. */
(()=>{
 const T=THREE, H=Math.PI/2;
 const furnishings={
   concourse:[['kiosk','Food stall',900],['bench','Supporter bench',180],['vending','Vending machines',480]],
   hospitality:[['sofa','Lounge suite',1150],['buffet','Buffet bar',1050],['table','Dining set',750]],
   bar:[['counter','Beer taps & bar',1250],['booth','Upholstered booth',590],['high','High table & stools',370]],
   restaurant:[['table','Fine dining set',750],['buffet','Carvery counter',1050],['booth','Dining booth',590]],
   changing:[['lockers','Player lockers',800],['shower','Shower stalls',1100],['bench','Boot bench',180]],
   office:[['desk','Workstation',580],['file','Filing cabinets',300],['meeting','Meeting table',900]],
   security:[['console','CCTV station',1350],['desk','Control desk',580],['locker','Equipment lockers',450]],
   kitchen:[['stove','Range & extractor',1100],['sink','Dish station',650],['prep','Food preparation',600]],
   entry:[['ticket','Ticket booth',700],['scanner','Ticket scanners',1100],['bench','Waiting bench',180]],
   toilet:[['wc','Toilet cubicles',800],['basin','Wash basins',420],['accessible','Accessible WC',900]]
 };
 for(const items of Object.values(furnishings))items.push(['plant','Planter',95],['stairs','Staircase',1350]);
 window.furnishings=furnishings;
 const box=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,10),orb=new T.IcosahedronGeometry(1,0);
 const shades={concourse:[0xc6c7bd,0x487b8c],hospitality:[0xb78860,0x2d6c63],restaurant:[0xbe895b,0x943c3f],bar:[0xb07b50,0x305852],office:[0x98acb3,0x42647e],changing:[0xb2c6d0,0x376ea2],security:[0x96a2ac,0x354962],kitchen:[0xd0d4cc,0x467469],entry:[0xb7c3bd,0x34786a],toilet:[0xd5dfd9,0x478a9b]};
 const metal=0x96a6ae,tin=0xd0d9d8,coal=0x27373f,dark=0x142531,oak=0xb1784a,honey=0xdfae72,wood=0x73422e,
  white=0xfff9e6,plaster=0xeee4d0,brass=0xe0b95c,sky=0x8bd5e7,green=0x629343;
 const batch=()=>({position:[],normal:[],color:[],index:[]});
 window.roomModel=function(b){
   const g=new T.Group(),floor=b.floor||0,level=window.viewFloor??-1,cut=level===floor,cap=level===-1;
   if(level>=0&&level<3&&floor>level)return g;
   const at=delta=>S.buildings.find(o=>o.type==='room'&&o.x===b.x&&o.z===b.z&&o.floor===floor+delta);
   const upper=cap&&at(1),below=floor>0&&at(-1),team=S.color||0x166099,trim=S.trim||0xffc55c;
   const [ground,tone]=shades[b.kind]||shades.concourse,main=batch(),glass=batch(),paint=new T.Color();
   let sin=0,cos=1;
   function orient(a){sin=Math.sin(a);cos=Math.cos(a)}
   function draw(shape,x,y,z,w,h,d,color,buf=main){
     const attr=shape.attributes,pos=attr.position.array,n=attr.normal.array,base=buf.position.length/3;
     paint.set(color);
     for(let i=0;i<pos.length;i+=3){
       const u=x+w*pos[i],v=z+d*pos[i+2];
       buf.position.push(u*cos+v*sin,4*floor+.105+y+h*pos[i+1],v*cos-u*sin);
       buf.normal.push(n[i]*cos+n[i+2]*sin,n[i+1],n[i+2]*cos-n[i]*sin);
       buf.color.push(paint.r,paint.g,paint.b);
     }
     if(shape.index)for(const ix of shape.index.array)buf.index.push(base+ix);
     else for(let i=0;i<pos.length/3;i++)buf.index.push(base+i);
   }
   const B=(...args)=>draw(box,...args),C=(x,y,z,r,h,c)=>draw(tube,x,y,z,r,h,r,c),O=(x,y,z,r,c)=>draw(orb,x,y,z,r,r,r,c);
   function pot(x,z,y=0,r=.25){
     C(x,y+r*.7,z,r*.79,r*1.4,wood);C(x,y+1.35*r,z,r*.92,.23*r,honey);
     O(x,y+r*2,z,r,green);O(x+r*.18,y+r*2.76,z,r*.76,0x90b94a);
   }
   function seat(x,z,a=0,fabric=tone){
     B(x,.51,z,.59,.13,.58,fabric);B(x,.81,z+.25*a,.59,.55,.1,fabric);
     for(let i of [-1,1])B(x+i*.22,.225,z,.066,.45,.44,wood);
   }
   function monitor(x,z,y=0){
     B(x,y+1,z,.085,.38,.09,metal);B(x,y+1.25,z,.79,.45,.09,dark);B(x,y+1.25,z+.05,.71,.36,.02,sky);
     B(x-.09,y+1.27,z+.07,.41,.06,.01,white);B(x,y+.873,z+.29,.59,.04,.19,coal);
   }
   function reader(x,z){
     B(x,.54,z,.33,1.08,.96,metal);B(x,1.12,z,.37,.12,.98,coal);B(x,1.2,z+.26,.19,.04,.24,0x7df2a6);
     B(x+.46,.77,z,.61,.08,.085,trim);B(x+.3,.59,z,.34,.37,.08,team);
   }
   if(below?.item==='stairs'){
     orient(below.facing||0);B(-1.72,-.066,0,.56,.13,4,ground);B(.93,-.066,0,2.14,.13,4,ground);B(-.79,-.066,1.21,1.3,.13,1.58,ground);
     for(let i of [-1.48,-.11]){B(i,.45,-.75,.06,.9,.06,coal);B(i,.91,-.75,.07,.08,2.32,metal)}
   }else{
     B(0,-.066,0,4,.13,4,ground);
     const hardwood=[0xb78860,0xbe895b,0xb07b50].includes(ground);
     for(let a of [-1,0,1]){B(a,.002,0,.016,.004,4,hardwood?oak:metal);if(!hardwood)B(0,.002,a,4,.004,.016,metal)}
   }
   for(let i=0;i<4;i++){
     orient(-i*H);
     const edge=b.edges?.[i]||'open';if(edge==='open')continue;
     const height=cut?.42:3.88,door=edge==='door'||edge==='turnstile',pane=edge==='glass'||edge==='window',sill=edge==='window'?.95:.18;
     const wall=(x,y,w,h,c=plaster,d=.14)=>B(x,y,-1.915,w,h,d,c);
     if(door){
       for(let k of [-1,1]){wall(k*1.43,height*.5,1.14,height);wall(k*1.43,.14,1.14,.27,tone,.16);wall(k*.88,Math.min(height,2.66)/2,.12,Math.min(height,2.66),team,.19)}
       if(!cut){wall(0,3.25,1.75,1.26);wall(0,2.68,1.94,.24,team,.19);wall(0,2.86,1.94,.08,trim,.19)}
       B(0,.019,-1.8,1.6,.03,.38,edge==='turnstile'?trim:metal);
       if(edge==='turnstile')reader(-.61,-1.49);
     }else if(pane){
       let top=Math.min(sill,height);wall(0,top/2,4,top,edge==='glass'?coal:plaster);
       wall(0,top,4,.069,tone,.158);
       if(!cut){
         B(0,(3.55+sill)/2,-1.92,3.9,3.55-sill,.046,sky,glass);
         for(let u of [-1.94,0,1.94])wall(u,(3.55+sill)/2,.085,3.55-sill,coal,.165);
         wall(0,3.7,4,.38,coal);wall(0,3.6,4,.07,tin,.17);wall(0,2.88,4,.062,coal,.12);
       }
     }else{
       wall(0,height*.5,4,height);wall(0,.155,4,.3,tone,.163);
       if(!cut){wall(0,3.37,4,.48,team,.16);wall(0,3.07,4,.1,trim,.165)}
     }
     if(cut&&!door)wall(0,height+.02,4,.055,pane?sky:coal,.17);
   }
   orient(b.facing||0);
   const k=b.item;
   if(k==='stairs'){
     for(let j=0;j<16;j++){
       let z=1.52-j*.2;B(-.79,.185+j*.25,z,1.26,.13,.21,j%2?tin:metal);
       for(let s of [-1.38,-.2]){if(j%3===0)B(s,.62+j*.25,z,.052,.86,.052,coal);B(s,1.03+j*.25,z,.068,.25,.204,coal)}
     }
   }else if(k==='plant'){
     B(0,.22,-1.29,2.57,.44,.68,oak);for(let i of [-1,0,1]){O(i*.76,.64,-1.29,.43,green);O(i*.76,.96,-1.29,.29,0xa6c75b)}
   }else if(k==='desk'||k==='console'){
     B(0,.8,-.89,2.82,.1,.98,k==='desk'?oak:coal);for(let x of [-1,1])B(x,.4,-.85,.54,.77,.74,tin);
     monitor(0,-1.03);seat(0,.05,1,team);if(k==='console'){for(let i of [-1,1])monitor(i*.89,-1.08);for(let x of [-.89,0,.89])monitor(x,-1.19,.52)}
     else {pot(1,-1,.85,.2);B(-.95,.91,-.79,.5,.12,.4,white)}
   }else if(k==='file'||k==='lockers'||k==='locker'){
     for(let j=-2;j<=2;j++){
       let x=j*.59;B(x,1,-1.37,.573,2,.7,k==='file'?metal:team);
       if(k==='file')for(let y of [.25,.75,1.25,1.75]){B(x,y,-1,.53,.45,.052,tin);B(x,y+.08,-.96,.24,.066,.04,coal)}
       else {B(x,1.66,-1,.29,.167,.05,trim);B(x+.17,.98,-1,.048,.28,.05,tin);for(let y of [.24,.33,.42])B(x,y,-1,.25,.04,.04,coal)}
     }
     if(k==='lockers'){B(0,.42,-.38,2.93,.13,.51,oak);for(let i of [-1,1])B(i,.2,-.38,.1,.39,.42,coal)}
   }else if(k==='shower'||k==='wc'||k==='accessible'){
     const bath=k==='shower',sz=k==='accessible'?2.62:1.31;
     for(let x of sz>2?[0]:[-.655,.655]){
       B(x,.05,-.84,sz,.1,1.81,tin);B(x,1.07,-1.68,sz,2.14,.12,tone);
       for(let side of [-1,1])B(x+side*sz*.49,1.025,-.83,.073,2.05,1.72,bath?sky:metal);
       if(bath){C(x,1.27,-1.56,.046,2,coal);B(x,2.26,-1.31,.092,.084,.62,coal);C(x,2.2,-1.01,.187,.08,tin);C(x,.113,-.85,.12,.014,coal)}
       else{B(x,.61,-1.43,.68,.97,.29,white);C(x,.35,-1,.334,.46,white);C(x,.59,-1,.23,.024,metal);B(x-sz*.19,.95,.017,sz*.59,1.89,.074,tone);if(sz>2)B(-.57,.81,-1.01,.085,.08,1.06,brass)}
     }
   }else if(k==='bench'||k==='sofa'||k==='booth'){
     let soft=k!=='bench';
     for(let side of k==='booth'?[-1,1]:[-1]){
       let z=side*(k==='booth'?1:1.24);
       B(0,.26,z,2.73,.42,.66,soft?wood:coal);B(0,.79,z+.3*side,2.76,.76,.13,soft?tone:oak);
       for(let i of [-1,0,1])B(i*.89,.54,z,.86,.17,.65,soft?tone:honey);
       if(soft)for(let x of [-1.34,1.34])B(x,.68,z,.17,.37,.79,tone);
     }
     if(soft){C(0,.32,0,.11,.62,brass);B(0,.66,0,1.83,.1,.83,honey);pot(0,0,.71,.11)}
   }else if(k==='table'||k==='meeting'||k==='high'){
     let high=k==='high',top=high?1.08:.776;
     B(0,.016,0,2.66,.018,2.44,tone);C(0,top/2,0,.13,top,brass);
     B(0,top,0,2.22,.106,1.13,k==='table'?white:oak);
     for(let x of [-.66,.66])for(let z of [-1,1]){
       if(high){C(x,.36,z,.074,.72,metal);C(x,.76,z,.27,.11,team)}
       else seat(x,z,z,k==='meeting'?coal:tone);
       if(k==='table'){C(x,top+.07,z*.31,.203,.034,brass);C(x,top+.09,z*.31,.17,.022,white);C(x+.26,top+.14,z*.29,.053,.162,sky)}
       if(high)C(x,top+.19,z*.3,.08,.26,brass);
     }
     pot(0,0,top+.053,.134);
   }else if(k==='vending'){
     for(let x of [-.63,.63]){B(x,1.05,-1.23,1.19,2.1,.88,x<0?team:0x9f3e3b);B(x,1.23,-.78,.96,1.34,.064,dark);
       for(let j=0;j<4;j++)for(let i=0;i<4;i++)C(x-.33+i*.21,.77+j*.297,-.72,.078,.21,[trim,white,green,sky][(j+i)%4]);
       B(x,.29,-.77,.64,.23,.09,coal)}
   }else if(k==='scanner'){
     for(let x of [-1.47,-.39,.69])reader(x,-.52);
   }else if(k){
     const kitchen=['stove','sink','prep','basin'].includes(k),stall=k==='kiosk'||k==='ticket';
     B(0,.53,-1.08,2.95,1,.99,kitchen?metal:stall?team:wood);
     B(0,1.07,-1.08,3.09,.12,1.14,kitchen?tin:stall?trim:honey);
     if(stall){
       for(let x of [-1.38,1.38])B(x,1.79,-1.35,.09,1.46,.094,coal);
       for(let i=-4;i<=4;i++)B(i*.338,2.47,-1.02,.338,.16,1.34,i%2?team:trim);
       B(-1,1.34,-.95,.46,.41,.34,coal);B(-1,1.4,-.764,.37,.19,.046,sky);
       if(k==='kiosk')for(let i=0;i<4;i++){let x=i*.34-.31;C(x,1.232,-.96,.14,.187,honey);C(x,1.23,-.96,.158,.068,wood)}
       else B(.41,1.75,-.7,1.72,1.22,.04,sky,glass);
     }else if(k==='stove'){
       B(0,2.27,-1.06,2.74,.27,1.2,metal);B(0,2.66,-1.26,.97,.54,.64,tin);
       for(let x of [-.86,0,.86])for(let z of [-1.34,-.83])C(x,1.15,z,.208,.05,coal);
       B(0,.59,-.55,2.27,.69,.11,coal);
     }else if(k==='sink'||k==='basin'){
       for(let x of [-.8,0,.8]){B(x,1.143,-1.01,.693,.046,.56,sky);B(x,1.286,-1.36,.072,.34,.08,coal);B(x,1.45,-1.26,.062,.062,.26,coal);if(k==='basin')B(x,1.95,-1.53,.72,.93,.06,sky)}
     }else if(k==='prep'||k==='buffet'){
       for(let x of [-.97,0,.97]){B(x,1.17,-1.03,.81,.073,.63,k==='prep'?oak:metal);for(let j=-1;j<=1;j++)O(x+j*.22,1.3,-1,.145,x===0?0xd96039:x<0?green:honey)}
       if(k==='buffet')B(0,1.59,-.72,2.91,.04,.67,sky,glass);
     }else if(k==='counter'){
       B(0,1.6,-1,.138,.96,.148,brass);B(0,1.91,-1,1.27,.13,.137,brass);
       for(let i=-2;i<=2;i++){C(i*.26,1.86,-.91,.055,.28,coal);O(i*.26,2,-.91,.09,i%2?trim:team)}
       for(let x of [-1,1]){C(x,.39,.04,.069,.74,metal);C(x,.79,.04,.268,.12,tone)}
     }
   }
   orient(0);
   if(cap&&!upper){
     let skyroof=b.roofStyle==='glass',metalroof=b.roofStyle==='metal';
     B(0,3.93,0,4,.15,4,skyroof?sky:metalroof?0x637482:0xc8c9bc,skyroof?glass:main);
     for(let i=0;i<4;i++){orient(-i*H);if(b.edges?.[i]!=='open')B(0,4.027,-1.93,4,.19,.13,coal)}
     orient(0);
     if(metalroof||skyroof)for(let i=-2;i<=2;i++)B(i*.79,4.042,0,.05,.078,4,metalroof?metal:coal);
     else if(['kitchen','toilet','changing'].includes(b.kind)){B(-1,4.17,-1,.92,.32,.75,metal);C(-1,4.35,-1,.29,.058,coal);C(-1,4.39,-1,.118,.04,tin)}
   }
   for(let data of [main,glass]){
     if(!data.index.length)continue;
     const geom=new T.BufferGeometry();for(let prop of ['position','normal','color'])geom.setAttribute(prop,new T.Float32BufferAttribute(data[prop],3));
     geom.setIndex(data.index);
     const translucent=data===glass,obj=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,transparent:translucent,opacity:translucent?.42:1,depthWrite:!translucent}));
     obj.castShadow=!translucent;obj.receiveShadow=true;g.add(obj);
   }
   return g;
 };
})();