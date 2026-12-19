import * as THREE from "three";

// The oval section makes half a turn around the loop. Opposite edges meet at the seam.
export function ribbon(segments: number) {
  const sides = 16;
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(segments * sides * 3), 3);
  const colors = new THREE.BufferAttribute(new Float32Array(position.array.length), 3);
  const bronze = new THREE.Color("#da934f");
  const titanium = new THREE.Color("#929da9");
  const indices: number[] = [];
  for (let i = 0; i < segments; i++) {
    const next = (i + 1) % segments;
    const shift = next === 0 ? sides / 2 : 0;
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const b = i * sides + (j + 1) % sides;
      const c = next * sides + (j + shift) % sides;
      const d = next * sides + (j + shift + 1) % sides;
      indices.push(a, c, b, b, c, d);
      const color = j % (sides / 2) === 0 ? titanium : bronze;
      colors.setXYZ(a, color.r, color.g, color.b);
    }
  }
  geometry.setIndex(indices);
  geometry.setAttribute("position", position);
  geometry.setAttribute("color", colors);
  const material = new THREE.MeshStandardMaterial({
    metalness: .94, roughness: .24, vertexColors: true, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  function shape(twist: number, spread: number) {
    for (let i = 0; i < segments; i++) {
      const t = 2 * Math.PI * i / segments;
      const u = t / 2 + twist;
      const x = Math.cos(t), y = Math.sin(t);
      for (let j = 0; j < sides; j++) {
        const a = j * Math.PI * 2 / sides;
        const width = .36 * Math.cos(a);
        const depth = .052 * Math.sin(a);
        const r = 1 + width * Math.cos(u) - depth * Math.sin(u);
        const z = width * Math.sin(u) + depth * Math.cos(u);
        position.setXYZ(i * sides + j, x * r * (1 + spread * .42),
          y * r * (1 - .28 * spread) + spread * .18 * Math.sin(2 * t),
          z + .25 * Math.sin(2 * t));
      }
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  return { mesh, shape };
}
