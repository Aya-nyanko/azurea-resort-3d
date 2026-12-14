function shoreline(T,scene,s,uniforms) {
  const {rand,tau,texture,mat,flat,group,put,box,ball,cyl,line,surface,batch,shade}=s;
  const {sin,cos,PI}=Math;
  const skyline=group(scene),beach=group(scene),districts=[];
  const edge=z=>37+12*sin(z*.026)+6*sin(z*.051)+.026*z;
  const ivory=mat(0xfff2db),rail=mat(0x96c2c8,.23,.35);
  const champagne=mat(0xd7b07a,.33,.59);
  const towerMaterials=[0x275476,0x596e79,0x30739a,0x8eb4c6,0x51738e].map(c=>mat(c,.3,.3));
  // Narrower and more varied silhouettes, with distance-filtered glazing.
  for(const m of towerMaterials)finishMaterial(m,`
    float strip=place.y*.343;
    float grids=(place.x+place.z)*.31;
    float pane=.5+.5*cos(strip*6.283);
    float light=.5+.5*cos(grids*6.283);
    float visible=1.-smoothstep(.6,2.,fwidth(strip));
    outgoingLight*=.82+.17*light+.11*pane*visible;
    outgoingLight+=vec3(.11,.16,.235)*smoothstep(3.,103.,place.y);
    outgoingLight+=vec3(.19,.16,.122)*pow(light,7.)*max(0.,-faceDir.x);
  `);
  for(let i=0;i<350;i++){
    const x=rand()*2260-1100,z=-1320-rand()*231;
    const h=8+rand()**2.5*58*(.24+1.11*Math.exp(-((x+226)**2)/118000));
    const m=towerMaterials[i%5],w=5+rand()*10;
    const tower=group(skyline,x,-10,z,rand()*1.4-.7);
    if(i%4===2)cyl(tower,m,0,h/2,0,w*.48,w*.68,h,9);
    else box(tower,m,0,h/2,0,w,h,w*.89);
    if(h>29){
      box(tower,rail,-w*.36,h/2,w*.454,w*.09,h,.42);
      box(tower,m,0,h+1,0,w*.68,h*.12,w*.63);
      if(i%3===0)cyl(tower,rail,0,h+3,0,.13,.44,15,5);
    }
  }
  for(let j=0;j<16;j++){
    const h=181-j*9.2,r=1.12+j*.715;
    cyl(skyline,towerMaterials[j%3],-235+j*.31,h*.5-10,-1194+j*.56,r*.85,r,h,10);
    if(j>5)cyl(skyline,rail,-235+cos(j*2.4)*r,h*.5-10,-1194+j*.56+sin(j*2.4)*r,r*.21,r*.48,h,7);
  }
  cyl(skyline,rail,-235,178,-1194,.085,.71,62,8);
  box(skyline,ivory,0,-9,-1348,2700,5,44);
  const sail=group(skyline,85,-9,-1050,-.18);
  const sailGlass=mat(0x18618a,.19,.33,{side:T.DoubleSide});
  const curve=v=>[31*sin(v*2.21+.46),v*87,3+6*sin(v*2.7)];
  put(sail,surface(12,40,(u,v)=>{
    const [x,y,z]=curve(v);
    return [u*x,y,z-3+sin(u*Math.PI)*4];
  }),sailGlass);
  line(sail,ivory,Array.from({length:30},(_,i)=>curve(i/29)),1.63,42);
  line(sail,ivory,[[0,0,3],[0,70,5],[-1.7,96,1]],1.38,18);
  line(sail,ivory,[[9,0,4],[7,58,9],[-2,94,2]],.68,22);
  for(let i=0;i<14;i++){
    const t=i/14,[x,y,z]=curve(t);
    line(sail,rail,[[0,y,z],[x*.52,y,z+1.35],[x,y,z]],.36,5,4);
    if(i%3===0)line(sail,ivory,[[4,y,z],curve(Math.min(1,t+.21))],.65,3);
  }
  line(sail,ivory,[curve(1),[-2,94,2]],1.22,4);
  cyl(sail,rail,-4,77,4,7,5,1.74);
  ball(sail,ivory,5,-2,0,45,4,32);batch(skyline);
  // Wet shoreline and fine dry sand. A single plan-view mask stores the contact and canopy shadows.
  const groundShadow=texture(1280,4096,()=>{});
  const ctx=groundShadow.image.getContext('2d');
  ctx.scale(1280/200,4096/842);ctx.translate(0,42);
  ctx.fillStyle='white';ctx.fillRect(0,-42,200,842);
  function stamp(x,z,rx,rz,alpha){
    ctx.save();ctx.translate(x,z);ctx.scale(rx,rz);
    const grad=ctx.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,'rgba(0,0,0,'+alpha+')');grad.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function palmShade(x,z,k){
    stamp(x,z,2.6*k,2.2*k,.76);
    ctx.save();ctx.strokeStyle='#12121865';ctx.lineWidth=.31*k;
    ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x+4*k,z-6.4*k);ctx.stroke();
    ctx.translate(x+4*k,z-6.4*k);ctx.scale(k,k*1.26);
    for(let i=0;i<15;i++){
      ctx.rotate(2.41);ctx.globalAlpha=.25;
      ctx.drawImage(garden.frondMap.image,0,-.78,2.8+sin(i*2.06)*.65,1.56);
    }
    ctx.restore();
  }
  const ground={aoPlan:{value:groundShadow},clock:uniforms.clock};
  const shadowCode=`
    float occlusion=texture2D(aoPlan,vec2(clamp(place.x/200.,.001,.998),1.-clamp((42.-place.z)/842.,.001,.998))).r;
    outgoingLight*=mix(vec3(.33,.394,.46),vec3(1.),occlusion);
  `;
  const sand=finishMaterial(mat(0xffebce,.86,0,{map:finishMaps.sand,normalMap:finishMaps.dune,normalScale:new T.Vector2(.48,.48)}),`
    float z=-place.z;
    float x=place.x-(37.+12.*sin(z*.026)+6.*sin(z*.051)+.026*z);
    float tide=1.18+.96*sin(clock*1.08+place.z*.29+.63*sin(place.z*.15));
    float wet=1.-smoothstep(.9,3.7,x-tide*.35+.19*sin(z*1.7));
    float glint=pow(max(dot(reflect(-toEye,faceDir),normalize(vec3(-.57,.41,-.71))),0.),28.);
    outgoingLight*=vec3(1.88,2.23,2.72)*mix(1.,.62,wet);
    outgoingLight+=vec3(.19,.27,.31)*wet*(.13+.44*glint);
    outgoingLight*=.97+.033*sin(st.x*84.+.7*sin(st.y*256.))+.036*sin(z*.65+.8*x);
    float scatter=texture2D(grains,place.xz*.123+clock*.004).g;
    float incoming=1.-smoothstep(.06,.58,abs(x-tide+.27*sin(z*2.7)+.12*sin(z*5.+clock)+.76*(scatter-.5)));
    float flow=1.-smoothstep(tide-.82,tide,x);
    outgoingLight=mix(outgoingLight,vec3(.46,.76,.77),.49*flow);
    outgoingLight=mix(outgoingLight,vec3(1.),incoming*(.18+.57*scatter));
  `+shadowCode,{...ground,grains:uniforms.field});
  sand.onBeforeCompile=((base)=>shader=>{
    base(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\nroughnessFactor=mix(.28,.94,smoothstep(-10.,-9.48,place.y));');
  })(sand.onBeforeCompile);
  finishMaps.sand.repeat.set(12,97);
  finishMaps.dune.repeat.set(14,123);
  const beachGeo=surface(45,710,(u,v)=>{
    const z=v*842-42,dist=u*u*95-4;
    const height=.155*dist+.085*sin(z*.63+dist*.75)+.041*sin(z*1.85+dist*1.6)+.038*cos(z*2.2-dist*5.);
    return [edge(z)+dist,-10+Math.min(2.16,height),-z];
  });
  for(let i=0;i<beachGeo.attributes.uv.count;i++){
    beachGeo.attributes.uv.setX(i,beachGeo.attributes.position.getX(i)/95);
  }
  put(beach,beachGeo,sand);
  const green=finishMaterial(mat(0x49602b),shadowCode+`
    outgoingLight*=.66+.51*texture2D(grains,place.xz*.0014).r;
  `,{...ground,grains:uniforms.field});
  const garden=gardenKit(T,s,uniforms.clock);
  const pathMat=finishMaterial(mat(0xf4daba,.82),shadowCode,ground);
  const laguna=finishMaterial(mat(0x0ca8b7,.25,.12),`
    vec2 p=place.xz;
    vec2 q=p*.021+.005*sin(p*2.+clock);
    vec3 wave=texture2D(randomMap,q+clock*.004).rgb;
    outgoingLight=vec3(.021,.395,.515)+wave.r*.142+wave.b*.346;
  `+shadowCode,{...ground,randomMap:uniforms.field});
  const promenade=surface(16,512,(u,v)=>{
    const z=v*821-21;return [edge(z)+13.91+u*45,-7.745,-z];
  });
  put(beach,promenade,pathMat);
  put(beach,surface(3,270,(u,v)=>{
    const z=v*818-21;return [edge(z)+54+u*350,-7.53,-z];
  }),green);
  put(beach,surface(5,612,(u,v)=>{
    const z=v*819-21;
    return [edge(z)+21+sin(z*.13)*1.8+u*(10+sin(z*.08)*2.75),-7.68,-z];
  }),laguna);
  const timber=mat(0xae7d51),shades=[ivory,mat(0xe0c198),mat(0xebe6dc)];
  const palms=garden.leaves;
  const fronds=new T.BufferGeometry(),pos=[],uv=[],idx=[];
  for(let i=0;i<18;i++){
    const theta=i*2.4,l=2.15+rand()*1.88;
    const bend=1.4+rand()*.95,roll=rand()-.5;
    for(let j=0;j<7;j++){
      const t=j/6,d=t*l,w=.75+.13*sin(t*Math.PI),y=t*(bend+1)-t*t*(1.32+i*.14);
      for(let k=-1;k<=1;k++){
        const offset=pos.length/3;
        pos.push(d*cos(theta)+k*w*sin(theta),y-Math.abs(k)*w*.49+roll*k*w,d*sin(theta)-k*w*cos(theta));
        uv.push(t,k*.5+.5);
        if(j<6&&k<1)idx.push(offset,offset+1,offset+3,offset+3,offset+1,offset+4);
      }
    }
  }
  fronds.setIndex(idx);fronds.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  fronds.setAttribute('uv',new T.Float32BufferAttribute(uv,2));fronds.computeVertexNormals();
  const trunk=new T.CylinderGeometry(.13,.248,6,7,7);
  const trunkPos=trunk.attributes.position;
  for(let i=0;i<trunkPos.count;i++){
    const t=trunkPos.getY(i)/6+.5;
    trunkPos.setX(i,trunkPos.getX(i)+.55*sin(t*PI));
  }
  trunk.computeVertexNormals();
  const ribs=surface(36,4,(u,v)=>{
    const a=u*tau,r=v*1.81;
    return [r*cos(a),.68*(1-v)+.069*v*cos(a*12),r*sin(a)];
  });
  const canopy=ribs;
  const cube=new T.BoxGeometry();
  const shrubMap=texture(256,256,c=>{
    for(let i=0;i<750;i++){
      const a=i*2.4,r=110*Math.sqrt(rand());
      c.save();c.translate(128+r*cos(a),128+r*sin(a));c.rotate(a);
      c.fillStyle='hsl('+(67+rand()*38)+',48%,'+(21+rand()*29)+'%)';
      c.beginPath();c.ellipse(0,0,3+rand()*5,11+rand()*8,0,0,tau);c.fill();c.restore();
    }
  });
  shrubMap.colorSpace=T.SRGBColorSpace;
  const shrubs=T.mergeGeometries([0,1,2,3,4].map(i=>{
    const card=new T.PlaneGeometry(2.7,2.4);
    card.rotateX(-.41-i*.21);card.rotateY(i*1.26);return card;
  }));
  const hedge=garden.foliage(0xd6decd,shrubMap);
  const post=new T.CylinderGeometry(.052,.058,2.55,7);
  for(let section=0;section<8;section++){
    const start=section*100,g=group(scene),sets=new Map();
    districts.push({start,g});
    function instance(geo,m,x,y,z,w,h,d,angle=0,tilt=0){
      const key=geo.id+'-'+m.id;
      if(!sets.has(key))sets.set(key,{geo,m,transforms:[]});
      const obj=new T.Object3D();obj.position.set(x,y,-z);obj.scale.set(w,h,d);
      obj.rotation.set(tilt,angle,0,'YXZ');obj.updateMatrix();sets.get(key).transforms.push(obj.matrix);
    }
    for(let i=0;i<38;i++){
      const z=start+rand()*100,x=edge(z)+(i%4===0?33+rand()*3:14.3+rand()*5.1);
      const k=.61+rand()*.99;
      instance(trunk,garden.bark,x,-7.79+3*k,z,k,k,k,rand()*tau);
      instance(fronds,palms,x,-7.79+6*k,z,k,k,k,rand()*tau);
      palmShade(x,z,k);
      for(let j=0;j<5;j++){
        const r=.47+rand()*1.18;
        const xx=x+rand()*3-1.5,zz=z+rand()*6-3;
        instance(shrubs,hedge,xx,-7.78+r*.45,zz,r,r*.85,r,rand()*tau);
        stamp(xx,zz,r*1.81,1.78*r,.74);
      }
    }
    // Taller garden behind the promenade closes the horizon between hotels.
    for(let i=0;i<78;i++){
      const z=start+rand()*100;
      const x=edge(z)+(i<38?35+rand()*5:58+rand()*67);
      const k=i<38?.77+rand()*1.74:2.46+rand()*4.21;
      instance(shrubs,hedge,x,-7.55+k*.49,z,k*1.26,k,k,rand()*tau);
      stamp(x,z,k*1.88,k*1.72,.8);
    }
    for(let i=0;i<14;i++){
      const z=start+i*7.1+rand()*2,x=edge(z)+9.65;
      const turn=Math.atan((edge(z+1)-edge(z-1))*.5);
      if(i%5!==2){
        instance(canopy,shades[(i+section)%3],x,-6.08,z,1,1,1);
        instance(post,timber,x,-7.15,z,1,1,1);
        stamp(x+.9,z-1.41,2.73,2.9,.87);
        for(let side of [-1,1]){
          const zz=z+side*1.24,xx=edge(zz)+9.82;
          instance(cube,timber,xx,-8.355,zz,1.93,.47,.76,-turn);
          instance(cube,ivory,xx,-8.04,zz,2.14,.18,.845,-turn);
          instance(cube,ivory,xx+.79*cos(turn),-7.871,zz-.79*sin(turn),.42,.19,.75,-turn);
          stamp(xx,zz,2.33,1.21,.97);
        }
      }else{
        const base=edge(z)+15.35;
        instance(cube,timber,base,-7.68,z,4,.32,4);
        for(let a of [-1,1])for(let b of [-1,1])
          instance(cube,ivory,base+1.74*a,-6.06,z+1.74*b,.115,3.21,.115);
        instance(cube,timber,base,-4.48,z,4.06,.21,4.12);
        instance(cube,ivory,base,-4.356,z,3.91,.071,3.94);
        instance(cube,ivory,base,-7.36,z,2.86,.42,3.21);
        stamp(base+1,z-2.27,5.2,5.7,.96);
        instance(cube,ivory,base+1.74,-6.12,z,.095,3.06,3.29);
      }
    }
    for(const {geo,m,transforms} of sets.values()){
      const mesh=new T.InstancedMesh(geo,m,transforms.length);
      mesh.userData.range=geo===fronds||geo===trunk?472:geo===shrubs?330:262;
      transforms.forEach((v,i)=>mesh.setMatrixAt(i,v));g.add(mesh);
    }
    buildHotel(g,start,section);
    const grove=put(g,surface(64,1,(u,v)=>{
      const z=start+u*100;
      return [edge(z)+19,-7.6+v*(5.35+1.5*sin(u*94)), -z];
    }),green);
    green.side=T.DoubleSide;
    grove.userData.distant=true;
  }
  groundShadow.needsUpdate=true;
  // A closed, undulating perimeter. The facade, overhang, rail and reveals
  // follow the same contour so there is depth along the short elevations too.
  function buildHotel(g,start,section){
    const height=3.87,levels=[7,9,6,8,6,9,7,5][section];
    const hotel=group(g,0,-7.76,0);
    const half=45+2.6*sin(section*27);
    const phase=section*2.16;
    const fall=section%3===0?1.1:.68;
    function ring(t,j,setback=0,lift=0) {
      const a=t*tau,c=cos(a),v=sin(a);
      const span=half-j*.61;
      const z=start+50-(span-setback)*v;
      const bend=4.85*sin(v*4.13+phase-j*.131)+2.45*cos(v*7+phase+.17*j);
      const base=40+.48*j*fall+(.75*section%3)+1.12*sin(phase+j*.63);
      const x=base+edge(start+50)*.44+.56*edge(z)+bend+16.7-(16.7-setback)*c;
      return [x,j*height+lift,-z];
    }
    const shell=finishMaterial(mat(0xfff6ea,.42,0,{side:T.DoubleSide}),`
      float down=smoothstep(.58,.97,-faceDir.y);
      outgoingLight*=.925-.45*down;
      outgoingLight+=vec3(.11,.094,.063)*(1.-down);
      outgoingLight*=.82+.18*st.y;
      outgoingLight*=1.-.27*exp(-abs(place.y+7.4)*1.25);
    `);
    const windows=finishMaterial(mat(0x4d7886,.24,.36,{side:T.DoubleSide}),`
      float fre=pow(1.-abs(dot(faceDir,toEye)),3.);
      vec3 look=reflect(-toEye,faceDir);
      float bay=floor(st.x*52.);
      float part=fract(st.x*52.);
      float h=st.y;
      float varied=fract(sin(bay*61.1+floor((place.y+7.72)/3.87)*53.)*5764.45);
      float clouds=texture2D(skyField,look.xz*.061+windTime*.00021).r;
      vec3 skyColor=mix(vec3(.024,.198,.27),vec3(.24,.51,.73),smoothstep(-.29,.43,look.y));
      vec3 reflection=skyColor*(.69+.34*clouds);
      float shade=smoothstep(.15,1.,h);
      float curtain=1.-smoothstep(.085,.16+varied*.16,abs(part-.5));
      float ripple=.65+.19*cos(66.*part);
      vec3 roomColor=mix(vec3(.41,.27,.153)*ripple,vec3(.018,.031,.036),curtain);
      vec3 facade=mix(roomColor,reflection,.22+.34*fre+.25*varied);
      float bar=1.-smoothstep(.008,.018+fwidth(part)*.14,min(part,1.-part));
      outgoingLight=mix(facade,vec3(.026,.032,.035),bar)*(.98-.68*shade);
    `,{skyField:uniforms.field,windTime:uniforms.clock});
    const guard=finishMaterial(mat(0x95c0cc,.18,.29,{side:T.DoubleSide,transparent:true,opacity:.46,depthWrite:false}),`
      float fre=pow(1.-abs(dot(faceDir,toEye)),2.);
      diffuseColor.a=.27+.33*fre;
      outgoingLight=vec3(.15,.39,.46)+vec3(.23,.31,.38)*fre+.13*st.y;
    `);
    const balusters=group(hotel);
    const parts=new Map();
    function ribbon(j,m,lo,hi,r1,r2){
      const geo=surface(84,1,(u,v)=>ring(u,j,r1+(r2-r1)*v,lo+(hi-lo)*v));
      if(!parts.has(m))parts.set(m,[]);
      parts.get(m).push(geo);
    }
    for(let j=0;j<=levels;j++){
      ribbon(j,shell,0,.10,.08,0);
      ribbon(j,shell,.10,.442,0,0);
      ribbon(j,shell,.442,.56,0,.104);
      ribbon(j,shell,.56,.56,.104,6.4);
      ribbon(j,shell,0,0,.08,6.4);
      if(j===levels){
        // A light continuous roof enclosing the atrium.
        put(hotel,surface(72,10,(u,v)=>{
          const a=ring(u*.5+.25,j),b=ring(.25-u*.5,j);
          return [a[0]+v*(b[0]-a[0]),a[1]+.55,a[2]];
        }),shell);
        break;
      }
      ribbon(j,windows,.56,4.1,3.73,3.73);
      ribbon(j,guard,.56,1.61,.24,.24);
      ribbon(j,rail,1.603,1.678,.22,.22);
      ribbon(j,shell,.58,.71,.176,.176);
      const count=52;
      for(let i=0;i<count;i++){
        const f=i/count,point=ring(f,j,3.52,2.19);
        const frame=box(balusters,i%4===0?ivory:champagne,...point,i%4===0?.37:.112,3.43,.147);
        frame.rotation.y=f*tau;
        if(i%2===0)box(balusters,rail,...ring(f,j,.226,1.09),.061,1.07,.06);
        if(i%4===0&&cos(f*tau)>-.3){
          const [x,y,z]=ring(f+.021,j,1.5,.65);
          cyl(balusters,ivory,x,y+.29,z,.37,.256,.58,8);
          const hedgeTop=put(balusters,shrubs,hedge,x,y+.96,z);
          hedgeTop.scale.setScalar(.51+.2*sin(i*7+j*2));hedgeTop.rotation.y=i;
        }
      }
    }
    for(const [m,geos] of parts)put(hotel,T.mergeGeometries(geos),m);
    batch(balusters);
    // Connect the garden to the shaded ground-floor colonnade.
    for(let i=0;i<12;i++){
      const [x,,z]=ring(.75+i/24,0,1.18);
      stamp(x,-z,6,7,.85);
    }
    balusters.userData.range=239;
    hotel.userData.details=balusters;
    for(let i=0;i<28;i++){
      const [x,,z]=ring(i/28,0);
      stamp(x+2,-z-1,12,13,.83);
    }
  }
  // The coastal architecture never enters the suite's baked shadow volume.
  for(const root of [skyline,beach,...districts.map(d=>d.g)])root.traverse(o=>{
    if(o.isMesh)o.castShadow=o.receiveShadow=false;
  });
  return {update(distance,reflection=false){
    for(const {start,g} of districts){
      g.visible=start+105>distance;
      const range=start-distance;
      if(g.visible)for(const part of g.children){
        if(part.userData.details)part.userData.details.visible=!reflection&&range<part.userData.details.userData.range;
        if(part.userData.range)part.visible=range<part.userData.range&&(!reflection||part.userData.range>330);
        if(part.userData.distant)part.visible=range>=330;
      }
    }
  }};
}
