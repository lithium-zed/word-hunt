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

// Keep the original campaign pack order stable; additions are for Unlimited and Daily only.
export const NEW_WORD_PACKS: WordPack[] = [
  {
    id: 'ocean',
    name: 'Ocean',
    words: [
      'BAY', 'EEL', 'COD', 'FIN', 'KELP', 'WAVE', 'TIDE', 'REEF', 'GULF', 'SURF',
      'CRAB', 'CLAM', 'OYSTER', 'CORAL', 'SHARK', 'WHALE', 'SQUID', 'OCEAN', 'SHORE',
      'COAST', 'SHELL', 'DIVER', 'BUOY', 'DOCK', 'BOAT', 'SHIP', 'YACHT', 'RAFT',
      'CANOE', 'KAYAK', 'ANCHOR', 'HARBOR', 'LAGOON', 'ATOLL', 'ISLAND', 'TRENCH',
      'CURRENT', 'OCTOPUS', 'DOLPHIN', 'MARLIN', 'SEAHORSE', 'SEAGULL', 'SEAFOOD',
      'TIDAL', 'TURTLE', 'SEAL', 'SEAFARERS', 'WATERSPOUT',
    ],
  },
  {
    id: 'music',
    name: 'Music',
    words: [
      'AMP', 'BEAT', 'SONG', 'NOTE', 'TUNE', 'HARP', 'LUTE', 'OBOE', 'HORN', 'DRUM',
      'BASS', 'CHORD', 'SCALE', 'TEMPO', 'VOICE', 'LYRIC', 'VOCAL', 'CHOIR', 'OPERA',
      'PIANO', 'ORGAN', 'CELLO', 'VIOLA', 'BANJO', 'GUITAR', 'SAX', 'TRUMPET',
      'TROMBONE', 'CLARINET', 'UKULELE', 'MANDOLIN', 'MELODY', 'HARMONY', 'RHYTHM',
      'SONATA', 'CONCERT', 'STUDIO', 'RECORD', 'ALBUM', 'TRACK', 'MIXER', 'SPEAKER',
      'HEADSET', 'SYMPHONY', 'AUDIENCE', 'FESTIVAL', 'ORCHESTRA',
      'COMPOSER', 'CONDUCTOR', 'KEYBOARD', 'RECITAL', 'SOLOIST', 'ENCORE',
      'CRESCENDO', 'ACOUSTIC', 'ELECTRIC', 'MUSICAL', 'TREBLE',
      'OCTAVE', 'PITCH',
    ],
  },
  {
    id: 'travel',
    name: 'Travel',
    words: [
      'MAP', 'BUS', 'CAR', 'RAIL', 'ROAD', 'PATH', 'TOUR', 'TRIP', 'VISA', 'TAXI',
      'BOAT', 'FERRY', 'TRAIN', 'PLANE', 'HOTEL', 'MOTEL', 'LODGE', 'SUITE', 'TENT',
      'CAMP', 'HIKE', 'CABIN', 'BAG', 'CASE', 'PACK', 'GEAR', 'GATE', 'QUEUE',
      'LUGGAGE', 'PASSPORT', 'CHECKIN', 'BOARDING', 'ARRIVE', 'ARRIVAL', 'DEPARTURE',
      'TERMINAL', 'AIRPORT', 'STATION', 'TUNNEL', 'HIGHWAY', 'CROSSING', 'JOURNEY',
      'CRUISE', 'EXPLORE', 'EXCURSION', 'VACATION', 'HOLIDAY', 'WEEKEND', 'GUIDE',
      'ROUTE', 'ESCAPE', 'NOMAD', 'SCENIC', 'RESORT', 'VAN', 'ROVER',
    ],
  },
  {
    id: 'science',
    name: 'Science',
    words: [
      'DNA', 'RNA', 'GAS', 'ATOM', 'CELL', 'MATH', 'DATA', 'TEST', 'ROCK', 'LASER',
      'RADAR', 'COMET', 'FORCE', 'GRAVITY', 'ENERGY', 'NERVE', 'BRAIN', 'NEURON',
      'QUARK', 'PLANT', 'METAL', 'ACID', 'BASE', 'PHASE', 'LIGHT', 'SOUND', 'WAVE',
      'MASS', 'HEAT', 'SCALE', 'MODEL', 'MICROBE', 'MOLECULE', 'ELEMENT', 'REACTION',
      'CHEMISTRY', 'BIOLOGY', 'PHYSICS', 'GEOLOGY', 'BOTANY', 'ECOLOGY', 'GENETICS',
      'NEUTRON', 'PROTON', 'ELECTRON', 'PARTICLE', 'SPECTRUM', 'MAGNET', 'ORBIT',
      'TELESCOPE', 'LABORATORY', 'EXPERIMENT', 'SCIENTIST', 'EQUATION', 'FRACTION',
      'CALCULUS', 'FORMULA', 'SPECIMEN', 'RESEARCH', 'MEASURING', 'OBSERVER',
      'ANALYSIS', 'HYPOTHESIS',
    ],
  },
  {
    id: 'mythology',
    name: 'Mythology',
    words: [
      'ZEUS', 'HERA', 'ARES', 'HADES', 'ODIN', 'LOKI', 'THOR', 'FREYA',
      'BALDER', 'HEIMDALL', 'FRIGG', 'HEL', 'BRAGI', 'APOLLO', 'ATHENA', 'HERMES',
      'ARTEMIS', 'HEPHAESTUS', 'DEMETER', 'DIONYSUS', 'PERSEPHONE', 'POSEIDON',
      'HESTIA', 'EROS', 'NYMPH', 'TITAN', 'ORACLE', 'MEDUSA', 'PERSEUS', 'PEGASUS',
      'CERBERUS', 'MINOTAUR', 'CENTAUR', 'CYCLOPS', 'CHIMERA', 'GORGON', 'FURIES',
      'HYDRA', 'SPHINX', 'SIREN', 'MUSE', 'SATYR', 'FAUN', 'VESTA', 'JANUS', 'JUNO',
      'MARS', 'VENUS', 'CUPID', 'JUPITER', 'NEPTUNE', 'PLUTO', 'MERCURY', 'FABLE',
      'LEGEND', 'DRAGON', 'PHOENIX', 'GIANT', 'SAGA', 'RUNE', 'GODS', 'DEITY',
      'TEMPLE', 'SHRINE', 'RELIC',
    ],
  },
];

export const ALL_WORD_PACKS: WordPack[] = [...WORD_PACKS, ...NEW_WORD_PACKS];
export const UNLIMITED_WORD_PACKS = ALL_WORD_PACKS;
