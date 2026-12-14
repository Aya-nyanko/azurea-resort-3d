// Shared modelling tools. Dimensions are in metres, Y is up.
function studio(T, scene) {
  let seed = 7041;
  function rand() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296 }
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const tau = 2*Math.PI;
  function texture(w,h,paint) {
    const canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    paint(canvas.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(canvas);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    return tex;
  }
  // A small, high-contrast studio panorama gives metal a warm reflected room and a cool opening.
  scene.environment=texture(256,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    ['#f3d3a4','#fff2dd','#7d6652','#c6ac91','#655448'].forEach((s,i)=>g.addColorStop(i/4,s));
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let x of [10,70,119,130,190,210]){
      c.fillStyle=x===70?'#c3eeff':'#fffff3';c.fillRect(x,37,x===70?42:6,48);
      c.fillStyle='#352313';c.fillRect(x-5,36,4,51);
    }
  });
  scene.environment.mapping=T.EquirectangularReflectionMapping;
  scene.environment.colorSpace=T.SRGBColorSpace;
  scene.environmentIntensity=.58;
  const mat=(color,roughness=.75,metalness=0,opts={})=>new T.MeshStandardMaterial({color,roughness,metalness,...opts});
  const flat=(color,opts={})=>new T.MeshBasicMaterial({color,...opts});
  const group=(parent,x=0,y=0,z=0,turn=0)=>{
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=turn;return g;
  };
  const boxGeom=new T.BoxGeometry(),ballGeom=new T.SphereGeometry(1,28,18),petal=new T.SphereGeometry(1,9,6);
  function put(parent,geom,material,x=0,y=0,z=0) {
    const m=new T.Mesh(geom,material);
    m.position.set(x,y,z);parent.add(m);
    m.castShadow=!material.transparent && !!material.isMeshStandardMaterial;
    m.receiveShadow=m.castShadow;
    return m;
  }
  function box(p,m,x,y,z,w,h,d,r=0) {
    if(r) return put(p,new T.RoundedBoxGeometry(w,h,d,3,r),m,x,y,z);
    const o=put(p,boxGeom,m,x,y,z);o.scale.set(w,h,d);return o;
  }
  function ball(p,m,x,y,z,w,h,d) {
    const o=put(p,w<.11?petal:ballGeom,m,x,y,z);o.scale.set(w,h,d);return o;
  }
  function cyl(p,m,x,y,z,a,b,h,n=40) {
    return put(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z);
  }
  function line(p,m,points,r=.01,n=20,sides=6,closed=false) {
    const path=new T.CatmullRomCurve3(points.map(a=>V(...a)),closed);
    return put(p,new T.TubeGeometry(path,n,r,sides,closed),m);
  }
  function lathe(p,m,x,y,z,profile) {
    return put(p,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),48),m,x,y,z);
  }
  function surface(cols,rows,fn) {
    const pos=[],uv=[],indices=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows;
      pos.push(...fn(u,v));uv.push(u,v);
      const a=j*(cols+1)+i,b=a+cols+1;
      if(i<cols&&j<rows) indices.push(a,a+1,b,b,a+1,b+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();return g;
  }
  // Consolidate static geometry per zone and material, keeping zones independently cullable.
  function batch(root) {
    root.updateWorldMatrix(true,true);
    const inv=root.matrixWorld.clone().invert(), sets=new Map();
    root.traverse(o=>{
      if(!o.isMesh||o.isInstancedMesh||o.material.transparent||o.material.isShaderMaterial)return;
      const key=o.material.id+'-'+o.castShadow+'-'+o.receiveShadow;
      if(!sets.has(key))sets.set(key,[]);
      sets.get(key).push(o);
    });
    for(const list of sets.values()){
      if(list.length<2)continue;
      const parts=list.map(o=>{
        const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
        g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
        o.removeFromParent();return g;
      });
      const o=put(root,T.mergeGeometries(parts),list[0].material);
      o.castShadow=list[0].castShadow;o.receiveShadow=list[0].receiveShadow;
      parts.forEach(g=>g.dispose());
    }
  }
  const contact=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#291807e0');g.addColorStop(.52,'#40200d73');g.addColorStop(1,'#452f1800');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  function shade(p,x,y,z,w,d,opacity=.6) {
    const o=put(p,new T.PlaneGeometry(w,d),flat(0xffffff,{map:contact,transparent:true,opacity,depthWrite:false}),x,y,z);
    o.rotation.x=-Math.PI/2;return o;
  }
  return {rand,V,tau,texture,mat,flat,group,put,box,ball,cyl,line,lathe,surface,batch,shade};
}

// Decode local data URLs before creating GPU resources, including on file://.
const finishMaps={};
const readyMaps=Promise.all(Object.entries(resortMaps).map(async ([name,source])=>{
  const img=new Image();
  img.src=source;
  await img.decode();
  const map=new THREE.CanvasTexture(img);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  finishMaps[name]=map;
}));
function finishMaterial(material,fragment,uniforms={},vertex='') {
  // Fragment and vertex sources also distinguish programs sharing a Three material type.
  material.customProgramCacheKey=()=>fragment+'|'+vertex;
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    const header=Object.keys(uniforms).map(key=>'uniform '+(uniforms[key].value?.isTexture?'sampler2D':uniforms[key].value?.isVector2?'vec2':'float')+' '+key+';').join('\n');
    shader.vertexShader=header+'\nvarying vec3 place;varying vec2 st;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      st=uv;
      vec4 loc=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        loc=instanceMatrix*loc;
      #endif
      place=(modelMatrix*loc).xyz;
      `+vertex+'\n#include <project_vertex>');
    shader.fragmentShader=header+'\nvarying vec3 place;varying vec2 st;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 faceDir=inverseTransformDirection(normal,viewMatrix);
      vec3 toEye=normalize(cameraPosition-place);
    `+fragment+'\n#include <opaque_fragment>');
  };
  return material;
}
