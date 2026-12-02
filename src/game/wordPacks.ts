// Word packs. Rules: UPPERCASE, letters A–Z only, no spaces.
// Each pack has a spread of lengths (3–10 letters) so big grids can mix short and long words.
export interface WordPack {
  id: string;
  name: string;
  words: string[];
}

export const WORD_PACKS: WordPack[] = [
  {
    id: 'animals',
    name: 'Animals',
    words: [
      'CAT', 'DOG', 'PIG', 'COW', 'BAT', 'OWL', 'FOX', 'ANT', 'BEE', 'APE',
      'LION', 'BEAR', 'WOLF', 'DEER', 'FROG', 'DUCK', 'GOAT', 'CRAB', 'SEAL', 'HAWK', 'MOLE', 'LAMB',
      'TIGER', 'ZEBRA', 'HORSE', 'SHEEP', 'EAGLE', 'SHARK', 'WHALE', 'MOUSE', 'SNAKE', 'PANDA', 'KOALA', 'OTTER', 'CAMEL', 'LLAMA',
      'MONKEY', 'RABBIT', 'TURTLE', 'JAGUAR', 'FALCON', 'BEAVER', 'DONKEY', 'SALMON', 'PARROT',
      'LEOPARD', 'GORILLA', 'OSTRICH', 'DOLPHIN', 'PENGUIN', 'GIRAFFE', 'LOBSTER', 'PELICAN', 'CHEETAH',
      'ELEPHANT', 'SQUIRREL', 'HEDGEHOG', 'KANGAROO',
      'CROCODILE', 'PORCUPINE', 'ALLIGATOR',
      'WOODPECKER', 'CHIMPANZEE', 'ROADRUNNER',
    ],
  },
  {
    id: 'food',
    name: 'Food',
    words: [
      'EGG', 'PIE', 'HAM', 'TEA', 'JAM', 'NUT', 'FIG', 'YAM', 'BUN',
      'RICE', 'CAKE', 'SOUP', 'FISH', 'BEEF', 'MILK', 'CORN', 'BEAN', 'PORK', 'LIME', 'TACO', 'TOFU',
      'BREAD', 'PASTA', 'PIZZA', 'APPLE', 'MANGO', 'LEMON', 'SALAD', 'BACON', 'GRAPE', 'PEACH', 'HONEY', 'SUGAR', 'BERRY', 'CANDY',
      'BANANA', 'CHEESE', 'COOKIE', 'ORANGE', 'POTATO', 'TOMATO', 'BUTTER', 'CEREAL', 'WAFFLE', 'PEPPER',
      'NOODLES', 'CHICKEN', 'PANCAKE', 'COCONUT', 'BURGER', 'BISCUIT', 'CABBAGE', 'LETTUCE', 'SAUSAGE',
      'SANDWICH', 'DUMPLING', 'MUSHROOM', 'AVOCADO', 'BROCCOLI',
      'SPAGHETTI', 'CHOCOLATE', 'PINEAPPLE', 'CUCUMBER', 'MEATBALLS',
      'STRAWBERRY', 'WATERMELON', 'CHEESECAKE',
    ],
  },
  {
    id: 'space',
    name: 'Space',
    words: [
      'SUN', 'RAY', 'GAS', 'ORB', 'SKY',
      'MOON', 'STAR', 'MARS', 'DUST', 'NOVA', 'VOID', 'RING',
      'COMET', 'ORBIT', 'EARTH', 'VENUS', 'ALIEN', 'SOLAR', 'LUNAR', 'PLUTO', 'SPACE', 'LIGHT',
      'GALAXY', 'PLANET', 'ROCKET', 'SATURN', 'METEOR', 'URANUS', 'CRATER', 'COSMOS', 'NEBULA',
      'NEPTUNE', 'JUPITER', 'ECLIPSE', 'GRAVITY', 'MERCURY', 'SHUTTLE', 'STATION', 'MISSION', 'VOYAGER',
      'ASTEROID', 'UNIVERSE', 'STARDUST', 'ORBITING',
      'TELESCOPE', 'ASTRONAUT', 'SATELLITE', 'MOONLIGHT', 'SPACEWALK', 'SUPERNOVA',
      'ASTRONOMER', 'STARGAZING', 'SPACECRAFT',
    ],
  },
  {
    id: 'nature',
    name: 'Nature',
    words: [
      'SEA', 'ICE', 'FOG', 'MUD', 'OAK', 'FIR', 'BOG',
      'TREE', 'LEAF', 'RAIN', 'SNOW', 'WIND', 'ROCK', 'LAKE', 'MOSS', 'HILL', 'POND', 'SAND', 'WAVE',
      'RIVER', 'OCEAN', 'CLOUD', 'STORM', 'FIELD', 'BEACH', 'GRASS', 'CORAL', 'STONE', 'FROST',
      'FOREST', 'MEADOW', 'VALLEY', 'DESERT', 'ISLAND', 'JUNGLE', 'BREEZE', 'SPRING', 'AUTUMN', 'SUMMER', 'WINTER', 'CANYON',
      'THUNDER', 'VOLCANO', 'RAINBOW', 'BLOSSOM', 'GLACIER', 'SUNRISE',
      'MOUNTAIN', 'SUNSHINE', 'WILDFIRE', 'RAINFALL', 'SEASHORE',
      'WATERFALL', 'SNOWFLAKE', 'EVERGREEN', 'LANDSCAPE', 'RAINSTORM',
      'WILDFLOWER', 'WILDERNESS', 'SUNFLOWERS',
    ],
  },
  {
    id: 'sports',
    name: 'Sports',
    words: [
      'RUN', 'WIN', 'BAT', 'NET', 'CUP', 'GYM', 'TEE', 'BOW',
      'GOLF', 'SWIM', 'RACE', 'KICK', 'JUMP', 'JUDO', 'GOAL', 'POLO', 'DIVE', 'PASS', 'TEAM', 'BALL',
      'RUGBY', 'SKATE', 'SCORE', 'COACH', 'MEDAL', 'ARROW', 'SPORT',
      'TENNIS', 'SOCCER', 'HOCKEY', 'BOXING', 'DIVING', 'ROWING', 'KARATE', 'SKIING', 'SPRINT', 'TROPHY',
      'ARCHERY', 'SURFING', 'CYCLING', 'RUNNING', 'CRICKET', 'SKATING', 'FENCING', 'ATHLETE',
      'BASEBALL', 'FOOTBALL', 'MARATHON', 'CLIMBING', 'SWIMMING', 'SPRINTER',
      'BADMINTON', 'WRESTLING', 'SNOWBOARD', 'CHAMPION',
      'BASKETBALL', 'VOLLEYBALL', 'GYMNASTICS', 'SKATEBOARD', 'TOURNAMENT',
    ],
  },
  {
    id: 'home',
    name: 'Home',
    words: [
      'BED', 'TUB', 'MAT', 'RUG', 'FAN', 'KEY', 'POT', 'PAN',
      'DOOR', 'LAMP', 'SOFA', 'DESK', 'SINK', 'BOOK', 'ROOF', 'WALL', 'OVEN', 'SHED', 'BATH', 'SOAP',
      'CHAIR', 'TABLE', 'CLOCK', 'SHELF', 'COUCH', 'FLOOR', 'PLATE', 'SPOON', 'BRUSH', 'PHONE',
      'MIRROR', 'WINDOW', 'GARDEN', 'CARPET', 'PILLOW', 'CLOSET', 'GARAGE', 'FRIDGE', 'DRAWER',
      'KITCHEN', 'BLANKET', 'CURTAIN', 'BEDROOM', 'BALCONY', 'TOASTER', 'BLENDER', 'HALLWAY', 'CABINET',
      'BATHROOM', 'BASEMENT', 'BOOKCASE', 'WARDROBE', 'DOORBELL',
      'FIREPLACE', 'FURNITURE', 'STAIRCASE', 'BEDSHEETS', 'WASHCLOTH',
      'DISHWASHER', 'NIGHTSTAND', 'MICROWAVES',
    ],
  },
];
