export interface Drama {
  id: string;
  title: string;
  description: string;
  genres: string[];
  rating: number;
  views: string;
  episodeCount: number;
  releaseYear: number;
  language: string;
  episodeDuration: string;
  isPremium: boolean;
  posterColors: [string, string];
  tags: string[];
  cast: string[];
  heroImageIndex?: 1 | 2 | 3;
}

export interface Episode {
  id: string;
  dramaId: string;
  episodeNumber: number;
  title: string;
  duration: string;
  isLocked: boolean;
}

export interface HomeSection {
  id: string;
  title: string;
  dramaIndices: number[];
}

export interface ReelData {
  id: string;
  drama: Drama;
  episode: Episode;
  likes: number;
  comments: number;
  shares: number;
  hashtags: string[];
  creator: string;
}

export const DRAMAS: Drama[] = [
  {
    id: 'drama1',
    title: "The CEO's Secret",
    description: "When ambitious assistant Maya uncovers her cold billionaire boss's hidden double life, their professional boundary shatters into a dangerous game of desire and deception that neither can escape.",
    genres: ['Romance', 'CEO', 'Thriller'],
    rating: 9.4,
    views: '14.2M',
    episodeCount: 24,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '8 min',
    isPremium: false,
    posterColors: ['#3D0A14', '#8B1A2C'],
    tags: ['Office Romance', 'Billionaire', 'Secrets', 'Suspense'],
    cast: ['Elena Voss', 'Marcus Chen', 'Sophie Reeves', 'Daniel Kroft'],
    heroImageIndex: 1,
  },
  {
    id: 'drama2',
    title: 'Crimson Vows',
    description: "Betrayed by the man she loved, Isabella reinvents herself as a ruthless businesswoman. But revenge tastes bitter when her target turns out to be the only one who ever truly saw her.",
    genres: ['Romance', 'Revenge', 'Drama'],
    rating: 9.1,
    views: '11.7M',
    episodeCount: 20,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '9 min',
    isPremium: false,
    posterColors: ['#1A0A2E', '#4A1A6E'],
    tags: ['Revenge', 'Redemption', 'Business', 'Love'],
    cast: ['Isabella Hart', 'Ethan Cross', 'Vivian Lowe', 'James Mercer'],
    heroImageIndex: 2,
  },
  {
    id: 'drama3',
    title: 'Moonbound',
    description: "In a world where the Moon chooses destined souls, two enemies from rival clans discover they are bound by ancient magic — and an even older love that defies every law written in the stars.",
    genres: ['Fantasy', 'Romance', 'Adventure'],
    rating: 9.6,
    views: '18.3M',
    episodeCount: 30,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '10 min',
    isPremium: true,
    posterColors: ['#0A1A3D', '#1A3A7A'],
    tags: ['Fantasy', 'Magic', 'Soulmates', 'Epic'],
    cast: ['Luna Creed', 'Orion Black', 'Seraphina Vale', 'Caelan Stone'],
    heroImageIndex: 3,
  },
  {
    id: 'drama4',
    title: "The Don's Heir",
    description: "Born into silence, raised by shadows. When the most feared crime family's youngest son surfaces after a decade in hiding, the underground world will never be the same.",
    genres: ['Mafia', 'Action', 'Thriller'],
    rating: 8.9,
    views: '9.5M',
    episodeCount: 18,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '11 min',
    isPremium: true,
    posterColors: ['#0D0D0D', '#1A1010'],
    tags: ['Mafia', 'Crime', 'Family', 'Power'],
    cast: ['Nico Marra', 'Rosa Deluca', 'Viktor Salvo', 'Dante Ferro'],
  },
  {
    id: 'drama5',
    title: "Billionaire's Trap",
    description: "A single mother accepts a catering job at a billionaire's penthouse — only to find herself in a contract she never agreed to sign, entangling two lives that were never meant to cross.",
    genres: ['Billionaire', 'Romance', 'Comedy'],
    rating: 8.7,
    views: '8.1M',
    episodeCount: 16,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '8 min',
    isPremium: false,
    posterColors: ['#1A1500', '#3D3300'],
    tags: ['Billionaire', 'Single Mom', 'Contract', 'Sweet'],
    cast: ['Claire Shen', 'Adrian Wolfe', 'Mila Park', 'Thomas Wolfe'],
  },
  {
    id: 'drama6',
    title: 'Pack Law',
    description: "She thought werewolves were myths. Now she's the mate of an Alpha who rules with iron claws and a wounded heart she's slowly learning to reach.",
    genres: ['Werewolf', 'Fantasy', 'Romance'],
    rating: 9.0,
    views: '10.2M',
    episodeCount: 22,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '9 min',
    isPremium: true,
    posterColors: ['#0A1A0A', '#0D2A0D'],
    tags: ['Werewolf', 'Mates', 'Supernatural', 'Alpha'],
    cast: ['Zara Quinn', 'Liam Ashford', 'Bex Morin', 'Reed Ashford'],
  },
  {
    id: 'drama7',
    title: 'Silicon Hearts',
    description: "Two rival startup founders accidentally co-host a viral podcast episode together. Now Silicon Valley wants them to date for ratings — and somewhere between the takes, they start to actually want to.",
    genres: ['CEO', 'Comedy', 'Romance'],
    rating: 8.5,
    views: '6.8M',
    episodeCount: 14,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '8 min',
    isPremium: false,
    posterColors: ['#0A1020', '#1A2040'],
    tags: ['Startup', 'Comedy', 'Rivals', 'Tech'],
    cast: ['Ava Torres', 'Noah Kim', 'Priya Mehta', 'Felix Grant'],
  },
  {
    id: 'drama8',
    title: 'Vengeance Rising',
    description: "Five years after being framed for a crime she didn't commit, Detective Sara Novak returns — not as a cop, but as the city's most feared phantom. Justice has a new name.",
    genres: ['Thriller', 'Action', 'Crime'],
    rating: 9.2,
    views: '12.9M',
    episodeCount: 20,
    releaseYear: 2025,
    language: 'English',
    episodeDuration: '12 min',
    isPremium: true,
    posterColors: ['#1A0A0A', '#2D1010'],
    tags: ['Detective', 'Revenge', 'Action', 'Crime'],
    cast: ['Sara Novak', 'Commissioner Rend', 'Victor Moss', 'Lena Cruz'],
  },
  {
    id: 'drama9',
    title: 'Eternal Kingdom',
    description: "In an empire balanced on a blade's edge, a peasant girl discovers her blood carries the power of forgotten gods — and the emperor who wants her destroyed can't stop wanting to protect her.",
    genres: ['Historical', 'Fantasy', 'Romance'],
    rating: 9.5,
    views: '16.4M',
    episodeCount: 36,
    releaseYear: 2025,
    language: 'English',
    episodeDuration: '11 min',
    isPremium: true,
    posterColors: ['#1A0D00', '#3D2000'],
    tags: ['Historical', 'Fantasy', 'Empire', 'Gods'],
    cast: ['Mei Lin', 'Emperor Zhao', 'Lady Xin', 'General Wei'],
  },
  {
    id: 'drama10',
    title: 'The Last Laugh',
    description: "A workaholic divorce lawyer and a stand-up comedian accidentally switch phones on the worst day of both their lives. The mix-up lasts three days. The feelings last much longer.",
    genres: ['Comedy', 'Romance', 'Drama'],
    rating: 8.8,
    views: '7.4M',
    episodeCount: 12,
    releaseYear: 2025,
    language: 'English',
    episodeDuration: '9 min',
    isPremium: false,
    posterColors: ['#1A1020', '#2A1840'],
    tags: ['Comedy', 'Mistaken Identity', 'Romance', 'Heartwarming'],
    cast: ['Jess Cooper', 'Marco Bell', 'Dana Fox', 'Phil Reed'],
  },
];

