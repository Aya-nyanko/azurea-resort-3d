function suite(T,scene,s,uniforms) {
  const {rand,tau,texture,mat,flat,group,put,box,ball,cyl,line,lathe,surface,batch,shade}=s;
  const {sin,cos,PI}=Math;
  const room=group(scene),terrace=group(scene);
  const gold=mat(0xf4c68a,.185,.88),brass=mat(0xc3945c,.25,.82),dark=mat(0x48352b,.42,.55);
  const plaster=mat(0xfff3ed),porcelain=mat(0xfff7ef,.34),wood=mat(0x8c623d,.46);
  finishMaterial(wood,`
    float grain=sin(place.y*166.+3.*sin(place.x*2.+place.z*5.));
    outgoingLight*=.91+.055*grain+.063*sin(3.7*grain+place.y*44.);
  `);
  const lit=flat(0xfff8db),glow=mat(0xffe9c1,.34,0,{emissive:0xffcf8f,emissiveIntensity:1.28});
  const weave=finishMaps.weave;
  weave.repeat.set(2.6,2.6);
  const cloth=(color,strength=.28)=>finishMaterial(mat(color,.91,0,{
    normalMap:weave,normalScale:new T.Vector2(strength,strength),side:T.DoubleSide
  }),`
    float indoor=smoothstep(-10.,-7.,place.z);
    float ground=smoothstep(.06,.65,place.y);
    float softLight=.41+.56*max(0.,dot(faceDir,normalize(vec3(-.45,.48,-.88))));
    float seam=1.-smoothstep(.0,.04,min(st.y,1.-st.y));
    float weaveDepth=texture2D(thread,st*2.6).g;
    outgoingLight*=mix(.62,1.,ground)*(.93+.14*weaveDepth);
    outgoingLight+=diffuseColor.rgb*(vec3(.23,.245,.28)*softLight+.2*pow(1.-abs(dot(toEye,faceDir)),3.))*indoor;
    // Gentle pile variation and broad light from the opening on the walls.
    float fibre=texture2D(thread,st*.77).r;
    float wall=smoothstep(4.94,5.03,abs(place.x))*indoor;
    outgoingLight*=1.+wall*(.044*cos(place.z*143.)+.12*smoothstep(2.,3.62,place.y));
    outgoingLight+=wall*vec3(.29,.14,.041)*exp(-abs(place.y-3.64)*4.);
    float onRug=1.-smoothstep(.02,.11,place.y);
    outgoingLight*=1.+onRug*(fibre-.5)*1.6;
    // Soft interreflection between adjoining cushions, seams and bed base.
    float bed=smoothstep(1.6,2.,place.x)*smoothstep(-6.,-5.,place.z);
    float border=exp(-abs(place.y-.81)*17.)*smoothstep(3.47,3.98,place.x);
    outgoingLight*=1.-.29*bed*border-.052*seam;
    outgoingLight*=1.-.23*exp(-abs(place.y-.635)*24.)*(1.-bed);
    outgoingLight+=vec3(.15,.085,.022)*bed*exp(-length(place-vec3(4.3,1.5,-2.1))*1.7);
    float slope=mix(.67,1.,smoothstep(.0,.25,place.y));
    float seamLight=pow(abs(faceDir.y),2.);
    float backSeam=exp(-abs(place.y-.675)*19.);
    float weaveNoise=texture2D(thread,st*.48).r;
    float close=1.-smoothstep(2.,8.,distance(cameraPosition,place));
    // Low-frequency occlusion under pillows and above the plinth.
    float seatShadow=exp(-abs(place.y-.645)*12.)*(1.-bed);
    outgoingLight*=1.-.29*seatShadow;
    outgoingLight*=1.-.28*exp(-abs(place.y-.36)*20.)*bed;
    outgoingLight*=slope*(1.-(1.-bed)*.25*backSeam)*(.84+.16*seamLight);
    outgoingLight*=1.+(weaveNoise-.5)*.36*close;
    outgoingLight*=1.-.24*exp(-abs(place.x-3.93)*7.)*bed*exp(-abs(place.y-1.)*9.);
    outgoingLight*=1.-.2*bed*smoothstep(3.85,4.18,place.x)*exp(-abs(place.z+3.55)*14.);
    outgoingLight*=1.-.19*exp(-abs(place.z+2.068)*26.)*exp(-abs(place.y-.28)*9.);
    // Soft shoulder on direct sunlight, without a global grade on water.
    vec3 hi=max(outgoingLight-.76,vec3(0.));
    outgoingLight=min(outgoingLight,vec3(.76))+hi/(1.+3.6*hi);
  `,{thread:{value:weave}});
  const cream=cloth(0xffeedc,.38),silk=cloth(0xfffcfc,.13),flax=cloth(0xdcc3a7,.46),linen=cloth(0xf3e0c6,.55);
  const marble=finishMaps.stone;
  const stone=mat(0xfff3e6,.34,.08,{map:marble,roughnessMap:finishMaps.polish});
  stone.color.multiplyScalar(1.56);
  stone.roughness=.68;
  const floorMat=finishMaterial(stone.clone(),`
    vec2 fuv=gl_FragCoord.xy/resolution;
    float grazing=1.-abs(dot(normalize(vViewPosition),normal));
    float roomLight=smoothstep(-10.,-5.,place.z);
    vec3 reflection=texture2D(mirror,vec2(fuv.x,1.-fuv.y),1.65).rgb;
    float vein=texture2D(polish,place.xz*.18).r;
    outgoingLight*=vec3(.86,.93,1.055)*(.96+.09*vein);
    outgoingLight+=vec3(.07,.097,.15)*roomLight;
    outgoingLight=mix(outgoingLight,reflection,.045+.25*pow(grazing,2.6));
    outgoingLight*=.75+.25*smoothstep(.0,.36,5.1-abs(place.x));
    vec2 delta=max(abs(place.xz-vec2(3.58,-3.55))-vec2(1.37,1.37),0.);
    float shade=exp(-length(delta)*9.);
    float around=exp(-abs(length((place.xz-vec2(-2.08,-3.42))*vec2(1.,1.13))-.18)*6.);
    float along=place.x-.575*place.z;
    float opening=1.-smoothstep(3.3,3.84,abs(along-4.44));
    float natural=opening*smoothstep(-7.8,-7.26,place.z)*(1.-smoothstep(.55,2.1,place.z));
    outgoingLight+=natural*vec3(.118,.099,.074);
    outgoingLight*=1.-.55*shade-.33*around;
    vec3 high=max(outgoingLight-.8,vec3(0.));
    outgoingLight=min(outgoingLight,vec3(.8))+high/(1.+4.*high);
  `,{mirror:uniforms.mirror,resolution:uniforms.resolution,polish:{value:finishMaps.polish}});
  const rug=cloth(0xd6bc9c,.72);
  const pile=texture(512,512,(c,w,h)=>{
    c.fillStyle='#e9e2da';c.fillRect(0,0,w,h);
    for(let i=0;i<102000;i++){
      c.fillStyle=rand()<.56?'#fffcf782':'#896e5366';
      c.fillRect(w*rand(),h*rand(),1,1+rand()*3);
    }
  });
  pile.repeat.set(3.4,4.3);rug.map=pile;
  const rugThread=weave.clone();
  rugThread.repeat.set(6,7);rug.normalMap=rugThread;
  // Low frequency bounce at the ceiling reveal and wall junctions.
  plaster.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocalPos=(modelMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='varying vec3 localPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 edge=max(abs(localPos.xz+vec2(0.,2.685))-vec2(2.25,2.135),vec2(0.));
      float d=length(edge);
      float interior=1.-smoothstep(7.5,8.1,-localPos.z);
      float cove=exp(-abs(d-1.86)*3.95)*interior*smoothstep(3.6,4.2,localPos.y);
      outgoingLight+=vec3(1.06,.514,.145)*cove;
      outgoingLight+=vec3(.28,.18,.085)*exp(-abs(abs(localPos.x)-5.)*4.);
      outgoingLight+=vec3(.24,.20,.16)*smoothstep(0.,7.8,-localPos.z);
      #include <opaque_fragment>`);
  };
  const curtainMat=finishMaterial(mat(0xf5e8d9,.95,0,{side:T.DoubleSide,normalMap:weave,normalScale:new T.Vector2(.19,.19)}),`
    float through=smoothstep(.19,1.,st.x);
    float groove=.5+.5*faceDir.z*faceDir.z;
    outgoingLight*=.59+.37*groove;
    outgoingLight+=vec3(.97,.88,.76)*(.062+.35*through)*groove*groove;
    outgoingLight*=.61+.39*smoothstep(.0,.43,place.y);
  `,{clock:uniforms.clock},`
    transformed.z+=.014*(1.-st.y)*sin(clock*.72+place.x*2.8+st.y*4.);
  `);
  const floor=group(scene);
  for(let j=-1;j<2;j++)for(let i=-1;i<=1;i++){
    const z=-3.36-j*6.36,x=i*5.42;
    const tile=box(floor,floorMat,x,-.076,z,5.42,.15,6.36);
    tile.castShadow=false;
  }
  box(floor,brass,0,-.2,-3.12,14.5,.36,19.64);
  box(floor,floorMat,4.96,-.079,-17.45,4.52,.15,9.18);
  box(floor,brass,4.95,-.33,-17.45,4.53,.35,9.18);
  box(floor,stone,-6.64,-.085,-17.45,1.28,.15,9.18);
  box(floor,porcelain,-1.65,-.077,-22,8.72,.132,.12);
  const safety=finishMaterial(mat(0x92d9e1,.14,.14,{transparent:true,opacity:.135,side:T.DoubleSide,depthWrite:false}),`
    float facing=abs(dot(toEye,faceDir));
    diffuseColor.a=.065+.34*pow(1.-facing,3.);
    outgoingLight+=vec3(.29,.37,.49)*pow(1.-facing,2.);
  `);
  const glassEdge=mat(0x619b9e,.24,.22);
  const railing=group(terrace);
  for(const x of [-6.98,7.02]){
    for(let j=0;j<6;j++){
      const z=-10.92-j*2;
      box(railing,safety,x,.526,z,.019,1.02,1.988);
      box(railing,glassEdge,x,.522,z+.995,.017,1.03,.014);
      box(railing,gold,x,.085,z+.91,.118,.175,.135,.018);
    }
    box(railing,brass,x,1.05,-15.92,.034,.022,12);
    const sign=Math.sign(x);
    for(let i=0;i<2;i++){
      const xx=x-sign*(.94+1.87*i);
      box(railing,safety,xx,.525,-21.96,1.856,1.02,.017);
      box(railing,glassEdge,xx,1.038,-21.96,1.87,.019,.02);
      box(railing,glassEdge,xx-sign*.928,.525,-21.96,.013,1.02,.019);
      box(railing,gold,xx-sign*.9,.073,-21.96,.083,.14,.094);
    }
  }
  for(let x of [-6.03,2.731]){
    box(floor,porcelain,x,-.026,-17.45,.078,.055,9.12,.014);
    box(floor,brass,x,-.022,-17.45,.018,.057,9.12);
  }
  box(floor,stone,-1.65,-.041,-12.9,8.7,.074,.08,.012);
  batch(floor);
  // Curved recessed ceiling and luminous perimeter reveals.
  box(room,plaster,0,4.32,-1,11,.2,16);
  const path=[];
  for(const [x,z,a] of [[2.25,-4.82,-PI/2],[2.25,-.55,0],[-2.25,-.55,PI/2],[-2.25,-4.82,PI]]){
    for(let j=0;j<20;j++){
      const theta=a+j*PI/38;
      path.push([x+1.86*cos(theta),z+1.86*sin(theta)]);
    }
  }
  const shape=new T.Shape();
  shape.moveTo(-5.4,-2);shape.lineTo(5.4,-2);shape.lineTo(5.4,8);shape.lineTo(-5.4,8);shape.closePath();
  const cut=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)));
  shape.holes.push(cut);
  put(room,new T.ExtrudeGeometry(shape,{depth:.17,bevelSegments:4,bevelSize:.05,bevelThickness:.05}),plaster,0,3.78,0).rotation.x=-PI/2;
  line(room,gold,path.map(([x,z])=>[x,3.8,z]),.013,180,6,true);
  for(let x of [-4,-2.45,-1.12,1.12,2.45,4]){
    cyl(room,brass,x,3.724,-7.13,.081,.081,.014);
    cyl(room,lit,x,3.712,-7.13,.055,.055,.016);
  }
  for(let sign of [-1,1]){
    box(room,plaster,sign*5.26,2,-1,.22,4.3,16);
    for(let j=0;j<14;j++)box(room,cream,sign*5.10,1.82,-7.4+j*.68,.112,3.64,.677,.016);
    box(room,glow,sign*5.025,3.66,-3,.044,.037,9.7);
    box(room,wood,sign*5.038,.08,-3,.07,.16,10);
    for(let z of [-6.34,-5.1,-2.04,-.89])box(room,gold,sign*5.02,1.88,z,.065,3.76,.032);
    // Gathered drapery, with varying depth and a gently scalloped hem.
    for(let layer=0;layer<2;layer++){
      const curtain=surface(150,16,(u,v)=>{
        const a=u*tau*9+.45*sin(v*3+u*8)+.46*cos(17*u)+.16*sin(35*u+v*7);
        return [sign*(5.28-u*(layer?1.51:1.157)-.085*(1-v)*sin(v*4+u)),.016+v*3.73+.021*cos(a),-7.26+.098*sin(a)-layer*.29+.029*sin(a*2)+.043*(1.-v)*cos(23*u)];
      });
      put(room,curtain,curtainMat);
    }
    shade(room,sign*4.53,.008,-7.19,3.5,1.32,.66);
    for(let i=0;i<3;i++){
      const x=sign*(3.65+i*.115),z=-7.87+i*.081;
      box(room,i===0?dark:gold,x,1.86,z,.062,3.72,.083);
      box(room,brass,0,3.697,z,10.35,.064,.05);
      box(room,i===1?gold:dark,0,.002,z,10.35,.009,.052);
    }
  }
  box(room,plaster,0,3.93,-8.68,14,.4,2);
  for(let z of [-6.32,-6.29,-5.1,-2.04])box(room,gold,5.01,1.86,z,.04,3.72,.019);
  // Fitted rug, floating bed plinth and rolled edge headboard.
  box(room,rug,3.42,.009,-3.27,4.33,.022,4.86,.01);
  for(let i=0;i<3;i++)box(room,cream,1.34+i*.048,.022,-3.27,.018,.002,4.78);
  shade(room,3.29,.029,-3.47,5.6,4.2,.92);
  shade(room,2.32,.029,-3.56,1.6,4.4,.72);
  shade(room,3.45,.035,-2.16,4.34,.45,1);
  shade(room,3.55,.031,-2.25,4.82,1.57,.9);
  shade(room,3.42,.032,-2.18,4.4,.78,.86);
  shade(room,3.52,.034,-3.25,4.17,4.27,1);
  box(room,dark,3.58,.089,-3.55,2.68,.15,2.64,.026);
  box(room,brass,3.58,.141,-3.55,2.706,.022,2.662,.01);
  box(room,wood,3.59,.16,-3.55,2.69,.06,2.63,.036);
  box(room,cream,3.56,.297,-3.55,2.8,.36,2.8,.069);
  box(room,cream,4.86,1.03,-3.55,.34,1.79,2.98,.16);
  box(room,silk,3.48,.625,-3.55,2.68,.44,2.64,.148);
  // A continuous duvet with an elliptical drop on all three exposed sides.
  // The return, throw and piping share the same support surface.
  function fold(u,v,rise=0) {
    const xEdge=Math.max(0,1-u/.24),zEdge=Math.max(0,1-Math.min(v,1-v)/.17);
    const end=Math.sign(v-.5);
    const bend=t=>Math.sin(t*Math.PI/2)*.25+.018*t;
    const corner=xEdge*zEdge;
    const x=2.16+Math.max(0,u-.24)*2.8-bend(xEdge)+.11*corner;
    const z=-3.55+end*(Math.min(.33,Math.abs(v-.5))*3.8+bend(zEdge)-.11*corner);
    const a=Math.sqrt(xEdge*xEdge+zEdge*zEdge-corner*corner);
    const loft=.10*sin(PI*u)*sin(PI*v);
    const gathers=.012*sin(32*v+1.8*sin(u*6))+.004*sin(69*v+13*u)+.007*cos(39*u-7*v);
    const drape=.026*sin(v*47+sin(v*16))+.011*cos(v*96+2*a);
    const turn=.035*Math.exp(-((u-.802)**2)/.0018);
    return [x+xEdge*(drape-rise),.917+loft+gathers+turn+rise*(1-a)-.555*(1-cos(PI*a*.5))-.021*corner,
      z+end*zEdge*(.012*cos(50*u)+.017*cos(u*27+a)+rise)];
  }
  function panel(u0,u1,m,lift,segments) {
    const at=(u,v)=>fold(u0+(u1-u0)*u,v,lift+.012*sin(PI*u));
    put(room,surface(segments,100,(u,v)=>at(u,1-v)),m);
    for(const side of [0,1]){
      const edge=Array.from({length:60},(_,i)=>at(i/59,side));
      line(room,m,edge,.013,70,6);
      line(room,m,Array.from({length:72},(_,i)=>at(side,i/71)),.012,80,6);
    }
  }
  panel(0,1,silk,0,84);
  panel(.785,.93,silk,.046,26);
  panel(.28,.46,linen,.025,26);
  for(let u of [.287,.298,.442,.453])
    line(room,cream,Array.from({length:70},(_,i)=>fold(u,i/69,.045)),.005,72);
  // Tensioned, stuffed panels terminate at a pinched perimeter seam.
  function pillow(p,m,x,y,z,width,height,turn,lean,tilt=0) {
    const g=group(p,x,y,z,turn);g.rotation.x=lean;g.rotation.z=tilt;
    const profile=(u,v,side)=>{
      const a=u*2-1,b=v*2-1;
      const pressure=Math.max(0,(1-a*a)*(1-b*b));
      const edge=Math.max(Math.abs(a),Math.abs(b));
      const crease=(.012*sin(21*a+4*b)+.009*sin(27*b-a*6)+.006*sin(48*a+4*b))*edge**4;
      const loft=.23*Math.min(height,.86)*pressure**.46;
      return [a*width*.5*(.935+.065*b*b),b*height*.5*(.91+.09*a*a)+.017*cos(a*4)*b*b,
        crease+side*loft*(1-.12*Math.exp(-((a+.16)**2)*35-(b+.63)**2*8))+.026*a*a-.014*b*b];
    };
    for(const side of [-1,1])put(g,surface(30,25,(u,v)=>profile(side===1?u:1-u,v,side)),m);
    for(let i of [0,1])for(let dir of [0,1])
      line(g,m,Array.from({length:27},(_,j)=>profile(dir?i:j/26,dir?j/26:i,0)),.006,28,5);
  }
  for(let [i,z] of [-4.21,-2.89].entries()){
    pillow(room,cream,4.49,1.251,z,1.41,.99,-PI/2,-.24,i?.04:-.032);
    pillow(room,silk,4.10,1.205,z,1.33,.88,-PI/2,-.38,i?-.034:.058);
  }
  function table(p,x,z,r,h) {
    shade(p,x,.027,z,2.6*r,2.6*r,.96);
    shade(p,x,.029,z,1.65*r,1.65*r,1);
    shade(p,x+.22,.025,z+.18,2.8*r,2.25*r,.72);
    cyl(p,gold,x,h*.48,z,r*.39,r*.48,h*.96);
    if(r>.6)for(let i=0;i<52;i++){
      const a=i*tau/52;
      const base=group(p,x,0,z,a);
      cyl(base,brass,0,h*.48,r*.432,.009,.009,h*.94,5).rotation.x=-.12;
    }
    cyl(p,brass,x,h-.03,z,r,r,.024,64);
    cyl(p,stone,x,h,z,r,r,.046,64);
    cyl(p,gold,x,h+.002,z,r+.004,r+.004,.012,64);
  }
  function flowers(p,x,y,z) {
    lathe(p,porcelain,x,y,z,[[.08,0],[.112,.048],[.115,.14],[.055,.226],[.055,.24],[0,.24]]);
    for(let i=0;i<16;i++){
      const a=i*2.4,r=.173*Math.sqrt(i/16),h=.538-i*.009;
      const dx=x+cos(a)*r,dz=z+sin(a)*r;
      line(p,stem,[[x,y+.2,z],[dx,y+h,dz]],.004,3,4);
      for(let j=0;j<12;j++){
        const b=j*2.4,spread=.071*(1-j/15);
        const petal=ball(p,j%4?porcelain:cream,dx+spread*cos(b),y+h+.006*j,dz+spread*sin(b),.038,.031,.014);
        petal.rotation.set(.55,b,.35);
      }
    }
  }
  const stem=mat(0x526331);
  const halo=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#fff6d2bf');g.addColorStop(.22,'#ffb95d50');g.addColorStop(1,'#ff941700');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const diffuse=flat(0xffffff,{map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  finishMaterial(glow,`
    float radius=abs(place.y-1.91);
    outgoingLight=vec3(.98,.56,.19)+vec3(.46,.51,.69)*exp(-radius*radius*9.);
  `);
  for(let z of [-5.59,-1.57]){
    put(room,new T.PlaneGeometry(1.28,1.93),diffuse,4.04,1.91,z+.14).rotation.y=-.68;
    table(room,4.41,z,.5,.61);flowers(room,4.43,.64,z);
    cyl(room,gold,4.24,2.97,z,.017,.017,1.57);
    cyl(room,brass,4.24,3.712,z,.14,.14,.04);
    lathe(room,glow,4.24,1.53,z,[[.01,0],[.111,.032],[.148,.123],[.148,.647],[.111,.722],[.01,.76]]);
    for(let y of [1.579,2.226])cyl(room,gold,4.24,y,z,.138,.138,.048);
    const light=new T.PointLight(0xffc484,2.31,3.05);light.position.set(4.22,1.9,z);scene.add(light); // Keep the light count stable across the suite exit.
  }
  function lounge(p,x,z,turn,k) {
    const g=group(p,x,0,z,turn);g.scale.setScalar(k);
    shade(g,0,.011,0,4.9,3.2,.99);
    shade(g,0,.014,0,3.72,2.54,1);
    shade(g,0,.015,.32,3.97,1.96,.84);
    const outdoor=p===terrace;
    // A kidney-shaped front edge and a continuous upholstered, tapered back.
    const ellipse=(a,scale)=>{
      const c=cos(a),f=sin(a);
      return [1.55*f*scale,(.91*c-.22*Math.max(c,0)**9+.05*sin(3*a))*scale];
    };
    function pad(profile,m,seat=false){
      put(g,surface(88,profile.length-1,(u,v)=>{
        const a=tau*u,[scale,h]=profile[Math.round(v*(profile.length-1))];
        const [x,z]=ellipse(a,scale);
        return [x,h+(seat?-.034*cos(x*3.9)*Math.max(0,1-scale)+.004*sin(22*a)*scale**6:0),z];
      }),m);
    }
    pad([[.001,.035],[.84,.035],[.85,.058],[.85,.137],[.001,.15]],outdoor?wood:brass);
    pad([[.003,.124],[.92,.124],[.98,.168],[1,.241],[1,.366],[.97,.401],[.01,.404]],cream);
    pad([[.001,.407],[.92,.407],[.982,.42],[.999,.458],[1,.512],[.987,.567],[.96,.595],[.9,.615],[.77,.621],[.56,.634],[.33,.64],[.12,.632],[0,.63]],outdoor?linen:cream,true);
    for(let [scale,h] of [[.98,.17],[.977,.415],[.96,.594]]){
      line(g,outdoor?flax:cream,Array.from({length:88},(_,j)=>{
        const [x,z]=ellipse(j*tau/88,scale);return [x,h,z];
      }),.007,96,5,true);
    }
    const back=(u,v)=>{
      const a=(u-.5)*3.98,b=v*tau,taper=Math.min(1,Math.pow(Math.max(0,sin(PI*u))*6,.49));
      const f=t=>Math.sign(t)*Math.abs(t)**.5;
      const w=.162*taper*f(cos(b));
      return [(1.403+w)*sin(a),.633+(.37+.191*cos(a))*taper*f(sin(b))+.031*sin(a*2.6),-(.79+w)*cos(a)];
    };
    put(g,surface(92,32,back),outdoor?linen:cream);
    line(g,flax,Array.from({length:70},(_,j)=>back(j/69,.21)),.006,92);
    for(let x of [-.75,.0,.75])shade(g,x,.648,-.24,1.24,.82,.58);
    pillow(g,silk,-.764,.917,-.28,.733,.69,.48,-.32,-.11);
    pillow(g,flax,-.087,.962,-.395,.756,.72,.14,-.28,.077);
    pillow(g,silk,.613,.907,-.277,.68,.647,-.51,-.41,-.12);
  }
  lounge(room,-3.83,-3.46,1.00,1.2);
  table(room,-2.08,-3.42,.704,.52);flowers(room,-2.26,.547,-3.48);
  shade(room,-2.26,.546,-3.48,.53,.44,.97);
  // Small shadow from the frame is strongest at the feet on the rug.
  shade(room,2.33,.039,-3.53,1.04,4.41,.92);
  shade(room,3.45,.038,-2.21,4.16,.53,.93);
  const books=group(room,-1.84,.548,-3.29,-.3);
  box(books,dark,0,.019,0,.27,.038,.345,.008);
  box(books,cream,.01,.055,0,.255,.037,.313,.007).rotation.y=.13;
  box(books,gold,.01,.075,0,.255,.004,.313).rotation.y=.13;
  const plants=gardenKit(T,s,uniforms.clock);
  plants.palm(room,-4.42,-6.06,1.10,stone);
  lounge(terrace,4.12,-14.47,-.67,.84);table(terrace,3.08,-13.12,.36,.53);
  plants.olive(terrace,5.63,-16.03,1.124,stone);
  plants.palm(terrace,-5.61,-11.32,1.1,stone);
  batch(room);batch(terrace);
  // Single transparent draw for all stationary glass panels.
  const panes=[];
  terrace.updateMatrixWorld();
  railing.traverse(o=>{
    if(o.isMesh&&o.material===safety)panes.push(o);
  });
  const paneGeometry=T.mergeGeometries(panes.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld)));
  panes.forEach(o=>o.removeFromParent());
  put(terrace,paneGeometry,safety);
  return {room,terrace,floor};
}
