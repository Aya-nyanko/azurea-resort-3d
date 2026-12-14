function lagoon(T,scene,s,uniforms) {
  const {rand,V,put,surface}=s;
  // Periodic random values and cellular ridges. Only a small lookup table is uploaded.
  const size=256, pixels=new Uint8Array(size*size*4);
  const cells=Array.from({length:256},()=>[rand(),rand()]);
  for(let i=0;i<size*size;i++){
    const x=(i%size)/16,y=Math.floor(i/size)/16;
    let a=5,b=5;
    for(let v=Math.floor(y)-1;v<=Math.floor(y)+1;v++)
      for(let u=Math.floor(x)-1;u<=Math.floor(x)+1;u++){
        const pt=cells[(v&15)*16+(u&15)],d=(u+pt[0]-x)**2+(v+pt[1]-y)**2;
        if(d<a){b=a;a=d}else if(d<b)b=d;
      }
    pixels.set([rand()*255,rand()*255,255*Math.exp(-12*(Math.sqrt(b)-Math.sqrt(a))),255],i*4);
  }
  const tex=new T.DataTexture(pixels,size,size,T.RGBAFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  uniforms.field={value:tex};
  const base=`
    uniform float clock;
    uniform sampler2D field;
    varying vec3 world;
    const vec3 sun=vec3(-.57,.41,-.71);
    float n(vec2 p){return texture2D(field,(p+.5)/256.).r;}
    float fbm(vec2 p){
      mat2 r=mat2(1.72,1.13,-1.13,1.72);
      float f=.53*n(p); p=r*p;
      f+=.265*n(p);p=r*p;f+=.133*n(p);p=r*p;
      return f+.072*n(p);
    }
    vec3 air(vec3 ray){
      float h=max(ray.y,0.);
      vec3 col=mix(vec3(.89,.945,.975),vec3(.10,.57,.965),1.-exp(-5.3*h));
      col=mix(col,vec3(.035,.30,.71),smoothstep(.23,1.,h));
      // A lower cumulus deck and higher cirrus drift at independent rates.
      vec2 baseUv=ray.xz/(h+.057)*vec2(1.33,1.72);
      vec2 uv=baseUv+clock*vec2(.052,.006);
      float density=fbm(uv+fbm(uv*.65)*2.)*.78+.22*fbm(uv*8.);
      float cloud=smoothstep(.515,.726,density)*smoothstep(.014,.108,h);
      float wisps=fbm(baseUv*vec2(.87,1.94)+vec2(8.21,2.7)+clock*vec2(.023,.004));
      col=mix(col,vec3(.88,.93,1.),.38*smoothstep(.52,.74,wisps)*smoothstep(.02,.18,h));
      float lit=clamp(.65+2.2*(density-fbm(uv+vec2(.12,.07))),0.,1.);
      col=mix(col,mix(vec3(.71,.81,.91),vec3(1.,.997,.98),lit),cloud*.91);
      float light=max(0.,dot(ray,sun));
      return col+vec3(.24,.17,.09)*pow(light,7.)+vec3(.8)*pow(light,180.);
    }
    float coast(float z){return 37.+12.*sin(z*.026)+6.*sin(z*.051)+.026*z;}
  `;
  const output=`
    gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);
    #include <colorspace_fragment>
  `;
  const sky=put(scene,new T.SphereGeometry(3000,40,20),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 world;
      void main(){world=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader:base+`void main(){vec3 col=air(normalize(world));`+output+'}'
  }));
  sky.frustumCulled=false;sky.renderOrder=-10;
  function water(pool) {
    const material=new T.ShaderMaterial({
      uniforms,defines:{POOL:pool?1:0},
      vertexShader:`
        uniform float clock;
        varying vec3 world;
        void main(){
          world=(modelMatrix*vec4(position,1.)).xyz;
          vec2 p=world.xz;
          #if POOL == 0
            float wave=.118*sin(dot(p,vec2(.53,.82))+clock*1.18)
              +.055*sin(dot(p,vec2(1.32,-.61))+clock*1.52)
              +.051*sin(dot(p,vec2(1.91,.98))-clock*1.8);
            world.y+=wave*(1.-smoothstep(75.,135.,distance(cameraPosition.xz,p)));
          #endif
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }`,
      fragmentShader:base+`
        uniform sampler2D mirror, seaMirror;
        uniform vec2 resolution;
        vec2 ripple(vec2 p,float t){
          vec2 a=texture2D(field,(p*vec2(1.4,3.1)+vec2(t,.7*t))/256.).rg;
          vec2 b=texture2D(field,(p.yx*vec2(7.3,3.7)-vec2(t,.8*t)+a)/256.).rg;
          vec2 c=texture2D(field,(p*vec2(9.,17.)+vec2(t,-t)+b)/256.).rg;
          return (a-.5)*.62+(b-.5)*.48+(c-.5)*.26;
        }
        void main(){
          vec3 eye=normalize(cameraPosition-world);
          float dist=distance(cameraPosition,world);
          vec2 p=world.xz;
          float t=clock*.76;
          #if POOL == 1
            vec2 r=ripple(p*1.65,t*.82);
            vec2 tile=p+eye.xz*.31+r*.085;
            vec2 q=tile*.24+vec2(t*.013,t*.006)+r*.032;
            float caustic=texture2D(field,q).b+texture2D(field,q.yx*.78-t*.009).b*.68;
            vec2 gr=abs(fract(tile*6.)-.5);
            float seam=smoothstep(.45,.492,max(gr.x,gr.y))*(1.-smoothstep(3.,12.,dist));
            vec3 col=mix(vec3(.01,.51,.64),vec3(.05,.82,.87),.36+.48*fbm(p*1.4)+r.y);
            col+=vec3(.41,.27,.21)*(caustic*.82+seam*.3);
            vec2 uv=gl_FragCoord.xy/resolution;
            vec3 refl=pow(texture2D(mirror,vec2(uv.x,1.-uv.y)+r*.095).rgb,vec3(.4545));
            col=mix(col,refl,.16+.64*pow(1.-max(0.,eye.y+r.y*.19),4.));
            col+=vec3(.48)*smoothstep(.38,.51,r.x+r.y*.5);
          #else
            vec2 r=ripple(p*.52,t);
            r+=ripple(p*.098,-t*.62)*.73;
            float shore=coast(-p.y)-p.x+smoothstep(762.,850.,-p.y)*2400.;
            float sand=1.-smoothstep(1.,66.,shore+14.*(fbm(p*.13)-.5));
            float reef=fbm(p*.115+r*.36);
            vec3 col=mix(vec3(.008,.31,.56),vec3(.01,.69,.78),smoothstep(.08,.65,eye.y));
            col=mix(col,vec3(.12,.82,.80),sand*.84);
            col+=vec3(.035,.23,.19)*(reef-.51)*smoothstep(.04,.33,eye.y);
            col-=vec3(.01,.13,.11)*smoothstep(.58,.74,reef)*smoothstep(.08,.35,eye.y);
            vec3 normal=normalize(vec3(r.x*.36,1.,r.y*.49));
            vec3 ray=reflect(-eye,normal);
            float fresnel=pow(1.-clamp(dot(eye,normal),.0,1.),4.);
            vec3 refl=mix(vec3(.66,.87,.99),vec3(.11,.53,.91),smoothstep(.0,.59,ray.y));
            vec2 uv=gl_FragCoord.xy/resolution;
            vec3 reflected=pow(texture2D(seaMirror,vec2(uv.x,1.-uv.y)+r*vec2(.014,.065)).rgb,vec3(.4545));
            float skyWeight=1.-smoothstep(.04,.35,eye.y);
            refl=mix(refl,reflected,skyWeight);
            float brokenLight=fbm(ray.xz*vec2(2.,3.)/(.1+abs(ray.y))+clock*vec2(.052,.006));
            refl+=.081*smoothstep(.54,.71,brokenLight)*(1.-skyWeight);
            col=mix(col,refl,.07+.43*fresnel);
            col+=vec3(.105,.24,.22)*r.y;
            col+=vec3(.04,.1,.08)*(fbm(p*.049)-.5);
            col-=vec3(.0,.085,.066)*smoothstep(.09,.54,eye.y)*smoothstep(.53,.71,reef);
            float spec=max(0.,dot(ray,sun));
            col+=vec3(1.,.97,.84)*(pow(spec,35.)*.15+pow(spec,450.)*1.6);
            float tide=1.18+.96*sin(clock*1.08+p.y*.29+.63*sin(p.y*.15));
            float surf=shore+tide-1.35+.42*sin(.72*p.y+t)+1.48*(fbm(p*1.7)-.5)+.65*r.x;
            col=mix(col,vec3(.64,.856,.803),.64*(1.-smoothstep(0.,6.,shore))*reef);
            float foam=(1.-smoothstep(-1.,3.8,surf))*(.42+.48*n(p*2.+t));
            float crest=2.7+1.9*sin(t*1.61+.34*p.y);
            foam+=.66*(1.-smoothstep(.0,.84,abs(surf-crest)))*n(p*4.+t);
            foam+=.26*(1.-smoothstep(0.,.49,abs(surf-crest-.87)))*n(p*3.-t);
            col=mix(col,vec3(.95,1.,1.),foam);
            col=mix(col,vec3(.60,.81,.92),smoothstep(180.,1450.,dist)*.84);
          #endif
        `+output+'}'
    });
    const mesh=pool?put(scene,surface(1,1,(u,v)=>[-6+8.7*u,-.012,-12.7-9.3*v]),material):
      put(scene,surface(124,176,(u,v)=>{
        const axis=k=>Math.sign(k)*(55*Math.abs(k)+2450*Math.pow(Math.abs(k),5));
        return [axis(2*u-1),-10,-axis(2*v-1)];
      }),material);
    mesh.frustumCulled=false;
    return mesh;
  }
  const ocean=water(false),pool=water(true);
  
  return {pool,ocean,sky};
}
