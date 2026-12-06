import * as T from 'three';

export function createWaterWalk(canvas: HTMLCanvasElement, images: string[], getPosition: () => number, onChoose: (index: number) => void) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0xaab2a1, .025);
  const camera = new T.PerspectiveCamera(56, 1, .08, 95);
  const palettes = [0xbcb8a6,0xc9bca9,0xaebbc2,0xc9c9ae,0xb5a1a1,0x888d9f,0x697789,0xd0c8b9].map(c => new T.Color(c));
  const sky = new T.Color();
  const atmosphere = new T.Mesh(new T.SphereGeometry(85,32,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{tint:{value:sky}},
    vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 tint;varying vec3 dir;
    float noise(vec2 p){return sin(p.x+sin(p.y*.85))*cos(p.y*.53+sin(p.x*.43));}
    void main(){vec3 d=normalize(dir);float h=max(.0,d.y);vec2 uv=d.xz/(h+.14);float clouds=noise(uv*1.6)*.5+noise(uv*3.7)*.28+noise(uv*8.)*.13;
    vec3 col=mix(tint*1.2,vec3(.30,.46,.58),smoothstep(.01,.68,h));col=mix(col,tint*1.38,smoothstep(-.12,.51,clouds)*smoothstep(.0,.24,h)*.7);
    float sun=max(dot(d,normalize(vec3(-.28,.14,-1.))),0.);col+=vec3(.38,.23,.09)*pow(sun,40.)+vec3(.9,.64,.37)*pow(sun,2200.);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
    }`
  }));
  scene.add(atmosphere);
  const water = new T.ShaderMaterial({
    uniforms:{time:{value:0},sky:{value:sky}},
    vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader:`varying vec3 w;uniform float time;uniform vec3 sky;
    void main(){vec2 p=w.xz;float d=distance(cameraPosition,w);float v=sin(p.y*12.+sin(p.x*1.7+time*.25)*2.+time*.7)+.45*sin(p.y*24.+p.x*2.2-time);
    float fleck=smoothstep(.65,1.42,v)*exp(-abs(p.x+2.+sin(p.y*.14))*.65);
    vec3 base=mix(vec3(.10,.20,.19),sky*.76,clamp(d/49.,0.,1.));
    gl_FragColor=vec4(mix(base,sky+.12, fleck*.55)+.025*v*exp(-d*.025),1.);
    #include <colorspace_fragment>
    }`
  });
  const floor = new T.Mesh(new T.PlaneGeometry(220,260),water);
  floor.rotation.x=-Math.PI/2; floor.position.z=-42; scene.add(floor);
  const loader=new T.TextureLoader(), textures:T.Texture[]=[], targets:T.Mesh[]=[];
  const basic=(color:number)=>new T.MeshBasicMaterial({color});
  const brass=basic(0x98764b), lip=basic(0xd2b783);
  const wallZ=-images.length*8-6;
  images.forEach((src,i)=>{
    const texture=loader.load(src); texture.colorSpace=T.SRGBColorSpace; textures.push(texture);
    const side=i%2 ? 1 : -1;
    const group=new T.Group();group.position.set(side*2.2,1.8,-i*8-5);group.rotation.y=-side*.27;
    const mount=new T.Mesh(new T.BoxGeometry(3.9,2.65,.16),brass);
    const trim=new T.Mesh(new T.BoxGeometry(3.8,2.55,.17),lip);
    const art=new T.Mesh(new T.PlaneGeometry(3.68,2.43),new T.MeshBasicMaterial({map:texture}));
    art.position.z=.092;art.userData.index=i;targets.push(art);group.add(mount,trim,art);scene.add(group);
    const reflected=new T.Mesh(art.geometry,new T.MeshBasicMaterial({map:texture,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide}));
    reflected.rotation.x=-Math.PI/2;reflected.scale.y=1.8;reflected.position.set(group.position.x,.012,group.position.z+2.5);scene.add(reflected);
    const panel=new T.Mesh(new T.PlaneGeometry(5.7,3),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
    const a=Math.PI*2*i/images.length;panel.position.set(Math.sin(a)*7,2,wallZ-5-Math.cos(a)*5);panel.lookAt(0,2,wallZ-5);scene.add(panel);
  });
  const room=new T.Mesh(new T.CylinderGeometry(8.2,8.2,4.8,72,1,true),new T.MeshBasicMaterial({color:0xe3ddcb,side:T.BackSide}));
  room.scale.z=.77;room.position.set(0,2.3,wallZ-5);scene.add(room);
  let lookX=0, lookY=0;
  const move=(e:PointerEvent)=>{lookX=e.clientX/innerWidth*2-1;lookY=e.clientY/innerHeight*2-1};
  const pick=(e:MouseEvent)=>{const bounds=canvas.getBoundingClientRect();const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-bounds.left)/bounds.width*2-1,1-(e.clientY-bounds.top)/bounds.height*2),camera);const hit=ray.intersectObjects(targets)[0];if(hit)onChoose(hit.object.userData.index)};
  canvas.addEventListener('pointermove',move);canvas.addEventListener('click',pick);
  const resize=new ResizeObserver(()=>{const {width,height}=canvas.getBoundingClientRect();renderer.setSize(width,height,false);camera.aspect=width/Math.max(1,height);camera.updateProjectionMatrix()});resize.observe(canvas);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setAnimationLoop((t)=>{
    const p=getPosition(),step=Math.min(7,Math.floor(p)),fraction=p-step;
    sky.copy(palettes[step]).lerp(palettes[Math.min(7,step+1)],fraction);scene.background=sky;scene.fog!.color.copy(sky);
    const last=Math.max(0,p-6), arrive=Math.max(0,p-7);
    camera.position.set(.28*Math.sin(p*Math.PI)+lookX*.11,1.55+(reduced?0:.025*Math.sin(p*11)),1.4-p*8-last*1.9);
    const angle=arrive*2.5+lookX*.08;
    camera.lookAt(camera.position.x+Math.sin(angle)*4,1.55-lookY*.13,camera.position.z-Math.cos(angle)*4);
    atmosphere.position.copy(camera.position);water.uniforms.time.value=reduced?0:t*.001;renderer.render(scene,camera);
  });
  return ()=>{renderer.setAnimationLoop(null);resize.disconnect();canvas.removeEventListener('pointermove',move);canvas.removeEventListener('click',pick);scene.traverse(obj=>{if(obj instanceof T.Mesh){obj.geometry.dispose();for(const m of [obj.material].flat())m.dispose()}});textures.forEach(t=>t.dispose());renderer.dispose()};
}
