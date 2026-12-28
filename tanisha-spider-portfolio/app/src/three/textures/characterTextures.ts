import * as THREE from 'three';
import { getOutfit, type OutfitId } from '../../data/outfits';

/**
 * Procedural pixel-art CanvasTexture generator approximating the uploaded
 * "Pinkie" Minecraft-inspired turnaround sheet (front, side, back, details).
 *
 * NOTE FOR MANUAL REFINEMENT:
 * An exact official 64x64 Minecraft UV skin PNG cannot be losslessly extracted
 * from a JPEG sheet. These modular face matrices can be tweaked directly below
 * or replaced with your own 64x64 skin PNG whenever desired.
 */

const P: Record<string, string> = {
  '.': 'transparent',
  // Hair (warm espresso-cocoa + soft taupe sheen)
  H: '#382B2F',
  h: '#4B393E',
  m: '#5E4950',
  l: '#7B636A',
  // Skin (soft peach cream)
  S: '#F4D5D1',
  s: '#EBC2BE',
  B: '#F2A9BC', // rosy blush
  // Eyes
  E: '#3E1F2A', // deep plum pupil
  e: '#C86D8C', // dusty rose lower iris
  W: '#FFF9F8', // specular highlight
  // Pink hoodie & bows
  P: '#F1B2BD', // soft pastel pink (swatch #3)
  p: '#E59BB0', // muted dusty rose (swatch #4)
  d: '#CC7E97', // deeper rose shade / bow outline
  q: '#F8D4DD', // pale blush puff highlight
  // Cream blouse / stockings / sole
  C: '#FAF0EF', // warm cream blush (swatch #6)
  c: '#EAD7D8', // cream shade
  // Shorts (charcoal cocoa, swatch #2)
  K: '#4E484A',
  k: '#3A3235',
  t: '#62565A',
  // Tiny brown belt / accent
  b: '#6A4C52'
};

// Cute pastel Minecraft Zombie palette (only swaps skin/eyes/mouth - keeps hoodie, hair & bows!)
const ZP: Record<string, string> = {
  ...P,
  S: '#8DC477', // pastel sage-mint zombie skin
  s: '#6FA35A', // deeper olive-green shade
  B: '#DF849C', // rosy angry blush
  E: '#1E3319', // deep dark zombie eye
  e: '#78F569', // glowing lime lower iris
  W: '#EAFFE2', // tiny bright sparkle
  g: '#2C4226', // grumpy mouth line
  f: '#FFF9F8'  // tiny cute fang
};

function makeTexture(
  rows: string[],
  transparent = false,
  palette: Record<string, string> = P
): THREE.CanvasTexture {
  const h = rows.length;
  const w = rows[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);

  for (let y = 0; y < h; y += 1) {
    const row = rows[y];
    for (let x = 0; x < w; x += 1) {
      const ch = row[x];
      const color = palette[ch];
      if (!color || color === 'transparent') continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  if (transparent) {
    tex.premultiplyAlpha = false;
  }
  return tex;
}

function makeMat(map: THREE.CanvasTexture, transparent = false): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map,
    transparent,
    alphaTest: transparent ? 0.25 : 0,
    roughness: 0.88,
    metalness: 0.02
  });
}

export interface CharacterMaterialSet {
  headMats: THREE.MeshStandardMaterial[];
  zombieHeadMats: THREE.MeshStandardMaterial[];
  outerHairMats: THREE.MeshStandardMaterial[];
  torsoMats: THREE.MeshStandardMaterial[];
  leftArmMats: THREE.MeshStandardMaterial[];
  rightArmMats: THREE.MeshStandardMaterial[];
  zombieLeftArmMats: THREE.MeshStandardMaterial[];
  zombieRightArmMats: THREE.MeshStandardMaterial[];
  leftLegMats: THREE.MeshStandardMaterial[];
  rightLegMats: THREE.MeshStandardMaterial[];
  zombieLeftLegMats: THREE.MeshStandardMaterial[];
  zombieRightLegMats: THREE.MeshStandardMaterial[];
  dispose: () => void;
}

