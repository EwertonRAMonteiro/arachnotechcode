// A teia (WebGL, three.js puro). Conceito: a Arachno liga o que não conversa.
// Uma teia de luz poligonal (raios + espiral, como uma teia de verdade), com a aranha do logo no centro,
// pendurada no fio binário 1010. Pulsos de dados correm pelos fios até o centro. O mouse afunda a teia
// e um toque manda uma onda. Ao rolar, a câmera mergulha pelo meio da teia; no convite final ela volta.

import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { SPIDER_BITS, SPIDER_BODY } from "@/assets/spiderPaths";
import { cena, ouvintesCena, reduzMovimento, ehTouch } from "@/lib/motion";
import { FIO_FRAG, FIO_VERT, NO_FRAG, NO_VERT } from "./shaders";

const LIMA = new THREE.Color("#a8fb75");

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Segmento = { a: THREE.Vector3; b: THREE.Vector3; ordemA: number; ordemB: number; tipo: number; sem: number; aoA: number; aoB: number };

/** Monta a teia: raios, espiral poligonal com leve barriga para dentro e amarras que saem da tela. */
function tecer(leve: boolean) {
  const r = rng(7);
  const RAIOS = leve ? 13 : 17;
  const VOLTAS = leve ? 12 : 17;
  const R = 5.4;
  const segs: Segmento[] = [];
  const nos: { p: THREE.Vector3; ordem: number; sem: number }[] = [];

  const ang: number[] = [];
  const comp: number[] = [];
  for (let i = 0; i < RAIOS; i++) {
    ang.push((i / RAIOS) * Math.PI * 2 + (r() - 0.5) * 0.16);
    comp.push(R * (0.9 + r() * 0.22));
  }
  const ponto = (i: number, raio: number) => {
    const a = ang[i % RAIOS]!;
    return new THREE.Vector3(Math.cos(a) * raio, Math.sin(a) * raio, 0);
  };

  // raios: do centro até a borda, desenhados do miolo para fora
  const PED = 12;
  for (let i = 0; i < RAIOS; i++) {
    const L = comp[i]!;
    const sem = r();
    for (let k = 0; k < PED; k++) {
      const t0 = k / PED;
      const t1 = (k + 1) / PED;
      segs.push({
        a: ponto(i, 0.12 + (L - 0.12) * t0),
        b: ponto(i, 0.12 + (L - 0.12) * t1),
        ordemA: 0.06 + t0 * 0.3 + i * 0.002,
        ordemB: 0.06 + t1 * 0.3 + i * 0.002,
        tipo: 0,
        sem,
        aoA: t0,
        aoB: t1,
      });
    }
  }

  // amarras: quatro fios longos que prendem a teia fora da tela
  const amarras = leve ? [1, 5, 8, 11] : [2, 6, 10, 14];
  for (const i of amarras) {
    const a = ang[i]! + (r() - 0.5) * 0.3;
    const ini = ponto(i, comp[i]!);
    const fim = ini.clone().add(new THREE.Vector3(Math.cos(a) * 14, Math.sin(a) * 14, -2));
    const sem = r();
    for (let k = 0; k < 10; k++) {
      const t0 = k / 10;
      const t1 = (k + 1) / 10;
      segs.push({
        a: ini.clone().lerp(fim, t0),
        b: ini.clone().lerp(fim, t1),
        ordemA: t0 * 0.08,
        ordemB: t1 * 0.08,
        tipo: 2,
        sem,
        aoA: 1 - t0,
        aoB: 1 - t1,
      });
    }
  }

  // espiral: polígonos que vão de dentro para fora, com barriga e algumas falhas
  const SUB = 4;
  for (let v = 0; v < VOLTAS; v++) {
    const f = v / (VOLTAS - 1);
    const sem = r();
    for (let i = 0; i < RAIOS; i++) {
      if (v > 2 && r() < 0.035) continue; // falha na teia
      const j = (i + 1) % RAIOS;
      const rA = (1.45 + (comp[i]! - 1.65) * Math.pow(f, 1.12)) * (1 + (r() - 0.5) * 0.02);
      const rB = (1.45 + (comp[j]! - 1.65) * Math.pow(f, 1.12)) * (1 + (r() - 0.5) * 0.02);
      const A = ponto(i, rA);
      const B = ponto(j, rB);
      const meio = A.clone().add(B).multiplyScalar(0.5);
      const barriga = meio.clone().normalize().multiplyScalar(-A.distanceTo(B) * 0.07);
      const curva = (t: number) => {
        const p = A.clone().lerp(B, t);
        return p.add(barriga.clone().multiplyScalar(4 * t * (1 - t)));
      };
      const ord0 = 0.4 + ((v + i / RAIOS) / VOLTAS) * 0.58;
      const ordPasso = (1 / RAIOS / VOLTAS) * 0.58;
      for (let k = 0; k < SUB; k++) {
        const t0 = k / SUB;
        const t1 = (k + 1) / SUB;
        segs.push({
          a: curva(t0),
          b: curva(t1),
          ordemA: ord0 + ordPasso * t0,
          ordemB: ord0 + ordPasso * t1,
          tipo: 1,
          sem,
          aoA: (i + t0) / RAIOS,
          aoB: (i + t1) / RAIOS,
        });
      }
      nos.push({ p: A, ordem: ord0, sem: r() });
    }
  }
  return { segs, nos, R };
}

