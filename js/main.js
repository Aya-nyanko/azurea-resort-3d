(async () => {
  const main=document.querySelector('main'),canvas=document.querySelector('canvas');
  const start=document.querySelector('.start'),pause=document.querySelector('.motion');
  const buttons=[...document.querySelectorAll('nav button')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,trigger,failed=false;
  function still() {
    failed=true;cancelAnimationFrame(frame);
    trigger?.kill();
    main.className='';
    document.querySelector('.notice').hidden=false;
  }
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();still()});
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  try {
    const T=THREE;
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
    if(!gl)return still();
    const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.065,4200);
    await readyMaps;
    const s=studio(T,scene);
    const mirrorCamera=camera.clone();
    const mirror=new T.WebGLRenderTarget(512,320,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
    const seaMirror=new T.WebGLRenderTarget(384,240);
    const inspect=new URLSearchParams(location.search).has('inspect');
    let lastMirror=-1,lastSea=-Infinity,lastGlint=-Infinity;
    const uniforms={seaMirror:{value:seaMirror.texture},clock:{value:0},mirror:{value:mirror.texture},resolution:{value:new T.Vector2()}};
    const sea=lagoon(T,scene,s,uniforms);
    const estate=suite(T,scene,s,uniforms);
    const coast=shoreline(T,scene,s,uniforms);
    scene.fog=new T.FogExp2(0xadd5ef,.00122);
    scene.add(new T.HemisphereLight(0xfffbf7,0xffece3,1.04));
    const sun=new T.DirectionalLight(0xfff6ec,2.5);
    sun.position.set(-8,5.15,-22);sun.target.position.set(0,0,-8);scene.add(sun,sun.target);
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
    sun.castShadow=true;
    const compact=innerWidth<760;
    sun.shadow.mapSize.setScalar(compact?1024:2048);
    Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-9,top:9,near:.15,far:43});
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00024;sun.shadow.normalBias=.016;
    const travel=compact?9100:12400;
    main.style.setProperty('--travel',travel+'px');
    main.className='live opening';
    let target=0,progress=0,velocity=0,paused=reduce.matches;
    let previous=0,dirty=true,lastScene=-1,lastP=-1,quality=1,slow=0,elapsed=0;
    const stops=[0,.232,.39,.74];
    function resize(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      camera.aspect=w/h;
      camera.fov=T.MathUtils.clamp(57+(1.43-w/h)*22,54,82);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2680000/(w*h)))*quality);
      renderer.setSize(w,h,false);renderer.getDrawingBufferSize(uniforms.resolution.value);
      const scale=Math.min(1,720/Math.max(w,h));
      mirror.setSize(Math.round(w*scale),Math.round(h*scale));
      seaMirror.setSize(Math.round(w*scale*.58),Math.round(h*scale*.58));
      lastSea=-Infinity;
      dirty=true;wake();
    }
    function display(p){
      const index=p<.175?0:p<.355?1:p<.55?2:3;
      if(index!==lastScene){
        lastScene=index;
        buttons.forEach((b,i)=>i===index?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
        document.querySelector('.chapter span').textContent='0'+(index+1);
        document.querySelector('.chapter p').textContent=buttons[index].ariaLabel;
      }
      const alpha=1-T.MathUtils.smoothstep(p,.002,.054);
      main.style.setProperty('--alpha',alpha);
      main.classList.toggle('opening',alpha>.02);
      start.hidden=alpha<=.02;
    }
    function draw(p) {
      const lead=2.05+3.85*T.MathUtils.smoothstep(1.1-camera.aspect,0,.7);
      const distance=p*40+Math.max(0,p-.55)**2*2000-lead*(1-T.MathUtils.smoothstep(p,0,.32));
      const rise=T.MathUtils.smoothstep(distance,17,118);
      camera.position.set(0,1.54+rise*14,-distance);
      camera.rotation.x=-.037-.171*rise;
      estate.room.visible=distance<8.5;
      estate.terrace.visible=distance<22.1;
      estate.floor.visible=distance<22.1;
      sea.pool.visible=distance<22;
      sea.ocean.position.z=-distance;
      const reflectFloor=distance<22 && (dirty||uniforms.clock.value-lastMirror>.16);
      const reflectWater=Math.abs(distance-lastSea)>1.25 || uniforms.clock.value-lastGlint>.49;
      // Subpixel railings and sunbeds need only the full-resolution pass.
      if(reflectFloor||reflectWater)coast.update(distance,true);
      if(p!==lastP){display(p);lastP=p}
      // Reflect the upper scene in the polished stone and pool plane, at lower resolution.
      renderer.info.autoReset=false;
      renderer.info.reset();
      if(reflectFloor){
        lastMirror=uniforms.clock.value;
        mirrorCamera.copy(camera);mirrorCamera.position.y*=-1;mirrorCamera.rotation.x*=-1;
        estate.floor.visible=false;sea.pool.visible=false;sea.ocean.visible=false;
        renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCamera);
        renderer.setRenderTarget(null);
        estate.floor.visible=sea.pool.visible=sea.ocean.visible=true;
      }
      // Reuse the distant reflection until the viewpoint changes appreciably.
      if(reflectWater){
        lastGlint=uniforms.clock.value;
        lastSea=distance;
        mirrorCamera.copy(camera);
        mirrorCamera.position.y=-20-camera.position.y;
        mirrorCamera.rotation.x*=-1;
        const objects=[...Object.values(estate),sea.pool,sea.ocean];
        const visible=objects.map(o=>o.visible);
        objects.forEach(o=>o.visible=false);
        renderer.setRenderTarget(seaMirror);renderer.render(scene,mirrorCamera);
        renderer.setRenderTarget(null);
        objects.forEach((o,i)=>o.visible=visible[i]);
      }
      coast.update(distance);
      renderer.render(scene,camera);
      dirty=false;
      if(inspect)canvas.dataset.frame=JSON.stringify({
        p,target,distance,y:camera.position.y,time:uniforms.clock.value,quality,
        memory:{...renderer.info.memory},calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
        fov:camera.fov,projection:camera.projectionMatrix.elements,view:camera.matrixWorldInverse.elements
      });
    }
    // Exact critically damped response to a step, with no per-frame easing constants.
    function tick(now) {
      frame=0;
      if(document.hidden)return;
      const dt=previous?Math.min(.1,(now-previous)/1000):0;
      previous=now;
      if(!paused)uniforms.clock.value+=dt;
      if(target!==progress){
        const w=5.4,delta=progress-target,b=velocity+w*delta,e=Math.exp(-w*dt);
        velocity=(velocity-w*b*dt)*e;
        const next=target+(delta+b*dt)*e;
        progress=reduce.matches||Math.abs(next-target)<.000012||(target-next)*delta>0
          ?target:T.MathUtils.clamp(next,0,1);
        if(progress===target)velocity=0;
        dirty=true;
      }
      if(dt>0 && !paused){
        elapsed+=dt;if(dt>.029)slow+=dt;
        if(elapsed>2.4){
          if(slow>1.45&&quality>.68){quality=Math.max(.68,quality*.82);resize()}
          elapsed=slow=0;
        }
      }
      if(dirty||!paused)draw(progress);
      if(!paused||target!==progress)wake();else previous=0;
    }
    function wake(){ if(!failed&&!frame&&!document.hidden)frame=requestAnimationFrame(tick) }
    function setGoal(value) {
      if((value-progress)*velocity<0)velocity=0;
      target=value;wake();
    }
    function setPaused(value) {
      paused=value;
      pause.classList.toggle('paused',value);
      pause.title=value?'Play waves and clouds':'Pause waves and clouds';
      pause.setAttribute('aria-label',pause.title);
      dirty=true;wake();
    }
    gsap.registerPlugin(ScrollTrigger);
    trigger=ScrollTrigger.create({trigger:main,start:'top top',end:'bottom bottom',
      onUpdate:self=>setGoal(self.progress),onRefresh:self=>setGoal(self.progress)});
    function jump(i){window.scrollTo(0,Math.round(stops[i]*trigger.end))}
    buttons.forEach((b,i)=>b.addEventListener('click',()=>jump(i)));
    start.addEventListener('click',()=>{jump(1);buttons[1].focus({preventScroll:true})});
    pause.addEventListener('click',()=>setPaused(!paused));
    reduce.addEventListener('change',()=>setPaused(reduce.matches));
    document.addEventListener('visibilitychange',()=>{
      previous=0;
      if(document.hidden){cancelAnimationFrame(frame);frame=0}else{dirty=true;wake()}
    });
    addEventListener('resize',resize);
    setPaused(paused);resize();
    // Cache the room shadows even if the browser restored a position over the sea.
    draw(0);
    if(target){progress=target;dirty=true;draw(progress)}
  }catch(error){console.error(error);still()}
})();