export function createPinkieMaterials(outfitId: OutfitId = 'blush'): CharacterMaterialSet {
  const outfitPal = getOutfit(outfitId).palette;
  const OP: Record<string, string> = { ...P, ...outfitPal };
  const OZP: Record<string, string> = { ...ZP, ...outfitPal, S: ZP.S, s: ZP.s, B: ZP.B, E: ZP.E, e: ZP.e, W: ZP.W, g: ZP.g, f: ZP.f };

  const textures: THREE.CanvasTexture[] = [];
  const materials: THREE.MeshStandardMaterial[] = [];

  const reg = (rows: string[], transparent = false, palette: Record<string, string> = OP) => {
    const t = makeTexture(rows, transparent, palette);
    const m = makeMat(t, transparent);
    textures.push(t);
    materials.push(m);
    return m;
  };

  // --- HEAD BASE (8x8) ---
  // Order for BoxGeometry: [+x right, -x left, +y top, -y bottom, +z front, -z back]
  const headFront = [
    'hhHmHmhh',
    'hHhmmHhH',
    'HhHllHhH',
    'hSShhSSh',
    'SWESSEWS',
    'SeESSeES',
    'sBSSSSBs',
    'sSSSSSSs'
  ];
  const headBack = [
    'hHhmmHhH',
    'hHhmHhHh',
    'mHhlhHhm',
    'hHhmmHhH',
    'hHhHhHhH',
    'HhhmmhhH',
    'hHhHHhHh',
    'HHHHHHHH'
  ];
  const headSideRight = [
    'hHhmHhHh',
    'hHhlmHhh',
    'hHPphHhh',
    'hHqpHHhh',
    'hHhPphHh',
    'hhHhHhHh',
    'hHhhHHhs',
    'HhHhhHSS'
  ];
  const headSideLeft = [
    'hHhmmHhH',
    'hhHmhlhH',
    'hhHhpPHh',
    'hhHHpqHh',
    'hHhpPhHh',
    'hHhHhHhh',
    'shHHhhHh',
    'SShHhhHH'
  ];
  const headTop = [
    'hHhmmHhH',
    'HhmllmhH',
    'hHmlmlHh',
    'hmhlmhmh',
    'hHhlmHhH',
    'HhhmmhhH',
    'hHhHhHhH',
    'hhHhHhhh'
  ];
  const headBottom = Array(8).fill('sSSSSSSs');

  const headMats = [
    reg(headSideRight),
    reg(headSideLeft),
    reg(headTop),
    reg(headBottom),
    reg(headFront),
    reg(headBack)
  ];

  // Cute angry zombie face (sage skin, glowing lime iris, tiny grumpy fang mouth!)
  const zombieHeadFront = [
    'hhHmHmhh',
    'hHhmmHhH',
    'HhHllHhH',
    'hSShhSSh',
    'SWESSEWS',
    'SeESSeES',
    'sBgfggBs',
    'sSSSSSSs'
  ];

  const zombieHeadMats = [
    reg(headSideRight, false, OZP),
    reg(headSideLeft, false, OZP),
    reg(headTop, false, OZP),
    reg(headBottom, false, OZP),
    reg(zombieHeadFront, false, OZP),
    reg(headBack, false, OZP)
  ];

  // --- OUTER HAIR LAYER (8x8 transparent cutouts for Minecraft layered bangs & pink clips) ---
  const hairFrontOuter = [
    'hHhmhmHh',
    'hHPmmphH',
    'hH.hh.Hh',
    'h..hh..h',
    '........',
    '........',
    '........',
    '........'
  ];
  const hairBackOuter = [
    'hHhmhmHh',
    'hHpmhphH',
    'hHpqhphH',
    'hHhmmhHh',
    'hHhHHhHh',
    'HhhmmhhH',
    'hH.hh.Hh',
    '..H..H..'
  ];
  const hairSideOuterR = [
    '..hmm...',
    '.hpqph..',
    '.hPpph..',
    '..hphh..',
    '..hHh...',
    '..hh....',
    '........',
    '........'
  ];
  const hairSideOuterL = [
    '...mmh..',
    '..hpqph.',
    '..hppPh.',
    '..hhph..',
    '...hHh..',
    '....hh..',
    '........',
    '........'
  ];
  const hairTopOuter = [
    '..hHHh..',
    '.hmlllh.',
    '.hlmhlh.',
    '.h.h..h.',
    '........',
    '........',
    '........',
    '........'
  ];
  const hairBottomEmpty = Array(8).fill('........');

  const outerHairMats = [
    reg(hairSideOuterR, true),
    reg(hairSideOuterL, true),
    reg(hairTopOuter, true),
    reg(hairBottomEmpty, true),
    reg(hairFrontOuter, true),
    reg(hairBackOuter, true)
  ];

  // --- TORSO (8x12 front/back, 4x12 sides) ---
  const torsoFront = [
    'qPPCCPPq',
    'pPqdCqpP',
    'PPpPPpPP',
    'PpCCdCpP',
    'PpCdCCpP',
    'pPPCCPPp',
    'PPpCCpPP',
    'pPpcCcpP',
    'dPKbbKPd',
    'kKKtkKKk',
    'kKKkkKKk',
    'kkkkkkkk'
  ];
  const torsoBack = [
    'qPPPPPPq',
    'pPPddPPp',
    'pPqPqQPp',
    'PPdPPdPP',
    'PpPdPpPP',
    'pPPddPPp',
    'PPpPPpPP',
    'pPpPPpPp',
    'dPKbbKPd',
    'kKKtkKKk',
    'kKKkkKKk',
    'kkkkkkkk'
  ];
  const torsoSide = [
    'qPPq',
    'pPPp',
    'PPpP',
    'pPPp',
    'PPpP',
    'pPPp',
    'PPpP',
    'dPPd',
    'kKKk',
    'kKtk',
    'kKKk',
    'kkkk'
  ];
  const torsoTop = Array(4).fill('qPPCCPPq');
  const torsoBottom = Array(4).fill('kkkkkkkk');

  const torsoMats = [
    reg(torsoSide),
    reg(torsoSide),
    reg(torsoTop),
    reg(torsoBottom),
    reg(torsoFront),
    reg(torsoBack)
  ];

  // --- ARMS (4x12 oversized pink hoodie sleeves w/ blush puff & cream cuff) ---
  const armOuter = [
    'qqqq',
    'qPPq',
    'qdpq',
    'PPPP',
    'pPPp',
    'PPPP',
    'pPPp',
    'PPPP',
    'dpPd',
    'CCCC',
    'sSSs',
    'sSSs'
  ];
  const armInner = [
    'qqqq',
    'PPpP',
    'pPPp',
    'PPPP',
    'pPPp',
    'PPPP',
    'pPPp',
    'PPPP',
    'dpPd',
    'CCCC',
    'sSSs',
    'sSSs'
  ];
  const armTop = Array(4).fill('qqqq');
  const armBottom = Array(4).fill('sSSs');

  const leftArmMats = [
    reg(armInner),
    reg(armOuter),
    reg(armTop),
    reg(armBottom),
    reg(armOuter),
    reg(armInner)
  ];
  const rightArmMats = [
    reg(armOuter),
    reg(armInner),
    reg(armTop),
    reg(armBottom),
    reg(armOuter),
    reg(armInner)
  ];

  const zombieLeftArmMats = [
    reg(armInner, false, OZP),
    reg(armOuter, false, OZP),
    reg(armTop, false, OZP),
    reg(armBottom, false, OZP),
    reg(armOuter, false, OZP),
    reg(armInner, false, OZP)
  ];
  const zombieRightArmMats = [
    reg(armOuter, false, OZP),
    reg(armInner, false, OZP),
    reg(armTop, false, OZP),
    reg(armBottom, false, OZP),
    reg(armOuter, false, OZP),
    reg(armInner, false, OZP)
  ];

  // --- LEGS (4x12: bare peach thigh, tall cream/white stocking w/ tiny pink bow, chunky pink/white sneaker) ---
  const legFront = [
    'kkkk',
    'sSSs',
    'sSSs',
    'sSSs',
    'pPPp',
    'CPdC',
    'CCCC',
    'cCCc',
    'CCCC',
    'pPPp',
    'dPPd',
    'CCCC'
  ];
  const legSide = [
    'kkkk',
    'sSSs',
    'sSSs',
    'sSSs',
    'pPPp',
    'CCCC',
    'cCCc',
    'CCCC',
    'cCCc',
    'pPPp',
    'dPPd',
    'CCCC'
  ];
  const legBack = [
    'kkkk',
    'sSSs',
    'sSSs',
    'sSSs',
    'pPPp',
    'cCCc',
    'CCCC',
    'cCCc',
    'CCCC',
    'dpPd',
    'pPPp',
    'CCCC'
  ];
  const legTop = Array(4).fill('kkkk');
  const legBottom = Array(4).fill('cccc');

  const legMats = (palette: Record<string, string> = OP) => [
    reg(legSide, false, palette),
    reg(legSide, false, palette),
    reg(legTop, false, palette),
    reg(legBottom, false, palette),
    reg(legFront, false, palette),
    reg(legBack, false, palette)
  ];

  return {
    headMats,
    zombieHeadMats,
    outerHairMats,
    torsoMats,
    leftArmMats,
    rightArmMats,
    zombieLeftArmMats,
    zombieRightArmMats,
    leftLegMats: legMats(OP),
    rightLegMats: legMats(OP),
    zombieLeftLegMats: legMats(OZP),
    zombieRightLegMats: legMats(OZP),
    dispose: () => {
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    }
  };
}