function geometriaFios(segs: Segmento[]) {
  const n = segs.length;
  const aA = new Float32Array(n * 4 * 3);
  const aB = new Float32Array(n * 4 * 3);
  const aFim = new Float32Array(n * 4);
  const aLado = new Float32Array(n * 4);
  const aInfo = new Float32Array(n * 4 * 4);
  const idx = new Uint32Array(n * 6);
  segs.forEach((s, i) => {
    for (let v = 0; v < 4; v++) {
      const k = i * 4 + v;
      aA.set([s.a.x, s.a.y, s.a.z], k * 3);
      aB.set([s.b.x, s.b.y, s.b.z], k * 3);
      const fim = v < 2 ? 0 : 1;
      aFim[k] = fim;
      aLado[k] = v % 2 === 0 ? -1 : 1;
      aInfo.set([fim ? s.ordemB : s.ordemA, s.tipo, s.sem, fim ? s.aoB : s.aoA], k * 4);
    }
    const b = i * 4;
    idx.set([b, b + 1, b + 2, b + 2, b + 1, b + 3], i * 6);
  });
  const g = new THREE.BufferGeometry();
  // "position" só existe para o three calcular a caixa; o shader usa aA/aB
  g.setAttribute("position", new THREE.BufferAttribute(aA, 3));
  g.setAttribute("aA", new THREE.BufferAttribute(aA, 3));
  g.setAttribute("aB", new THREE.BufferAttribute(aB, 3));
  g.setAttribute("aFim", new THREE.BufferAttribute(aFim, 1));
  g.setAttribute("aLado", new THREE.BufferAttribute(aLado, 1));
  g.setAttribute("aInfo", new THREE.BufferAttribute(aInfo, 4));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

/** A aranha do logo (geometria real do SVG) + a coluna de bits que sobe até sair da tela. */
function montarAranha() {
  const grupo = new THREE.Group();
  const carregar = (d: string) => {
    const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
    const formas = svg.paths.flatMap((p) => SVGLoader.createShapes(p));
    return new THREE.ShapeGeometry(formas, 6);
  };
  const corpoGeo = carregar(SPIDER_BODY);
  corpoGeo.computeBoundingBox();
  const caixa = corpoGeo.boundingBox!;
  const alto = caixa.max.y - caixa.min.y;
  const escala = 2.6 / alto;
  // centro do hexágono (o corpo), em coordenadas do SVG: fica no centro da teia
  const cx = 7939.43;
  const cy = 8665.1;

  const mat = new THREE.MeshBasicMaterial({ color: LIMA, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const corpo = new THREE.Mesh(corpoGeo, mat);
  corpo.scale.set(escala, -escala, 1);
  corpo.position.set(-cx * escala, cy * escala, 0.02);
  grupo.add(corpo);

  // bits: os de cima do logo se repetem para cima até fora da tela; os de baixo ficam
  const bitsMat: THREE.MeshBasicMaterial[] = [];
  const bitsGeo = SPIDER_BITS.map(carregar);
  const PASSO = 996;
  const colocar = (geo: THREE.BufferGeometry, dy: number, ordem: number) => {
    const m = new THREE.MeshBasicMaterial({ color: LIMA, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    m.userData.ordem = ordem;
    bitsMat.push(m);
    const b = new THREE.Mesh(geo, m);
    b.scale.set(escala, -escala, 1);
    b.position.set(-cx * escala, (cy - dy) * escala, 0.02);
    grupo.add(b);
  };
  const cima = bitsGeo.slice(4); // y 1536..4821
  const baixo = bitsGeo.slice(0, 4); // y 11116..14401
  for (let rep = 0; rep < 9; rep++) {
    cima.forEach((g, i) => colocar(g, -rep * PASSO * 4, -(rep * 4 + (3 - i))));
  }
  baixo.forEach((g, i) => colocar(g, 0, i + 1));

  // halo atrás da aranha
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uCor: { value: LIMA }, uAlfa: { value: 0.0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 uCor; uniform float uAlfa; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.6)*uAlfa; gl_FragColor = vec4(uCor, a); }`,
    }),
  );
  halo.position.z = -0.05;
  grupo.add(halo);
  return { grupo, mat, bitsMat, halo: halo.material as THREE.ShaderMaterial };
}

export function criarTeia(container: HTMLElement) {
  const leve = window.innerWidth < 768 || ehTouch();
  const parado = reduzMovimento();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, leve ? 1.6 : 1.75));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 120);
  const grupo = new THREE.Group();
  scene.add(grupo);

  const { segs, nos, R } = tecer(leve);
  const geoFios = geometriaFios(segs);
  const comuns = {
    uTempo: { value: 0 },
    uMouse: { value: new THREE.Vector2(99, 99) },
    uDedo: { value: 0 },
    uToques: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -99, 0)) },
    uRes: { value: new THREE.Vector2(1, 1) },
    uDesenho: { value: parado ? 1 : 0 },
    uFade: { value: 1 },
    uCor: { value: LIMA },
    uRaio: { value: R },
  };
  const matFio = (largura: number, nucleo: number, alfa: number) =>
    new THREE.ShaderMaterial({
      vertexShader: FIO_VERT,
      fragmentShader: FIO_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide, // a fita é montada em espaço de tela: o sentido dos triângulos varia
      blending: THREE.AdditiveBlending,
      uniforms: { ...comuns, uLargura: { value: largura }, uNucleo: { value: nucleo }, uAlfa: { value: alfa } },
    });
  const dpr = renderer.getPixelRatio();
  const brilho = new THREE.Mesh(geoFios, matFio(9 * dpr, 0, 0.1));
  const fios = new THREE.Mesh(geoFios, matFio(1.5 * dpr, 1, 0.85));
  brilho.frustumCulled = false;
  fios.frustumCulled = false;
  grupo.add(brilho, fios);

  const geoNos = new THREE.BufferGeometry();
  geoNos.setAttribute("position", new THREE.Float32BufferAttribute(nos.flatMap((n) => [n.p.x, n.p.y, n.p.z]), 3));
  geoNos.setAttribute("aOrdem", new THREE.Float32BufferAttribute(nos.map((n) => n.ordem), 1));
  geoNos.setAttribute("aSemente", new THREE.Float32BufferAttribute(nos.map((n) => n.sem), 1));
  const pontos = new THREE.Points(
    geoNos,
    new THREE.ShaderMaterial({
      vertexShader: NO_VERT,
      fragmentShader: NO_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: { ...comuns, uTam: { value: 4.2 * dpr } },
    }),
  );
  pontos.frustumCulled = false;
  grupo.add(pontos);

  const aranha = montarAranha();
  aranha.grupo.traverse((o) => {
    o.renderOrder = 10;
  });
  grupo.add(aranha.grupo);
  aranha.grupo.position.y = parado ? 0 : 9;

  // ---------- layout ----------
  const base = { pos: new THREE.Vector3(), escala: 1, rotX: -0.34, rotY: 0.38, rotZ: 0.06 };
  let w = 1;
  let h = 1;
  const medir = () => {
    w = container.clientWidth || window.innerWidth;
    h = container.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    comuns.uRes.value.set(w * dpr, h * dpr);
    if (w / h > 1.05) {
      base.pos.set(Math.min(3.4, 1.4 + (w / h) * 1.15), 0.2, 0);
      base.escala = 1;
      base.rotX = -0.34;
      base.rotY = 0.38;
    } else {
      base.pos.set(0.6, 2.9, -1);
      base.escala = 0.82;
      base.rotX = -0.28;
      base.rotY = 0.2;
    }
  };
  medir();
  const ro = new ResizeObserver(medir);
  ro.observe(container);

  // ---------- ponteiro ----------
  const ray = new THREE.Raycaster();
  const plano = new THREE.Plane();
  const ndc = new THREE.Vector2();
  const alvoMouse = new THREE.Vector2(99, 99);
  let dedoAlvo = 0;
  let ultimo = new THREE.Vector2(99, 99);
  let ultimoToque = 0;
  let iToque = 0;
  const tocar = (x: number, y: number, forca: number) => {
    const v = comuns.uToques.value[iToque % 4]!;
    v.set(x, y, comuns.uTempo.value, forca);
    iToque++;
  };
  const noPlano = (cx: number, cy: number) => {
    const r = container.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    grupo.updateMatrixWorld();
    const normal = new THREE.Vector3(0, 0, 1).transformDirection(grupo.matrixWorld);
    plano.setFromNormalAndCoplanarPoint(normal, new THREE.Vector3().setFromMatrixPosition(grupo.matrixWorld));
    const hit = new THREE.Vector3();
    if (!ray.ray.intersectPlane(plano, hit)) return null;
    return grupo.worldToLocal(hit);
  };
  const mover = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const p = noPlano(e.clientX, e.clientY);
    if (!p) return;
    alvoMouse.set(p.x, p.y);
    dedoAlvo = 1;
    const vel = ultimo.distanceTo(alvoMouse);
    const agora = performance.now();
    if (vel > 0.35 && vel < 4 && p.length() < R * 1.1 && agora - ultimoToque > 140) {
      tocar(p.x, p.y, Math.min(0.9, vel * 0.9));
      ultimoToque = agora;
    }
    ultimo.copy(alvoMouse);
  };
  const tocarClique = (e: PointerEvent) => {
    const p = noPlano(e.clientX, e.clientY);
    if (p && p.length() < R * 1.3) tocar(p.x, p.y, 1.25);
  };
  const sair = () => {
    dedoAlvo = 0;
  };
  window.addEventListener("pointermove", mover, { passive: true });
  window.addEventListener("pointerdown", tocarClique, { passive: true });
  document.addEventListener("pointerleave", sair);

  // ---------- relógio ----------
  const inicio = performance.now();
  let raf = 0;
  let rodando = false;
  const suave = (x: number) => x * x * (3 - 2 * x);
  const tmp = new THREE.Vector3();
  const olhar = new THREE.Vector3();

  const quadro = () => {
    raf = 0;
    const t = (performance.now() - inicio) / 1000;
    comuns.uTempo.value = parado ? 2 : t;

    // entrada: a teia se tece em 2,8 s; a aranha desce no fio depois
    if (!parado) {
      comuns.uDesenho.value = Math.min(1.02, Math.max(0, (t - 0.35) / 2.8));
      const td = Math.min(1, Math.max(0, (t - 1.7) / 2.2));
      // desce com um quique de fio (mola amortecida)
      const queda = td >= 1 ? 0 : (1 - td) * (1 - td) * Math.cos(td * 9) * 9 * (1 - td * 0.2);
      aranha.grupo.position.y = Math.max(-0.15, queda);
    }
    // no mergulho a aranha sobe de volta pelo fio e sai do caminho da câmera
    if (!cena.finalVisivel) aranha.grupo.position.y += Math.pow(Math.min(1, cena.hero * 1.6), 2) * 9;

    // mouse com inércia
    comuns.uMouse.value.lerp(alvoMouse, 0.12);
    comuns.uDedo.value += (dedoAlvo - comuns.uDedo.value) * 0.06;

    // bits piscam descendo pelo fio, como dado chegando
    aranha.bitsMat.forEach((m) => {
      const o = m.userData.ordem as number;
      const onda = Math.pow(0.5 + 0.5 * Math.sin(t * 3.2 - o * 0.9), 8);
      m.opacity = 0.32 + 0.68 * onda;
    });
    aranha.halo.uniforms.uAlfa!.value = 0.22 + 0.06 * Math.sin(t * 1.3);
    aranha.mat.opacity = 1;
    aranha.grupo.rotation.y = cena.mx * 0.22;
    aranha.grupo.rotation.x = cena.my * 0.12;

    // posição base + paralaxe do mouse
    const final = cena.finalVisivel;
    grupo.scale.setScalar(base.escala);
    if (!final) {
      const p = suave(Math.min(1, Math.max(0, cena.hero)));
      grupo.position.copy(base.pos);
      grupo.rotation.set(
        base.rotX * (1 - p) + cena.my * 0.05,
        base.rotY * (1 - p) + cena.mx * 0.08,
        base.rotZ + p * 1.3 + t * 0.008,
      );
      grupo.updateMatrixWorld();
      const centro = grupo.localToWorld(tmp.set(1.7, -1.3, 0)).clone();
      const ini = new THREE.Vector3(0, 0, 14);
      const fim = centro.clone().add(new THREE.Vector3(0, 0, -6));
      camera.position.copy(ini).lerp(fim, p);
      olhar.set(0, 0, 0).lerp(centro.clone().add(new THREE.Vector3(0, 0, -20)), Math.min(1, p * 1.6));
      camera.lookAt(olhar);
      camera.fov = 40 + p * 34;
      comuns.uFade.value = 1 - suave(Math.min(1, Math.max(0, (p - 0.8) / 0.2)));
    } else {
      // convite final: a câmera recua de dentro da teia; ela vira um chão de luz sob o texto
      const q = suave(Math.min(1, Math.max(0, cena.final)));
      grupo.position.set(0, -3.6 + q * 0.6, -2);
      grupo.rotation.set(-1.08 + cena.my * 0.04, cena.mx * 0.06, 0.2 + t * 0.01 - q * 0.6);
      camera.position.set(0, 0.4, 2 + q * 13);
      camera.lookAt(0, -0.4, -2);
      camera.fov = 70 - q * 28;
      comuns.uFade.value = suave(Math.min(1, cena.final * 3));
      comuns.uDesenho.value = 1.02;
      aranha.grupo.position.y = 0;
    }
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    agendar();
  };

  const ativo = () => (cena.heroVisivel || cena.finalVisivel) && !document.hidden;
  const agendar = () => {
    if (ativo()) {
      if (!raf) raf = requestAnimationFrame(quadro);
      rodando = true;
    } else {
      rodando = false;
    }
  };
  const acordar = () => {
    if (!rodando || !raf) agendar();
  };
  ouvintesCena.add(acordar);
  document.addEventListener("visibilitychange", acordar);
  agendar();

  return () => {
    cancelAnimationFrame(raf);
    ouvintesCena.delete(acordar);
    document.removeEventListener("visibilitychange", acordar);
    window.removeEventListener("pointermove", mover);
    window.removeEventListener("pointerdown", tocarClique);
    document.removeEventListener("pointerleave", sair);
    ro.disconnect();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
