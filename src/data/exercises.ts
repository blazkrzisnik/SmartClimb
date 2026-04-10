export interface Exercise {
  id: number;
  name: string;
  category: 'bodyweight' | 'hangboard' | 'core' | 'fingerstrength' | 'endurance';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  equipment: string[];
  sets: number;
  reps?: number;
  duration?: number;
  rest: number;
  desc: string;
  tips: string[];
  muscles: string[];
  emoji: string;
}

export const ALL_EXERCISES: Exercise[] = [
  {
    id: 1, name: 'Pull-ups', category: 'bodyweight', difficulty: 'intermediate',
    equipment: ['Pull-up bar'], sets: 4, reps: 8, rest: 90,
    desc: 'Osnovna vaja za plezalce. Gradi moč hrbta in bicepsa.',
    tips: ['Drži lopatice skupaj', 'Počasi spuščaj', 'Popoln obseg giba'],
    muscles: ['Hrbet', 'Biceps', 'Core'], emoji: '🏋️',
  },
  {
    id: 2, name: 'Push-ups', category: 'bodyweight', difficulty: 'beginner',
    equipment: [], sets: 3, reps: 15, rest: 60,
    desc: 'Moč ramen, prsi in tricepsov.',
    tips: ['Ravno telo', 'Komolci 45°', 'Popoln obseg'],
    muscles: ['Prsi', 'Triceps', 'Ramena'], emoji: '💪',
  },
  {
    id: 3, name: 'Dips', category: 'bodyweight', difficulty: 'intermediate',
    equipment: ['Stoli ali dip bar'], sets: 3, reps: 10, rest: 90,
    desc: 'Spodnji del prsi in triceps.',
    tips: ['Nagni se naprej za prsi', 'Počasi spuščaj', 'Ne zakleni komolcev'],
    muscles: ['Triceps', 'Prsi', 'Ramena'], emoji: '⬇️',
  },
  {
    id: 4, name: 'Australian Rows', category: 'bodyweight', difficulty: 'beginner',
    equipment: ['Miza ali nizka palica'], sets: 4, reps: 12, rest: 60,
    desc: 'Odlična vaja za hrbet za začetnike.',
    tips: ['Drži telo ravno', 'Potegni prsa do palice', 'Nadzoruj spust'],
    muscles: ['Hrbet', 'Biceps', 'Core'], emoji: '🤸',
  },
  {
    id: 5, name: 'Muscle-ups', category: 'bodyweight', difficulty: 'advanced',
    equipment: ['Pull-up bar'], sets: 3, reps: 5, rest: 120,
    desc: 'Kombinacija pull-up in dip. Vrhunska vaja.',
    tips: ['Najprej obvladaj pull-ups', 'Eksploziven pull', 'Prehod je ključen'],
    muscles: ['Hrbet', 'Biceps', 'Triceps', 'Core'], emoji: '🚀',
  },
  {
    id: 6, name: 'Typewriter Pull-ups', category: 'bodyweight', difficulty: 'advanced',
    equipment: ['Pull-up bar'], sets: 3, reps: 6, rest: 120,
    desc: 'Bočno gibanje na palici. Gradi lateralno moč.',
    tips: ['Počasi se premikaj', 'Drži zgornji položaj', 'Enakomerno obremeni obe strani'],
    muscles: ['Hrbet', 'Biceps', 'Ramena'], emoji: '⌨️',
  },
  {
    id: 7, name: 'Half-crimp Hang', category: 'hangboard', difficulty: 'beginner',
    equipment: ['Hangboard'], sets: 6, duration: 10, rest: 90,
    desc: 'Začetniški oprijem za moč prstov.',
    tips: ['Ne preobremeni prstov', 'Začni z debelejšimi utori', 'Grij up obvezno'],
    muscles: ['Prsti', 'Podlahti'], emoji: '🤜',
  },
  {
    id: 8, name: 'Open Hand Hang', category: 'hangboard', difficulty: 'beginner',
    equipment: ['Hangboard'], sets: 6, duration: 10, rest: 90,
    desc: 'Varnejši oprijem. Manjša obremenitev tetiv.',
    tips: ['Priporočeno za začetnike', 'Bolj varno za tetive', 'Graditi moč počasi'],
    muscles: ['Prsti', 'Podlahti'], emoji: '🖐️',
  },
  {
    id: 9, name: 'One-arm Hang', category: 'hangboard', difficulty: 'advanced',
    equipment: ['Hangboard'], sets: 4, duration: 5, rest: 180,
    desc: 'Napredna vaja za maksimalno moč prstov.',
    tips: ['Samo za izkušene', 'Začni s pomočjo druge roke', 'Maksimalna koncentracija'],
    muscles: ['Prsti', 'Podlahti', 'Hrbet'], emoji: '☝️',
  },
  {
    id: 10, name: 'Pinch Hang', category: 'fingerstrength', difficulty: 'intermediate',
    equipment: ['Hangboard ali palica'], sets: 5, duration: 8, rest: 90,
    desc: 'Moč palca in stisk.',
    tips: ['Stisni kolikor mogoče', 'Enakomerno obremeni prste', 'Postopno povečuj čas'],
    muscles: ['Palec', 'Prsti', 'Podlahti'], emoji: '🤌',
  },
  {
    id: 11, name: 'Repeater Hangs', category: 'hangboard', difficulty: 'intermediate',
    equipment: ['Hangboard'], sets: 3, duration: 7, rest: 180,
    desc: '7s visi, 3s počitek x6. Vzdržljivost prstov.',
    tips: ['7 sec on / 3 sec off × 6', 'Konstantna intenzivnost', 'Ne do odpovedi'],
    muscles: ['Prsti', 'Podlahti', 'Hrbet'], emoji: '🔄',
  },
  {
    id: 12, name: 'Hollow Body Hold', category: 'core', difficulty: 'beginner',
    equipment: [], sets: 3, duration: 30, rest: 60,
    desc: 'Osnova za core plezalcev. Gradi stabilnost.',
    tips: ['Sploščen spodnji hrbet', 'Roke in noge iztegnjene', 'Brada na prsi'],
    muscles: ['Trebuh', 'Hip flexors', 'Core'], emoji: '🍌',
  },
  {
    id: 13, name: 'L-sit', category: 'core', difficulty: 'intermediate',
    equipment: ['Stoli ali parallelettes'], sets: 3, duration: 15, rest: 90,
    desc: 'Core in kompresijska moč. Ključno za plezanje.',
    tips: ['Popolnoma iztegnjene noge', 'Ramena dol', 'Postopno podaljšuj čas'],
    muscles: ['Core', 'Triceps', 'Hip flexors'], emoji: '🪑',
  },
  {
    id: 14, name: 'Plank', category: 'core', difficulty: 'beginner',
    equipment: [], sets: 3, duration: 45, rest: 60,
    desc: 'Stabilnost celega telesa.',
    tips: ['Ravna linija telesa', 'Ne dviguj bokov', 'Dihaj enakomerno'],
    muscles: ['Core', 'Ramena', 'Gluteus'], emoji: '📋',
  },
  {
    id: 15, name: 'Dragon Flag', category: 'core', difficulty: 'advanced',
    equipment: ['Klop'], sets: 3, reps: 6, rest: 120,
    desc: 'Napredna core vaja. Celotno telo.',
    tips: ['Začni z upognjenimi koleni', 'Počasi spuščaj', 'Drži telo ravno'],
    muscles: ['Core', 'Hip flexors', 'Celotno telo'], emoji: '🐉',
  },
  {
    id: 16, name: 'Front Lever', category: 'core', difficulty: 'advanced',
    equipment: ['Pull-up bar'], sets: 3, duration: 5, rest: 180,
    desc: 'Ultimativna core vaja za plezalce.',
    tips: ['Začni z upognjenimi koleni', 'Telo horizontalno', 'Ramena aktivna'],
    muscles: ['Core', 'Hrbet', 'Celotno telo'], emoji: '⚡',
  },
  {
    id: 17, name: 'ARC Training', category: 'endurance', difficulty: 'beginner',
    equipment: ['Plezalna stena'], sets: 2, duration: 1200, rest: 300,
    desc: '20 min lahkotnega plezanja. Gradi kapilare v podlakteh.',
    tips: ['Zelo lahka težavnost', 'Ne pumpaš', 'Enakomeren ritem'],
    muscles: ['Podlahti', 'Celotno telo'], emoji: '🌊',
  },
  {
    id: 18, name: '4x4s', category: 'endurance', difficulty: 'intermediate',
    equipment: ['Plezalna stena'], sets: 4, reps: 4, rest: 240,
    desc: '4 smeri brez počitka, 4 minute pavza.',
    tips: ['Izberi V-grade pod max', 'Konstantna intenzivnost', '4 min počitka med seti'],
    muscles: ['Celotno telo', 'Podlahti'], emoji: '4️⃣',
  },
];

