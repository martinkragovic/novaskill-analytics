import * as T from "three";

export function mount(container: HTMLElement) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-6, 6, 7.15, -1.15, 0.1, 80);
  camera.position.z = 20;
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
varying vec3 n;
varying vec2 p;
varying float phase;
uniform float time;
uniform float hover;
void main(){
 vec3 q=position;
 p=q.xy; q.x*=1.-.12*smoothstep(.43,.5,abs(q.y))*pow(abs(q.x*2.),3.);
 phase=time+hover*2.;
 float k=1.55+p.y*2.7;
 q.x+=.31*sin(k)+p.y*.28;
 vec3 norm=normal;
 norm.y-=norm.x*(.31*cos(k)*2.7+.28);
 n=normalMatrix*norm;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
}`,
    fragmentShader: `
varying vec3 n;
varying vec2 p;
varying float phase;
void main(){
 float x=p.x+.5,y=p.y+.5;
 float f=abs(normalize(n).z);
 float s=x-.42*sin(y*2.9+.2)+.08*sin(phase);
 float band=smoothstep(.22,.235,s+.19*y);
 float line=exp(-abs(s+.19*y-.22)*60.);
 vec3 blue=mix(vec3(.002,.055,.74),vec3(.025,.31,1.),.5+.5*cos(s*10.+phase*.35));
 vec3 c=mix(blue,vec3(.56,.78,1.),band*.72);
 c+=vec3(.43,.58,.72)*line;
 c+=.35*pow(abs(sin((s+.4)*6.)),12.);
 float a=mix(.85,.23,band);
 float edge=min(min(x,1.-x),min(y,1.-y)*2.);
 float rim=1.-smoothstep(.004,.033,edge);
 c=mix(c,vec3(.01,.11,.86),rim);
 c+=.72*exp(-abs(edge-.028)*170.);
 c+=vec3(.45,.45,.5)*pow(1.-f,4.);
 c=mix(c,vec3(.7,.82,1.),.43*smoothstep(.8,1.,y));
 gl_FragColor=vec4(c,max(a,rim*.92));
}`,
    uniforms: { time: { value: 0 }, hover: { value: 0 } },
  });
  const shape = new T.BoxGeometry(1, 1, 0.035, 16, 56, 1);
  const slices = Array.from({ length: 23 }, (_, i) => {
    const mesh = new T.Mesh(shape, glass);
    mesh.renderOrder = i;
    scene.add(mesh);
    return mesh;
  });
  let frame = 0,
    visible = false,
    x = 0,
    y = 0,
    dx = 0,
    dy = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function render(ms: number) {
    const t = reduced.matches ? 0 : ms * 0.001;
    dx += (x - dx) * 0.075;
    dy += (y - dy) * 0.075;
    glass.uniforms.time.value = t;
    glass.uniforms.hover.value = dx;
    slices.forEach((mesh, i) => {
      const u = i / (slices.length - 1);
      const swell = Math.sin(6 * u - t * 1.35);
      const h =
        0.55 +
        0.82 * Math.exp(-((u - 0.09) ** 2) / 0.013) +
        5.24 * Math.pow(u, 2.38);
      mesh.scale.set(1.83, h * (1 + 0.045 * swell + 0.06 * dy), 1);
      mesh.position.set(
        -5.31 + u * 10.1 + dx * 0.13,
        mesh.scale.y / 2 + 0.065 * swell,
        i * 0.067,
      );
      mesh.rotation.set(
        0.065 + dy * 0.06,
        0.92 + u * 0.15 + 0.055 * Math.sin(t * 0.8 - u * 5) + dx * 0.11,
        -0.21 + u * 0.25 + 0.04 * swell,
      );
    });
    renderer.render(scene, camera);
    if (visible && !reduced.matches) frame = requestAnimationFrame(render);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    render(performance.now());
  }
  function move(e: PointerEvent) {
    if (reduced.matches) return;
    const r = container.getBoundingClientRect();
    x = ((e.clientX - r.left) / r.width) * 2 - 1;
    y = 1 - ((e.clientY - r.top) / r.height) * 2;
  }
  function reset() {
    x = y = 0;
  }
  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, container.clientWidth < 500 ? 1.5 : 2),
    );
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    refresh();
  });
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  resize.observe(container);
  watch.observe(container);
  container.addEventListener("pointermove", move);
  container.addEventListener("pointerleave", reset);
  reduced.addEventListener("change", refresh);
  container.append(canvas);
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    watch.disconnect();
    reduced.removeEventListener("change", refresh);
    container.removeEventListener("pointermove", move);
    container.removeEventListener("pointerleave", reset);
    glass.dispose();
    shape.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