export function getEpisodes(dramaId: string): Episode[] {
  const drama = DRAMAS.find((d) => d.id === dramaId);
  if (!drama) return [];
  const count = Math.min(drama.episodeCount, 10);
  return Array.from({ length: count }, (_, i) => ({
    id: `${dramaId}-ep${i + 1}`,
    dramaId,
    episodeNumber: i + 1,
    title: getEpisodeTitle(i + 1),
    duration: drama.episodeDuration,
    isLocked: i >= 3 && drama.isPremium,
  }));
}

function getEpisodeTitle(ep: number): string {
  const titles = [
    'The Beginning', 'Hidden Truths', 'First Contact', 'Turning Point',
    'The Reveal', 'Shattered', 'Unexpected Alliance', 'Into the Fire',
    'No Turning Back', 'The Reckoning',
  ];
  return titles[ep - 1] ?? `Episode ${ep}`;
}

export const HOME_SECTIONS: HomeSection[] = [
  { id: 'trending', title: 'Trending Today', dramaIndices: [0, 1, 2, 3, 4] },
  { id: 'romance', title: 'Top Romance', dramaIndices: [0, 1, 4, 6, 9] },
  { id: 'ceo', title: 'CEO Stories', dramaIndices: [0, 4, 6] },
  { id: 'mafia', title: 'Mafia', dramaIndices: [3, 7] },
  { id: 'fantasy', title: 'Fantasy', dramaIndices: [2, 5, 8] },
  { id: 'new', title: 'New Releases', dramaIndices: [7, 8, 9] },
  { id: 'editors', title: "Editors' Picks", dramaIndices: [1, 2, 5] },
];

export const CATEGORIES = [
  'All', 'Romance', 'CEO', 'Mafia', 'Fantasy',
  'Thriller', 'Action', 'Comedy', 'Billionaire', 'Revenge', 'Werewolf',
];
