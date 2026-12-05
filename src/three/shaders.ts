// GLSL da teia. Escrito à mão: fios como fitas em espaço de tela (largura em px),
// deslocamento vivo (respiração, vento, dedo do mouse, ondas de toque) e pulsos de dados
// correndo pelos fios em direção ao centro, onde está a aranha.

/** Deslocamento em z, igual para fios e nós (assim os nós ficam presos nos fios). */
const DESLOC = /* glsl */ `
uniform float uTempo;
uniform vec2 uMouse;
uniform float uDedo;
uniform vec4 uToques[4];

float desloc(vec3 p, float semente) {
  float r = length(p.xy);
  float z = 0.05 * sin(uTempo * 0.7 + r * 1.4 + semente * 6.2832)
          + 0.08 * sin(uTempo * 0.31 + p.x * 0.45 + p.y * 0.2);
  float d = distance(p.xy, uMouse);
  // o dedo afunda a teia onde o mouse está
  z -= uDedo * 0.55 * exp(-d * d / 1.1);
  for (int i = 0; i < 4; i++) {
    vec4 q = uToques[i];
    float idade = uTempo - q.z;
    if (q.w > 0.0 && idade > 0.0 && idade < 5.0) {
      float dd = distance(p.xy, q.xy);
      float k = dd - idade * 3.0;
      z += q.w * 0.34 * sin(k * 4.5) * exp(-k * k * 0.9) * exp(-idade * 0.75) / (1.0 + dd * 0.25);
    }
  }
  return z;
}

float luzMouse(vec3 p) {
  float d = distance(p.xy, uMouse);
  return uDedo * exp(-d * d / 1.8);
}
`;

export const FIO_VERT = /* glsl */ `
${DESLOC}
uniform vec2 uRes;
uniform float uLargura;
attribute vec3 aA;
attribute vec3 aB;
attribute float aFim;
attribute float aLado;
attribute vec4 aInfo; // ordem de desenho, tipo (0 raio, 1 espiral, 2 amarra), semente, posição ao longo do fio
varying float vLado;
varying vec4 vInfo;
varying float vLuz;
varying float vR;

void main() {
  vec3 A = aA; A.z += desloc(aA, aInfo.z);
  vec3 B = aB; B.z += desloc(aB, aInfo.z);
  mat4 mvp = projectionMatrix * modelViewMatrix;
  vec4 cA = mvp * vec4(A, 1.0);
  vec4 cB = mvp * vec4(B, 1.0);
  vec4 cP = aFim < 0.5 ? cA : cB;
  vLado = aLado;
  vInfo = aInfo;
  vec3 P = mix(A, B, aFim);
  vLuz = luzMouse(P);
  vR = length(mix(aA.xy, aB.xy, aFim));
  // atrás da câmera (no mergulho): some
  if (cA.w < 0.06 || cB.w < 0.06) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  vec2 sA = cA.xy / cA.w * uRes * 0.5;
  vec2 sB = cB.xy / cB.w * uRes * 0.5;
  vec2 dir = sB - sA;
  float n = length(dir);
  dir = n > 1e-4 ? dir / n : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  float tipo = aInfo.y;
  float w = uLargura * (tipo < 0.5 ? 1.25 : (tipo < 1.5 ? 1.0 : 1.1));
  // perto da câmera o fio engrossa (profundidade)
  w *= clamp(14.0 / cP.w, 0.7, 6.0);
  vec2 off = nrm * aLado * w * 0.5 + dir * (aFim * 2.0 - 1.0) * w * 0.3;
  cP.xy += off / (uRes * 0.5) * cP.w;
  gl_Position = cP;
}
`;

export const FIO_FRAG = /* glsl */ `
uniform float uTempo;
uniform float uDesenho;
uniform float uFade;
uniform float uNucleo;
uniform float uAlfa;
uniform vec3 uCor;
uniform float uRaio;
varying float vLado;
varying vec4 vInfo;
varying float vLuz;
varying float vR;

void main() {
  float borda = uNucleo > 0.5
    ? 1.0 - smoothstep(0.35, 1.0, abs(vLado))
    : pow(1.0 - abs(vLado), 2.2);
  float ordem = vInfo.x;
  float tipo = vInfo.y;
  float sem = vInfo.z;
  float ao = vInfo.w;
  float desenho = clamp((uDesenho - ordem) / 0.018, 0.0, 1.0);
  if (desenho <= 0.0) discard;

  float base = tipo < 0.5 ? 0.42 : (tipo < 1.5 ? 0.2 : 0.3);
  if (tipo < 1.5) base *= mix(1.0, 0.4, smoothstep(0.35, 1.05, vR / uRaio));
  else base *= 1.0 - smoothstep(uRaio, uRaio * 2.6, vR);

  // pulsos de dados: correm para o centro nos raios e nas amarras, giram em algumas espirais
  float pulso = 0.0;
  if (tipo < 0.5 || tipo > 1.5) {
    float x = fract(ao * 1.6 + uTempo * 0.17 * (0.7 + sem) + sem * 7.0);
    float banda = smoothstep(0.0, 0.012, x) * (1.0 - smoothstep(0.012, 0.11, x));
    pulso = banda * step(0.38, fract(sem * 13.7));
  } else {
    float x = fract(ao * 3.0 - uTempo * 0.045 * (0.5 + sem) + sem * 5.0);
    float banda = smoothstep(0.0, 0.01, x) * (1.0 - smoothstep(0.01, 0.07, x));
    pulso = banda * step(0.78, fract(sem * 29.1)) * 0.8;
  }

  float intensidade = base * (1.0 + vLuz * 1.7) + pulso * 1.9;
  vec3 cor = mix(uCor, vec3(0.93, 1.0, 0.86), clamp(pulso * 0.85 + vLuz * 0.25, 0.0, 1.0));
  float a = borda * intensidade * desenho * uFade * uAlfa;
  gl_FragColor = vec4(cor, a);
}
`;

export const NO_VERT = /* glsl */ `
${DESLOC}
uniform float uTam;
attribute float aOrdem;
attribute float aSemente;
varying float vOrdem;
varying float vSemente;
varying float vLuz;

void main() {
  vec3 p = position;
  p.z += desloc(position, aSemente);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uTam * clamp(14.0 / -mv.z, 0.6, 5.0);
  if (-mv.z < 0.08) gl_PointSize = 0.0;
  vOrdem = aOrdem;
  vSemente = aSemente;
  vLuz = luzMouse(p);
}
`;

export const NO_FRAG = /* glsl */ `
uniform float uTempo;
uniform float uDesenho;
uniform float uFade;
uniform vec3 uCor;
varying float vOrdem;
varying float vSemente;
varying float vLuz;

void main() {
  vec2 c = abs(gl_PointCoord - 0.5);
  float q = 1.0 - smoothstep(0.3, 0.5, max(c.x, c.y));
  float desenho = clamp((uDesenho - vOrdem) / 0.02, 0.0, 1.0);
  float pisca = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTempo * (0.8 + vSemente * 1.7) + vSemente * 40.0), 6.0);
  float a = q * desenho * uFade * (pisca * 0.75 + vLuz * 0.9);
  gl_FragColor = vec4(mix(uCor, vec3(1.0), 0.35), a);
}
`;
