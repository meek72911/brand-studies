import * as THREE from 'three';
import {
  CASE_PRESETS,
  DIAL_PRESETS,
  STRAP_PRESETS,
  createCasebackEngravingTexture,
  createDialTextures,
  createGenevaStripeTexture,
  createPerlageTexture,
  createStrapTextures,
} from './textures.js';

/**
 * Helper: creates a spoked horological gear wheel extruded with teeth.
 */
function createGearMesh({ outerR, innerR, teeth, thickness, spokes = 5, material }) {
  const shape = new THREE.Shape();
  const rootR = outerR * 0.87;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.42;
    const a3 = a0 + step * 0.64;
    if (i === 0) shape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    else shape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * rootR, Math.sin(a3) * rootR);
  }
  shape.closePath();

  // Cutout spokes
  if (spokes > 0 && innerR < rootR * 0.72) {
    const holeInner = Math.max(innerR * 1.45, rootR * 0.28);
    const holeOuter = rootR * 0.78;
    const arcStep = (Math.PI * 2) / spokes;
    const gap = 0.24;
    for (let s = 0; s < spokes; s++) {
      const sa0 = s * arcStep + gap * 0.5;
      const sa1 = (s + 1) * arcStep - gap * 0.5;
      const hole = new THREE.Path();
      hole.absarc(0, 0, holeOuter, sa0, sa1, false);
      hole.absarc(0, 0, holeInner, sa1, sa0, true);
      hole.closePath();
      shape.holes.push(hole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.14,
    bevelSize: outerR * 0.012,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  return new THREE.Mesh(geo, material);
}

/**
 * Helper: creates a razor-sharp faceted Dauphine hand geometry with central ridge peak.
 */
function createDauphineHand(length, tailLen, halfWidth, ridgeHeight, matPolished, matLume) {
  const g = new THREE.Group();
  const hw = halfWidth;
  const rh = ridgeHeight;

  // 4-facet diamond ridge pyramid extruded manually for ultra-crisp specular split
  const positions = new Float32Array([
    // Left facet
    0, length, 0.008,  -hw, 0, 0,   0, 0, rh,
    0, 0, rh,          -hw, 0, 0,   0, -tailLen, 0.005,
    // Right facet
    0, length, 0.008,   0, 0, rh,   hw, 0, 0,
    0, 0, rh,           hw, 0, 0,   0, -tailLen, 0.005,
    // Back cap
    0, length, 0.008,   hw, 0, 0,  -hw, 0, 0,
    0, -tailLen, 0.005, -hw, 0, 0,  hw, 0, 0,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, matPolished);
  g.add(mesh);

  if (matLume) {
    const lume = new THREE.Mesh(
      new THREE.BoxGeometry(halfWidth * 0.34, length * 0.56, 0.016),
      matLume
    );
    lume.position.set(0, length * 0.44, rh * 0.62);
    g.add(lume);
  }

  return g;
}

/**
 * Helper: creates a realistic sculpted watch strap curving smoothly around a wrist contour.
 */
function createCurvedStrap(direction, material) {
  // direction: +1 for 12 o'clock strap, -1 for 6 o'clock strap
  const length = 3.05;
  const segs = 28;
  const widthTop = 1.12;
  const widthTip = 0.94;
  const thickness = 0.22;

  const shape = new THREE.Shape();
  // Create rounded cross section
  const r = 0.06;
  const w = 1;
  const h = thickness;
  shape.moveTo(-w / 2 + r, -h / 2);
  shape.lineTo(w / 2 - r, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  shape.lineTo(w / 2, h / 2 - r);
  shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  shape.lineTo(-w / 2 + r, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  shape.lineTo(-w / 2, -h / 2 + r);
  shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);

  // Build swept tapered geometry manually along gentle downward wrist arc
  const ringPts = shape.getPoints(16);
  const cols = ringPts.length;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const dist = 1.72 + t * length;
    // Slight realistic taper and smooth downward bend into negative Z
    const taper = THREE.MathUtils.lerp(widthTop, widthTip, t);
    const crownTaper = t > 0.92 ? 1 - Math.pow((t - 0.92) / 0.08, 2) * 0.42 : 1;
    const thickScale = THREE.MathUtils.lerp(1.0, 0.56, t);
    const bendY = direction * (1.72 + Math.sin(t * 1.15) * 2.15 + t * 0.85);
    const bendZ = -0.14 - Math.pow(t, 1.85) * 1.85;
    const angle = -direction * Math.pow(t, 1.1) * 0.82;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    for (let j = 0; j < cols; j++) {
      const px = ringPts[j].x * taper * crownTaper;
      const py = ringPts[j].y * thickScale;
      // Rotate local cross-section normal by strap tangent slope
      const wy = bendY + py * sinA;
      const wz = bendZ + py * cosA;
      positions.push(px, wy, wz);
      uvs.push(j / (cols - 1), t);
    }
  }

  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j;
      const b = (i + 1) * cols + j;
      const c = (i + 1) * cols + (j + 1);
      const d = i * cols + (j + 1);
      if (direction > 0) {
        indices.push(a, d, b, d, c, b);
      } else {
        indices.push(a, b, d, d, b, c);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  return new THREE.Mesh(geo, material);
}

/**
 * Constructs the complete, layered, animatable 3D Archeval Meridian Nº 01 watch.
 */
export function buildWatchModel() {
  const root = new THREE.Group();
  root.name = 'ArchevalWatchRoot';

  const layers = {
    crystal: new THREE.Group(),
    bezel: new THREE.Group(),
    hands: new THREE.Group(),
    dial: new THREE.Group(),
    movement: new THREE.Group(),
    case: new THREE.Group(),
    caseback: new THREE.Group(),
    strap: new THREE.Group(),
  };

  Object.entries(layers).forEach(([k, g]) => {
    g.name = `layer_${k}`;
    root.add(g);
  });

  // --- Shared dynamic materials ---
  const caseMat = new THREE.MeshStandardMaterial({
    color: CASE_PRESETS.rosegold.color,
    metalness: 1.0,
    roughness: 0.14,
    envMapIntensity: 1.45,
  });

  const caseBrushedMat = new THREE.MeshStandardMaterial({
    color: CASE_PRESETS.rosegold.brushedColor,
    metalness: 0.98,
    roughness: 0.30,
    envMapIntensity: 1.25,
  });

  const handAccentMat = new THREE.MeshStandardMaterial({
    color: CASE_PRESETS.rosegold.color,
    metalness: 1.0,
    roughness: 0.11,
    envMapIntensity: 1.6,
  });

  const lumeMat = new THREE.MeshStandardMaterial({
    color: 0xe6f2e2,
    emissive: 0x9cd9c2,
    emissiveIntensity: 0.28,
    roughness: 0.65,
    metalness: 0.0,
  });

  const sapphireMat = new THREE.MeshPhysicalMaterial({
    color: 0xdceeff,
    transparent: true,
    opacity: 0.22,
    roughness: 0.03,
    metalness: 0.04,
    ior: 1.77,
    reflectivity: 0.95,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.85,
    depthWrite: false,
  });

  const strapTextures = createStrapTextures('inkblue');
  const strapMat = new THREE.MeshStandardMaterial({
    map: strapTextures.map,
    bumpMap: strapTextures.bumpMap,
    bumpScale: 0.045,
    roughness: 0.72,
    metalness: 0.04,
    envMapIntensity: 0.55,
  });

  let dialTextures = createDialTextures('midnight');
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTextures.map,
    bumpMap: dialTextures.bumpMap,
    bumpScale: 0.015,
    roughnessMap: dialTextures.roughnessMap,
    roughness: 0.82,
    metalness: DIAL_PRESETS.midnight.metalness,
    envMapIntensity: 1.55,
  });

  // --- 1. MIDCASE + LUGS + FLUTED CROWN ---
  const midcaseProfile = [
    new THREE.Vector2(1.56, -0.34),
    new THREE.Vector2(1.83, -0.34),
    new THREE.Vector2(1.89, -0.26),
    new THREE.Vector2(1.91, -0.10),
    new THREE.Vector2(1.91, 0.14),
    new THREE.Vector2(1.87, 0.24),
    new THREE.Vector2(1.66, 0.24),
    new THREE.Vector2(1.60, 0.18),
    new THREE.Vector2(1.56, -0.34),
  ];
  const midcaseGeo = new THREE.LatheGeometry(midcaseProfile, 96);
  midcaseGeo.rotateX(Math.PI / 2);
  const midcase = new THREE.Mesh(midcaseGeo, caseBrushedMat);
  layers.case.add(midcase);

  // Polished midcase upper chamfer lip
  const upperLipGeo = new THREE.TorusGeometry(1.86, 0.032, 16, 96);
  const upperLip = new THREE.Mesh(upperLipGeo, caseMat);
  upperLip.position.z = 0.22;
  layers.case.add(upperLip);

  // Inner rehaut ring (polished stepped dial surround)
  const rehautGeo = new THREE.CylinderGeometry(1.63, 1.59, 0.26, 72, 1, true);
  rehautGeo.rotateX(Math.PI / 2);
  const rehautMat = caseMat.clone();
  rehautMat.side = THREE.DoubleSide;
  const rehaut = new THREE.Mesh(rehautGeo, rehautMat);
  rehaut.position.z = 0.13;
  layers.case.add(rehaut);

  // 4 Swept Chamfered Lugs
  const lugShape = new THREE.Shape();
  lugShape.moveTo(0, 0.20);
  lugShape.bezierCurveTo(0.42, 0.18, 0.72, -0.05, 0.90, -0.44);
  lugShape.lineTo(0.84, -0.52);
  lugShape.bezierCurveTo(0.62, -0.26, 0.34, -0.24, 0, -0.28);
  lugShape.closePath();
  const lugGeo = new THREE.ExtrudeGeometry(lugShape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.048,
    bevelSize: 0.04,
    bevelSegments: 5,
    curveSegments: 24,
  });
  lugGeo.translate(0, 0, -0.16);

  [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ].forEach(([sx, sy]) => {
    const lug = new THREE.Mesh(lugGeo, caseMat);
    lug.rotation.z = sy > 0 ? Math.PI / 2 : -Math.PI / 2;
    lug.rotation.y = Math.PI / 2;
    lug.position.set(sx * 0.72, sy * 1.54, 0.02);
    // Slight inward sculptural angle
    lug.rotation.x = sy * sx * 0.06;
    if (sx < 0) lug.scale.z = -1;
    layers.case.add(lug);
  });

  // Fluted Winding Crown at 3 o'clock
  const crownGroup = new THREE.Group();
  crownGroup.position.set(2.04, 0, -0.02);
  crownGroup.rotation.z = Math.PI / 2;
  const crownStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.24, 24),
    caseBrushedMat
  );
  crownStem.position.y = 0.09;
  crownGroup.add(crownStem);

  const crownBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.26, 0.24, 48),
    caseMat
  );
  crownBody.position.y = -0.04;
  crownGroup.add(crownBody);

  // 24 machined knurls around crown flank
  const knurlGeo = new THREE.BoxGeometry(0.032, 0.22, 0.038);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const knurl = new THREE.Mesh(knurlGeo, caseMat);
    knurl.position.set(Math.cos(a) * 0.275, -0.04, Math.sin(a) * 0.275);
    knurl.rotation.y = -a;
    crownGroup.add(knurl);
  }
  const crownCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.26, 0.04, 36),
    caseMat
  );
  crownCap.position.y = -0.17;
  crownGroup.add(crownCap);
  layers.case.add(crownGroup);

  // --- 2. CONCAVE STEPPED BEZEL ---
  const bezelProfile = [
    new THREE.Vector2(1.60, 0.21),
    new THREE.Vector2(1.88, 0.21),
    new THREE.Vector2(1.84, 0.31),
    new THREE.Vector2(1.74, 0.39),
    new THREE.Vector2(1.61, 0.39),
    new THREE.Vector2(1.59, 0.32),
    new THREE.Vector2(1.60, 0.21),
  ];
  const bezelGeo = new THREE.LatheGeometry(bezelProfile, 96);
  bezelGeo.rotateX(Math.PI / 2);
  const bezel = new THREE.Mesh(bezelGeo, caseMat);
  layers.bezel.add(bezel);

  // --- 3. DOMED SAPPHIRE CRYSTAL ---
  const crystalProfile = [];
  const cSteps = 20;
  for (let i = 0; i <= cSteps; i++) {
    const t = i / cSteps;
    const rad = t * 1.61;
    const z = 0.375 + Math.cos(t * Math.PI * 0.5) * 0.145;
    crystalProfile.push(new THREE.Vector2(rad, z));
  }
  // Thin inner dome return
  crystalProfile.push(new THREE.Vector2(1.61, 0.34));
  const crystalGeo = new THREE.LatheGeometry(crystalProfile, 84);
  crystalGeo.rotateX(Math.PI / 2);
  const crystal = new THREE.Mesh(crystalGeo, sapphireMat);
  layers.crystal.add(crystal);

  // Crisp subtle AR blue bezel-edge shimmer ring
  const arRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.595, 0.011, 12, 96),
    new THREE.MeshBasicMaterial({
      color: 0x8cc8ff,
      transparent: true,
      opacity: 0.18,
    })
  );
  arRing.position.z = 0.365;
  layers.crystal.add(arRing);

  // --- 4. DIAL PLATE + APPLIED 3D BATONS + RECESSED 24H RING ---
  // Use CircleGeometry for exact upright Planar UV mapping (+Y up, 12 o'clock top, 6 o'clock subdial bottom!)
  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(1.60, 96), dialMat);
  dialFace.position.z = 0.11;
  layers.dial.add(dialFace);

  const dialBacking = new THREE.Mesh(
    new THREE.CylinderGeometry(1.60, 1.60, 0.045, 72),
    caseBrushedMat
  );
  dialBacking.rotation.x = Math.PI / 2;
  dialBacking.position.z = 0.085;
  layers.dial.add(dialBacking);

  // Applied 3D faceted baton hour indices (double baton at 12 o'clock!)
  const batonMat = new THREE.MeshStandardMaterial({
    color: CASE_PRESETS.rosegold.color,
    metalness: 0.96,
    roughness: 0.14,
    emissive: 0x2e1a0e,
    emissiveIntensity: 0.35,
    envMapIntensity: 1.9,
  });
  const batonGeo = new THREE.BoxGeometry(0.056, 0.245, 0.048);
  const pipGeo = new THREE.SphereGeometry(0.025, 14, 14);
  for (let i = 0; i < 12; i++) {
    if (i === 6) continue; // Keep space clean for the 24h subdial rim
    const a = -(i / 12) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.rotation.z = a;
    if (i === 0) {
      const b1 = new THREE.Mesh(batonGeo, batonMat);
      b1.position.set(-0.054, 1.24, 0.138);
      const b2 = new THREE.Mesh(batonGeo, batonMat);
      b2.position.set(0.054, 1.24, 0.138);
      holder.add(b1, b2);
    } else {
      const b = new THREE.Mesh(batonGeo, batonMat);
      b.position.set(0, 1.24, 0.138);
      holder.add(b);
    }
    const pip = new THREE.Mesh(pipGeo, lumeMat);
    pip.scale.set(1, 1, 0.55);
    pip.position.set(0, 1.44, 0.128);
    holder.add(pip);
    layers.dial.add(holder);
  }

  // Thin applied rose-gold frame ring around 6 o'clock 24h subdial (matches UV subY = -r * 0.39!)
  const subRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.452, 0.018, 14, 64),
    batonMat
  );
  subRing.position.set(0, -0.612, 0.122);
  layers.dial.add(subRing);

  // --- 5. FACETED 3D HANDS ---
  const hourHand = createDauphineHand(0.95, 0.22, 0.075, 0.036, handAccentMat, lumeMat);
  hourHand.position.z = 0.18;
  layers.hands.add(hourHand);

  const minuteHand = createDauphineHand(1.38, 0.28, 0.056, 0.030, handAccentMat, lumeMat);
  minuteHand.position.z = 0.23;
  layers.hands.add(minuteHand);

  // Slender lancet seconds hand with round counterweight
  const secondHand = new THREE.Group();
  secondHand.position.z = 0.275;
  const secBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.015, 1.72, 0.012),
    handAccentMat
  );
  secBlade.position.y = 0.56;
  const secCounter = new THREE.Mesh(
    new THREE.TorusGeometry(0.055, 0.013, 10, 28),
    handAccentMat
  );
  secCounter.position.y = -0.34;
  secondHand.add(secBlade, secCounter);
  layers.hands.add(secondHand);

  // Central cannon pinion cap
  const centerPin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.088, 0.085, 28),
    handAccentMat
  );
  centerPin.rotation.x = Math.PI / 2;
  centerPin.position.z = 0.275;
  layers.hands.add(centerPin);

  // 24-hour subdial hand (centered cleanly inside subdial ring)
  const subHand = createDauphineHand(0.32, 0.08, 0.028, 0.018, handAccentMat, null);
  subHand.position.set(0, -0.612, 0.148);
  layers.hands.add(subHand);

  // --- 6. CALIBRE AR-01 MECHANICAL MOVEMENT (Exhibition Caseback!) ---
  const genevaTex = createGenevaStripeTexture();
  const perlageTex = createPerlageTexture();

  const bridgeMat = new THREE.MeshStandardMaterial({
    map: genevaTex.map,
    bumpMap: genevaTex.bumpMap,
    bumpScale: 0.022,
    metalness: 0.96,
    roughness: 0.24,
    envMapIntensity: 1.5,
  });

  const plateMat = new THREE.MeshStandardMaterial({
    map: perlageTex.map,
    bumpMap: perlageTex.bumpMap,
    bumpScale: 0.025,
    metalness: 0.92,
    roughness: 0.32,
    envMapIntensity: 1.3,
  });

  const brassGearMat = new THREE.MeshStandardMaterial({
    color: 0xe6be72,
    metalness: 1.0,
    roughness: 0.20,
    envMapIntensity: 1.5,
  });

  const steelGearMat = new THREE.MeshStandardMaterial({
    color: 0xd0d6e0,
    metalness: 1.0,
    roughness: 0.18,
    envMapIntensity: 1.45,
  });

  const bluedScrewMat = new THREE.MeshStandardMaterial({
    color: 0x1e60cf,
    metalness: 0.94,
    roughness: 0.12,
    emissive: 0x071a3d,
    emissiveIntensity: 0.35,
    envMapIntensity: 1.65,
  });

  // High-FPS glossy crimson synthetic ruby material (no extra transmission render pass!)
  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: 0xc91244,
    emissive: 0x6b0622,
    emissiveIntensity: 0.78,
    roughness: 0.04,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.94,
  });

  const rotorGoldMat = new THREE.MeshStandardMaterial({
    color: 0xe0a278,
    metalness: 1.0,
    roughness: 0.16,
    envMapIntensity: 1.7,
  });

  // Mainplate base disc (perlage finishing visible from back -Z)
  const mainplate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.48, 1.48, 0.16, 72),
    plateMat
  );
  mainplate.rotation.x = Math.PI / 2;
  mainplate.position.z = -0.06;
  layers.movement.add(mainplate);

  // Sculpted Geneva-striped three-quarter upper bridge
  const bShape = new THREE.Shape();
  bShape.absarc(0, 0, 1.36, Math.PI * 0.16, Math.PI * 1.48, false);
  bShape.quadraticCurveTo(0.18, -0.35, 0.38, -0.05);
  bShape.quadraticCurveTo(0.55, 0.25, 1.18, 0.65);
  bShape.closePath();
  const bGeo = new THREE.ExtrudeGeometry(bShape, {
    depth: 0.085,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 3,
  });
  bGeo.translate(0, 0, -0.185);
  const bridge = new THREE.Mesh(bGeo, bridgeMat);
  layers.movement.add(bridge);

  // Balance cock bridge holding balance wheel
  const cockShape = new THREE.Shape();
  cockShape.moveTo(0.12, -0.15);
  cockShape.lineTo(1.22, -0.45);
  cockShape.quadraticCurveTo(1.36, -0.58, 1.12, -0.78);
  cockShape.lineTo(0.52, -0.68);
  cockShape.quadraticCurveTo(0.28, -0.46, 0.12, -0.15);
  const cockGeo = new THREE.ExtrudeGeometry(cockShape, {
    depth: 0.065,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  cockGeo.translate(0, 0, -0.22);
  layers.movement.add(new THREE.Mesh(cockGeo, bridgeMat));

  // Intermeshing Gear Train (positioned on rear face of bridge for dramatic exhibition depth!)
  const gear1 = createGearMesh({ outerR: 0.44, innerR: 0.08, teeth: 28, thickness: 0.048, spokes: 5, material: brassGearMat });
  gear1.position.set(-0.42, -0.46, -0.228);
  layers.movement.add(gear1);

  const gear2 = createGearMesh({ outerR: 0.31, innerR: 0.06, teeth: 20, thickness: 0.046, spokes: 4, material: steelGearMat });
  gear2.position.set(0.14, -0.78, -0.222);
  layers.movement.add(gear2);

  const barrel = createGearMesh({ outerR: 0.54, innerR: 0.10, teeth: 34, thickness: 0.055, spokes: 0, material: steelGearMat });
  barrel.position.set(-0.58, 0.44, -0.220);
  layers.movement.add(barrel);

  // Oscillating Balance Wheel + Spiral Hairspring (28,800 vph = 4 Hz!)
  const balanceGroup = new THREE.Group();
  balanceGroup.position.set(0.68, -0.42, -0.232);
  const balRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.40, 0.038, 14, 48),
    brassGearMat
  );
  balanceGroup.add(balRim);
  const balCross = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.048, 0.025),
    brassGearMat
  );
  balanceGroup.add(balCross);
  // Balance rim regulating weights
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.035, 10), caseMat);
    wt.rotation.x = Math.PI / 2;
    wt.position.set(Math.cos(a) * 0.40, Math.sin(a) * 0.40, 0);
    balanceGroup.add(wt);
  }
  // Delicate blued hairspring spiral
  const spiralPts = [];
  for (let i = 0; i < 90; i++) {
    const t = i / 89;
    const a = t * Math.PI * 7.5;
    const r = 0.045 + t * 0.22;
    spiralPts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, -0.024));
  }
  const springGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPts), 96, 0.007, 6, false);
  const spring = new THREE.Mesh(springGeo, bluedScrewMat);
  balanceGroup.add(spring);
  layers.movement.add(balanceGroup);

  // Ruby jewel bearings in gold chatons
  const jewelCoords = [
    [0.68, -0.50, -0.255, 0.08],
    [-0.36, -0.54, -0.215, 0.065],
    [0.16, -0.76, -0.205, 0.055],
    [-0.62, 0.42, -0.215, 0.075],
    [0.0, 0.0, -0.255, 0.09],
    [-0.82, -0.22, -0.205, 0.05],
  ];
  jewelCoords.forEach(([x, y, z, r]) => {
    const chaton = new THREE.Mesh(
      new THREE.TorusGeometry(r * 1.15, r * 0.28, 12, 24),
      brassGearMat
    );
    chaton.position.set(x, y, z);
    const jewel = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.85, r * 0.85, 0.04, 20),
      rubyMat
    );
    jewel.rotation.x = Math.PI / 2;
    jewel.position.set(x, y, z - 0.004);
    layers.movement.add(chaton, jewel);
  });

  // Heat-blued slotted screws
  const screwCoords = [
    [-0.14, 0.92], [-0.95, 0.72], [-1.05, -0.18], [-0.22, 0.28],
    [0.44, 0.88], [0.92, 0.48], [0.22, -0.26], [1.08, -0.72],
    [-0.58, -0.92],
  ];
  screwCoords.forEach(([x, y]) => {
    const screw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.032, 18),
      bluedScrewMat
    );
    screw.rotation.x = Math.PI / 2;
    screw.position.set(x, y, -0.208);
    layers.movement.add(screw);
  });

  // Skeletonized 22k Gold Winding Rotor
  const rotorGroup = new THREE.Group();
  rotorGroup.position.set(0, 0, -0.28);
  const rotorShape = new THREE.Shape();
  rotorShape.absarc(0, 0, 1.40, Math.PI * 1.04, Math.PI * 1.96, false);
  rotorShape.lineTo(1.06, -0.06);
  rotorShape.absarc(0, 0, 1.06, Math.PI * 1.94, Math.PI * 1.06, true);
  rotorShape.closePath();

  // Connecting skeleton spokes to central ball bearing
  const hubGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.055, 32);
  hubGeo.rotateX(Math.PI / 2);
  rotorGroup.add(new THREE.Mesh(hubGeo, steelGearMat));

  const rimGeo = new THREE.ExtrudeGeometry(rotorShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  rimGeo.translate(0, 0, -0.027);
  rotorGroup.add(new THREE.Mesh(rimGeo, rotorGoldMat));

  [-0.58, 0, 0.58].forEach((ang) => {
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 1.02, 0.038),
      rotorGoldMat
    );
    spoke.rotation.z = ang;
    spoke.position.set(Math.sin(ang) * 0.56, -Math.cos(ang) * 0.56, 0);
    rotorGroup.add(spoke);
  });
  rotorGroup.rotation.z = 0.55;
  layers.movement.add(rotorGroup);

  // --- 7. EXHIBITION CASEBACK RING + ENGRAVING + REAR SAPPHIRE ---
  const backShape = new THREE.Shape();
  backShape.absarc(0, 0, 1.84, 0, Math.PI * 2, false);
  const backHole = new THREE.Path();
  backHole.absarc(0, 0, 1.44, 0, Math.PI * 2, true);
  backShape.holes.push(backHole);
  const backGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 64,
  });
  backGeo.translate(0, 0, -0.43);
  layers.caseback.add(new THREE.Mesh(backGeo, caseBrushedMat));

  const engravingTex = createCasebackEngravingTexture();
  const engravingPlane = new THREE.Mesh(
    new THREE.RingGeometry(1.44, 1.84, 72),
    new THREE.MeshBasicMaterial({
      map: engravingTex,
      transparent: true,
      opacity: 0.72,
    })
  );
  engravingPlane.rotation.y = Math.PI; // readable when flipped to rear
  engravingPlane.position.z = -0.458;
  layers.caseback.add(engravingPlane);

  const rearGlass = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 72),
    sapphireMat
  );
  rearGlass.rotation.y = Math.PI;
  rearGlass.position.z = -0.37;
  layers.caseback.add(rearGlass);

  // --- 8. CURVED ALLIGATOR STRAPS ---
  const topStrap = createCurvedStrap(1, strapMat);
  const botStrap = createCurvedStrap(-1, strapMat);
  layers.strap.add(topStrap, botStrap);

  // Sculpted strap keepers
  const keeperGeo = new THREE.BoxGeometry(1.16, 0.18, 0.34);
  const keeper1 = new THREE.Mesh(keeperGeo, strapMat);
  keeper1.position.set(0, 2.38, -0.32);
  keeper1.rotation.x = -0.22;
  layers.strap.add(keeper1);

  // --- Live Material Switchers ---
  function setCase(key) {
    const p = CASE_PRESETS[key];
    if (!p) return;
    caseMat.color.setHex(p.color);
    caseBrushedMat.color.setHex(p.brushedColor);
    handAccentMat.color.setHex(p.color);
    batonMat.color.setHex(p.color);
    caseMat.roughness = key === 'titanium' ? 0.24 : 0.13;
    caseBrushedMat.roughness = key === 'titanium' ? 0.38 : 0.28;
  }

  function setDial(key) {
    const p = DIAL_PRESETS[key];
    if (!p) return;
    if (dialTextures) {
      dialTextures.map.dispose();
      dialTextures.bumpMap.dispose();
      dialTextures.roughnessMap.dispose();
    }
    dialTextures = createDialTextures(key);
    dialMat.map = dialTextures.map;
    dialMat.bumpMap = dialTextures.bumpMap;
    dialMat.roughnessMap = dialTextures.roughnessMap;
    dialMat.metalness = p.metalness;
    dialMat.needsUpdate = true;
  }

  function setStrap(key) {
    const p = STRAP_PRESETS[key];
    if (!p) return;
    if (strapMat.map) strapMat.map.dispose();
    if (strapMat.bumpMap) strapMat.bumpMap.dispose();
    const t = createStrapTextures(key);
    strapMat.map = t.map;
    strapMat.bumpMap = t.bumpMap;
    strapMat.needsUpdate = true;
  }

  // Smooth exploded view interpolation helper (0 = assembled, 1 = full anatomy cutaway)
  const explodeOffsets = {
    crystal: 1.95,
    bezel: 1.22,
    hands: 0.72,
    dial: 0.22,
    case: -0.22,
    movement: -1.05,
    caseback: -1.90,
  };

  function setExplode(amount) {
    Object.entries(explodeOffsets).forEach(([k, dz]) => {
      layers[k].position.z = dz * amount;
    });
    // Slightly fade straps out when fully exploded so floating watch architecture shines
    layers.strap.position.z = -0.35 * amount;
    layers.strap.scale.setScalar(1 - 0.04 * amount);
  }

  // Live mechanical time & 4 Hz balance animation updater
  let rotorVel = 0;
  let rotorAngle = 0.55;
  let lastRotorBias = 0;

  function updateTime(date, selectedOffsetMin = 0, homeOffsetMin = 0) {
    const utcMs = date.getTime();
    const msInSec = date.getMilliseconds();
    const sec = date.getSeconds() + msInSec / 1000;
    const utcMinTotal = Math.floor(utcMs / 60000);
    // Compute local mins via provided offset (minutes east of UTC)
    const localMins = ((utcMinTotal + selectedOffsetMin) % 1440 + 1440) % 1440;
    const homeMins = ((utcMinTotal + homeOffsetMin) % 1440 + 1440) % 1440;

    // 8 beats per second (4 Hz) authentic mechanical sweep!
    const steppedSec = Math.floor(sec * 8) / 8;

    hourHand.rotation.z = -((localMins / 60) % 12) * (Math.PI / 6);
    minuteHand.rotation.z = -(localMins % 60) * (Math.PI / 30);
    secondHand.rotation.z = -steppedSec * (Math.PI / 30);
    // 24h subdial anchored to London Home Time (12 at top, 24 at bottom)
    subHand.rotation.z = -((homeMins / 60) / 24) * Math.PI * 2 + Math.PI;
  }

  function updateMechanics(elapsed, dt, scrollVelocity = 0) {
    // Authentic 4 Hz (28,800 vph) sinusoidal balance wheel oscillation!
    balanceGroup.rotation.z = Math.sin(elapsed * Math.PI * 8) * 1.45;
    gear1.rotation.z = elapsed * 0.42;
    gear2.rotation.z = -elapsed * 0.65;
    barrel.rotation.z = elapsed * 0.08;

    // Rotor swings gently with gravity & reacts smoothly to page scroll velocity!
    const targetBias = Math.sin(elapsed * 0.45) * 0.25 + THREE.MathUtils.clamp(scrollVelocity * 0.008, -1.2, 1.2);
    rotorVel += (targetBias - (rotorAngle - 0.55) * 1.8) * dt * 2.4;
    rotorVel *= Math.pow(0.28, dt);
    rotorAngle += rotorVel * dt + (targetBias - lastRotorBias) * 0.08;
    lastRotorBias = targetBias;
    rotorGroup.rotation.z = rotorAngle;
  }

  return {
    root,
    layers,
    setCase,
    setDial,
    setStrap,
    setExplode,
    updateTime,
    updateMechanics,
  };
}
