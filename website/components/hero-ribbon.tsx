"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import {
  add,
  angularDist,
  CONVEYOR_FLAT_K,
  CREAM_RGB,
  CREAM_SRGB,
  CROWN_OFFSET,
  DEFAULT_TWIST_CENTER,
  DEFAULT_TWIST_OFFSET,
  DEFAULT_VIEW,
  dot,
  EDGE_THICKNESS,
  ELLIPSE_RX,
  ELLIPSE_RY,
  facetGeomNormal,
  facetShadeNormal,
  FILAMENT_V,
  FOUR_PI,
  frame,
  HALF_THICKNESS,
  HALF_WIDTH,
  HERO_DISTANCE,
  HERO_TILT,
  mixRgb,
  mul,
  norm,
  projectRotated,
  RAIL_HALF_THICKNESS,
  RAIL_HALF_WIDTH,
  rimColor,
  rotateBeltPoint,
  shadeBroadFace,
  shadeEdgeWall,
  TAU,
  TWIST_SHAPE_AMP,
  Z_WAVE,
  type MobiusFrame,
  type MobiusPose,
  type ProjectedPoint,
  type V3,
  type View,
} from "@/lib/ribbon";
import { ringIntro } from "@/lib/intro";
import { cn } from "@/lib/utils";

/*
  Cinema-Grade WebGL2 Studio PBR Anisotropic Brushed Copper-Bronze 3-Half-Twist Mobius Sculpture
  (with clean high-segment 2D canvas fallback if WebGL2 is unavailable).
  - Static parametric grid (360 azimuthal x 52 cross-section = 37,440 triangles)
    uploaded once to WebGL2 VBO/EBO with DEPTH_TEST, antialias, and DPR <= 2.
  - Crisp diamond/chamfered hexagonal cross-section (p = 8.0 superellipse with stepped spine bevel ridge)
    symmetric under phi -> phi + PI, executing a 3-half-twist (3*PI) single-sided Mobius loop.
  - Per-pixel faceted anisotropic GGX brushed copper-bronze PBR shader matching falcro-mark.png,
    warm 360-deg studio dome IBL, ACES Filmic tone mapping, sRGB output, scroll-linked sinking,
    and continuous 4*PI molten-gold edge filament gliding through all 3 spiral twists.
*/

const U_SEGS = 240;
const PHI_SEGS = 28;
const FALLBACK_SEGS = 180;

type PulseWave = {
  s0: number;
  age: number;
  duration: number;
};

type RenderQuad = {
  a: ProjectedPoint;
  b: ProjectedPoint;
  c: ProjectedPoint;
  d: ProjectedPoint;
  z: number;
  fill: string;
};

export type HeroRibbonProps = {
  className?: string;
  delay?: number;
  portalScale?: number;
  introProgress?: number;
  poseRef?: MutableRefObject<MobiusPose>;
  wakeRef?: MutableRefObject<(() => void) | null>;
};

const SHADOW_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const SHADOW_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uViewport;
uniform vec2 uCenterPx;
uniform float uPxScale;
uniform float uEllipseRx;
uniform float uEllipseRy;
uniform float uCamTiltX;
uniform float uAlpha;
uniform float uMorph;
uniform float uExit;
out vec4 fragColor;

void main() {
  vec2 px = vec2(vUv.x * uViewport.x, (1.0 - vUv.y) * uViewport.y);
  vec2 dPx = vec2(px.x - uCenterPx.x, uCenterPx.y - px.y);
  vec2 p = dPx / max(20.0, uPxScale);

  // Hero wide oval shadow seated tightly under the uncut ring
  vec2 spHero = vec2((p.x - 0.03) / max(0.5, uEllipseRx * 1.04), (p.y + 0.06) / max(0.4, uEllipseRy * 0.98));
  float rHero = length(spHero);
  float dirBias = 0.72 + 0.28 * smoothstep(-0.85, 0.85, spHero.x - spHero.y);
  float ringDt = rHero - 1.0;
  float recDt = rHero - 0.94;
  float ringShadow = exp(-(ringDt * ringDt) / 0.09) * dirBias;
  float recessedDrop = exp(-(recDt * recDt) / 0.2025) * 0.32;
  float warmPool = exp(-(rHero * rHero) / 1.15);

  // Full edge-to-edge horizontal conveyor shadow band with gentle bottom drop + soft warm upper halo
  vec2 hp = dPx / max(vec2(1.0), uViewport);
  float bs = (hp.y + 0.08) / 0.24;
  float bb = hp.y / 0.34;
  float beltShadow = exp(-(bs * bs)) * 0.72;
  float beltBloom = exp(-(bb * bb)) * 0.56;

  vec3 shadowCol = vec3(0.14, 0.085, 0.036);
  vec3 bloomCol = vec3(0.76, 0.54, 0.24);

  float exitFade = 1.0 - smoothstep(0.05, 0.95, uExit);
  // The hero ring is cut at the header (72 px): its shadow is gone by then, or it would draw a line there
  exitFade *= mix(smoothstep(72.0, 210.0, px.y), 1.0, uMorph);
  float aShadow = mix(ringShadow * 0.072 + recessedDrop * 0.03, beltShadow * 0.072, uMorph) * uAlpha * exitFade;
  float aBloom = mix(warmPool * 0.038, beltBloom * 0.05, uMorph) * uAlpha * exitFade;
  vec3 col = shadowCol * aShadow + bloomCol * aBloom;
  float totalA = clamp(aShadow + aBloom, 0.0, 1.0);
  fragColor = vec4(col, totalA);
}
`;

const MOBIUS_VERT = `#version 300 es
precision highp float;

const float PI = 3.14159265358979323846;
const float TAU = 6.28318530717958647692;
const float FOUR_PI = 12.56637061435917295385;

layout(location = 0) in vec2 aParam; // (u in [0, TAU], phi in [0, TAU])

uniform float uTwistOffset;
uniform float uTwistCenter;
uniform float uTwistShape;
uniform float uZwave;
uniform float uMorph;
uniform float uFlatK;
uniform float uEllipseRx;
uniform float uEllipseRy;
uniform float uHalfWidth;
uniform float uHalfThick;
uniform float uPlaneTilt;
uniform float uRotY;
uniform float uCamTiltX;
uniform float uCamTiltZ;
uniform float uDistance;
uniform vec2 uViewport;
uniform vec2 uCenterPx;
uniform float uPxScale;

out vec3 vPosW;
out vec3 vNormW;
out vec3 vTanU;
out float vU;
out float vPhi;
out float vX;
out float vY;

vec3 evalCenter(float u) {
  // C∞ closed orbit curve: gentle sculpted front display cradle at u = -PI/2 when uMorph = 1
  float flatK = uFlatK * uMorph;
  return vec3(uEllipseRx * cos(u), uEllipseRy * (sin(u) + flatK * sin(3.0 * u)), uZwave * sin(u));
}

vec2 evalCrossSection(float phi) {
  float c = cos(phi);
  float s = sin(phi);
  // Crisp diamond/chamfered hexagonal architectural ribbon profile (p = 8.0) with subtle spine bevel ridge.
  float p = 8.0;
  float denom = pow(pow(abs(c), p) + pow(abs(s), p) + 1e-6, 1.0 / p);
  float xs = c / denom;
  float ys = s / denom;
  // Slightly flatter face across the broad conveyor bed so cards seat flush against brushed bronze
  float ridgeAmt = mix(0.34, 0.14, uMorph);
  float ridge = mix(1.18, 1.08, uMorph) - ridgeAmt * abs(xs);
  return vec2(xs, ys * ridge);
}

