// The pitch, modular grandstands share one vertex-coloured mesh per layer.
(function(){
  const T=THREE, V=T.Vector3, iron=0x374450, cream=0xfff5db, chalk=0xfffbea, wood=0xac7348;
  function kit(){
    const p=[], c=[], indices=[], shades=new Map();
    const a=new V(),d=new V(),yAxis=new V(0,1,0),q=new T.Quaternion(),rot=new T.Euler();
    function piece(shape,tint,x,y,z,w,h,l,quat){
      let tone=shades.get(tint);
      if(!tone){tone=new T.Color(tint);shades.set(tint,tone)}
      const xyz=shape.attributes.position.array, idx=shape.index?.array, offset=p.length/3;
      for(let i=0;i<xyz.length;i+=3){
        a.set(xyz[i]*w,xyz[i+1]*h,xyz[i+2]*l);
        if(quat)a.applyQuaternion(quat);
        p.push(x+a.x,y+a.y,z+a.z); c.push(tone.r,tone.g,tone.b);
      }
      if(idx)for(let i=0;i<idx.length;i++)indices.push(offset+idx[i]);
      else for(let i=0;i<xyz.length/3;i++)indices.push(offset+i);
    }
    function box(t,x,y,z,w,h,l,rx=0,ry=0,rz=0){
      piece(cube,t,x,y,z,w,h,l,(rx||ry||rz)?q.setFromEuler(rot.set(rx,ry,rz)):null);
    }
    function line(t,x,y,z,X,Y,Z,w=.1,depth=w){
      d.set(X-x,Y-y,Z-z);
      const len=d.length();
      if(len>.00001)piece(cube,t,(x+X)/2,(y+Y)/2,(z+Z)/2,w,len+.015,depth,q.setFromUnitVectors(yAxis,d.normalize()));
    }
    function bake(parent,name,shadow=true){
      if(!p.length)return;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('color',new T.Float32BufferAttribute(c,3));
      g.setIndex(indices);
      g.computeVertexNormals();
      const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}));
      m.castShadow=shadow;m.receiveShadow=true;m.name=name;
      parent.add(m);
      return m;
    }
    return {box,line,piece,bake};
  }
  const cube=new T.BoxGeometry(1,1,1), disc=new T.CylinderGeometry(1,1,1,16), head=new T.IcosahedronGeometry(1,0);
  function pitchModel(){
    const pitch=new T.Group(), {box,line,piece,bake}=kit();
    const main=S.color||'#b63637',trim=S.trim||cream;
    // Mowing stripes, fine clippings and a little scuffing in both goalmouths.
    for(let i=0;i<16;i++)box(i%2?0x71b450:0x63a74c,0,.018,-48.75+i*6.5,68,.08,6.5);
    for(let i=0;i<360;i++){
      const x=33*Math.sin(i*4.01)*Math.cos(i*1.3),z=51*Math.sin(i*.56);
      box(i%3===0?0x84b757:0x69a64d,x,.06,z,.12+(i%6)*.08,.006,.09+i%4*.07);
    }
    for(const s of [-1,1]){
      for(let i=0;i<44;i++){
        const x=4*Math.cos(i*4)*Math.sin(i*13.1),z=50.1+1.5*Math.sin(i*.87);
        box([0x96ad51,0xa7af57,0x8aaa49][i%3],x,.062+i*.00015,z*s,.25+(i%7)*.08,.008,.2+i%3*.13);
      }
    }
    function mark(x,z,X,Z,w=.19){box(chalk,(x+X)/2,.082,(z+Z)/2,Math.hypot(X-x,Z-z)+.055,.035,w,0,-Math.atan2(Z-z,X-x));}
    function arc(x,z,r,from,to,count=40){
      for(let i=0;i<count;i++){
        const a=from+(to-from)*i/count,b=from+(to-from)*(i+1)/count;
        mark(x+Math.cos(a)*r,z+Math.sin(a)*r,x+Math.cos(b)*r,z+Math.sin(b)*r);
      }
    }
    mark(-34,0,34,0);
    arc(0,0,9.15,0,Math.PI*2,70);
    piece(disc,chalk,0,.108,0,.28,.04,.28);
    for(const s of [-1,1]){
      mark(34*s,-52,34*s,52);mark(-34,52*s,34,52*s);
      for(const [w,l] of [[20.16,16.5],[9.16,5.5]]){
        mark(-w,(52-l)*s,w,(52-l)*s);
        for(const dir of [-1,1])mark(w*dir,52*s,w*dir,(52-l)*s);
      }
      piece(disc,chalk,0,.105,41*s,.30,.04,.30);
      const f=-s*Math.PI/2, off=Math.acos(5.5/9.15);
      arc(0,41*s,9.15,f-off,f+off,26);
      for(const dir of [-1,1]){
        const x=dir*34,z=s*52;
        const start=Math.atan2(-s,-dir)-Math.PI/4;
        arc(x,z,1,start,start+Math.PI/2,8);
        box(cream,x,.97,z,.075,1.94,.075);
        box(main,x+dir*.39,1.66,z,.8,.51,.05);
        box(trim,x+dir*.67,1.66,z,.13,.51,.058);
        const gx=3.66*dir;
        box(chalk,gx,1.28,z,.16,2.56,.16);
        line(cream,gx,.11,z,gx,.11,54.2*s,.09);
        line(cream,gx,2.49,z,gx,2.49,52.8*s,.08);
        line(cream,gx,2.49,52.8*s,gx,.11,54.2*s,.075);
        for(let j=1;j<=6;j++){
          const k=j/7;
          line(0xe2e6d7,gx,.1+k*2.39,z,gx,.1+k*2.39,(54.2-k*1.4)*s,.039);
          line(0xe2e6d7,gx,.11,(52+2.2*k)*s,gx,2.48,(52+.8*k)*s,.035);
        }
      }
      box(chalk,0,2.49,52*s,7.46,.16,.16);
      box(cream,0,.11,54.2*s,7.44,.095,.095);
      box(cream,0,2.49,52.8*s,7.4,.085,.085);
      for(let j=1;j<20;j++){
        const x=-3.66+j*.366;
        line(0xe2e6d7,x,2.49,52*s,x,2.49,52.8*s,.034);
        line(0xe2e6d7,x,2.49,52.8*s,x,.11,54.2*s,.034);
      }
      for(let j=1;j<7;j++){
        const k=j/7;
        box(0xe2e6d7,0,.1+k*2.39,(54.2-k*1.4)*s,7.32,.038,.038);
      }
    }
    bake(pitch,'Ground • stripes & goals',false);
    return pitch;
  }
  const at=(x,y,z)=>({x,y,z});
  function canvasFace(parent,w,h,x,y,z,paint){
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');
    canvas.width=640;canvas.height=Math.round(640*h/w);
    const ctx=canvas.getContext('2d');
    if(!ctx?.fillText)return;
    const map=new T.CanvasTexture(canvas);
    map.encoding=T.sRGBEncoding;
    const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    obj.position.set(x,y,z);parent.add(obj);
    const draw=data=>{ctx.clearRect(0,0,canvas.width,canvas.height);paint(ctx,canvas.width,canvas.height,data);map.needsUpdate=true};
    draw();return draw;
  }
  function standModel(b){
    const stand=new T.Group(),{box,line,bake}=kit(),glass=kit();
    const main=S.color||'#164fa5',trim=S.trim||cream,ink=0x1a2e38,alloy=0x9cabb3;
    const has=k=>b.addons?.includes(k), terrace=b.type==='terrace',grand=b.type==='grand';
    const floor=window.viewFloor??-1, built=has('third')?3:has('upper')?2:1;
    const count=Math.min(built,floor<0?3:floor+1);
    const compact=b.variant==='compact',deep=b.variant==='deep',finish=Number(b.finish)||0,comfort=Number(b.comfort)||0;
    const rows=(terrace?5:grand?8:7)+(deep?1:compact?-2:0);
    const skin=finish===2?0x294351:finish===1?0xe6e5da:terrace?wood:grand?0xad6146:0xa7aaa4;
    const deck=terrace&&!finish?0xbc9266:finish===2?0x6a7b85:0xabaea9;
    const steel=terrace&&!finish?0x684d3d:finish===2?ink:iron;
    const seats=stand.userData.seats=[],aisles=stand.userData.aisles=[];
    const fan=Number.isFinite(b.tunnel)?3*b.tunnel:null,player=Number.isFinite(b.playerTunnel)?3*b.playerTunnel:null;
    const holes=[];
    if(fan!=null)holes.push([fan,1.02]);
    if(player!=null&&player!==fan)holes.push([player,1.16]);
    const first=fan!=null?[at(fan,.14,-5.2),at(fan,.14,4.3)]:[at(0,.14,5.2),at(0,.14,4.3)];
    const gapX=[0,-1.8,1.8,-3,3].find(x=>holes.every(([u,w])=>Math.abs(x-u)>w+.55));
    const bayHeight=5.4;
    // Clip one horizontal sill around apertures. A portal stays clear from the concourse to the apron.
    function segments(left,right,gaps,fn){
      let a=left;
      for(const [x,w] of gaps.slice().sort((a,b)=>a[0]-b[0])){
        if(x-w>a)fn(a,Math.min(right,x-w));
        a=Math.max(a,x+w);if(a>=right)return;
      }
      if(right-a>.01)fn(a,right);
    }
    function barrier(x0,x1,y,z){
      if(x1-x0<.08)return;
      const x=(x0+x1)*.5,w=x1-x0;
      if(finish===2){
        glass.box(0x92dce8,x,y+.48,z,w,.92,.07);
        box(alloy,x,y+.975,z,w,.06,.085);
        box(steel,x,y+.055,z,w,.09,.1);
      }else{
        box(main,x,y+.435,z,w,.74,.14);
        box(trim,x,y+.795,z,w,.12,.175);
        if(finish===1)box(cream,x,y+.18,z,w,.09,.165);
      }
      const n=Math.max(1,Math.ceil(w/2.4));
      for(let j=0;j<=n;j++)box(steel,x0+w*j/n,y+.48,z-.045,.058,.98,.1);
    }
    box(0x818b8e,0,.055,0,11.98,.11,9.98);
    // Colour-coded channels: players use a strip of artificial grass behind a separate gate.
    for(const [x,w] of holes){
      let turf=x===player;
      box(turf?0x508d68:0xbeb7a5,x,.123,0,2*w,.024,9.995);
      for(const dir of [-1,1]){
        box(turf?cream:0xffcc56,x+dir*(w-.21),.141,0,.082,.014,9.985);
        box(steel,x+dir*w,1.21,-3.48,.105,2.35,2.98);
        box(main,x+dir*w,1.23,-4.91,.2,2.45,.155);
        box(main,x+dir*w,1.23,-2.03,.2,2.45,.155);
        box(turf?trim:cream,x+dir*w,1.03,.82,.075,.085,5.65);
        for(let i=0;i<4;i++)box(steel,x+dir*w,.57,-1.72+i*1.78,.07,.93,.07);
      }
      box(steel,x,2.48,-3.5,w*2+.16,.19,3);
      box(turf?trim:main,x,2.49,-4.9,w*2+.3,.32,.19);
      box(turf?trim:main,x,2.49,-2.05,w*2+.3,.32,.19);
      box(cream,x,2.36,-3.5,w*1.35,.06,.18);
      for(const dir of [-1,1])line(cream,x+dir*.31,.16,-4.13,x,.16,-3.76,.082);
    }
    const left=-5.88,right=built>1?4.84:5.88;
    let ceiling=0,backTop=0,access=first;
    for(let tier=0;tier<count;tier++){
      const y0=.13+tier*bayHeight, standing=!tier&&terrace;
      const front=tier?2.05:3.59;
      const n=tier?Math.max(4,rows-2):rows;
      const rise=Math.min(standing?.31:grand?.424:.39,2.92/n);
      const dz=(front+(tier?3.33:3.07))/n;
      const top=y0+rise*n,axis=tier?0:gapX,openings=tier?[]:holes;
      const aisle=aisles[tier]=access.concat(at(axis,y0,front+.38));
      const shelf=tier?front+.99:4.9;
      if(tier){
        box(steel,-.51,y0-.19,-.92,10.96,.36,7.85);
        box(cream,-.51,y0-.21,shelf,10.96,.14,.08);
        barrier(left,right,y0,shelf);
      }else segments(left,right,holes.concat([[axis,.58]]),(a,c)=>barrier(a,c,y0,shelf));
      for(let row=0;row<n;row++){
        const y=y0+rise*(row+1),z=front-dz*(row+.5),walk=z+dz*.28;
        segments(left,right,openings,(a,c)=>{
          box(standing?deck:0xa1a9ab,(a+c)/2,y-rise*.5,z,c-a,rise,dz);
          box(standing?0xe1b675:0xe3e5dc,(a+c)/2,y-.023,z+dz*.5,c-a,.05,.05);
        });
        box(0xffca46,axis,y-rise*.245,z+dz*.72,.91,rise*.51,dz*.5);
        box(0xffdb69,axis,y+.012,z+dz*.365,.91,.028,.078);
        aisle.push(at(axis,y,walk));
        for(let dir of [-1,1]){
          const edge=dir<0?left:right;
          box(steel,edge,y-.13,z,.11,.26,dz);
          if(row%2===0||row===n-1){
            box(steel,edge,y+.44,z,.065,.9,.065);
            if(standing)segments(left,right,openings.concat([[axis,.55]]),(a,c)=>{
              line(steel,a,y+.88,z+dz*.43,c,y+.88,z+dz*.43,.073);
              for(const u of [a+.06,c-.06])box(steel,u,y+.42,z+dz*.43,.075,.87,.075);
            });
          }
        }
        // Split rows at tunnels. Keep an independent staircase in every occupied block.
        let block=0;
        segments(left,right,openings,(a,c)=>{
          const stair=axis>=a&&axis<=c?axis:c<axis?c-.46:a+.46;
          let route=aisle;
          if(stair!==axis){
            route=access.concat(at(stair,y0,front+.38));
            for(let j=0;j<=row;j++)route.push(at(stair,y0+rise*(j+1),front-dz*(j+.22)));
            box(0xffcc62,stair,y-rise*.245,z+dz*.72,.84,rise*.51,dz*.5);
          }
          const seatPitch=standing?.62:comfort===2?.72:.632;
          segments(a,c,[[stair,.475]],(l,r)=>{
            const cols=Math.floor((r-l)/seatPitch);
            for(let col=0;col<cols;col++){
              const x=(l+r)*.5+(col-(cols-1)*.5)*seatPitch,sz=z-dz*.105;
              const tint=(grand&&((row+col+block*2)%9===1||row===n-2))||row===n-1&&finish>0?trim:main;
              if(!standing){
                box(iron,x,y+.196,sz,.118,.392,.19);
                box(tint,x,y+.37,sz,.55,.12,.424);
                box(tint,x,y+.61,sz-.193,.55,.5,.089,-.12);
                if(comfort){
                  box(comfort===2?0x303744:trim,x,y+.856,sz-.22,.545,.082,.114,-.13);
                  if(comfort===2)for(let s of [-1,1])box(ink,x+s*.3,y+.58,sz,.062,.074,.383);
                }
              }
              seats.push({x,y:y+(standing?0:.43),z:sz,tier,standing,route:route.concat(at(x,y,walk),at(x,y,sz))});
            }
          });block++;
        });
      }
      for(const x of [left,right]){
        line(steel,x,y0+rise+.88,front-dz/2,x,top+.88,front-(n-.5)*dz,.085);
        line(steel,x,y0,front,x,top-rise,front-dz*n,.19);
        for(let j=1;j<n;j+=2){
          let z=front-(j+.5)*dz;
          box(steel,x,y0+j*rise*.5,z,.145,j*rise,.145);
          line(steel,x,y0,z+dz,x,y0+j*rise,z,.084);
        }
      }
      // Rear elevation and floor band. Portals keep their headroom.
      const rear=tier?2.96:Math.max(2.64,top+.11);
      segments(left,right,openings,(a,c)=>{
        box(skin,(a+c)*.5,y0+rear*.5,-4.16,c-a,rear,1.62);
        for(let x=a+.18;x<c-.08;x+=1.25)box(finish===2?alloy:cream,x,y0+rear*.5,-4.966,.073,rear,.055);
        if(finish&&c-a>1)box(0x396172,(a+c)/2,y0+rear*.6,-4.975,c-a-.38,1.01,.04);
      });
      let band=Math.max(y0+rear,top);
      box(main,(left+right)/2,band,-4.51,right-left,.42,.954);
      box(trim,(left+right)/2,band+.25,-4.51,right-left,.088,.954);
      if(!tier&&has('boxes')){
        const by=Math.max(band,2.73);
        box(cream,-.5,by+.95,-4.18,10.77,1.89,1.63);
        for(let i=-2;i<=2;i++){
          let x=-.5+i*2.11;
          for(const [z,dir] of [[-3.343,1],[-4.975,-1]]){
            box(ink,x,by+1.03,z,2.05,1.315,.042);
            box(0x6493a3,x-.51,by+1.03,z+dir*.016,.93,1.19,.033);
            box(0x33657a,x+.51,by+1.03,z+dir*.016,.93,1.19,.033);
          }
          box(main,x,by+.245,-3.34,2.11,.265,.13);
        }
        box(steel,-.5,by+1.905,-4.11,10.84,.165,1.75);
      }
      if(tier+1<count){
        // Outer dog-leg stair with flat return landing, clear of the tier rakers.
        const sx=5.41,start=tier?2.61:4.25,end=-4.17,target=y0+bayHeight,mid=y0+bayHeight*.5;
        const steps=13,inner=5.13,outer=5.72;
        for(let i=0;i<steps;i++){
          const z1=start+(end-start)*(i+.5)/steps,z2=end+(2.62-end)*(i+.5)/steps;
          box(alloy,inner,y0+(i+.5)*2.7/steps,z1,.584,2.7/steps,Math.abs(start-end)/steps);
          box(0xced6d4,outer,mid+(i+.5)*2.7/steps,z2,.57,2.7/steps,(2.62-end)/steps);
        }
        box(alloy,sx,mid-.1,-4.47,1.16,.2,.62);
        box(alloy,sx,target-.09,2.82,1.16,.18,.429);
        for(const x of [4.92,5.86]){
          line(steel,x,y0+.9,start,x,mid+.9,end,.071);
          line(steel,x,mid+.9,end,x,target+.9,2.62,.071);
        }
        access=access.concat(at(inner,y0,start),at(inner,mid,end),at(outer,mid,end),at(outer,target,2.62));
        for(let x of [-5.76,4.69]){
          box(steel,x,y0+bayHeight/2,-4.7,.159,bayHeight,.18);
          line(steel,x,top,-4.7,x,target-.25,.46,.136);
        }
      }
      backTop=band;
      ceiling=Math.max(top+2.29,band+.76,!tier&&has('boxes')?band+2.22:0);
    }
    if(finish===2){
      let panels=glass.bake(stand,'Glass balustrades',false);
      if(panels){panels.material.transparent=true;panels.material.opacity=.41;panels.material.depthWrite=false}
    }
    const roof=has('roof')&&floor===-1;
    let crown=ceiling;
    if(roof){
      const kind=b.roofStyle||(grand?'arch':terrace?'flat':'sail');
      const sweep=z=>ceiling+(kind==='arch'?Math.sqrt(Math.max(0,1-(z/5.2)**2))*1.89:kind==='sail'?1.95*((z+5)/10)**1.55:.078*(z+5));
      const roofTone=kind==='sail'?0xf5f2e4:kind==='arch'?0x587480:0x8898a1;
      const segmentsN=kind==='flat'?1:10;
      for(let n=0;n<segmentsN;n++){
        const z=-4.95+n*9.74/segmentsN,Z=z+9.74/segmentsN,y=sweep(z),Y=sweep(Z),theta=-Math.atan2(Y-y,Z-z);
        const length=Math.hypot(Y-y,Z-z)+.022;
        box(roofTone,0,(y+Y)*.5,(z+Z)*.5,11.99,.16,length,theta);
        for(let j=-5;j<=5;j++)box(kind==='sail'?0xd1d9cf:0xa1abb0,j*1.142,(y+Y)*.5+.1,(z+Z)*.5,.063,.059,length,theta);
        for(let x of [-5.82,5.82])line(steel,x,y-.155,z,x,Y-.155,Z,.207);
      }
      for(let x of [-5.76,5.76]){
        box(steel,x,ceiling*.5,-4.59,.23,ceiling,.23);
        line(steel,x,backTop,-4.58,x,sweep(.75)-.13,.75,.18);
        if(kind==='sail'){
          box(alloy,x,ceiling+1.35,-3.69,.176,4.86,.176);
          line(cream,x,ceiling+3.67,-3.69,x,sweep(4.42)+.085,4.42,.06);
          line(cream,x,ceiling+3.67,-3.69,x,ceiling,-4.94,.06);
        }
      }
      crown=sweep(4.79);
      box(main,0,crown-.12,4.82,11.99,.55,.244);
      box(trim,0,crown+.18,4.82,11.99,.109,.28);
      box(iron,0,sweep(-4.95),-4.85,11.99,.34,.22);
      for(let j=-2;j<=2;j++)box(cream,j*2.25,crown-.41,4.64,1.35,.093,.186);
    }
    if(has('sign')&&count===built&&(!has('roof')||roof)){
      const sy=roof?crown+1.01:ceiling+.47,sz=roof?4.56:-4.54;
      for(const x of [-3,3])box(steel,x,sy-1.4,sz,.15,2.8,.17);
      box(steel,0,sy,sz,10.1,1.48,.2);
      box(main,0,sy,sz+.11,9.95,1.31,.06);
      for(const dir of [-1,1])box(trim,dir*4.67,sy,sz+.145,.37,1.28,.055);
      canvasFace(stand,8.66,1.24,0,sy,sz+.18,(c,w,h)=>{
        c.fillStyle='#fff9e6';c.font='900 63px sans-serif';c.textAlign='center';c.textBaseline='middle';
        c.fillText((S.name||'HOME END').toUpperCase(),w/2,h*.52,w-12);
      });
    }
    bake(stand,'Stand · '+b.type);
    return stand;
  }
  const paintBoard=new WeakMap();
  function boardModel(b){
    const o=new T.Group(),{box,line,bake}=kit(),main=S.color||iron,trim=S.trim||cream;
    for(let x of [-2.58,2.58]){
      box(0x686e6e,x,.24,0,1.12,.47,1.55);
      box(iron,x,3.63,0,.33,7.22,.39);
      box(0xb2b8b5,x,.68,0,.51,.52,.56);
      line(iron,x,2.5,0,x*.55,4.78,0,.144);
    }
    box(iron,0,6,0,7.98,3.89,.77);
    box(main,0,6,-.416,7.79,3.55,.104);
    for(let j=-3;j<=3;j++)box(0x24323b,j,6,-.51,.112,3.75,.129);
    box(trim,0,4.19,.44,7.97,.126,.116);
    box(iron,0,8,0,7.99,.109,1.25);
    box(0x0a1924,0,6,.407,7.68,3.42,.069);
    const draw=canvasFace(o,7.55,3.32,0,6,.465,(c,w,h,d)=>{
      const [home,away,caption]=d||['0','0','TURNSTILE'];
      c.fillStyle='#081b25';c.fillRect(0,0,w,h);
      c.textAlign='center';c.textBaseline='middle';
      c.fillStyle='#d2efef';c.font='bold 29px sans-serif';
      c.fillText('HOME',w*.25,32);c.fillText('AWAY',w*.75,32);
      c.font='bold 143px monospace';c.fillStyle='#fff8cd';
      c.fillText(home,w*.25,h*.485);c.fillText(away,w*.75,h*.485);
      c.font='bold 96px monospace';c.fillStyle='#fdb85c';c.fillText(':',w/2,h*.45);
      c.fillStyle='#183d48';c.fillRect(0,h-58,w,58);
      c.font='bold 35px sans-serif';c.fillStyle='#c7f38f';c.fillText(caption,w/2,h-27,w-22);
    });
    if(draw)paintBoard.set(o,{draw,key:''});
    bake(o,'Match scoreboard');return o;
  }
  function updateBoard(o,stats){
    const board=paintBoard.get(o);if(!board)return;
    const g=S.match?.home?S.match:null,result=g||S.report;
    const [h,a]=result?.goals||[0,0];
    const label=g?String(g.minute)+"′   "+g.name.toUpperCase():result?'FT   '+result.name.toUpperCase():(S.name||'HOME').toUpperCase();
    const key=[h,a,label].join('/');
    if(key!==board.key){board.draw([h,a,label]);board.key=key}
  }
  Object.assign(window,{pitchModel,standModel,fillStand(){},boardModel,updateBoard});
})();
