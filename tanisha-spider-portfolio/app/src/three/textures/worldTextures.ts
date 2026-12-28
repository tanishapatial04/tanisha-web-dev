import * as THREE from 'three';

export type WorldTheme = 'cherry' | 'newyear';

function makePixelCanvas(size: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function hash(x: number, y: number, seed = 1): number {
  return Math.abs(Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453) % 1;
}

function noisyBlock(base: string, dark: string, light: string, seed = 1, size = 16): THREE.CanvasTexture {
  return makePixelCanvas(size, (ctx) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const n = hash(x, y, seed);
        if (n < 0.22) {
          ctx.fillStyle = dark;
          ctx.fillRect(x, y, 1, 1);
        } else if (n > 0.84) {
          ctx.fillStyle = light;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  });
}

function grassSideBlock(isSnow: boolean): THREE.CanvasTexture {
  return makePixelCanvas(16, (ctx) => {
    // Rich warm cocoa soil (slightly cooler at night)
    ctx.fillStyle = isSnow ? '#564148' : '#6E4E43';
    ctx.fillRect(0, 0, 16, 16);
    for (let y = 3; y < 16; y += 1) {
      for (let x = 0; x < 16; x += 1) {
        const n = hash(x, y, 7);
        if (n < 0.22) {
          ctx.fillStyle = isSnow ? '#423037' : '#583D34';
          ctx.fillRect(x, y, 1, 1);
        } else if (n > 0.82) {
          ctx.fillStyle = isSnow ? '#6A525B' : '#846155';
          ctx.fillRect(x, y, 1, 1);
        } else if (n > 0.45 && n < 0.5) {
          ctx.fillStyle = isSnow ? '#36272C' : '#4B332C';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    // Classic scalloped Minecraft overhang (snow white in winter, meadow sage in cherry)
    for (let x = 0; x < 16; x += 1) {
      const drop = 3 + Math.floor(hash(x, 1, 13) * 3);
      for (let y = 0; y < drop; y += 1) {
        if (isSnow) {
          ctx.fillStyle = y === drop - 1 ? '#CBD8EA' : hash(x, y, 3) > 0.72 ? '#FFFFFF' : '#EBF2FA';
        } else {
          ctx.fillStyle = y === drop - 1 ? '#6A8F56' : hash(x, y, 3) > 0.72 ? '#A7C88B' : '#86AB6E';
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
}

function frostedCherryBlock(): THREE.CanvasTexture {
  return makePixelCanvas(16, (ctx) => {
    ctx.fillStyle = '#E0B9CC';
    ctx.fillRect(0, 0, 16, 16);
    for (let y = 0; y < 16; y += 1) {
      for (let x = 0; x < 16; x += 1) {
        const n = hash(x, y, 21);
        if (y < 4 && n > 0.25) {
          ctx.fillStyle = n > 0.72 ? '#FFFFFF' : '#E6EEF8';
        } else if (n < 0.22) {
          ctx.fillStyle = '#B889A5';
        } else if (n > 0.78) {
          ctx.fillStyle = '#F2F6FC';
        } else if (n > 0.52) {
          ctx.fillStyle = '#F0CFE0';
        } else {
          ctx.fillStyle = '#D9AEC4';
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
}

function cobblestoneBlock(isSnow: boolean): THREE.CanvasTexture {
  return makePixelCanvas(16, (ctx) => {
    ctx.fillStyle = isSnow ? '#6C697C' : '#73656C';
    ctx.fillRect(0, 0, 16, 16);
    const stones = isSnow
      ? ([
          [1, 1, 6, 4, '#928FA6'], [8, 1, 7, 5, '#807D94'],
          [1, 6, 4, 5, '#7D7A91'], [6, 7, 5, 4, '#9D9BB2'],
          [12, 7, 3, 4, '#848198'], [1, 12, 7, 3, '#8D8AA1'],
          [9, 12, 6, 3, '#9794AB']
        ] as const)
      : ([
          [1, 1, 6, 4, '#9E8E95'], [8, 1, 7, 5, '#8B7A82'],
          [1, 6, 4, 5, '#887880'], [6, 7, 5, 4, '#A8989F'],
          [12, 7, 3, 4, '#8A7981'], [1, 12, 7, 3, '#97878E'],
          [9, 12, 6, 3, '#A29299']
        ] as const);
    for (const [x, y, w, h, col] of stones) {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = isSnow ? '#E2ECF8' : '#B8A8AE';
      ctx.fillRect(x, y, w, 1);
    }
    if (isSnow) {
      // Soft snow speckles tucked in stone cracks
      ctx.fillStyle = '#F0F5FC';
      ctx.fillRect(0, 0, 2, 2);
      ctx.fillRect(14, 14, 2, 2);
      ctx.fillRect(6, 11, 2, 1);
    }
  });
}

function plankBlock(isSnow: boolean): THREE.CanvasTexture {
  return makePixelCanvas(16, (ctx) => {
    ctx.fillStyle = isSnow ? '#9A7876' : '#BA8F78';
    ctx.fillRect(0, 0, 16, 16);
    for (let y = 0; y < 16; y += 4) {
      ctx.fillStyle = isSnow ? '#6E5254' : '#8F6755';
      ctx.fillRect(0, y + 3, 16, 1);
      ctx.fillStyle = isSnow ? '#B18E8B' : '#CEA38C';
      ctx.fillRect(0, y, 16, 1);
      const split = (y * 3 + 5) % 14;
      ctx.fillStyle = isSnow ? '#6E5254' : '#8F6755';
      ctx.fillRect(split, y, 1, 3);
    }
  });
}

function chestFrontBlock(): THREE.CanvasTexture {
  return makePixelCanvas(16, (ctx) => {
    ctx.fillStyle = '#B57F70';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#7D514B';
    ctx.fillRect(0, 0, 16, 2);
    ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(0, 0, 2, 16);
    ctx.fillRect(14, 0, 2, 16);
    ctx.fillRect(0, 5, 16, 1);
    ctx.fillStyle = '#FCE7E6';
    ctx.fillRect(6, 4, 4, 4);
    ctx.fillStyle = '#DF91AB';
    ctx.fillRect(7, 5, 2, 2);
  });
}

function craftTopBlock(): THREE.CanvasTexture {
  return makePixelCanvas(16, (ctx) => {
    ctx.fillStyle = '#C99884';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#8F6156';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(15, 0, 1, 16);
    for (let i = 1; i <= 2; i += 1) {
      ctx.fillRect(i * 5, 1, 1, 14);
      ctx.fillRect(1, i * 5, 14, 1);
    }
    ctx.fillStyle = '#F3B8CA';
    ctx.fillRect(2, 2, 2, 2);
    ctx.fillRect(12, 12, 2, 2);
  });
}

function lanternBlock(isSnow: boolean): THREE.CanvasTexture {
  return makePixelCanvas(16, (ctx) => {
    ctx.fillStyle = isSnow ? '#FFF0C2' : '#FCE7E6';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = isSnow ? '#FFD882' : '#F9D8B8';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(5, 5, 6, 6);
    ctx.fillStyle = '#3B2E38';
    ctx.fillRect(0, 0, 16, 2);
    ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(0, 0, 2, 16);
    ctx.fillRect(14, 0, 2, 16);
  });
}

export interface WorldMaterialSet {
  grassMats: THREE.MeshStandardMaterial[];
  dirtMat: THREE.MeshStandardMaterial;
  cobbleMat: THREE.MeshStandardMaterial;
  plankMat: THREE.MeshStandardMaterial;
  barkMat: THREE.MeshStandardMaterial;
  cherryMat: THREE.MeshStandardMaterial;
  cherryLightMat: THREE.MeshStandardMaterial;
  waterMat: THREE.MeshStandardMaterial;
  lanternMat: THREE.MeshStandardMaterial;
  chestMats: THREE.MeshStandardMaterial[];
  craftMats: THREE.MeshStandardMaterial[];
  cloudMat: THREE.MeshStandardMaterial;
  sunMat: THREE.MeshBasicMaterial;
  flowerPinkMat: THREE.MeshStandardMaterial;
  flowerCreamMat: THREE.MeshStandardMaterial;
  snowMat: THREE.MeshStandardMaterial;
  fairyGoldMat: THREE.MeshStandardMaterial;
  fairyPinkMat: THREE.MeshStandardMaterial;
  fairyIceMat: THREE.MeshStandardMaterial;
  wireMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createWorldMaterials(theme: WorldTheme = 'cherry'): WorldMaterialSet {
  const isSnow = theme === 'newyear';
  const texs: THREE.Texture[] = [];
  const mats: THREE.Material[] = [];

  const trackTex = (t: THREE.CanvasTexture) => {
    texs.push(t);
    return t;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  const grassTop = trackTex(
    isSnow
      ? noisyBlock('#EAF1F9', '#D2DFEF', '#FFFFFF', 2)
      : noisyBlock('#8EB374', '#769A5E', '#A8C88F', 2)
  );
  const grassSide = trackTex(grassSideBlock(isSnow));
  const dirt = trackTex(
    isSnow
      ? noisyBlock('#564148', '#403036', '#6C545D', 5)
      : noisyBlock('#6E4E43', '#593D34', '#856256', 5)
  );
  const cobble = trackTex(cobblestoneBlock(isSnow));
  const plank = trackTex(plankBlock(isSnow));
  const bark = trackTex(
    isSnow
      ? noisyBlock('#4A3440', '#35242E', '#624856', 9)
      : noisyBlock('#5A3D43', '#432B30', '#715058', 9)
  );
  const cherry = trackTex(
    isSnow ? frostedCherryBlock() : noisyBlock('#F3B8CA', '#DF91AB', '#FCE7E6', 11)
  );
  const cherryLight = trackTex(noisyBlock('#F9CFD9', '#F0B0C3', '#FFF4F6', 15));
  const water = trackTex(
    isSnow
      ? noisyBlock('#8EC6E2', '#70ACC9', '#D3EFFA', 19)
      : noisyBlock('#94CBD8', '#7FB6C4', '#BCE5EE', 19)
  );
  const lantern = trackTex(lanternBlock(isSnow));
  const chestFront = trackTex(chestFrontBlock());
  const craftTop = trackTex(craftTopBlock());

  const grassMats = [
    trackMat(new THREE.MeshStandardMaterial({ map: grassSide, roughness: 0.94 })),
    trackMat(new THREE.MeshStandardMaterial({ map: grassSide, roughness: 0.94 })),
    trackMat(new THREE.MeshStandardMaterial({ map: grassTop, roughness: isSnow ? 0.85 : 0.92 })),
    trackMat(new THREE.MeshStandardMaterial({ map: dirt, roughness: 0.96 })),
    trackMat(new THREE.MeshStandardMaterial({ map: grassSide, roughness: 0.94 })),
    trackMat(new THREE.MeshStandardMaterial({ map: grassSide, roughness: 0.94 }))
  ];

  const dirtMat = trackMat(new THREE.MeshStandardMaterial({ map: dirt, roughness: 0.96 }));
  const cobbleMat = trackMat(new THREE.MeshStandardMaterial({ map: cobble, roughness: 0.9 }));
  const plankMat = trackMat(new THREE.MeshStandardMaterial({ map: plank, roughness: 0.88 }));
  const barkMat = trackMat(new THREE.MeshStandardMaterial({ map: bark, roughness: 0.92 }));
  const cherryMat = trackMat(new THREE.MeshStandardMaterial({ map: cherry, roughness: 0.84 }));
  const cherryLightMat = trackMat(new THREE.MeshStandardMaterial({ map: cherryLight, roughness: 0.84 }));
  const waterMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: water,
      transparent: true,
      opacity: isSnow ? 0.9 : 0.86,
      roughness: isSnow ? 0.16 : 0.25
    })
  );
  const lanternMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: lantern,
      emissive: isSnow ? '#FFD07A' : '#FFE4C7',
      emissiveIntensity: isSnow ? 1.55 : 0.9,
      roughness: 0.35
    })
  );

  const chestSideMat = trackMat(new THREE.MeshStandardMaterial({ map: plank, color: '#E0A899', roughness: 0.82 }));
  const chestFrontMat = trackMat(new THREE.MeshStandardMaterial({ map: chestFront, roughness: 0.78 }));
  const chestMats = [chestSideMat, chestSideMat, chestSideMat, chestSideMat, chestFrontMat, chestSideMat];

  const craftSideMat = trackMat(new THREE.MeshStandardMaterial({ map: plank, roughness: 0.82 }));
  const craftTopMat = trackMat(new THREE.MeshStandardMaterial({ map: craftTop, roughness: 0.8 }));
  const craftMats = [craftSideMat, craftSideMat, craftTopMat, craftSideMat, craftSideMat, craftSideMat];

  const cloudMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isSnow ? '#CFD9EE' : '#FCE7E6',
      transparent: true,
      opacity: isSnow ? 0.45 : 0.82,
      roughness: 0.95
    })
  );
  const sunMat = trackMat(new THREE.MeshBasicMaterial({ color: isSnow ? '#FFF5DA' : '#FFEFE8' }));
  const flowerPinkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isSnow ? '#F7C2D2' : '#F3B8CA',
      emissive: isSnow ? '#C97B97' : '#000000',
      emissiveIntensity: isSnow ? 0.25 : 0,
      roughness: 0.8
    })
  );
  const flowerCreamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isSnow ? '#EBF2FA' : '#FCE7E6',
      roughness: 0.8
    })
  );

  const snowMat = trackMat(new THREE.MeshStandardMaterial({ color: '#F0F5FC', roughness: 0.82 }));
  const fairyGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFF0C4',
      emissive: '#FFCC66',
      emissiveIntensity: 1.8,
      roughness: 0.3
    })
  );
  const fairyPinkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFD7E6',
      emissive: '#F292B5',
      emissiveIntensity: 1.6,
      roughness: 0.3
    })
  );
  const fairyIceMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      emissive: '#D8EAFF',
      emissiveIntensity: 1.5,
      roughness: 0.3
    })
  );
  const wireMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2B2433', roughness: 0.95 }));

  return {
    grassMats,
    dirtMat,
    cobbleMat,
    plankMat,
    barkMat,
    cherryMat,
    cherryLightMat,
    waterMat,
    lanternMat,
    chestMats,
    craftMats,
    cloudMat,
    sunMat,
    flowerPinkMat,
    flowerCreamMat,
    snowMat,
    fairyGoldMat,
    fairyPinkMat,
    fairyIceMat,
    wireMat,
    dispose: () => {
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    }
  };
}