vec3 evalSurface(float u, float phi, out vec2 outCS) {
  vec3 C = evalCenter(u);
  float eps = 0.002;
  vec3 tanC = normalize(evalCenter(u + eps) - evalCenter(u - eps));
  vec3 radRaw = normalize(vec3(uEllipseRy * cos(u), uEllipseRx * sin(u), 0.0));
  vec3 radProj = radRaw - tanC * dot(radRaw, tanC);
  vec3 rad = length(radProj) > 1e-4 ? normalize(radProj) : vec3(0.0, 0.0, 1.0);
  vec3 bin = normalize(cross(tanC, rad));
  // Hero: even 3-half-twist Mobius roll. Conveyor: flat upright front display stretch, full 3*PI twist on back/side return arc.
  float heroAlpha = u * 1.5 + uTwistOffset + uTwistShape * sin(u - uTwistCenter);
  float uShift = u + PI * 0.5;
  float beltAlpha = PI * 0.5 + uShift * 1.5 - 0.96 * sin(uShift) - 0.26 * sin(2.0 * uShift);
  float alpha = mix(heroAlpha, beltAlpha, uMorph);
  vec3 w = rad * cos(alpha) + bin * sin(alpha);
  vec3 n = normalize(cross(tanC, w));
  outCS = evalCrossSection(phi);
  return C + w * (outCS.x * uHalfWidth) + n * (outCS.y * uHalfThick);
}

// Rigid-body SO(3) order matching lib/ribbon.ts rotateBeltPoint(): planeTilt (X) -> turntable spin (Y) -> camera pitch (X) -> bank (Z)
vec3 rotateBelt(vec3 p) {
  float cp = cos(uPlaneTilt), sp = sin(uPlaneTilt);
  vec3 p1 = vec3(p.x, p.y * cp - p.z * sp, p.y * sp + p.z * cp);
  float cy = cos(uRotY), sy = sin(uRotY);
  vec3 p2 = vec3(p1.x * cy + p1.z * sy, p1.y, -p1.x * sy + p1.z * cy);
  float cx = cos(uCamTiltX), sx = sin(uCamTiltX);
  vec3 p3 = vec3(p2.x, p2.y * cx - p2.z * sx, p2.y * sx + p2.z * cx);
  float cz = cos(uCamTiltZ), sz = sin(uCamTiltZ);
  return vec3(p3.x * cz - p3.y * sz, p3.x * sz + p3.y * cz, p3.z);
}

void main() {
  float u = aParam.x;
  float phi = aParam.y;

  vec2 cs;
  vec2 csDummy;
  vec3 P = evalSurface(u, phi, cs);

  float epsU = 0.0025;
  float epsP = 0.0025;
  vec3 pU0 = evalSurface(u - epsU, phi, csDummy);
  vec3 pU1 = evalSurface(u + epsU, phi, csDummy);
  vec3 pP0 = evalSurface(u, phi - epsP, csDummy);
  vec3 pP1 = evalSurface(u, phi + epsP, csDummy);

  vec3 dPdu = (pU1 - pU0) / (2.0 * epsU);
  vec3 dPdphi = (pP1 - pP0) / (2.0 * epsP);
  vec3 N = normalize(cross(dPdphi, dPdu));
  vec3 T = normalize(dPdu);

  vec3 pView = rotateBelt(P);
  vPosW = pView;
  vNormW = normalize(rotateBelt(N));
  vTanU = normalize(rotateBelt(T));
  vU = u;
  vPhi = phi;
  vX = cs.x;
  vY = cs.y;

  // Perspective around exact viewport pixel uCenterPx (locked 1:1 with orbiting DOM cards)
  float denom = max(0.4, uDistance - pView.z);
  float w = denom / uDistance;
  vec2 halfVp = max(vec2(1.0), uViewport * 0.5);
  vec2 centerNdc = vec2(uCenterPx.x - halfVp.x, halfVp.y - uCenterPx.y) / halfVp;
  vec2 perspNdc = (pView.xy * uPxScale) / halfVp;
  float zNdc = -pView.z / 5.5;
  gl_Position = vec4(perspNdc + centerNdc * w, zNdc * w, w);
}
`;

const MOBIUS_FRAG = `#version 300 es
precision highp float;

const float PI = 3.14159265358979323846;
const float TAU = 6.28318530717958647692;
const float FOUR_PI = 12.56637061435917295385;

in vec3 vPosW;
in vec3 vNormW;
in vec3 vTanU;
in float vU;
in float vPhi;
in float vX;
in float vY;

uniform float uDistance;
uniform float uTwistCenter;
uniform float uProgress;
uniform float uReduceMotion;
uniform float uAmbientS;
uniform float uPtrProx;
uniform float uPtrU;
uniform vec3 uPtrLight;
uniform vec4 uPulses[4];
uniform vec3 uCream;
uniform float uExit;
uniform float uMorph;
uniform float uBeltOffset;
uniform float uEllipseRy;

out vec4 fragColor;

float angDist(float a, float b, float period) {
  float d = mod(a - b, period);
  return min(d, period - d);
}

vec3 fresnelSchlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

// Anisotropic GGX NDF stretched across the cross-section bitangent (B) for circumferential brush lines
float distributionAnisoGGX(vec3 N, vec3 T, vec3 B, vec3 H, float alphaT, float alphaB) {
  float ndoth = max(dot(N, H), 0.0);
  float tdoth = dot(T, H);
  float bdoth = dot(B, H);
  float denom = (tdoth * tdoth) / (alphaT * alphaT) + (bdoth * bdoth) / (alphaB * alphaB) + ndoth * ndoth;
  return 1.0 / max(1e-4, PI * alphaT * alphaB * denom * denom);
}

float geometrySmith(float ndotv, float ndotl, float roughness) {
  float r = roughness + 1.0;
  float k = (r * r) * 0.125;
  float ggx1 = ndotv / (ndotv * (1.0 - k) + k);
  float ggx2 = ndotl / (ndotl * (1.0 - k) + k);
  return ggx1 * ggx2;
}

vec3 evalAnisoLight(vec3 N, vec3 V, vec3 T, vec3 B, vec3 L, vec3 radiance, vec3 F0, float alphaT, float alphaB) {
  float ndotl = max(dot(N, L), 0.0);
  if (ndotl <= 0.0001) return vec3(0.0);
  float ndotv = max(dot(N, V), 0.001);
  vec3 H = normalize(V + L);
  float D = distributionAnisoGGX(N, T, B, H, alphaT, alphaB);
  float G = geometrySmith(ndotv, ndotl, (alphaT + alphaB) * 0.5);
  vec3 F = fresnelSchlick(max(dot(H, V), 0.0), F0);
  vec3 spec = (D * G * F) / max(0.001, 4.0 * ndotv * ndotl);
  // Warm copper-bronze diffuse scatter prevents dark black/grey pockets
  vec3 kD = (vec3(1.0) - F) * 0.14;
  return (kD * F0 / PI + spec) * radiance * ndotl;
}

vec3 evalStudioEnv(vec3 R, float sweepShift) {
  // Cinematic high-contrast warm bronze studio dome (deep espresso-amber valleys -> liquid champagne highlights)
  vec3 lowerWarm = vec3(0.13, 0.052, 0.008);
  vec3 upperWarm = vec3(0.54, 0.30, 0.095);
  vec3 env = mix(lowerWarm, upperWarm, smoothstep(-0.85, 0.95, R.y));

  // Sweeping gallery softbox strip gliding gently with scroll so the flat gold belt shimmers like machined bronze
  float sx = sin(sweepShift) * 0.55;
  float keyBox = smoothstep(0.04, 0.82, R.y) * smoothstep(-0.32, 0.82, -R.x * 0.72 + R.z * 0.4 + sx);
  env += vec3(0.84, 0.54, 0.19) * keyBox;

  // Razor-sharp studio specular catchlight strip (#fff2d0)
  vec3 hotDir = normalize(vec3(-0.52 + sx * 0.6, 0.64, 0.56));
  float hotStrip = pow(clamp(dot(R, hotDir), 0.0, 1.0), 22.0);
  env += vec3(1.65, 1.28, 0.72) * hotStrip;

  // Secondary cool-warm champagne kiss on the opposite facet for dramatic chiaroscuro
  float rightBounce = pow(clamp(dot(R, normalize(vec3(0.76, 0.12 - sx * 0.2, 0.52))), 0.0, 1.0), 6.0);
  env += vec3(0.78, 0.46, 0.16) * rightBounce;

  float lowerBounce = pow(clamp(dot(R, normalize(vec3(-0.18, -0.78, 0.55))), 0.0, 1.0), 4.2);
  env += vec3(0.42, 0.20, 0.052) * lowerBounce;

  return env;
}