export const WORKOUT_PLANS = [
  {
    id: 1, name: 'Home Starter', type: 'home', level: 'Začetnik',
    duration: 30, color: '#22C55E', emoji: '🏠',
    desc: 'Popoln trening doma brez opreme.',
    exerciseIds: [2, 4, 12, 14],
  },
  {
    id: 2, name: 'Hangboard Session', type: 'gym', level: 'Srednji',
    duration: 45, color: '#3B82F6', emoji: '🤜',
    desc: 'Fokus na moč prstov in oprimkov.',
    exerciseIds: [7, 8, 10, 11, 1],
  },
  {
    id: 3, name: 'Core Power', type: 'home', level: 'Vsi',
    duration: 25, color: '#F59E0B', emoji: '🔥',
    desc: 'Intenziven core trening za plezalce.',
    exerciseIds: [14, 12, 13, 2],
  },
  {
    id: 4, name: 'Gym Full Session', type: 'gym', level: 'Napredni',
    duration: 60, color: '#EF4444', emoji: '🏋️',
    desc: 'Celoten trening za napredne plezalce.',
    exerciseIds: [1, 9, 3, 16, 15],
  },
  {
    id: 5, name: 'Finger Strength', type: 'gym', level: 'Srednji',
    duration: 40, color: '#A855F7', emoji: '☝️',
    desc: 'Specializiran trening za moč prstov.',
    exerciseIds: [7, 8, 10, 11, 9],
  },
  {
    id: 6, name: 'Endurance Base', type: 'gym', level: 'Vsi',
    duration: 50, color: '#06B6D4', emoji: '🌊',
    desc: 'Gradi vzdržljivost za daljše smeri.',
    exerciseIds: [17, 18, 14, 12],
  },
];