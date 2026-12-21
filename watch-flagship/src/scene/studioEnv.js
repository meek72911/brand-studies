import * as THREE from 'three';

/**
 * Builds a high-contrast obsidian-atelier studio softbox environment for razor-sharp
 * liquid-metal specular sweeps on the rose gold case, faceted hands, and sapphire crystal.
 * Zero external HDR downloads needed.
 */
export function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x05070b);

  const addPanel = (w, h, color, intensity, pos, target = [0, 0, 0]) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.lookAt(target[0], target[1], target[2]);
    envScene.add(m);
  };

  // Large soft overhead warm key strip (sweeps across bezel & domed crystal)
  addPanel(16, 4.5, 0xfff3e0, 5.2, [3, 9, 6]);
  // Secondary cool slate fill strip (opposite side for dial contrast)
  addPanel(12, 8, 0x99bce0, 2.4, [-9, 4, 5]);
  // Crisp thin gold-tinted rim strip on right edge (lights fluted crown & lug chamfers)
  addPanel(3.5, 16, 0xffd5a8, 4.8, [11, 1, 2]);
  // Sharp cool steel rim strip left-rear (illuminates rear caseback engraving during orbit)
  addPanel(10, 6, 0xbfd8f5, 3.6, [-7, 5, -9]);
  // Warm lower bounce panel (keeps exhibition caseback bridges glowing richly)
  addPanel(14, 5, 0xffdfb8, 3.2, [4, -7, -8]);
  // Overhead sharp specular ribbon for razor-edge dauphine hand flashes
  addPanel(20, 1.4, 0xffffff, 7.5, [-2, 10, 9]);
  // Subtle deep-amber front grazing card
  addPanel(8, 2.2, 0xf2b980, 2.2, [0, -8, 7]);

  // Overhead circular diffuser dome reflection
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(4.2, 6.4, 64),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xffe8cc).multiplyScalar(2.2),
      side: THREE.DoubleSide,
    })
  );
  ring.position.set(0, 11, 1);
  ring.lookAt(0, 0, 0);
  envScene.add(ring);

  const envRT = pmrem.fromScene(envScene, 0.025);
  pmrem.dispose();
  return envRT;
}
