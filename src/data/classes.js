export const CLASSES = {
  WARRIOR: {
    id: 'warrior',
    name: 'Warrior',
    icon: '⚔️',
    description: 'Petarung tangguh dengan HP dan serangan fisik tinggi.',
    baseStats: { hp: 150, maxHp: 150, mp: 30, maxMp: 30, str: 18, def: 16, agi: 8, int: 5, lck: 8 }
  },
  MAGE: {
    id: 'mage',
    name: 'Mage',
    icon: '🔮',
    description: 'Penyihir kuat yang menguasai elemen, tapi rapuh.',
    baseStats: { hp: 80, maxHp: 80, mp: 150, maxMp: 150, str: 6, def: 5, agi: 10, int: 18, lck: 10 }
  },
  ROGUE: {
    id: 'rogue',
    name: 'Rogue',
    icon: '🗡️',
    description: 'Pembunuh gesit yang ahli menghindari serangan dan critical.',
    baseStats: { hp: 100, maxHp: 100, mp: 60, maxMp: 60, str: 12, def: 8, agi: 18, int: 8, lck: 16 }
  },
  HEALER: {
    id: 'healer',
    name: 'Healer',
    icon: '✨',
    description: 'Pendeta suci yang ahli sihir penyembuhan dan pertahanan.',
    baseStats: { hp: 120, maxHp: 120, mp: 130, maxMp: 130, str: 8, def: 10, agi: 12, int: 16, lck: 10 }
  }
};
