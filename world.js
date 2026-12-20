import * as T from "./vendor/three/build/three.module.js";
export function start(state) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  document.querySelector("#scene").append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 0.1, 130);
  function size() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  }
  size();
  addEventListener("resize", size);
  const sun = new T.DirectionalLight(0xffe2ae, 2.4);
  sun.position.set(-6, 11, 6);
  scene.add(sun, new T.HemisphereLight(0xffe7c9, 0x896678, 1.5));
  const group = (p = scene) => {
    const g = new T.Group();
    p.add(g);
    return g;
  };
  const air = group(),
    temple = group(),
    court = group(),
    lamp = group(),
    finale = group();
  const box = new T.BoxGeometry(),
    sphere = new T.SphereGeometry(1, 14, 10),
    cylinder = new T.CylinderGeometry(1, 1, 1, 24);
  const materials = new Map();
  function mesh(p, geo, c, x, y, z, w, h, d) {
    if (!materials.has(c))
      materials.set(
        c,
        typeof c === "object"
          ? c
          : new T.MeshStandardMaterial({
              color: c,
              metalness: c === gold ? 0.55 : 0.12,
              roughness: 0.5,
            }),
      );
    const m = new T.Mesh(geo, materials.get(c));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    p.add(m);
    return m;
  }
  const gold = 0xe4a34b,
    stone = 0x543934,
    plain = (c) => new T.MeshBasicMaterial({ color: c });
  const glow = document.createElement("canvas");
  glow.width = glow.height = 128;
  const ctx = glow.getContext("2d"),
    fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "#ffefb0");
  fade.addColorStop(0.23, "#ffb44777");
  fade.addColorStop(1, "#ff8c0000");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const halo = new T.SpriteMaterial({
    map: new T.CanvasTexture(glow),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  function shine(p, x, y, z, s) {
    let a = new T.Sprite(halo);
    a.position.set(x, y, z);
    a.scale.setScalar(s);
    p.add(a);
  }
  const lit = plain(0xfff4bf);
  // Rounded rice-paper envelopes. Fold lines and the warm pool from the
  // burner are evaluated on the curved paper, independently of the sky.
  const clock = { value: 0 };
  const paper = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { clock },
    vertexShader: `
      varying vec2 v;
      varying float edge,phase;
      void main(){
        v=uv;
        phase=float(gl_InstanceID)*7.31;
        vec3 q=position;
        q.xz*=1.+.008*sin(uv.x*75.398+2.*uv.y)+.004*cos(uv.x*150.796);
        vec4 eye=modelViewMatrix*instanceMatrix*vec4(q,1.);
        edge=abs(dot(normalize(mat3(modelViewMatrix*instanceMatrix)*normal),normalize(eye.xyz)));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      varying vec2 v;
      varying float edge,phase;
      uniform float clock;
      void main(){
        float h=v.y;
        float flicker=.014*sin(7.*clock+phase)+.01*sin(clock*11.2+phase);
        float seam=pow(abs(cos(v.x*37.699)),26.);
        float grain=fract(sin(dot(floor(v*vec2(560.,220.)),vec2(12.99,78.23)))*43758.54)-.5;
        float radiance=clamp(.91-h+.2*edge+flicker+.045*sin(6.283*v.x+phase),0.,1.);
        vec3 c=mix(vec3(.60,.23,.075),vec3(1.,.65,.22),smoothstep(.0,.65,radiance));
        c=mix(c,vec3(1.,.986,.77),smoothstep(.51,.99,radiance));
        c+=.026*grain-.045*seam+.022*sin(75.398*v.x+h*3.);
        if(!gl_FrontFacing)c=vec3(1.,.91,.56);
        gl_FragColor=vec4(c,1.);
      }`,
  });
  const shape = new T.LatheGeometry(
    [
      [0.265, -0.45],
      [0.278, -0.39],
      [0.31, -0.28],
      [0.347, -0.16],
      [0.37, 0],
      [0.385, 0.16],
      [0.386, 0.32],
      [0.36, 0.405],
      [0.28, 0.448],
      [0.001, 0.46],
    ].map((a) => new T.Vector2(...a)),
    48,
  );
  const fleet = [
    [0.075, 0.29, 0.119],
    [0.91, 0.69, 0.134],
    [0.815, 0.15, 0.088],
    [0.19, 0.81, 0.098],
    [0.32, 0.12, 0.063],
    [0.65, 0.84, 0.06],
    [0.945, 0.37, 0.053],
    [0.16, 0.08, 0.052],
    [0.76, 0.72, 0.046],
    [0.285, 0.65, 0.036],
    [0.52, 0.2, 0.036],
    [0.045, 0.62, 0.046],
    [0.56, 0.94, 0.052],
    [0.65, 0.04, 0.043],
    [0.208, 0.36, 0.035],
    [0.86, 0.9, 0.036],
    ...Array.from({ length: 22 }, (_, i) => [
      (i * 0.618 + 0.12) % 1,
      (i * 0.373 + 0.42) % 1,
      0.011 + 0.018 * ((i * 0.711) % 1),
    ]),
  ];
  function instances(geometry, mat) {
    const m = new T.InstancedMesh(geometry, mat, fleet.length);
    m.frustumCulled = false;
    air.add(m);
    return m;
  }
  const envelopes = instances(shape, paper);
  const hoop = instances(
    new T.TorusGeometry(0.266, 0.009, 6, 36)
      .rotateX(Math.PI / 2)
      .translate(0, -0.45, 0),
    plain(0xa85d22),
  );
  const burner = instances(
    new T.SphereGeometry(0.071, 10, 8)
      .scale(1, 1.65, 1)
      .translate(0, -0.403, 0),
    plain(0xfffce0),
  );
  const bloom = instances(
    new T.PlaneGeometry(2.55, 2.55),
    new T.MeshBasicMaterial({
      map: halo.map,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.74,
    }),
  );
  const balloon = new T.Object3D();
  const sparksGeo = new T.BufferGeometry();
  sparksGeo.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 540 }, () => Math.random() - 0.5),
      3,
    ),
  );
  const sparks = new T.Points(
    sparksGeo,
    new T.ShaderMaterial({
      uniforms: { clock, fadeOut: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float clock;
      varying float strength;
      void main(){
        vec3 a=position;
        float phase=a.z*130.;
        a.x+=.016*sin(phase+clock*.35);
        a.y=fract(a.y+.5+clock*(.013+.01*a.z))-.5;
        gl_Position=vec4(a.xy*2.,.98,1.);
        strength=.42+.32*sin(phase+clock*1.34);
        gl_PointSize=2.5+6.*(a.z+.5);
      }`,
      fragmentShader: `
      uniform float fadeOut;
      varying float strength;
      void main(){
        float f=max(0.,1.-length(gl_PointCoord-.5)*2.);
        gl_FragColor=vec4(1.,.77,.43,strength*f*f*fadeOut);
      }`,
    }),
  );
  sparks.frustumCulled = false;
  air.add(sparks);
  function floatLanterns(p, t) {
    clock.value = t;
    sparks.material.uniforms.fadeOut.value = 1 - ramp(p, 0, 0.94);
    const aspect = camera.aspect;
    fleet.forEach(([x, y, height], i) => {
      const speed = 0.012 + height * 0.158;
      const v = ((1.16 - y + t * speed) % 1.32) - 0.66;
      const u =
        x -
        0.5 +
        0.014 * Math.sin(i * 2 + t * 0.34) +
        0.009 * Math.sin(i + t * 0.58);
      const depth = 6 + (0.136 - height) * 147;
      const span = depth * 2 * Math.tan((Math.PI * camera.fov) / 360);
      const retreat = 1 - ramp(p, 0.16, i % 5 === 0 ? 1.55 : 0.98);
      const clearance =
        1 -
        0.86 *
          (1 - ramp(Math.abs(u), 0.28, 0.43)) *
          (1 - ramp(Math.abs(v), 0.1, 0.32));
      const scale =
        span * height * retreat * clearance * Math.min(1, Math.sqrt(aspect));
      balloon.position.set(
        u * span * aspect,
        pose.y + span * (v + p * 0.62),
        10 - depth,
      );
      balloon.scale.setScalar(scale);
      balloon.rotation.set(
        -0.46 + 0.075 * Math.sin(t + i),
        i + 0.11 * t,
        0.15 * Math.sin(i + t * 0.52) + 0.09 * Math.cos(i * 4),
      );
      balloon.updateMatrix();
      for (const part of [envelopes, hoop, burner])
        part.setMatrixAt(i, balloon.matrix);
      balloon.position.y -= scale * 0.31;
      balloon.position.z += scale * 0.38;
      balloon.rotation.set(0, 0, 0);
      balloon.scale.multiplyScalar(1 + 0.03 * Math.sin(i + t * 7));
      balloon.updateMatrix();
      bloom.setMatrixAt(i, balloon.matrix);
    });
    for (const part of [envelopes, hoop, burner, bloom])
      part.instanceMatrix.needsUpdate = true;
  }

  // Batch the repeated stone and gilt details into one draw per material.
  function batch(g) {
    const sets = new Map();
    for (const m of [...g.children]) {
      if (!m.isMesh) continue;
      const key = m.geometry.uuid + m.material.uuid;
      if (!sets.has(key)) sets.set(key, []);
      sets.get(key).push(m);
      g.remove(m);
    }
    for (const list of sets.values()) {
      let m = new T.InstancedMesh(
        list[0].geometry,
        list[0].material,
        list.length,
      );
      list.forEach((a, i) => {
        a.updateMatrix();
        m.setMatrixAt(i, a.matrix);
      });
      g.add(m);
    }
  }
  const facade = new T.TextureLoader().load("screenshots/gopuram.webp", () => {
    dirty = true;
  });
  facade.colorSpace = T.SRGBColorSpace;
  const carvings = new T.MeshStandardMaterial({ map: facade, roughness: 0.9 });
  const colors = [0x43948b, 0x8a5374, 0xba654b, 0x527496, 0x85a882];
  mesh(temple, box, stone, 0, -0.16, 0, 10, 0.32, 6);
  mesh(temple, box, gold, 0, 0, 0, 10.1, 0.08, 6.1);
  for (let s of [-1, 1]) {
    mesh(temple, box, 0xb79670, s * 1.65, 1, 0, 2.1, 2, 2.6);
    for (let j = 0; j < 11; j++)
      mesh(
        temple,
        box,
        j % 2 ? 0x962c24 : 0xf3dab1,
        s * 4,
        0.48,
        j * 0.45 - 2.3,
        0.3,
        0.95,
        0.45,
      );
    for (let j = 0; j < 5; j++)
      mesh(
        temple,
        box,
        j % 2 ? 0x962c24 : 0xf3dab1,
        s * (2.75 + j * 0.28),
        0.48,
        2.35,
        0.28,
        0.95,
        0.3,
      );
  }
  mesh(temple, box, 0x211417, 0, 1, -1, 1.2, 2, 0.3);
  for (let i = 0; i < 10; i++) {
    let y = 2 + i * 0.61,
      w = 5.6 - i * 0.36,
      d = 3 - i * 0.16;
    mesh(temple, box, colors[i % 5], 0, y + 0.26, 0, w - 0.4, 0.6, d - 0.32);
    mesh(temple, box, 0x326569, 0, y, 0, w, 0.14, d);
    mesh(temple, box, gold, 0, y + 0.085, 0, w, 0.035, d);
    // Map a strip of the reference's carved facade onto each recessed tier.
    const face = new T.PlaneGeometry(w - 0.22, 0.49);
    const uv = face.attributes.uv;
    const half = 0.059 - i * 0.0032;
    for (let k = 0; k < 4; k++)
      uv.setXY(
        k,
        0.5 + (uv.getX(k) * 2 - 1) * half,
        0.324 + (i % 6) * 0.043 + uv.getY(k) * 0.042,
      );
    mesh(temple, face, carvings, 0, y + 0.36, d / 2 + 0.03, 1, 1, 1);
    for (let j = -7; j <= 7; j++) {
      let x = (j * (w - 0.55)) / 14;
      for (let s of [-1]) {
        mesh(
          temple,
          sphere,
          colors[(j + 10 + i) % 5],
          x,
          y + 0.28,
          s * (d / 2 - 0.12),
          0.12,
          0.21,
          0.13,
        );
        mesh(
          temple,
          sphere,
          gold,
          x,
          y + 0.49,
          s * (d / 2 - 0.12),
          0.08,
          0.09,
          0.08,
        );
      }
    }
  }
  mesh(temple, cylinder, 0xaa4d44, 0, 8.19, 0, 0.56, 2.65, 0.56).rotation.z =
    Math.PI / 2;
  for (let j = -4; j <= 4; j++)
    mesh(temple, sphere, gold, j * 0.3, 8.82, 0, 0.1, 0.26, 0.1);
  batch(temple);
  const floor = new T.GridHelper(80, 64, 0x786058, 0x554141);
  floor.position.y = -0.045;
  court.add(floor);
  mesh(court, box, 0x392b32, 0, -0.3, 0, 70, 0.5, 90);
  for (let i = -6; i <= 6; i++)
    for (let s of [-1, 1]) {
      let x = s * 6,
        z = i * 3.4;
      mesh(court, box, stone, x, 2.4, z, 0.75, 5, 0.75);
      for (let y of [0.2, 0.55, 3.95, 4.4, 4.8])
        mesh(court, box, 0x916047, x, y, z, 1.18, 0.25, 1.18);
      mesh(court, box, 0x573d34, x, 5, z, 3, 0.65, 3.41);
      mesh(court, sphere, lit, x * 0.91, 1.2, z, 0.06, 0.17, 0.06);
      shine(court, x * 0.91, 1.2, z, 0.95);
    }
  batch(court);
  const profile = [
    [0, 0],
    [0.88, 0.04],
    [0.86, 0.12],
    [0.4, 0.27],
    [0.14, 0.65],
    [0.1, 1.8],
    [0.33, 1.96],
    [0.14, 2.16],
    [0.85, 2.36],
    [0.95, 2.52],
    [0.13, 2.51],
    [0.24, 2.84],
    [0, 3.34],
  ];
  mesh(
    lamp,
    new T.LatheGeometry(
      profile.map((a) => new T.Vector2(...a)),
      40,
    ),
    gold,
    0,
    0,
    0,
    1,
    1,
    1,
  );
  const flames = Array.from({ length: 5 }, (_, i) => {
    let a = i * 1.257,
      p = group(lamp);
    p.position.set(0.88 * Math.sin(a), 2.68, 0.88 * Math.cos(a));
    mesh(p, sphere, lit, 0, 0, 0, 0.055, 0.17, 0.055);
    shine(p, 0, 0, 0, 0.96);
    return p;
  });
  const dots = new T.InstancedMesh(sphere, plain(0xffbd46), 1000),
    dummy = new T.Object3D();
  finale.add(dots);

  const garden = group();
  const plate = new T.TextureLoader().load(
    "screenshots/courtyard.webp",
    () => (dirty = true),
  );
  plate.colorSpace = T.SRGBColorSpace;
  plate.wrapS = T.MirroredRepeatWrapping;
  plate.repeat.set(3, 1);
  plate.offset.x = -1;
  const front = new T.MeshBasicMaterial({ map: plate, transparent: true });
  plate.repeat.y = 2;
  front.onBeforeCompile = (shader) => {
    shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n if(abs(vMapUv.x-.5)<.02025 && vMapUv.y>.105 && vMapUv.y<.243) discard; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.009,0.094,0.35),smoothstep(.81,1.,vMapUv.y));");
  };
  const wall = mesh(
    garden,
    new T.PlaneGeometry(80, 30),
    front,
    0,
    13.4,
    0,
    1,
    1,
    1,
  );
  // Project the paving on a horizontal plane so the camera can look down at the kolam.
  const ground = new T.ShaderMaterial({
    transparent: true,
    uniforms: { amount: { value: 1 } },
    vertexShader: `varying vec2 pos;void main(){pos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 pos;uniform float amount;
    float rand(vec2 q){return fract(sin(dot(q,vec2(43.2,61.7)))*4171.3);}
    float noise(vec2 p){vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);return mix(mix(rand(i),rand(i+vec2(1,0)),a.x),mix(rand(i+vec2(0,1)),rand(i+1.),a.x),a.y);}
    void main(){
      vec2 q=pos*vec2(.92,1.45);q.x+=.5*mod(floor(q.y),2.);
      vec2 edge=min(fract(q),1.-fract(q));
      float gap=smoothstep(.0,.012+fwidth(q.y),min(edge.x,edge.y));
      float grain=.055*noise(pos*6.)+.065*noise(pos*22.)+.042*noise(pos*130.);
      float tone=.78+grain+.12*rand(floor(q))-.16*(1.-gap);
      float gardenShade=smoothstep(1.3,2.7,abs(pos.x)+.45*noise(pos*3.));
      vec3 tint=mix(vec3(.72,.62,.54),vec3(.49,.34,.25),gardenShade);
      gl_FragColor=vec4(tint*tone,amount);
    }`,
  });
  const paving = mesh(
    garden,
    new T.PlaneGeometry(80, 36),
    ground,
    0,
    0,
    18,
    1,
    1,
    1,
  );
  paving.rotation.x = -Math.PI / 2;
  const powder=new T.CanvasTexture(state.flour);
  powder.colorSpace=T.SRGBColorSpace;
  powder.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const design=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:powder,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
  }));
  design.position.set(0,.004,3.6);
  design.rotation.x=-Math.PI/2;
  design.renderOrder=2;
  garden.add(design);
  const shrubMat = new T.MeshStandardMaterial({
    roughness: 0.86,
    transparent: true,
  });
  const leaves = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    shrubMat,
    4000,
  );
  const twig = new T.Object3D(),
    color = new T.Color();
  for (let i = 0; i < 4000; i++) {
    const side = i % 2 ? 1 : -1,
      row = Math.floor(i / 500);
    const a = i * 2.4,
      r = Math.sqrt(Math.random()),
      h = Math.sqrt(1 - r * r);
    const flower = i % 11 === 0;
    twig.position.set(
      side * (2.24 + 0.69 * r * Math.sin(a)),
      0.06 + h * 0.85 + Math.random() * 0.19,
      1.3 + row * 1.75 + 0.8 * r * Math.cos(a),
    );
    twig.rotation.set(Math.random() * 2, a, Math.random());
    twig.scale.set(0.06, 0.028, flower ? 0.06 : 0.14);
    twig.updateMatrix();
    leaves.setMatrixAt(i, twig.matrix);
    color.setHSL(
      flower ? 0.975 : 0.19 + Math.random() * 0.08,
      flower ? 0.72 : 0.51,
      flower ? 0.55 : 0.095 + 0.13 * h * Math.random(),
    );
    leaves.setColorAt(i, color);
  }
  garden.add(leaves);
  function arrival(p) {
    design.scale.setScalar(Math.min(2.4,3.08*camera.aspect));
    if(state.flourDirty){powder.needsUpdate=true;state.flourDirty=false}
    garden.visible = p > 0.19 && p < 3.4;
    if (!garden.visible) return;
    const reveal = ramp(p, 0.2, 0.76);
    front.opacity = ground.uniforms.amount.value = shrubMat.opacity = reveal;
    garden.position.y = -6 * (1 - reveal);
  }

  // A single world-space aisle continues through the opening in the gopuram.
  const aisle=group(), masonry=group(aisle);
  const atlas=new T.TextureLoader().load("screenshots/temple-stone.webp",()=>dirty=true);
  atlas.colorSpace=T.SRGBColorSpace;
  const relief=new T.MeshStandardMaterial({map:atlas,roughness:.83,color:0xa69487});
  const brass=new T.MeshStandardMaterial({color:0xb67a31,metalness:.48,roughness:.31});
  const blocks=[0,1,2,3].map(i=>{
    const geo=new T.BoxGeometry(),uv=geo.attributes.uv;
    for(let n=0;n<uv.count;n++)uv.setXY(n,(i%2)*.5+.005+uv.getX(n)*.49,(i<2?.5:0)+.005+uv.getY(n)*.49);
    return geo;
  });
  const build=(id,x,y,z,w,h,d,mat=relief,parent=masonry)=>mesh(parent,blocks[id],mat,x,y,z,w,h,d);
  const hinges=[];
  for(const side of [-1,1]){
    const hinge=group(aisle);
    hinge.position.set(side*.54,0,.045);hinges.push(hinge);
    for(let level=0;level<3;level++)build(3,-side*.27,.34+.68*level,0,.54,.68,.066,new T.MeshStandardMaterial({map:atlas}),hinge);
    // Deep stone jambs and gold mouldings.
    build(0,side*.69,1.03,.03,.29,2.06,.29);
    build(1,side*.575,1.02,-1.42,.11,2.04,2.84);
    build(1,side*.55,1.02,.15,.034,2.04,.052,brass);
    for(let j=0;j<4;j++)build(0,side*.51,1.03,-.36-.7*j,.03,1.7,.66);
    build(1,side*3.25,1.25,-2.91,5.44,2.5,.16);
  }
  build(2,0,2.19,.04,1.75,.31,.32);
  build(1,0,2.16,-1.45,1.3,.25,2.9);
  build(1,0,-.055,-1.5,1.28,.11,3.02);
  build(1,0,3.5,-2.91,12,2.95,.14);
  const fireMat=plain(0xffefaf);
  const flameGeo=new T.SphereGeometry(1,8,6);
  const lampGeo=new T.LatheGeometry([[0,0],[.23,0],[.21,.06],[.085,.12],[.032,.21],[.035,.59],[.104,.64],[.055,.71],[.21,.79],[.24,.85],[.02,.84],[0,.96]].map(a=>new T.Vector2(...a)),16);
  const amber=halo.clone();amber.opacity=.78;
  function diya(x,y,z,size){
    mesh(masonry,lampGeo,brass,x,y,z,size,size,size);
    for(const s of [-1,1])mesh(masonry,flameGeo,fireMat,x+s*size*.15,y+size*.94,z,size*.033,size*.105,size*.033);
    const glow=new T.Sprite(amber);
    glow.position.set(x,y+size*.94,z+.04);
    glow.scale.setScalar(size*1.22);aisle.add(glow);
  }
  const warm=new T.MeshBasicMaterial({color:0xffdb91});
  const floorMat=new T.MeshStandardMaterial({map:atlas,roughness:.32,color:0x80736a});
  for(let j=0;j<9;j++){
    const z=-4.6-3.2*j;
    for(let k=-1;k<2;k++){
      build(1,k*3.2,-.09,z,3.21,.18,3.21,floorMat);
      if(j<8)build(2,k*3.2,4.22,z,3.21,.22,3.21);
    }
    build(1,0,4,z+1.6,10,.3,.32);
    if(j<8){
    build(1,0,3.76,z,.026,.72,.026,brass);
    mesh(masonry,cylinder,brass,0,3.43,z,.21,.093,.21);
    mesh(masonry,flameGeo,warm,0,3.35,z,.123,.126,.123);
    shine(aisle,0,3.31,z,1.25);
    }
    for(const side of [-1,1]){
      const x=side*1.98;
      build(1,side*4.68,2,z,.28,4.1,3.23);
      build(0,side*4.51,1.2,z,.1,1.7,2.23);
      for(let slot=-2;slot<=2;slot++)build(1,side*4.5,2.94,z+slot*.195,.09,1.05,.092,warm);
      if(j===8)continue;
      build(1,x,2,z,.63,4,.63);
      for(let level=0;level<2;level++)build(0,x,1.36+level*1.17,z,.69,1.14,.69);
      for(const [y,w,h] of [[.13,1.02,.26],[.33,.92,.14],[.58,.79,.36],[.8,.87,.1],[2.96,.79,.13],[3.16,.95,.23],[3.42,1.11,.22],[3.68,1.39,.3]]){
        build(1,x,y,z,w,h,w);
      }
      for(const y of [.39,.81,2.98,3.51])build(1,x,y,z,.975,.034,.975,brass);
      diya(side*1.32,0,z+.2,.77);
      // Soft radial pools around each lamp on the stone.
      const pool=new T.Mesh(new T.PlaneGeometry(2.6,2.6),new T.MeshBasicMaterial({map:halo.map,color:0xfc8826,transparent:true,opacity:.57,blending:T.AdditiveBlending,depthWrite:false}));
      pool.position.set(side*1.32,.004,z+.2);pool.rotation.x=-Math.PI/2;aisle.add(pool);
    }
  }
  batch(masonry);
  const nearLight=new T.PointLight(0xffb764,0,8,1.5);
  const overhead=new T.PointLight(0xffdb96,0,11,1.55);
  scene.add(nearLight,overhead);
  // Shrine niche and a freestanding olai lectern.
  const darkWood=new T.MeshStandardMaterial({color:0x43180b,roughness:.45});
  const stoneBack=new T.MeshStandardMaterial({map:atlas,color:0x594336});
  build(1,0,2,-31.23,14,9,.28,stoneBack,aisle);
  build(1,0,3.25,-31,2.08,5.64,.14,new T.MeshStandardMaterial({color:0x110704,roughness:1}),aisle);
  for(const side of [-1,1]){
    build(0,.99*side,2,-30.95,.01,4,.32,relief,aisle);
    build(1,1.05*side,2.74,-30.95,.01,4.62,.035,brass,aisle);
  }
  for(const [y,w,h] of [[.53,1.47,1.06],[1.09,1.56,.07],[1.16,1.4,.09]]){
    build(1,0,y,-30.58,w,h,.74,y===1.09?brass:relief,aisle);
  }
  const icons=new T.TextureLoader().load("screenshots/shrine.png",()=>dirty=true);
  icons.colorSpace=T.SRGBColorSpace;
  mesh(aisle,new T.PlaneGeometry(1.24,.96),new T.MeshBasicMaterial({map:icons,transparent:true,alphaTest:.03}),0,1.66,-30.47,1,1,1);
  const altarLight=new T.PointLight(0xffad54,2.5,4);
  altarLight.position.set(0,2.33,-29.74);aisle.add(altarLight);
  const pedestal=new T.LatheGeometry([[0,0],[.31,0],[.31,.04],[.19,.07],[.12,.13],[.047,.31],[.06,.55],[.12,.61],[.07,.67],[.086,.81],[.28,.96],[0,.96]].map(a=>new T.Vector2(...a)),32);
  mesh(aisle,pedestal,brass,0,0,-29.1,.87,.92,.87);
  const footLight=new T.PointLight(0xff963c,0,3);
  footLight.position.set(0,.65,-29.69);aisle.add(footLight);
  const book=group(aisle);
  book.position.set(0,1.04,-29.1);
  book.rotation.x=-.46;
  const edge=(x,y,z,w,h,d,mat)=>build(1,x,y,z,w,h,d,mat,book);
  edge(0,0,0,1.8,.45,.085,darkWood);
  edge(0,-.2,.067,1.81,.07,.112,darkWood);
  edge(0,-.161,.113,1.8,.008,.009,brass);
  for(const s of [-1,1]){
    edge(.865*s,0,.054,.079,.46,.058,darkWood);
    edge(.82*s,0,.064,.009,.44,.022,brass);
  }
  // Fibre lines run along the leaf, interrupted by two binding holes.
  const page=document.createElement("canvas");
  page.width=1536;page.height=276;
  const leafCtx=page.getContext("2d");
  const leafShade=leafCtx.createLinearGradient(0,0,1536,0);
  for(const [n,c] of [[0,"#975324"],[.11,"#deb16a"],[.55,"#ffdc90"],[.89,"#e6ae60"],[1,"#9a5327"]])leafShade.addColorStop(n,c);
  leafCtx.fillStyle=leafShade;leafCtx.fillRect(0,0,1536,276);
  for(let i=0;i<4200;i++){
    leafCtx.fillStyle=i%2?"#74330912":"#fff3c117";
    leafCtx.fillRect(i*971%1536,i*137.51%276,13+i%208,1);
  }
  leafCtx.strokeStyle="#894b20";leafCtx.lineWidth=3;
  leafCtx.strokeRect(10,10,1516,256);leafCtx.strokeRect(17,17,1502,242);
  for(const x of [118,1418]){
    leafCtx.fillStyle="#301003";leafCtx.beginPath();leafCtx.arc(x,138,14,0,Math.PI*2);leafCtx.fill();
    leafCtx.beginPath();leafCtx.arc(x,138,21,0,Math.PI*2);leafCtx.stroke();
  }
  const leafMap=new T.CanvasTexture(page);
  leafMap.colorSpace=T.SRGBColorSpace;
  const leafFace=mesh(book,new T.PlaneGeometry(1.6,.29),new T.MeshBasicMaterial({map:leafMap}),0,.045,.061,1,1,1);
  const ink=document.createElement("canvas");ink.width=1536;ink.height=276;
  const olaiPen=ink.getContext("2d");
  olaiPen.fillStyle="#411709";olaiPen.textAlign="center";
  olaiPen.font="italic 44px Georgia";olaiPen.fillText("With the blessings of our families",768,69);
  olaiPen.font="74px Georgia";olaiPen.fillText("Laxman & Harika",768,154);
  olaiPen.font="40px Georgia";olaiPen.fillText("11 February 2027   ·   7:30 am   ·   Madurai",768,220);
  const inkMap=new T.CanvasTexture(ink);
  inkMap.colorSpace=T.SRGBColorSpace;
  const lettering=mesh(book,new T.PlaneGeometry(1.6,.29),new T.MeshBasicMaterial({map:inkMap,transparent:true}),0,.045,.063,1,1,1);
  let revealStart=null,revealing=false;
  function revealOlai(u,t){
    if(u<.93)revealStart=null;
    else if(revealStart===null)revealStart=t;
    const elapsed=state.reduce?2:revealStart===null?0:t-revealStart;
    revealing=elapsed<1.6 && u>=.93 && u<1.35;
    const h=ramp(elapsed,0,.58);
    leafFace.visible=h>0;
    leafFace.scale.y=h;leafMap.repeat.y=h;leafMap.offset.y=1-h;
    leafFace.position.y=.045-.145*(1-h);
    const w=ramp(elapsed,.5,1.6);
    lettering.visible=w>0;lettering.scale.x=w;lettering.position.x=.8*(w-1);inkMap.repeat.x=w;
  }
  const hemi=scene.children.find(o=>o.isHemisphereLight);
  function enterTemple(p,t){
    const u=p-3;
    aisle.visible=p>.95&&p<5.8;
    const inside=aisle.visible?ramp(u,.2,.405):0;
    sun.intensity=2.4-2.15*inside;
    hemi.intensity=1.5-1.04*inside;
    nearLight.intensity=aisle.visible?6.2*ramp(u,.02,.21):0;
    overhead.intensity=aisle.visible?9*inside:0;
    if(!aisle.visible)return;
    aisle.position.y=garden.position.y;
    const turn=ramp(u,.16,.316);
    hinges[0].rotation.y=turn*1.56;hinges[1].rotation.y=-turn*1.56;
    if(u<0)return;
    const rise=ramp(u,0,.175);
    const through=ramp(u,.16,.415);
    const walk=ramp(u,.343,1);
    const tilt=ramp(u,1,2), approach=ramp(u,.75,1);
    revealOlai(u,t);
    footLight.intensity=4.5*approach*(1-tilt);
    const distance=T.MathUtils.lerp(Math.max(2.36,2.21/camera.aspect),Math.max(1.6,1.34/camera.aspect),tilt);
    const z=4.9-2.57*rise-5.4*through-(26.03-distance)*walk+(.26*Math.sin(tilt*Math.PI));
    const y=3.9-2.88*rise+.52*ramp(u,.37,.54)-.08*approach+1.04*tilt;
    const sway=state.reduce?0:Math.sin(walk*15)*.09*Math.sin(walk*Math.PI);
    camera.position.set(sway,y,z);
    camera.lookAt(0,T.MathUtils.lerp(0,y,rise),z-1.3-6*rise);
    if(approach>0){
      const target=1.02+(1.72+Math.max(0,distance-1.6)*.22)*tilt;
      camera.lookAt(0,y+(target-y)*approach,z-distance);
      nearLight.intensity*=1-.72*approach;
      overhead.intensity*=1-.66*approach;
    }
    nearLight.position.set(.23,y+.21,z+.42);
    overhead.position.set(-.46,3,z-3.25);
    amber.opacity=.74+.09*Math.sin(5.2*t);
  }


  const yard=group();
  const backdrop=plate.clone();
  backdrop.wrapT=T.MirroredRepeatWrapping;backdrop.repeat.set(3,1.4);backdrop.offset.set(-1,0);
  const skyWall=mesh(yard,new T.PlaneGeometry(112,29.4),new T.MeshBasicMaterial({map:backdrop}),0,12.44,-22,1,1,1);
  const slabs=ground.clone();
  slabs.uniforms.amount.value=1;
  slabs.fragmentShader=slabs.fragmentShader.replace("1.3,2.7","6.2,8.2").replace(".72,.62,.54",".83,.76,.68");
  const base=mesh(yard,new T.PlaneGeometry(90,44),slabs,0,-.014,0,1,1,1);
  base.rotation.x=-Math.PI/2;
  const arcade=group(yard);
  const granite=new T.MeshStandardMaterial({map:atlas,color:0x766b62});
  for(const side of [-1,1]){
    for(let n=0;n<13;n++){
      const z=-20.4+3.2*n,x=side*7.7;
      build(0,x,1.49,z,.58,2.98,.58,granite,arcade);
      for(const [y,h,w] of [[.19,.38,.95],[.48,.18,.77],[2.64,.18,.79],[2.93,.36,1.04]])
        build(1,x,y,z,w,h,w,granite,arcade);
      build(1,x+side*1.45,3.32,z,4.3,.54,3.21,0xf9e5ca,arcade);
      build(1,x+side*1.45,3.64,z,4.4,.09,3.21,0x763f28,arcade);
      build(1,x+side*3.42,1.5,z,.35,3,3.21,granite,arcade);
    }
  }
  batch(arcade);
  const lampDesign=design.clone();
  lampDesign.position.set(0,.008,0);lampDesign.scale.setScalar(4.1);yard.add(lampDesign);
  function courtyardView(p){
    arcade.scale.x=1;
    yard.visible=p>=5.79&&p<10;
    if(!yard.visible)return;
    const progress=T.MathUtils.clamp((p-6)/.74,0,1);
    const forward=ramp(p,6.74,7);
    const drift=(progress-.5)*Math.min(6,4*camera.aspect)*(1-forward);
    const approach=ramp(p,5.79,6);
    const z=16-2*approach-1.1*Math.sin(progress*Math.PI)-5*forward;
    const y=2.45+.85*forward;
    camera.position.set(drift,y,z);
    camera.lookAt(drift*.38,2.97-.97*forward,0);
    lampDesign.visible=forward>.12&&p<8.25;
    lampDesign.position.z=5*ramp(p,7,8);
    skyWall.material.color.setRGB(1-.26*forward,1-.43*forward,1-.48*forward);
    if(p>7){
      const blendOut=ramp(p,7,8);
      camera.position.lerp(new T.Vector3(pose.x,pose.y,pose.z),blendOut);
      camera.lookAt(0,2,0);
    }
  }

  // The camera rises above the lamp, then descends beside the model.
  const twilight={value:0}, night={value:0};
  skyWall.material.onBeforeCompile=shader=>{
    shader.uniforms.twilight=twilight;shader.uniforms.night=night;
    shader.fragmentShader="uniform float twilight,night;\n"+shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
      vec3 c=diffuseColor.rgb;
      float sky=smoothstep(.07,.33,c.b-c.r)*smoothstep(.13,.56,c.b);
      vec3 sunset=mix(vec3(1.,.32,.105),vec3(.19,.047,.145),smoothstep(.33,.78,vMapUv.y));
      vec3 dusk=mix(c*.135,sunset,sky);
      diffuseColor.rgb=mix(c,dusk,twilight)*mix(vec3(1.),vec3(.018,.027,.095),night);`);
  };
  slabs.uniforms.twilight=twilight;slabs.uniforms.night=night;
  slabs.fragmentShader="uniform float twilight,night;\n"+slabs.fragmentShader.replace("gl_FragColor=vec4(tint*tone,amount);",`
    float pool=exp(-.4*pow(abs(abs(pos.x)-6.4),2.)-1.1*pow(abs(mod(pos.y,3.2)-1.6),2.));
    float glow=exp(-.055*dot(pos,pos));
    vec3 evening=tint*tone*(.25+.33*glow)+vec3(.44,.21,.07)*pool;
    gl_FragColor=vec4(mix(tint*tone,evening,twilight),amount);`);
  const votives=group(yard);
  for(let j=0;j<10;j++)for(const s of [-1,1]){
    const z=-17.6+j*3.2;
    mesh(votives,cylinder,brass,s*6.67,.52,z,.038,1.04,.038);
    mesh(votives,cylinder,brass,s*6.67,1,z,.14,.084,.14);
    mesh(votives,sphere,fireMat,s*6.67,1.13,z,.046,.13,.046);
    shine(votives,s*6.67,1.15,z,.95);
  }
  const stand=group(),model=group(stand);
  model.add(temple);
  temple.scale.set(.39,.65,.42);
  temple.position.set(-2.1,.39,.12);
  for(const [r,y,h,c] of [[3.4,.13,.26,0x211713],[3.35,.28,.045,warm],[3.28,.35,.1,0x261914],[1.83,.57,.41,brass]]){
    mesh(stand,cylinder,c,0,y,0,r,h,r);
  }
  model.position.y=.84;
  mesh(model,box,brass,0,0,0,8.25,.26,5.65);
  mesh(model,box,0xc0996c,0,.18,0,8,.21,5.4);
  for(let side of [-1,1]){
    for(let j=0;j<23;j++)mesh(model,box,j%2?0x963329:0xffe0ab,(j-11)*.34,.54,side*2.54,.345,.52,.16);
    for(let j=0;j<15;j++)mesh(model,box,j%2?0x963329:0xffe0ab,side*3.84,.54,(j-7)*.34,.16,.52,.345);
    mesh(model,box,brass,0,.83,side*2.54,7.93,.08,.22);
    mesh(model,box,brass,side*3.84,.83,0,.22,.08,5.13);
    for(let k=0;k<4;k++)mesh(model,cylinder,brass,.48+k*.88,1,side*1.02,.088,1.55,.088);
  }
  mesh(model,box,0x944329,1.8,1.8,0,3.4,.2,2.6);
  mesh(model,box,brass,1.8,1.98,0,3.56,.16,2.73);
  mesh(model,box,0xeebc7e,1.8,2.1,0,3.16,.13,2.34);
  mesh(model,sphere,plain(0xf8464e),1.8,2.64,0,.196,.196,.196);
  mesh(model,cylinder,brass,1.8,2.4,0,.026,.49,.026);
  mesh(model,box,0x4b8080,1.92,.31,1.87,2.22,.075,.81);
  const spot=new T.PointLight(0xffdbab,45,14,1.5);
  spot.position.set(2,7,4);stand.add(spot);
  function eveningView(p){
    const a=ramp(p,7,8),b=ramp(p,8.05,9);
    twilight.value=a;night.value=b;
    votives.visible=a>.25;
    arcade.position.z=-22*b;
    votives.position.z=-22*b;
    skyWall.scale.setScalar(1-.18*a);
    skyWall.position.y=12.44*(1-.18*a);
    stand.visible=p>8.06&&p<10;
    if(p<=7||p>=10)return;
    sun.intensity=2.4-2.12*a;
    hemi.intensity=1.5-1.1*a;
    const small=innerWidth<=760;
    const scale=small?Math.min(.68,camera.aspect*1.32):Math.min(1,camera.aspect*.69);
    model.rotation.y=state.angle;
    stand.scale.setScalar(scale);
    stand.position.set(small?0:-camera.aspect*3.3,-7*(1-b),0);
    const close=ramp(p,9,10);
    camera.position.set(0,3.3+2.1*a+4.4*b+4*close,9+4*a+3*b-8*close);
    camera.lookAt(0,2+1.25*a-.45*b+(small?-4.45:0)*b-2*close,0);
  }


  // A single courtyard runs from the reply station to the far edge of the tank.
  const pool=group(finale), graniteNight=new T.MeshStandardMaterial({map:atlas,color:0x57485a});
  const poolBlock=(x,y,z,w,h,d,m=graniteNight)=>build(1,x,y,z,w,h,d,m,pool);
  const waterTime={value:0};
  const water=new T.ShaderMaterial({
    uniforms:{waterTime},
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float waterTime;
    void main(){
      float t=waterTime;
      float ripple=sin(st.y*395.+sin(53.*st.x+t)*3.+t*2.)*.5+sin(173.*st.y+11.*st.x-t)*.5;
      float dx=abs(st.x-.5+.016*ripple);
      float path=exp(-dx*19.)*smoothstep(.39,.8,st.y);
      vec3 c=mix(vec3(.026,.081,.14),vec3(.065,.23,.26),st.y)+ripple*.011;
      c+=vec3(1.,.62,.28)*path*(.16+.4*pow(max(0.,ripple),3.));
      gl_FragColor=vec4(c,1.);
    }`
  });
  mesh(finale,new T.PlaneGeometry(18,15),water,0,0,0,1,1,1).rotation.x=-Math.PI/2;
  for(let k=0;k<5;k++)for(const s of [-1,1]){
    const h=.16+k*.16;
    poolBlock(0,h/2,s*(7.8+k*.6),24,h,.61);
    poolBlock(s*(9.3+k*.6),h/2,0,.61,h,15+k*1.2);
  }
  poolBlock(0,.38,18,65,.8,15);
  poolBlock(0,.38,-17,65,.8,13);
  for(const s of [-1,1])poolBlock(s*21,.38,0,18,.8,23);
  const shrineStone=new T.MeshStandardMaterial({map:atlas,color:0xe4c191});
  poolBlock(0,.48,0,4.8,.96,4,0x64321d);
  for(let j=0;j<3;j++)poolBlock(0,1+j*.14,0,5.2-.22*j,.15,4.45-.18*j,shrineStone);
  poolBlock(0,3.01,-1.49,4.4,3.45,.23,darkWood);
  for(const s of [-1,1]){
    for(const z of [-1.42,1.34]){
      build(0,1.85*s,3.07,z,.36,3.46,.36,shrineStone,pool);
      for(const [h,w] of [[1.46,.6],[1.65,.49],[4.34,.49],[4.55,.68]])
        poolBlock(s*1.85,h,z,w,.2,w,shrineStone);
    }
    for(let j=0;j<8;j++)poolBlock(s*1.85,3,-1.14+j*.29,.085,3.2,.088,brass);
    mesh(pool,lampGeo,brass,s*1.22,1.34,-.65,.7,.7,.7);
    mesh(pool,sphere,lit,s*1.22,2.04,-.65,.032,.12,.032);
    shine(finale,s*1.22,2.09,-.65,.94);
    const source=new T.PointLight(0xffa449,3.5,4);
    source.position.set(s*1.22,2.14,-.25);finale.add(source);
  }
  for(const [y,w,d] of [[4.76,4.95,4.1],[4.99,5.34,4.36],[5.24,5.6,4.55]])
    poolBlock(0,y,0,w,.24,d,shrineStone);
  mesh(pool,sphere,brass,0,5.31,0,1.3,.48,1.2);
  mesh(pool,sphere,brass,0,5.86,0,.14,.29,.14);
  const portrait=new T.TextureLoader().load("screenshots/garlands.jpg",()=>dirty=true);
  portrait.colorSpace=T.SRGBColorSpace;
  portrait.repeat.set(.49,.49);portrait.offset.set(.005,.505);
  poolBlock(0,2.98,-1.27,2.325,3.03,.25,brass);
  mesh(pool,new T.PlaneGeometry(2.115,2.82),new T.MeshBasicMaterial({map:portrait}),0,2.98,-1.12,1,1,1);
  batch(pool);
  const archLight=new T.PointLight(0xffdfa6,25,12);
  archLight.position.set(-1,5.9,4);finale.add(archLight);
  const poolGlow=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:halo.map,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),1000);
  finale.add(poolGlow);
  const lamps=[];
  for(let ring=0;ring<5;ring++){
    for(let side=0;side<4;side++){
      for(let k=0;k<50;k++){
        const u=(k+.5)/25-1, x=9.3+ring*.6,z=7.8+ring*.6;
        lamps.push([side%2===0?u*x:side===1?x:-x,.27+.16*ring,side%2?u*z:side===0?z:-z]);
      }
    }
  }
  lamps.sort((a,b)=>Math.hypot(a[0],a[2]-10)-Math.hypot(b[0],b[2]-10));
  for(let i=0;i<1000;i++){
    dummy.position.set(...lamps[i]);dummy.scale.set(.034,.078,.034);dummy.updateMatrix();dots.setMatrixAt(i,dummy.matrix);
    dummy.scale.setScalar(.41);dummy.updateMatrix();poolGlow.setMatrixAt(i,dummy.matrix);
  }
  dots.frustumCulled=poolGlow.frustumCulled=false;
  function closingView(p,ms){
    finale.visible=p>10.1;
    base.visible=!finale.visible;
    if(!finale.visible)return;
    waterTime.value=state.reduce?0:ms*.001;
    yard.visible=true;
    skyWall.scale.setScalar(1);skyWall.position.y=12.44;
    arcade.position.z=-10;arcade.scale.x=1.92;
    twilight.value=night.value=1;
    skyWall.material.color.setRGB(.52,.62,1);
    sun.intensity=.19;hemi.intensity=.48;
    const entry=ramp(p,11.1,12),leave=ramp(p,12.03,13);
    const elapsed=state.start?(state.reduce?1:Math.min(1,(ms-state.start)/3600)):0;
    const pull=ramp(elapsed,.04,.95)*leave;
    const wide=Math.min(1,camera.aspect/1.12);
    const near=Math.max(8.4,5.8/camera.aspect);
    camera.position.set(-1.5*(1-entry)+.68*entry*(1-leave),
      3.34+leave*.32+pull*(10.7/wide),
      21+(near-21)*entry+(16-near)*leave+pull*(12.5/wide));
    camera.lookAt(0,3.08-3.1*leave+1.2*pull,0);
    dots.count=poolGlow.count=state.start?Math.max(1,Math.floor(1000*elapsed)):0;
  }

  // Each timeline second is one measured chapter, in either scroll direction.
  const pose = { x: 0, y: 12, z: 10, tx: 0, ty: 12, tz: 0 };
  let route;
  function frameRoute() {
    route?.kill();
    const narrow = innerWidth < 650;
    const stacked = matchMedia("(max-width:760px)").matches;
    const stops = [
      [0, 12, 10, 0, 12, 0],
      [0, 1.8, narrow ? 22 : 17.6, 0, 5.95, 0],
      [0, 4.3, narrow ? 15 : 11.2, 0, 6.75, 0],
      [0, 3.9, 4.9, 0, 0, 3.6],
      [0, 2, 8, 0, 2, -4],
      [0, 2, 5, 0, 2, -6],
      [0, 3.6, 12, 0, 2, 0],
      [0, 2.8, 7, 0, 2, 0],
      [0, 2, 10, 0, 2, 0],
      [0, 9, stacked ? 28 : 20, stacked ? 0 : 4.6, stacked ? -2 : 4, 0],
      [0, 6, 7, 0, 0, 0],
      [0, 2, 10, 0, 2, 0],
      [0, 3.6, 13, 0, 1, 0],
      [0, 3, 11, 0, 1, -3],
    ];
    Object.assign(pose, { x: 0, y: 12, z: 10, tx: 0, ty: 12, tz: 0 });
    route = gsap.timeline({ paused: true });
    stops.slice(1).forEach(([x, y, z, tx, ty, tz]) => {
      route.to(pose, {
        x,
        y,
        z,
        tx,
        ty,
        tz,
        duration: 1,
        ease: "sine.inOut",
        lazy: false,
      });
    });
  }
  frameRoute();
  addEventListener("resize", frameRoute);
  const ease = gsap.parseEase("sine.inOut");
  const ramp = (x, a, b) => ease(gsap.utils.clamp(0, 1, (x - a) / (b - a)));
  function draw(ms) {
    const p = state.progress,
      reduce = state.reduce,
      t = reduce ? 0 : ms / 1000;
    route.time(p);
    camera.position.set(pose.x, pose.y, pose.z);
    camera.lookAt(pose.tx, pose.ty, pose.tz);
    const opening = 1 - ramp(p,5.12,5.78);
    const dusk = ramp(p, 5.79, 5.99) * (1 - ramp(p, 9.12, 9.92));
    const shrine = ramp(p,10.15,10.85);
    const closing = ramp(p, 12.1, 12.95);
    const alpha = Math.max(opening, dusk, shrine, closing);
    renderer.domElement.style.opacity = alpha;
    if (!alpha) return;
    air.visible = p < 1.65;
    arrival(p);
    enterTemple(p,t);
    courtyardView(p);
    eveningView(p);
    court.visible = false;
    lamp.visible = p > 6.72 && p < 8.38;
    lamp.position.y = p<7 ? -3.6*ramp(7-p,.02,.26) : -3.6*ramp(p,8,8.38);
    lamp.position.z=5*ramp(p,7,8);
    lamp.scale.setScalar(1-.55*ramp(p,7,8));
    closingView(p,ms);
    if (air.visible) floatLanterns(p, t);
    if (lamp.visible) {
      flames.forEach((a, i) => {
        a.visible = state.fire.has(i);
        a.scale.y = 1 + 0.08 * Math.sin(8 * t + i);
      });
    }
    renderer.render(scene, camera);
  }

  let dirty = true,
    lastProgress = -1,
    lastAngle;
  addEventListener("resize", () => (dirty = true));
  addEventListener("click", () => (dirty = true));
  document.body.classList.add("projected");
  window.dispatchEvent(new Event("resize"));
  return (ms) => {
    if (
      revealing || state.flourDirty || dirty ||
      state.progress !== lastProgress ||
      lastAngle !== state.angle ||
      (!state.reduce && [0, 1, 7, 12, 13].includes(state.n))
    ) {
      draw(ms);
      lastProgress = state.progress;
      lastAngle = state.angle;
      dirty = false;
    }
  };
}


