export type OutfitId = 'blush' | 'lavender' | 'cocoa' | 'matcha' | 'ice';

export interface OutfitConfig {
  id: OutfitId;
  name: string;
  swatchMain: string;
  swatchAccent: string;
  bubble: string;
  palette: {
    P: string; // main hoodie/dress
    p: string; // shade
    d: string; // bow outline / deep accent
    q: string; // shoulder highlight
    C: string; // blouse / stockings
    c: string; // cream shade
    K: string; // shorts / skirt
    k: string; // dark shorts shade
    t: string; // shorts highlight
    b: string; // tiny belt
  };
}

export const OUTFITS: OutfitConfig[] = [
  {
    id: 'blush',
    name: 'Blush Pink',
    swatchMain: '#F1B2BD',
    swatchAccent: '#DF91AB',
    bubble: 'Back in my signature Blush Pink! ♡',
    palette: {
      P: '#F1B2BD',
      p: '#E59BB0',
      d: '#CC7E97',
      q: '#F8D4DD',
      C: '#FAF0EF',
      c: '#EAD7D8',
      K: '#4E484A',
      k: '#3A3235',
      t: '#62565A',
      b: '#6A4C52'
    }
  },
  {
    id: 'lavender',
    name: 'Lavender',
    swatchMain: '#CBB2F0',
    swatchAccent: '#9F7ED6',
    bubble: 'Feeling dreamy in Lavender! ✦',
    palette: {
      P: '#CBB2F0',
      p: '#B192E0',
      d: '#8E6BC6',
      q: '#E5D8FA',
      C: '#FAF6FF',
      c: '#E4DAF0',
      K: '#4B3C5E',
      k: '#362A47',
      t: '#625078',
      b: '#7A5B99'
    }
  },
  {
    id: 'cocoa',
    name: 'Cocoa Gold',
    swatchMain: '#543F49',
    swatchAccent: '#FFE2A3',
    bubble: 'Cozy Cocoa Gold vibes! ✦',
    palette: {
      P: '#543F49',
      p: '#423039',
      d: '#FFE2A3',
      q: '#735865',
      C: '#FFF6E8',
      c: '#E5D6C3',
      K: '#2D2429',
      k: '#1E171B',
      t: '#44373E',
      b: '#E5B95C'
    }
  },
  {
    id: 'matcha',
    name: 'Matcha',
    swatchMain: '#A9D1AC',
    swatchAccent: '#70A876',
    bubble: 'Fresh Matcha mode unlocked! ♡',
    palette: {
      P: '#A9D1AC',
      p: '#8AB88E',
      d: '#689A6D',
      q: '#CFE8D1',
      C: '#F8FBF4',
      c: '#DCE6D5',
      K: '#594740',
      k: '#42342E',
      t: '#705C53',
      b: '#8C6A5B'
    }
  },
  {
    id: 'ice',
    name: 'Winter Ice',
    swatchMain: '#B4DCF5',
    swatchAccent: '#74B2DE',
    bubble: 'Sparkly Winter Ice look! ❄',
    palette: {
      P: '#B4DCF5',
      p: '#8DC2E6',
      d: '#619AC4',
      q: '#DEF0FC',
      C: '#F7FBFF',
      c: '#DAE6F2',
      K: '#3B4C66',
      k: '#2A384D',
      t: '#526582',
      b: '#6A83A6'
    }
  }
];

export function getOutfit(id: OutfitId): OutfitConfig {
  return OUTFITS.find((o) => o.id === id) ?? OUTFITS[0];
}
