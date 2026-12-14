// Botanical detail shared between the suite and instanced coastal planting.
function gardenKit(T,s,clock) {
  const {texture,mat,put,surface,group,shade,line,lathe,cyl,rand,tau}=s;
  const {sin,cos,PI}=Math;
  // A midrib, shaded pinnae and veins painted into one cutout, bent in 3D per frond.
  const frondMap=texture(768,384,(c,w,h)=>{
    c.fillStyle='#a3ad43';
    c.beginPath();c.moveTo(0,187);c.lineTo(w,192);c.lineTo(0,197);c.fill();
    for(const sign of [-1,1])for(let i=0;i<50;i++){
      const t=.037+i*.0183+rand()*.007,x=t*w;
      const len=(.83+.16*rand())*Math.pow(sin(t*PI),.68);
      const y=sign*(173*len),dx=(.12+.18*rand()+.16*t)*(w-x)*.68;
      const b=3.1+rand()*4.5,f=rand();
      c.save();c.translate(x,h/2);
      c.beginPath();c.moveTo(-2,0);
      c.bezierCurveTo(-b+dx*.18,y*.3,dx*.46-b*1.5,y*.81,dx,y);
      c.bezierCurveTo(dx*.51+b*1.2,y*.76,b+dx*.24,y*.3,3,0);
      const grad=c.createLinearGradient(0,0,0,y);
      grad.addColorStop(0,'#415120');
      grad.addColorStop(.27,'hsl('+(77+f*23)+',47%,'+(28+f*17)+'%)');
      grad.addColorStop(.68,'hsl('+(72+f*21)+',51%,'+(36+f*18)+'%)');
      grad.addColorStop(1,'#b8b84e');
      c.fillStyle=grad;c.fill();
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(dx*.21,y*.3,dx*.48,y*.8,dx,y);
      c.lineWidth=1.3;c.strokeStyle='#e3ef8588';c.stroke();c.restore();
    }
  });
  frondMap.colorSpace=T.SRGBColorSpace;
  const wind=`
    float phase=place.x*.83+place.z*.63+place.y;
    float sway=sin(clock*1.13+phase)+.37*sin(clock*2.21+place.x*1.3-place.z);
    transformed.x+=.019*st.x*st.x*sway;
    transformed.y+=.014*st.x*st.x*sin(clock*1.97+phase);
  `;
  function foliage(color,map) {
    return finishMaterial(mat(color,.54,0,{map,side:T.DoubleSide,alphaTest:map ? .37 : 0}),`
      float lit=abs(dot(faceDir,normalize(vec3(-.55,.36,-.73))));
      float back=pow(max(dot(-toEye,normalize(vec3(-.55,.36,-.73))),0.),3.);
      outgoingLight*=.54+.39*st.x+.25*lit;
      outgoingLight+=diffuseColor.rgb*vec3(.78,.87,.34)*(.22+.72*back)*(.42+st.x);
    `,{clock},wind);
  }
  const leaves=foliage(0xbdd3ae,frondMap);
  const barkMap=texture(128,512,(c,w,h)=>{
    c.fillStyle='#997953';c.fillRect(0,0,w,h);
    for(let j=0;j<46;j++){
      const y=j*h/46;
      c.fillStyle='rgba(65,43,28,'+(rand()*.4+.2)+')';c.fillRect(0,y,w,rand()*5+2);
      c.fillStyle='#ffe1bb77';c.fillRect(0,y+6,w,1);
    }
    for(let i=0;i<5800;i++){
      c.fillStyle=i%2?'#ffe0ab37':'#42230043';c.fillRect(rand()*w,rand()*h,rand()*3,rand()*8);
    }
  });
  barkMap.colorSpace=T.SRGBColorSpace;
  const bark=mat(0xd3bda6,.84,0,{map:barkMap,bumpMap:barkMap,bumpScale:.018});
  function planter(g,stone){
    shade(g,0,.005,0,2.63,1.81,.91);shade(g,0,.009,0,1.01,1.06,1);
    lathe(g,stone,0,0,0,[[.26,0],[.292,.018],[.363,.065],[.437,.21],[.486,.45],[.472,.62],[.41,.89],[.382,.92],[.346,.92],[.338,.78]]);
    cyl(g,bark,0,.81,0,.354,.345,.03);
  }
  function palm(p,x,z,k,stone){
    const g=group(p,x,0,z);g.scale.setScalar(k);planter(g,stone);
    const stalk=mat(0x78813b,.61);
    for(let j=0;j<20;j++){
      const leaf=group(g,0,.827,0,j*2.4+rand()*.36);
      const len=.56+rand()*.81+j*.021,h=2.82-j*.066+rand()*.38;
      const arch=1.04+rand()*.52,twist=rand()*.72-.36;
      function point(t,q){
        const d=q*(.09+.222*sin(t*PI));
        return [len*t**1.68,h*t-arch*t**3.15-.32*Math.abs(d)+twist*d,.19*sin(4*t)*twist+d];
      }
      line(leaf,stalk,Array.from({length:12},(_,i)=>point(i/11,0)),.009,13,4);
      put(leaf,surface(13,4,(u,v)=>point(.22+u*.78,v*2-1)),leaves);
    }
  }
  function olive(p,x,z,k,stone){
    const g=group(p,x,0,z);g.scale.setScalar(k);planter(g,stone);
    const greens=[0x617538,0x889246,0x3f6029].map(c=>foliage(c,null));
    const plume=[[],[],[]];
    line(g,bark,[[0,.78,0],[.02,1.24,.02],[.008,1.62,0]],.059,10);
    for(let j=0;j<10;j++){
      const a=j*2.4,R=.42+rand()*.64,H=1.95+rand()*1.34;
      const branch=group(g,0,0,0,a);
      line(branch,bark,[[0,.8,0],[.051,1.4,.01],[R*.39,1.63,.14*sin(a)],[R,H,0]],.016,9,5);
      for(let i=0;i<26;i++){
        const t=.33+rand()*.67,dx=R*t,dy=1.46+(H-1.46)*t;
        const tip=[dx+rand()*.44-.16,dy+.23+rand()*.38,rand()*.7-.35];
        line(branch,bark,[[dx,dy,0],tip],.005,2,3);
        for(let n=0;n<14;n++){
          const f=n/14,b=n*2.4,rad=.09+rand()*.082;
          const px=dx+(tip[0]-dx)*f,py=dy+(tip[1]-dy)*f,pz=tip[2]*f;
          const lx=rad*cos(b),lz=rad*sin(b),ly=rand()*.18-.049;
          const verts=plume[(i+n)%3];
          for(let [u,v] of [[0,0],[.45,-1],[1,0],[1,0],[.45,1],[0,0]]){
            const xx=px+lx*u-lz*v*.147,zz=pz+lz*u+lx*v*.147;
            verts.push(xx*cos(a)+zz*sin(a),py+ly*u+.017*Math.abs(v),zz*cos(a)-xx*sin(a));
          }
        }
      }
    }
    plume.forEach((pos,j)=>{
      const geo=new T.BufferGeometry(),uv=[];
      for(let i=0;i<pos.length/18;i++)uv.push(0,0,.45,0,1,.5,1,.5,.45,1,0,0);
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();put(g,geo,greens[j]);
    });
  }
  return {leaves,bark,foliage,palm,olive,frondMap};
}