vec3 acesFilmic(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  float alphaEdge = 1.0;
  float tipGlow = 0.0;
  if (uProgress < 0.998) {
    float sweepU = uProgress * TAU;
    if (vU > sweepU) discard;
    alphaEdge = 1.0 - smoothstep(sweepU - 0.14, sweepU, vU);
    tipGlow = exp(-pow((sweepU - vU) / 0.08, 2.0)) * (1.0 - smoothstep(0.85, 0.998, uProgress));
  }

  // Blend 92% smooth normal + 8% subtle facet normal for glass-smooth satin liquid gold around closed turns
  vec3 Nsmooth = normalize(vNormW);
  if (!gl_FrontFacing) Nsmooth = -Nsmooth;
  vec3 flatRaw = cross(dFdx(vPosW), dFdy(vPosW));
  float flatLen = length(flatRaw);
  vec3 Nfacet = flatLen > 1e-6 ? flatRaw / flatLen : Nsmooth;
  if (dot(Nfacet, Nsmooth) < 0.0) Nfacet = -Nfacet;
  vec3 N = normalize(mix(Nsmooth, Nfacet, 0.08));

  vec3 T = normalize(vTanU - N * dot(vTanU, N));
  vec3 B = normalize(cross(N, T));
  vec3 V = normalize(vec3(0.0, 0.0, uDistance) - vPosW);

  // Fine satin longitudinal brushed streaks along u (no chunky moire or vertical striping)
  float uTex = vU + uBeltOffset * uMorph;
  float streakBand = cos(vPhi * 10.0 + 0.18 * sin(uTex)) * 0.55 + cos(vPhi * 20.0 - 0.15 * cos(uTex * 2.0)) * 0.45;
  float b1 = sin(vPhi * 38.0 + 0.18 * sin(uTex * 2.0));
  float b2 = sin(vPhi * 82.0 + 0.90);
  float brush = b1 * 0.36 + b2 * 0.20 + streakBand * 0.28;

  // Delicate soft rolling light sheen along the stationary conveyor surface
  float innerFaceMask = 1.0 - smoothstep(0.70, 0.88, abs(vX));
  float ribFreq = 7.0;
  float ribWave = pow(max(0.0, cos(uTex * ribFreq)), 6.0);
  float conveyorRib = ribWave * 0.08 * innerFaceMask * uMorph;

  // Crisp machined bevel groove & satin chamfer lip framing the conveyor width top and bottom
  float grooveChannel = exp(-pow((abs(vX) - 0.805) / 0.014, 2.0)) * uMorph;
  float innerRimLip = exp(-pow((abs(vX) - 0.895) / 0.022, 2.0)) * uMorph;

  // Subtle satin micro-groove normal tilt
  vec3 Nb = normalize(N + B * (brush * 0.018));

  // Luxury brushed champagne-bronze palette (warm golden highlights, rich burnished shadows)
  vec3 shadowBronzeF0 = vec3(0.088, 0.028, 0.004); // warm dark bronze #4d290c
  vec3 coreBronzeF0   = vec3(0.49,  0.19,  0.038); // satin copper-gold #bd7632
  vec3 warmGoldF0     = vec3(0.95,  0.58,  0.19);  // champagne gold #f5c97d

  float s = vX >= 0.0 ? vU : vU + TAU;
  float rimPol = cos((s - uTwistCenter) * 0.5);
  float brightSide = rimPol * 0.5 + 0.5;
  float bevelBand = smoothstep(mix(0.74, 0.84, uMorph), mix(0.92, 0.96, uMorph), abs(vX));
  float crownShade = smoothstep(0.04, 0.72, abs(vX));

  vec3 bodyF0 = mix(coreBronzeF0, mix(coreBronzeF0, shadowBronzeF0, 0.42), crownShade * mix(0.50, 0.28, uMorph));
  vec3 bevelF0 = mix(coreBronzeF0 * 1.18, warmGoldF0, 0.45 + 0.55 * brightSide);
  vec3 F0 = mix(bodyF0, bevelF0, bevelBand * 0.9) * (1.0 + brush * 0.065 + conveyorRib * 0.45 - grooveChannel * 0.48 + innerRimLip * 0.46);

  float alphaT = mix(0.092, 0.068, bevelBand * brightSide) + brush * 0.008;
  float alphaB = mix(0.30, 0.21, bevelBand * brightSide) - brush * 0.018;

  // Balanced warm studio lighting rig for crisp 3-half-twist plane contrast
  vec3 Lo = vec3(0.0);
  Lo += evalAnisoLight(Nb, V, T, B, normalize(vec3(-0.62, 0.58, 0.52)), vec3(1.85, 1.42, 0.86), F0, alphaT, alphaB);
  Lo += evalAnisoLight(Nb, V, T, B, normalize(vec3(0.74, -0.44, 0.28)), vec3(0.85, 0.46, 0.16), F0, alphaT, alphaB);
  Lo += evalAnisoLight(Nb, V, T, B, normalize(vec3(0.64, 0.45, 0.38)), vec3(0.72, 0.50, 0.24), F0, alphaT, alphaB);
  Lo += evalAnisoLight(Nb, V, T, B, normalize(vec3(0.0, -0.65, 0.55)), vec3(0.45, 0.24, 0.08), F0, alphaT, alphaB);

  if (uPtrProx > 0.005) {
    Lo += evalAnisoLight(
      Nb,
      V,
      T,
      B,
      normalize(uPtrLight),
      vec3(1.55, 1.24, 0.78) * uPtrProx,
      F0,
      alphaT * 0.85,
      alphaB * 0.85
    );
  }

  // Anisotropic studio reflection IBL + warm copper-gold Fresnel rim (#fae0a6 catchlight)
  vec3 anisoDir = cross(T, V);
  vec3 anisoNorm = normalize(cross(anisoDir, T));
  vec3 bentN = normalize(mix(Nb, anisoNorm, 0.32));
  vec3 R = reflect(-V, bentN);
  float ndotv = max(dot(Nb, V), 0.001);
  vec3 Fenv = fresnelSchlick(ndotv, F0);
  vec3 envCol = evalStudioEnv(R, uBeltOffset * 0.95 * uMorph + uAmbientS * 0.16) * Fenv * 1.24;

  float fresnelRim = pow(1.0 - ndotv, 2.8);
  vec3 rimTint = mix(coreBronzeF0, vec3(1.0, 0.82, 0.46), smoothstep(-0.25, 0.75, R.y + 0.25));
  vec3 rimCol = rimTint * fresnelRim * 0.42;

  // Deep warm espresso-bronze wrap preserves shadow richness without grey mud
  vec3 warmFloor = shadowBronzeF0 * 0.7 + F0 * 0.15;

  vec3 color = Lo + envCol + rimCol + warmFloor;

  // Continuous 4*PI molten-gold sheen current gliding seamlessly along the bevel guides & back-arc twists
  float inlayReveal = smoothstep(0.22, 0.72, uProgress);
  if (inlayReveal > 0.005) {
    float trackPos = mix(0.80, 0.89, uMorph);
    float edgeTrack = exp(-pow((abs(vX) - trackPos) / 0.045, 2.0));
    float edgeBloom = exp(-pow((abs(vX) - trackPos) / 0.12, 2.0)) * 0.38;
    float sideMask = max(edgeTrack, edgeBloom);
    float faceAura = exp(-pow(abs(vX) / 0.65, 2.0)) * smoothstep(0.04, 0.28, abs(vX)) * 0.12;

    float pulseEnergy = 0.0;
    float dAmb = angDist(s, uAmbientS, FOUR_PI);
    pulseEnergy = max(pulseEnergy, exp(-(dAmb * dAmb) / 0.48) * (uReduceMotion > 0.5 ? 0.72 : 1.15));

    if (uReduceMotion < 0.5) {
      for (int i = 0; i < 4; i++) {
        if (uPulses[i].w > 0.5) {
          float prog = clamp(uPulses[i].y / uPulses[i].z, 0.0, 1.0);
          float headS = mod(uPulses[i].x + prog * FOUR_PI, FOUR_PI);
          float dClick = angDist(s, headS, FOUR_PI);
          float env = smoothstep(0.0, 0.08, prog) * (1.0 - smoothstep(0.45, 1.0, prog));
          pulseEnergy = max(pulseEnergy, env * 1.45 * exp(-(dClick * dClick) / 0.24));
        }
      }
      if (uPtrProx > 0.005) {
        float dPtr = angDist(vU, uPtrU, TAU);
        pulseEnergy = max(pulseEnergy, uPtrProx * 0.64 * exp(-(dPtr * dPtr) / 0.28));
      }
    }

    float edgePolWeight = 0.72 + 0.28 * brightSide;
    float filamentAmt = (sideMask * edgePolWeight * (0.18 + 1.1 * pulseEnergy) + faceAura * pulseEnergy * 0.45) * inlayReveal;
    vec3 moltenGold = mix(vec3(1.15, 0.76, 0.26), vec3(2.80, 2.25, 1.35), clamp(pulseEnergy, 0.0, 1.0));
    color += moltenGold * filamentAmt * (0.48 + 0.52 * max(dot(N, V), 0.18));
  }

  // Subtle molten-gold conveyor chevron gleam traveling directly along the machined bronze belt
  color += vec3(1.65, 1.18, 0.52) * conveyorRib * 0.44;

  // Subtle molten-gold forge glow at the leading edge during the intro reveal
  color += vec3(1.85, 1.35, 0.65) * tipGlow * 0.78;

  // ACES Filmic tone map + sRGB conversion
  vec3 mapped = acesFilmic(color);
  vec3 srgb = pow(mapped, vec3(1.0 / 2.2));

  // Subtle aerial perspective on the tucked back return arc; smooth cream dissolve on exit
  float backDepth = smoothstep(-0.08, -max(0.25, uEllipseRy * 1.15), vPosW.z);
  float backMist = backDepth * 0.24 * uMorph;
  float totalMist = max(backMist, smoothstep(0.05, 0.95, uExit) * 0.85);
  srgb = mix(srgb, uCream, totalMist);

  float finalAlpha = alphaEdge * (1.0 - smoothstep(0.12, 1.0, uExit));
  fragColor = vec4(srgb * finalAlpha, finalAlpha);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext, vertSrc: string, fragSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function buildMobiusGeometry(): { vertices: Float32Array; indices: Uint16Array } {
  const cols = PHI_SEGS + 1;
  const rows = U_SEGS + 1;
  const vertices = new Float32Array(rows * cols * 2);
  let vOff = 0;
  for (let i = 0; i < rows; i++) {
    const u = (i / U_SEGS) * TAU;
    for (let j = 0; j < cols; j++) {
      const phi = (j / PHI_SEGS) * TAU;
      vertices[vOff++] = u;
      vertices[vOff++] = phi;
    }
  }

  const indices = new Uint16Array(U_SEGS * PHI_SEGS * 6);
  let iOff = 0;
  for (let i = 0; i < U_SEGS; i++) {
    for (let j = 0; j < PHI_SEGS; j++) {
      const v00 = i * cols + j;
      const v01 = i * cols + (j + 1);
      const v10 = (i + 1) * cols + j;
      const v11 = (i + 1) * cols + (j + 1);
      indices[iOff++] = v00;
      indices[iOff++] = v01;
      indices[iOff++] = v11;
      indices[iOff++] = v00;
      indices[iOff++] = v11;
      indices[iOff++] = v10;
    }
  }
  return { vertices, indices };
}

export default function HeroRibbon({
  className,
  delay = 40,
  portalScale = 1,
  introProgress,
  poseRef,
  wakeRef,
}: HeroRibbonProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const portalScaleRef = useRef(portalScale);
  const introProgressRef = useRef(introProgress);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    portalScaleRef.current = portalScale;
    introProgressRef.current = introProgress;
    redrawRef.current?.();
  }, [portalScale, introProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    void delay;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let detail = 1.5; // the most pixels per CSS pixel; comes down by itself on a device that cannot keep up
    let slow = 0;
    let raf = 0;
    let visible = true;
    let start = 0;
    let last = 0;
    let clock = 0;

    const lean = { x: 0, y: 0, tx: 0, ty: 0 };
    const pointer = {
      active: 0,
      targetActive: 0,
      targetX: 0,
      targetY: 0,
      smoothX: 0,
      smoothY: 0,
      hasCoords: false,
      u: 0,
      ringDist: 1,
      light: norm([-0.3, 0.4, 0.85]) as V3,
    };
    const pulses: PulseWave[] = [];
    let currentView: View = { ...DEFAULT_VIEW };
    let currentTwist = DEFAULT_TWIST_OFFSET;
    let currentScale = 1;
    let currentCx = 0;
    let currentCy = 0;
    let currentMorph = 0;

    // Fallback default pose when used standalone without MobiusStage
    const getPose = (): MobiusPose => {
      if (poseRef) return poseRef.current;
      const safeH = Math.max(240, h - 136);
      const safeW = Math.max(240, w - 32);
      const pxScale = Math.min((safeH * 0.5) / 1.13, (safeW * 0.5) / 1.2);
      return {
        morph: 0,
        exit: 0,
        beltPos: 0,
        beltOffset: 0,
        rotY: DEFAULT_VIEW.rotY,
        ellipseRx: ELLIPSE_RX,
        ellipseRy: ELLIPSE_RY,
        halfWidth: HALF_WIDTH,
        halfThick: HALF_THICKNESS,
        planeTilt: HERO_TILT,
        camTiltX: DEFAULT_VIEW.rotX,
        camTiltZ: 0,
        cameraDistance: HERO_DISTANCE,
        centerX: w * 0.5,
        centerY: h * 0.5,
        pxScale,
        cardHeightPx: 330,
        cardWidthPx: 440,
        filamentS: 0,
        active: true,
        isDesktop: w >= 768,
        projectCount: 3,
      };
    };

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });

    let shadowProg: WebGLProgram | null = null;
    let mobiusProg: WebGLProgram | null = null;
    let shadowVao: WebGLVertexArrayObject | null = null;
    let shadowVbo: WebGLBuffer | null = null;
    let mobiusVao: WebGLVertexArrayObject | null = null;
    let mobiusVbo: WebGLBuffer | null = null;
    let mobiusEbo: WebGLBuffer | null = null;
    let indexCount = 0;
    let useWebGL = false;

    if (gl) {
      shadowProg = createProgram(gl, SHADOW_VERT, SHADOW_FRAG);
      mobiusProg = createProgram(gl, MOBIUS_VERT, MOBIUS_FRAG);
      if (shadowProg && mobiusProg) {
        shadowVao = gl.createVertexArray();
        shadowVbo = gl.createBuffer();
        gl.bindVertexArray(shadowVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, shadowVbo);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        const geom = buildMobiusGeometry();
        indexCount = geom.indices.length;
        mobiusVao = gl.createVertexArray();
        mobiusVbo = gl.createBuffer();
        mobiusEbo = gl.createBuffer();
        gl.bindVertexArray(mobiusVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, mobiusVbo);
        gl.bufferData(gl.ARRAY_BUFFER, geom.vertices, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mobiusEbo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geom.indices, gl.STATIC_DRAW);

        gl.bindVertexArray(null);
        useWebGL = true;
      }
    }

    const ctx2d = useWebGL ? null : canvas.getContext("2d");
    if (!useWebGL && !ctx2d) return;

    const uShadowViewport = useWebGL && gl && shadowProg ? gl.getUniformLocation(shadowProg, "uViewport") : null;
    const uShadowCenterPx = useWebGL && gl && shadowProg ? gl.getUniformLocation(shadowProg, "uCenterPx") : null;
    const uShadowPxScale = useWebGL && gl && shadowProg ? gl.getUniformLocation(shadowProg, "uPxScale") : null;
    const uShadowEllipseRx = useWebGL && gl && shadowProg ? gl.getUniformLocation(shadowProg, "uEllipseRx") : null;
    const uShadowEllipseRy = useWebGL && gl && shadowProg ? gl.getUniformLocation(shadowProg, "uEllipseRy") : null;
    const uShadowCamTiltX = useWebGL && gl && shadowProg ? gl.getUniformLocation(shadowProg, "uCamTiltX") : null;
    const uShadowAlpha = useWebGL && gl && shadowProg ? gl.getUniformLocation(shadowProg, "uAlpha") : null;
    const uShadowMorph = useWebGL && gl && shadowProg ? gl.getUniformLocation(shadowProg, "uMorph") : null;
    const uShadowExit = useWebGL && gl && shadowProg ? gl.getUniformLocation(shadowProg, "uExit") : null;

    const uLoc =
      useWebGL && gl && mobiusProg
        ? {
            twistOffset: gl.getUniformLocation(mobiusProg, "uTwistOffset"),
            twistCenter: gl.getUniformLocation(mobiusProg, "uTwistCenter"),
            twistShape: gl.getUniformLocation(mobiusProg, "uTwistShape"),
            zwave: gl.getUniformLocation(mobiusProg, "uZwave"),
            morph: gl.getUniformLocation(mobiusProg, "uMorph"),
            flatK: gl.getUniformLocation(mobiusProg, "uFlatK"),
            beltOffset: gl.getUniformLocation(mobiusProg, "uBeltOffset"),
            ellipseRx: gl.getUniformLocation(mobiusProg, "uEllipseRx"),
            ellipseRy: gl.getUniformLocation(mobiusProg, "uEllipseRy"),
            halfWidth: gl.getUniformLocation(mobiusProg, "uHalfWidth"),
            halfThick: gl.getUniformLocation(mobiusProg, "uHalfThick"),
            planeTilt: gl.getUniformLocation(mobiusProg, "uPlaneTilt"),
            rotY: gl.getUniformLocation(mobiusProg, "uRotY"),
            camTiltX: gl.getUniformLocation(mobiusProg, "uCamTiltX"),
            camTiltZ: gl.getUniformLocation(mobiusProg, "uCamTiltZ"),
            distance: gl.getUniformLocation(mobiusProg, "uDistance"),
            viewport: gl.getUniformLocation(mobiusProg, "uViewport"),
            centerPx: gl.getUniformLocation(mobiusProg, "uCenterPx"),
            pxScale: gl.getUniformLocation(mobiusProg, "uPxScale"),
            ptrProx: gl.getUniformLocation(mobiusProg, "uPtrProx"),
            ptrU: gl.getUniformLocation(mobiusProg, "uPtrU"),
            ptrLight: gl.getUniformLocation(mobiusProg, "uPtrLight"),
            pulses:
              gl.getUniformLocation(mobiusProg, "uPulses[0]") ??
              gl.getUniformLocation(mobiusProg, "uPulses"),
            progress: gl.getUniformLocation(mobiusProg, "uProgress"),
            reduceMotion: gl.getUniformLocation(mobiusProg, "uReduceMotion"),
            ambientS: gl.getUniformLocation(mobiusProg, "uAmbientS"),
            cream: gl.getUniformLocation(mobiusProg, "uCream"),
            exit: gl.getUniformLocation(mobiusProg, "uExit"),
          }
        : null;

    const size = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, useWebGL && r.width < 768 ? 2 : detail);
      w = r.width;
      h = r.height;
      const width = Math.max(1, Math.round(w * dpr));
      const height = Math.max(1, Math.round(h * dpr));
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      if (useWebGL && gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    const updatePointerMetrics = () => {
      if (w <= 0 || h <= 0 || currentScale <= 0 || !pointer.hasCoords) return;
      const rect = canvas.getBoundingClientRect();
      const lx = pointer.smoothX - rect.left - currentCx;
      const ly = pointer.smoothY - rect.top - currentCy;
      const nx = lx / currentScale;
      const ny = ly / currentScale;
      const pose = getPose();
      const unskewY = ny / Math.max(0.45, Math.cos(currentView.rotX + pose.planeTilt * (1 - pose.morph)));
      const ex = nx / Math.max(0.5, pose.ellipseRx);
      const ey = unskewY / Math.max(0.5, pose.ellipseRy);
      const rawAngle = Math.atan2(ey, ex);
      pointer.u = ((rawAngle - (currentView.rotZ ?? 0)) % TAU + TAU) % TAU;
      pointer.ringDist = Math.abs(Math.hypot(ex, ey) - 1);
      pointer.light = norm([
        Math.max(-0.9, Math.min(0.9, nx * 0.7)),
        Math.max(-0.9, Math.min(0.9, -ny * 0.7)),
        0.78,
      ]);
    };

    const pulseVec = new Float32Array(16);

    const drawWebGL = (progress: number) => {
      if (!gl || !shadowProg || !mobiusProg || !uLoc) return;
      const pScale = portalScaleRef.current;
      const pose = getPose();
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (w <= 0 || h <= 0 || pScale <= 0.01 || pose.exit >= 0.998 || ringIntro.alpha <= 0.002) return;

      const m = Math.max(0, Math.min(1, pose.morph));
      const exitAmt = Math.max(0, Math.min(1, pose.exit));
      const heroW = 1 - m;
      const breath = reduce ? 1 : 1 + Math.sin(clock * 0.0011) * (0.01 * heroW);
      const introUnfold = 0.92 + 0.08 * progress;
      const pxScale = Math.max(40, pose.pxScale) * breath * pScale * introUnfold;

      // Hero leans subtly with cursor/breath; stationary conveyor loop stays rock-steady while its surface & cards glide.
      const planeTilt = pose.planeTilt;
      const rotY =
        pose.rotY +
        (reduce ? 0 : (Math.sin(clock * 0.00055) * 0.1 + lean.x * 0.18) * heroW);
      const camTiltX =
        pose.camTiltX +
        (reduce ? 0 : (Math.sin(clock * 0.00042 + 0.7) * 0.045 + lean.y * 0.12) * heroW) +
        (1.0 - progress) * 0.1;
      const camTiltZ =
        pose.camTiltZ +
        (reduce ? 0 : (Math.sin(clock * 0.00032 + 1.4) * 0.03 + lean.x * 0.03) * heroW);
      const twistOffset =
        DEFAULT_TWIST_OFFSET +
        (reduce ? 0 : Math.sin(clock * 0.00045) * 0.08 * heroW);

      const activeDist = Math.max(2.2, pose.cameraDistance);
      currentView = { rotX: camTiltX, rotY, rotZ: camTiltZ, distance: activeDist };
      currentTwist = twistOffset;
      currentScale = pxScale;
      currentCx = pose.centerX;
      currentCy = pose.centerY;
      currentMorph = m;

      if (!reduce && pointer.active > 0.005) {
        updatePointerMetrics();
      }

      const ptrProx = reduce
        ? 0
        : pointer.active * (1 - m * 0.35) * Math.exp(-(pointer.ringDist * pointer.ringDist) / 0.22);

      // The phone hero fades to opaque cream below the arch. Skip shading the covered pixels.
      const cropHero = w < 640 && m === 0 && ringIntro.k >= 1;
      if (cropHero) {
        const height = Math.min(canvas.height, Math.ceil(Math.max(110, pose.centerY + 238) * dpr));
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, canvas.height - height, canvas.width, height);
      }

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      // Pass 1: Soft recessed ambient shadow morphing from wide hero oval to horizontal turntable orbit shadow
      if (progress > 0.05) {
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
        gl.useProgram(shadowProg);
        gl.uniform2f(uShadowViewport, w, h);
        gl.uniform2f(uShadowCenterPx, pose.centerX, pose.centerY);
        gl.uniform1f(uShadowPxScale, pxScale);
        gl.uniform1f(uShadowEllipseRx, pose.ellipseRx);
        gl.uniform1f(uShadowEllipseRy, pose.ellipseRy);
        gl.uniform1f(uShadowCamTiltX, camTiltX);
        gl.uniform1f(uShadowAlpha, Math.min(1, progress * 1.15));
        gl.uniform1f(uShadowMorph, m);
        gl.uniform1f(uShadowExit, exitAmt);
        gl.bindVertexArray(shadowVao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // Pass 2: High-poly anisotropic brushed-bronze Mobius sculpture
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      if (progress >= 0.998 && exitAmt <= 0.002) {
        gl.disable(gl.BLEND);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
      } else {
        gl.enable(gl.BLEND);
        gl.disable(gl.CULL_FACE);
      }

      const ambientBase = reduce ? 3.97 * Math.PI : (clock * 0.00072) % FOUR_PI;
      const ambientS = (ambientBase + pose.filamentS * m) % FOUR_PI;

      pulseVec.fill(0);
      for (let i = 0; i < 4; i++) {
        if (i < pulses.length) {
          pulseVec[i * 4] = pulses[i].s0;
          pulseVec[i * 4 + 1] = pulses[i].age;
          pulseVec[i * 4 + 2] = pulses[i].duration;
          pulseVec[i * 4 + 3] = 1.0;
        }
      }

      gl.useProgram(mobiusProg);
      gl.bindVertexArray(mobiusVao);
      gl.uniform1f(uLoc.twistCenter, DEFAULT_TWIST_CENTER);
      gl.uniform1f(uLoc.twistShape, TWIST_SHAPE_AMP);
      gl.uniform1f(uLoc.distance, activeDist);
      gl.uniform2f(uLoc.viewport, w, h);
      gl.uniform2f(uLoc.centerPx, pose.centerX, pose.centerY);
      gl.uniform1f(uLoc.pxScale, pxScale);
      gl.uniform1f(uLoc.ptrProx, ptrProx);
      gl.uniform1f(uLoc.ptrU, pointer.u);
      gl.uniform3f(uLoc.ptrLight, pointer.light[0], pointer.light[1], pointer.light[2]);
      gl.uniform1f(uLoc.progress, progress);
      gl.uniform1f(uLoc.reduceMotion, reduce ? 1.0 : 0.0);
      gl.uniform3f(uLoc.cream, CREAM_SRGB[0], CREAM_SRGB[1], CREAM_SRGB[2]);
      gl.uniform1f(uLoc.exit, exitAmt);
      gl.uniform4fv(uLoc.pulses, pulseVec);

      // Single pure silky liquid-gold Mobius sculpture (uncut hero oval -> edge-to-edge conveyor belt)
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      if (progress >= 0.998 && exitAmt <= 0.002) {
        gl.disable(gl.BLEND);
        gl.disable(gl.CULL_FACE);
      } else {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.disable(gl.CULL_FACE);
      }
      gl.uniform2f(uLoc.centerPx, pose.centerX, pose.centerY);
      gl.uniform1f(uLoc.twistOffset, twistOffset);
      gl.uniform1f(uLoc.zwave, Z_WAVE * heroW);
      gl.uniform1f(uLoc.morph, m);
      gl.uniform1f(uLoc.flatK, CONVEYOR_FLAT_K);
      gl.uniform1f(uLoc.beltOffset, pose.beltOffset);
      gl.uniform1f(uLoc.ellipseRx, pose.ellipseRx);
      gl.uniform1f(uLoc.ellipseRy, pose.ellipseRy);
      gl.uniform1f(uLoc.halfWidth, pose.halfWidth);
      gl.uniform1f(uLoc.halfThick, pose.halfThick);
      gl.uniform1f(uLoc.planeTilt, planeTilt);
      gl.uniform1f(uLoc.rotY, rotY);
      gl.uniform1f(uLoc.camTiltX, camTiltX);
      gl.uniform1f(uLoc.camTiltZ, camTiltZ);
      gl.uniform1f(uLoc.ambientS, ambientS);
      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
      if (cropHero) gl.disable(gl.SCISSOR_TEST);
      gl.bindVertexArray(null);
    };

    const drawFallback2D = (progress: number) => {
      if (!ctx2d) return;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.clearRect(0, 0, w, h);

      const pScale = portalScaleRef.current;
      const pose = getPose();
      if (w <= 0 || h <= 0 || pScale <= 0.01 || pose.exit >= 0.998) return;

      const m = Math.max(0, Math.min(1, pose.morph));
      const exitAmt = Math.max(0, Math.min(1, pose.exit));
      const heroW = 1 - m;
      const breath = reduce ? 1 : 1 + Math.sin(clock * 0.0011) * (0.01 * heroW);
      const scale = Math.max(40, pose.pxScale) * breath * pScale * (0.92 + 0.08 * progress);
      const cx = pose.centerX;
      const cy = pose.centerY;

      const planeTilt = pose.planeTilt;
      const rotY =
        pose.rotY +
        (reduce ? 0 : (Math.sin(clock * 0.00055) * 0.1 + lean.x * 0.18) * heroW);
      const camTiltX =
        pose.camTiltX +
        (reduce ? 0 : (Math.sin(clock * 0.00042 + 0.7) * 0.045 + lean.y * 0.12) * heroW) +
        (1.0 - progress) * 0.1;
      const camTiltZ =
        pose.camTiltZ +
        (reduce ? 0 : (Math.sin(clock * 0.00032 + 1.4) * 0.03 + lean.x * 0.03) * heroW);
      const twistOffset =
        DEFAULT_TWIST_OFFSET +
        (reduce ? 0 : Math.sin(clock * 0.00045) * 0.08 * heroW);

      const view: View = { rotX: camTiltX, rotY, rotZ: camTiltZ, distance: Math.max(2.2, pose.cameraDistance) };
      const halfWidth = pose.halfWidth;
      const halfThick = pose.halfThick;
      const mistAmt = Math.min(0.85, Math.max(0, (exitAmt - 0.05) / 0.9) * 0.85);
      const mistForPoint = () => mistAmt;
      const exitFade = 1 - Math.min(1, Math.max(0, (exitAmt - 0.12) / 0.88));

      const rotPt = (pt: V3): V3 => rotateBeltPoint([pt[0], -pt[1], pt[2]], planeTilt, rotY, camTiltX, camTiltZ);
      const projPt = (f: MobiusFrame, v: number, tOff: number): ProjectedPoint => {
        const pos = add(f.p, add(mul(f.w, v * halfWidth), mul(f.n, tOff * halfThick)));
        const r = rotPt(pos);
        const pp = projectRotated(r, view.distance);
        return { x: pp.x, y: -pp.y, z: pp.z };
      };

      currentView = view;
      currentTwist = twistOffset;
      currentScale = scale;
      currentCx = cx;
      currentCy = cy;
      currentMorph = m;

      if (!reduce && pointer.active > 0.005) {
        updatePointerMetrics();
      }

      const sx = (x: number) => cx + x * scale;
      const sy = (y: number) => cy + y * scale;
      const ptrProx = reduce
        ? 0
        : pointer.active * (1 - m * 0.35) * Math.exp(-(pointer.ringDist * pointer.ringDist) / 0.22);

      const frames: MobiusFrame[] = new Array(FALLBACK_SEGS + 1);
      for (let i = 0; i <= FALLBACK_SEGS; i++) {
        const u = (i / FALLBACK_SEGS) * TAU;
        frames[i] = frame(u, twistOffset, 0, DEFAULT_TWIST_CENTER, pose.ellipseRx, pose.ellipseRy, m);
      }

      const shown = Math.floor(FALLBACK_SEGS * Math.min(1, progress * 1.04));
      if (shown <= 0) return;

      const quads: RenderQuad[] = [];
      const ptrLight: V3 | undefined =
        ptrProx > 0.01 ? [pointer.light[0], -pointer.light[1], pointer.light[2]] : undefined;
      const ptrPull = ptrProx * 0.95;

      for (let i = 0; i < shown; i++) {
        const f0 = frames[i];
        const f1 = frames[i + 1];
        const midP = mul(add(f0.p, f1.p), 0.5);
        const rp = rotPt(midP);
        const toCam = norm([-rp[0], -rp[1], view.distance - rp[2]]);

        const topOut0 = projPt(f0, 1, EDGE_THICKNESS);
        const topMid0 = projPt(f0, 0, CROWN_OFFSET);
        const topIn0 = projPt(f0, -1, EDGE_THICKNESS);
        const botOut0 = projPt(f0, 1, -EDGE_THICKNESS);
        const botMid0 = projPt(f0, 0, -CROWN_OFFSET);
        const botIn0 = projPt(f0, -1, -EDGE_THICKNESS);

        const topOut1 = projPt(f1, 1, EDGE_THICKNESS);
        const topMid1 = projPt(f1, 0, CROWN_OFFSET);
        const topIn1 = projPt(f1, -1, EDGE_THICKNESS);
        const botOut1 = projPt(f1, 1, -EDGE_THICKNESS);
        const botMid1 = projPt(f1, 0, -CROWN_OFFSET);
        const botIn1 = projPt(f1, -1, -EDGE_THICKNESS);

        const pushBevelFacet = (
          sideSign: 1 | -1,
          halfSign: 1 | -1,
          a: ProjectedPoint,
          b: ProjectedPoint,
          c: ProjectedPoint,
          d: ProjectedPoint
        ) => {
          const geomN = norm(add(facetGeomNormal(f0, sideSign, halfSign), facetGeomNormal(f1, sideSign, halfSign)));
          const rnGeom = rotPt(geomN);
          if (dot(rnGeom, toCam) <= -0.025) return;

          const shadeN = norm(add(facetShadeNormal(f0, sideSign, halfSign), facetShadeNormal(f1, sideSign, halfSign)));
          const rnShade = rotPt(shadeN);
          const zMid = (a.z + b.z + c.z + d.z) * 0.25;
          const baseCol = shadeBroadFace([rnShade[0], -rnShade[1], rnShade[2]], [rp[0], -rp[1], rp[2]], halfSign * 0.45, view.distance, ptrLight, ptrPull);
          const [r, g, bl] = mixRgb(baseCol, CREAM_RGB, mistForPoint());
          quads.push({ a, b, c, d, z: zMid, fill: `rgb(${r},${g},${bl})` });
        };

        pushBevelFacet(1, 1, topMid0, topOut0, topOut1, topMid1);
        pushBevelFacet(1, -1, topIn0, topMid0, topMid1, topIn1);
        pushBevelFacet(-1, 1, botOut0, botMid0, botMid1, botOut1);
        pushBevelFacet(-1, -1, botMid0, botIn0, botIn1, botMid1);

        const avgW = norm(add(f0.w, f1.w));
        const rwPos = rotPt(avgW);
        if (dot(rwPos, toCam) > -0.025) {
          const zMid = (topOut0.z + botOut0.z + botOut1.z + topOut1.z) * 0.25;
          const [r, g, b] = mixRgb(shadeEdgeWall([rwPos[0], -rwPos[1], rwPos[2]], [rp[0], -rp[1], rp[2]], view.distance), CREAM_RGB, mistForPoint());
          quads.push({ a: topOut0, b: botOut0, c: botOut1, d: topOut1, z: zMid, fill: `rgb(${r},${g},${b})` });
        }
        const rwNeg: V3 = [-rwPos[0], -rwPos[1], -rwPos[2]];
        if (dot(rwNeg, toCam) > -0.025) {
          const zMid = (botIn0.z + topIn0.z + topIn1.z + botIn1.z) * 0.25;
          const [r, g, b] = mixRgb(shadeEdgeWall([rwNeg[0], -rwNeg[1], rwNeg[2]], [rp[0], -rp[1], rp[2]], view.distance), CREAM_RGB, mistForPoint());
          quads.push({ a: botIn0, b: topIn0, c: topIn1, d: botIn1, z: zMid, fill: `rgb(${r},${g},${b})` });
        }
      }

      // Soft warm recessed shadow & champagne pool before quads
      if (progress > 0.05) {
        const poolGrad = ctx2d.createRadialGradient(
          cx + scale * 0.04,
          cy + scale * 0.06,
          scale * 0.15,
          cx + scale * 0.04,
          cy + scale * 0.06,
          scale * Math.max(pose.ellipseRx, 1.2)
        );
        const fade = Math.min(1, progress * 1.15) * exitFade;
        poolGrad.addColorStop(0, `rgba(189,138,66,${(0.036 * fade).toFixed(3)})`);
        poolGrad.addColorStop(0.75, `rgba(41,27,14,${(0.065 * fade).toFixed(3)})`);
        poolGrad.addColorStop(1, "rgba(247,241,230,0)");
        ctx2d.fillStyle = poolGrad;
        ctx2d.fillRect(0, 0, w, h);
      }

      ctx2d.globalAlpha = exitFade;
      quads.sort((p, q) => p.z - q.z);
      ctx2d.lineJoin = "round";
      ctx2d.lineWidth = 0.55;
      for (const q of quads) {
        ctx2d.fillStyle = q.fill;
        ctx2d.strokeStyle = q.fill;
        ctx2d.beginPath();
        ctx2d.moveTo(sx(q.a.x), sy(q.a.y));
        ctx2d.lineTo(sx(q.b.x), sy(q.b.y));
        ctx2d.lineTo(sx(q.c.x), sy(q.c.y));
        ctx2d.lineTo(sx(q.d.x), sy(q.d.y));
        ctx2d.closePath();
        ctx2d.fill();
        ctx2d.stroke();
      }

      // Embedded 4*PI liquid-gold sheen current
      const inlayAlpha = Math.min(1, Math.max(0, (progress - 0.28) / 0.72));
      if (inlayAlpha > 0.01 && shown > 2) {
        const ambientS = reduce ? 3.97 * Math.PI : ((clock * 0.00095) % FOUR_PI + pose.filamentS * m) % FOUR_PI;
        const maxLapStep = shown === FALLBACK_SEGS ? FALLBACK_SEGS * 2 : shown;
        ctx2d.lineCap = "round";
        for (let i = 0; i < maxLapStep; i++) {
          const lap2 = i >= FALLBACK_SEGS;
          const idx0 = i % FALLBACK_SEGS;
          const idx1 = (i + 1) % FALLBACK_SEGS;
          const f0 = frames[idx0];
          const f1 = frames[idx1];
          const sign0 = lap2 ? -1 : 1;
          const sign1 = !lap2 && idx1 === 0 ? -1 : lap2 && idx1 === 0 ? 1 : sign0;
          const sMid = ((i + 0.5) / (FALLBACK_SEGS * 2)) * FOUR_PI;
          const midN: V3 = mul(add(mul(f0.n, sign0), mul(f1.n, sign1)), 0.5);
          const rn = rotPt(midN);
          const rp = rotPt(mul(add(f0.p, f1.p), 0.5));
          const toCam = norm([-rp[0], -rp[1], view.distance - rp[2]]);
          const vis = Math.min(1, Math.max(0, (dot(rn, toCam) + 0.06) / 0.28));
          if (vis <= 0.02) continue;

          const dAmb = angularDist(sMid, ambientS, FOUR_PI);
          let energy = Math.exp(-(dAmb * dAmb) / 0.34);
          for (const pw of pulses) {
            const prog = Math.min(1, Math.max(0, pw.age / pw.duration));
            const headS = (pw.s0 + prog * FOUR_PI) % FOUR_PI;
            const dClick = angularDist(sMid, headS, FOUR_PI);
            const fadeIn = Math.min(1, prog / 0.08);
            const fadeOut = 1 - Math.min(1, Math.max(0, (prog - 0.45) / 0.55));
            const env = fadeIn * fadeOut;
            energy = Math.max(energy, env * 1.25 * Math.exp(-(dClick * dClick) / 0.2));
          }

          const tFil = CROWN_OFFSET - FILAMENT_V * (CROWN_OFFSET - EDGE_THICKNESS);
          const p0 = projPt(f0, sign0 * FILAMENT_V, sign0 * tFil);
          const p1 = projPt(f1, sign1 * FILAMENT_V, sign1 * tFil);

          const [fr, fg, fb] = mixRgb(rimColor(sMid, [rn[0], -rn[1], rn[2]], ptrProx), [255, 241, 208], Math.min(1, 0.35 + energy * 0.65));
          ctx2d.strokeStyle = `rgba(${fr},${fg},${fb},${(inlayAlpha * vis * (0.22 + 0.65 * energy)).toFixed(3)})`;
          ctx2d.lineWidth = 1.1 + energy * 1.4;
          ctx2d.beginPath();
          ctx2d.moveTo(sx(p0.x), sy(p0.y));
          ctx2d.lineTo(sx(p1.x), sy(p1.y));
          ctx2d.stroke();
        }
      }
      ctx2d.globalAlpha = 1;
    };

    // Avoid redundant 2D/3D work when user has scrolled cleanly past #work (saves GPU while reading lower sections)
    const draw = (progress: number) => {
      if (useWebGL) drawWebGL(progress);
      else drawFallback2D(progress);
    };

    const tick = (t: number) => {
      if (!start) start = t;
      const gap = last ? t - last : 0;
      const dt = last ? Math.min(64, gap) : 16;
      last = t;
      clock += dt;
      // Avoid dropping DPR mid-intro zoom so the ring never flashes resolution during the opening transition
      if (ringIntro.k >= 0.999 && (!useWebGL || w >= 768)) {
        slow = gap > 26 && gap < 250 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 14 && detail > 0.8) {
          detail = detail > 1 ? 1 : 0.75;
          slow = 0;
          size();
        }
      }

      // Frame-rate independent exponential spring damping for silky gyroscopic smoothness
      const k = 1 - Math.exp(-(dt * 0.001) * 3.4);
      lean.x += (lean.tx - lean.x) * k;
      lean.y += (lean.ty - lean.y) * k;
      pointer.active += (pointer.targetActive - pointer.active) * k;
      if (pointer.hasCoords) {
        pointer.smoothX += (pointer.targetX - pointer.smoothX) * k;
        pointer.smoothY += (pointer.targetY - pointer.smoothY) * k;
      }

      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].age += dt;
        if (pulses[i].age >= pulses[i].duration) {
          pulses.splice(i, 1);
        }
      }

      const extProgress = introProgressRef.current;
      const progress =
        typeof extProgress === "number"
          ? Math.min(1, Math.max(0, extProgress))
          : 1;
      if (typeof extProgress !== "number" && clock < 32 && pulses.length === 0 && !reduce) {
        pulses.push({ s0: 0.2, age: 0, duration: 1800 });
      }

      // The intro wakes the renderer when the ring starts to appear.
      if (ringIntro.alpha <= 0.002) {
        raf = 0;
        return;
      }
      draw(progress);
      const poseActive = poseRef ? poseRef.current.active : true;
      const pinned = poseRef && !poseRef.current.isDesktop && poseRef.current.morph === 1;
      if (visible && poseActive && !pinned) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    size();
    if (reduce) {
      clock = 0;
      const renderReduced = () => {
        const ext = introProgressRef.current;
        draw(typeof ext === "number" ? Math.min(1, Math.max(0, ext)) : 1);
      };
      redrawRef.current = renderReduced;
      if (wakeRef) wakeRef.current = renderReduced;
      renderReduced();
      const ro = new ResizeObserver(() => {
        size();
        renderReduced();
      });
      ro.observe(canvas);
      return () => {
        redrawRef.current = null;
        if (wakeRef) wakeRef.current = null;
        ro.disconnect();
        if (useWebGL && gl) {
          if (shadowVao) gl.deleteVertexArray(shadowVao);
          if (shadowVbo) gl.deleteBuffer(shadowVbo);
          if (mobiusVao) gl.deleteVertexArray(mobiusVao);
          if (mobiusVbo) gl.deleteBuffer(mobiusVbo);
          if (mobiusEbo) gl.deleteBuffer(mobiusEbo);
          if (shadowProg) gl.deleteProgram(shadowProg);
          if (mobiusProg) gl.deleteProgram(mobiusProg);
        }
      };
    }

    const wake = () => {
      if (!visible) return;
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    if (wakeRef) wakeRef.current = wake;
    redrawRef.current = () => {
      if (!raf && visible) wake();
    };

    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    let onScreen = true;
    const syncVisibility = () => {
      const was = visible;
      visible = onScreen && !document.hidden;
      if (visible && !was) {
        wake();
      } else if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      syncVisibility();
    });
    io.observe(canvas);

    const onVis = () => {
      syncVisibility();
    };
    document.addEventListener("visibilitychange", onVis);

    const setPointerTarget = (clientX: number, clientY: number) => {
      lean.tx = Math.max(-1, Math.min(1, (clientX / Math.max(1, window.innerWidth) - 0.5) * 2));
      lean.ty = Math.max(-1, Math.min(1, (clientY / Math.max(1, window.innerHeight) - 0.5) * 2));
      pointer.targetX = clientX;
      pointer.targetY = clientY;
      if (!pointer.hasCoords) {
        pointer.smoothX = clientX;
        pointer.smoothY = clientY;
        pointer.hasCoords = true;
      }
      pointer.targetActive = 1;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.buttons === 0 && e.pressure === 0) return;
      setPointerTarget(e.clientX, e.clientY);
    };

    const onLeave = () => {
      pointer.targetActive = 0;
      lean.tx = 0;
      lean.ty = 0;
    };

    const onTouchEnd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        pointer.targetActive = 0;
        lean.tx = 0;
        lean.ty = 0;
      }
    };

    const onDown = (e: PointerEvent) => {
      if (w <= 0 || h <= 0 || currentScale <= 0 || currentMorph > 0.6) return;
      if (e.pointerType !== "mouse") {
        setPointerTarget(e.clientX, e.clientY);
      }
      const pose = getPose();
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left - currentCx) / currentScale;
      const ny = (e.clientY - rect.top - currentCy) / currentScale;
      const unskewY = ny / Math.max(0.45, Math.cos(currentView.rotX + pose.planeTilt * (1 - pose.morph)));
      const rawAngle = Math.atan2(unskewY / Math.max(0.5, pose.ellipseRy), nx / Math.max(0.5, pose.ellipseRx));
      const uClick = ((rawAngle - (currentView.rotZ ?? 0)) % TAU + TAU) % TAU;

      const fClick = frame(uClick, currentTwist, 0, DEFAULT_TWIST_CENTER, pose.ellipseRx, pose.ellipseRy);
      const rn = rotateBeltPoint([fClick.n[0], -fClick.n[1], fClick.n[2]], pose.planeTilt, currentView.rotY, currentView.rotX, currentView.rotZ ?? 0);
      const rp = rotateBeltPoint([fClick.p[0], -fClick.p[1], fClick.p[2]], pose.planeTilt, currentView.rotY, currentView.rotX, currentView.rotZ ?? 0);
      const toCam = norm([-rp[0], -rp[1], currentView.distance - rp[2]]);
      const s0 = dot(rn, toCam) >= 0 ? uClick : uClick + TAU;

      if (pulses.length >= 4) pulses.shift();
      pulses.push({ s0, age: 0, duration: 2600 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onTouchEnd, { passive: true });
    window.addEventListener("pointercancel", onTouchEnd, { passive: true });
    if (fine) {
      document.addEventListener("mouseleave", onLeave);
    }
    window.addEventListener("pointerdown", onDown, { passive: true });

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      redrawRef.current = null;
      if (wakeRef) wakeRef.current = null;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onTouchEnd);
      window.removeEventListener("pointercancel", onTouchEnd);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      if (useWebGL && gl) {
        if (shadowVao) gl.deleteVertexArray(shadowVao);
        if (shadowVbo) gl.deleteBuffer(shadowVbo);
        if (mobiusVao) gl.deleteVertexArray(mobiusVao);
        if (mobiusVbo) gl.deleteBuffer(mobiusVbo);
        if (mobiusEbo) gl.deleteBuffer(mobiusEbo);
        if (shadowProg) gl.deleteProgram(shadowProg);
        if (mobiusProg) gl.deleteProgram(mobiusProg);
      }
    };
  }, [delay, poseRef, wakeRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("block h-full w-full", className)} />;
}
