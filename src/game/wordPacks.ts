// Sample packs. Add more themes later (or move to JSON files).
// Rules: UPPERCASE, letters A–Z only, no spaces.
export interface WordPack {
  id: string;
  name: string;
  words: string[];
}

export const WORD_PACKS: WordPack[] = [
  {
    id: 'animals',
    name: 'Animals',
    words: ['LION', 'BEAR', 'WOLF', 'DEER', 'FROG', 'TIGER', 'ZEBRA', 'HORSE', 'SHEEP', 'EAGLE',
            'SHARK', 'WHALE', 'MONKEY', 'RABBIT', 'GIRAFFE', 'DOLPHIN', 'PENGUIN', 'CAMEL'],
  },
  {
    id: 'food',
    name: 'Food',
    words: ['RICE', 'CAKE', 'BREAD', 'PASTA', 'PIZZA', 'APPLE', 'MANGO', 'LEMON', 'SALAD', 'BACON',
            'BANANA', 'CHEESE', 'COOKIE', 'NOODLES', 'CHICKEN', 'PANCAKE', 'SANDWICH', 'BURGER'],
  },
  {
    id: 'space',
    name: 'Space',
    words: ['MOON', 'STAR', 'MARS', 'SUN', 'COMET', 'ORBIT', 'EARTH', 'VENUS', 'ALIEN', 'GALAXY',
            'PLANET', 'ROCKET', 'SATURN', 'JUPITER', 'ECLIPSE', 'NEBULA', 'ASTEROID', 'COSMOS'],
  },
];
