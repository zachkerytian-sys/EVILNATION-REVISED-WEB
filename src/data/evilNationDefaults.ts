import type {
  Achievement,
  LeadershipMember,
  NewsPost,
  RosterMemberProfile,
  Sponsor,
  TeamfightRoster,
  Tournament,
} from '../types';

export const ADMIN_EMAILS: string[] = [
  'christianniruh@gmail.com',
  'zachtian9@gmail.com',
  'kayceecanasa09@gmail.com',
  'angelo.catig@msugensan.edu.ph',
  'bayanibusano@gmail.com',
  'dejihera@gmail.com',
  'jhosentcamonias628@gmail.com',
  'kyusinale@gmail.com',
  'winlovedumapi4@gmail.com',
];

export function isAdminUser(
  email?: string | null,
  emailVerified?: boolean | null,
): boolean {
  if (!email || !emailVerified) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export const EVIL_LOGO_URL = '/assets/aistudio/EvilLogo_beb119a7.png';
export const HERO_ARTWORK_URL = '/assets/aistudio/hero-demon_f26c2cbd.png';
export const ARENA_STAGE_BG_URL =
  '/src/assets/images/esports_arena_hero_1797064905087.jpg';
export const TRAINING_FACILITY_IMG_URL =
  '/src/assets/images/esports_training_facility_1797064906887.jpg';
export const CHAMPIONSHIP_TROPHY_IMG_URL =
  '/src/assets/images/esports_championship_trophy_1797064907613.jpg';

export const HERO_MAP_SLIDES = [
  {
    id: 'forgotten-station',
    title: 'FORGOTTEN STATION',
    subtitle: 'Fighting Field · Games 1 & 2',
    imageUrl: '/assets/aistudio/image_c1ef27f0.png',
  },
  {
    id: 'wheat-field',
    title: 'WHEAT FIELD',
    subtitle: 'Fighting Field · Games 3 & 4',
    imageUrl: '/assets/aistudio/image_923d0949.png',
  },
  {
    id: 'old-town',
    title: 'OLD TOWN',
    subtitle: 'Fighting Field · Games 5 & 6',
    imageUrl: '/assets/aistudio/image_41cbb7ec.png',
  },
];

export const ORG_MISSION_PARAGRAPHS: string[] = [
  'To build a strong, disciplined, and competitive gaming organization where players are empowered to develop their skills, demonstrate their potential, and achieve excellence through teamwork, dedication, and sportsmanship.',
  'EVILNATION is committed to fostering a culture of respect, loyalty, accountability, and unity, providing opportunities for players to compete, grow, and showcase their abilities through tournaments, teamfights, scrimmages, and other competitive activities.',
  'Beyond competition, we strive to establish a supportive and welcoming community where every member has a sense of belonging, every contribution is valued, and every individual is encouraged to become better—not only as a player but also as a teammate and leader.',
];

export const ORG_MISSION_AUTHOR = 'Kazandra Claire';

export const ORG_CORE_VALUES: { number: string; title: string; description: string }[] = [
  {
    number: '1',
    title: 'UNITY',
    description:
      'We stand together, support one another, and never allow individual interests to destroy the strength of the team.',
  },
  {
    number: '2',
    title: 'DISCIPLINE',
    description:
      'We value commitment, consistency, responsibility, and dedication. Being part of EVILNATION means respecting the standards we establish.',
  },
  {
    number: '3',
    title: 'RESPECT',
    description:
      'We treat teammates, opponents, leaders, and the wider gaming community with dignity. Skill means nothing without character.',
  },
  {
    number: '4',
    title: 'EXCELLENCE',
    description:
      'We continuously improve, compete with determination, and pursue the highest standards in every match and every season.',
  },
  {
    number: '5',
    title: 'LEADERSHIP',
    description:
      "We develop individuals who can take responsibility, make wise decisions, guide others, and contribute to the organization's growth.",
  },
  {
    number: '6',
    title: 'LOYALTY',
    description:
      'We value trust, commitment, and genuine support. Our strength comes not only from the players who represent us but also from the people who stand behind us.',
  },
];

export const DEFAULT_EXECUTIVE_LEADERS: LeadershipMember[] = [
  {
    id: 'evil-boss',
    ign: 'EVIL•BOSS',
    title: 'Clan Founder',
    roleDetail:
      'Overall Clan Commander, Scrimmage Authority & Teamfight Oversight',
    tier: 'executive',
    fbUrl: 'https://www.facebook.com/BossBoyoy18',
    photoUrl: '/assets/aistudio/BOSS AMO.png',
    displayOrder: 1,
  },
  {
    id: 'evil-clair',
    ign: 'EVIL•CLAIR',
    title: 'Co-Leader · Operations',
    roleDetail:
      'Clan Administration, Division Coordination & Roster Governance',
    tier: 'executive',
    fbUrl: 'https://www.facebook.com/keisishin.canasa/',
    photoUrl: '/assets/aistudio/CLAIR_1ead9c72.jpg',
    displayOrder: 2,
  },
  {
    id: 'renel-eyana',
    ign: 'RENEL EYANA',
    title: 'Discord Developer',
    roleDetail:
      'Discord Architecture, Server Automation & Community Infrastructure',
    tier: 'executive',
    fbUrl: 'https://www.facebook.com/ne1z.gg',
    displayOrder: 3,
  },
  {
    id: 'evil-tian',
    ign: 'EVIL•TIAN',
    title: 'Web Developer | Graphic Artist',
    roleDetail:
      'Website Development, Visual Direction & Clan Graphic Design',
    tier: 'executive',
    fbUrl: 'https://www.facebook.com/profile.php?id=61594997702055',
    photoUrl: '/assets/aistudio/TIAN_bfce21e3.png',
    displayOrder: 4,
  },
];

export const DEFAULT_DIVISION_LEADERS: LeadershipMember[] = [
  {
    id: 'jesi',
    ign: 'EVIL•JESI',
    title: 'Division Leader',
    roleDetail:
      'Assigned division commander overseeing squad readiness, discipline, and daily coordination.',
    tier: 'division',
    displayOrder: 5,
  },
  {
    id: 'denz',
    ign: 'EVIL•DENZ',
    title: 'Division Leader',
    roleDetail:
      'Assigned division commander overseeing squad readiness, discipline, and daily coordination.',
    tier: 'division',
    displayOrder: 6,
  },
  {
    id: 'syxul',
    ign: 'EVIL•SyXUL',
    title: 'Division Leader',
    roleDetail:
      'Assigned division commander overseeing squad readiness, discipline, and daily coordination.',
    tier: 'division',
    displayOrder: 7,
  },
  {
    id: 'azumi',
    ign: 'EVIL•AZUMI',
    title: 'Division Leader',
    roleDetail:
      'Assigned division commander overseeing squad readiness, discipline, and daily coordination.',
    tier: 'division',
    displayOrder: 8,
  },
  {
    id: 'hera',
    ign: 'EVIL•HERA',
    title: 'Division Leader',
    roleDetail:
      'Assigned division commander overseeing squad readiness, discipline, and daily coordination.',
    tier: 'division',
    displayOrder: 9,
  },
  {
    id: 'lukas',
    ign: 'EVIL•LUKAS',
    title: 'Division Leader',
    roleDetail:
      'Assigned division commander overseeing squad readiness, discipline, and daily coordination.',
    tier: 'division',
    displayOrder: 10,
  },
];

export const DEFAULT_MODERATORS: LeadershipMember[] = [
  {
    id: 'sai',
    ign: 'EVIL•SAI',
    title: 'Clan Moderator & Official Support Contact',
    roleDetail: 'Clan Moderator & Official Support Contact',
    tier: 'moderator',
    fbUrl: 'https://www.facebook.com/jhosent.camonias',
    displayOrder: 11,
  },
  {
    id: 'lyn',
    ign: 'EVIL•LYN',
    title: 'Clan Moderator & Community Enforcement',
    roleDetail: 'Clan Moderator & Community Enforcement',
    tier: 'moderator',
    displayOrder: 12,
  },
  {
    id: 'unnie',
    ign: 'EVIL•UNNIE',
    title: 'Clan Moderator & Girls Division Oversight',
    roleDetail: 'Clan Moderator & Girls Division Oversight',
    tier: 'moderator',
    photoUrl: '/assets/aistudio/233f013fd1e34ecb951a66f2a640b41c_4d72ac8a.png',
    displayOrder: 13,
  },
];

export const DEFAULT_LEADERSHIP: LeadershipMember[] = [
  ...DEFAULT_EXECUTIVE_LEADERS,
  ...DEFAULT_DIVISION_LEADERS,
  ...DEFAULT_MODERATORS,
];

export const DEFAULT_SPONSORS: Sponsor[] = [
  {
    id: 'evil-yaads',
    name: 'EVIL•YAADS',
    tier: 'Major Sponsor',
    description:
      'Official Major Sponsor supporting Evil Nation clan events and Teamfight squads.',
    link: '',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'evil-maeden',
    name: 'EVIL•MAEDEN',
    tier: 'Major Sponsor',
    description:
      'Official Major Sponsor backing Evil Nation competitive scrimmages and community prizes.',
    link: '',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'evil-elvis',
    name: 'EVIL•ELVIS',
    tier: 'Major Sponsor',
    description:
      'Official Major Sponsor powering Evil Nation operations and Teamfight division support.',
    link: '',
    displayOrder: 3,
    isActive: true,
  },
];

export const DEFAULT_ROSTERS: TeamfightRoster[] = [
  {
    id: 'superteam',
    squadName: 'SUPERTEAM',
    category: 'squad',
    displayOrder: 1,
    players: ['EVIL•444', 'EVIL•SHO', 'EVIL•DANZU', 'EVIL•HOWL', 'EVIL•AINA'],
  },
  {
    id: 'mainteam-boys',
    squadName: 'MAINTEAM (BOYS)',
    category: 'squad',
    displayOrder: 2,
    players: ['EVIL•ANOY', 'EVIL•MAXX', 'EVIL•SORA', 'EVIL•000', 'EVIL•NOISY'],
  },
  {
    id: 'mainteam-girls',
    squadName: 'MAINTEAM (GIRLS)',
    category: 'squad',
    displayOrder: 3,
    players: ['EVIL•UNNIE', 'EVIL•—RAI', 'EVIL•YSAH'],
  },
  {
    id: 'team-1',
    squadName: 'TEAM 1',
    category: 'squad',
    displayOrder: 4,
    players: ['EVIL•PRIME', 'EVIL•SEEE', 'EVIL•JOK3R`', 'EVIL•XAB', 'EVIL•AKANE'],
  },
  {
    id: 'team-2',
    squadName: 'TEAM 2',
    category: 'squad',
    displayOrder: 5,
    players: ['EVIL•KNOX', 'EVIL•DREYY', 'EVIL•HYU1', 'EVIL•LYN', 'EVIL•HERA'],
  },
  {
    id: 'sub-team',
    squadName: 'SUB TEAM',
    category: 'squad',
    displayOrder: 6,
    players: ['EVIL•JOK3R'],
  },
  {
    id: 'pool-boys',
    squadName: 'TEAMFIGHT PLAYERS — BOYS',
    category: 'pool',
    displayOrder: 7,
    players: [
      'EVIL•444',
      'EVIL•HOWL',
      'EVIL•SHO',
      'EVIL•DANZU',
      'EVIL•ANOY',
      'EVIL•GULAY',
      'EVIL•MAXX',
      'EVIL•PRIME',
      'EVIL•SEEE',
      'EVIL•Soap`',
      'EVIL•XAB',
      'EVIL•AKANE',
      'EVIL•ΛJ罪',
      'EVIL•KNOX',
      'EVIL•DREYY',
      'EVIL•HYU1',
      'EVIL•SORA',
      'EVIL•JOK3R',
      'EVIL•000',
      'EVIL•SHIN',
      'EVIL•NOISY',
      'EVIL•DAIKI',
    ],
  },
  {
    id: 'pool-girls',
    squadName: 'TEAMFIGHT PLAYERS — GIRLS',
    category: 'pool',
    displayOrder: 8,
    players: [
      'EVIL•UNNIE',
      'EVIL•—RAI',
      'EVIL•AINA',
      'EVIL•YSAH',
      'EVIL•LYN',
      'EVIL•CLAIR',
      'EVIL•HERA',
    ],
  },
];

export const FIGHTING_FIELD_MAPS = [
  {
    id: 'forgotten',
    name: 'Forgotten Station',
    games: 2,
    image: '/assets/aistudio/image_c1ef27f0.png',
    brief: 'Rail yard, warehouse hangars, and station platforms. Games 1 & 2.',
  },
  {
    id: 'wheat',
    name: 'Wheat Field',
    games: 2,
    image: '/assets/aistudio/image_923d0949.png',
    brief: 'Open harvested fields, hay bales, and perimeter compound cover. Games 3 & 4.',
  },
  {
    id: 'old-town',
    name: 'Old Town',
    games: 2,
    image: '/assets/aistudio/image_41cbb7ec.png',
    brief: 'Main street crossroads and residential building corridors. Games 5 & 6.',
  },
];

export const SCRIMMAGE_MAP_SUMMARY =
  'Fighting Field: Forgotten (2) · Wheat (2) · Old Town (2)';

export const SCRIMMAGE_RULES: string[] = [
  'NO MEDIC',
  'NO SWORD',
  'FULL TEAM MIC ONLY',
  'NO PLANK (DAGHAN BUGO ANI DILI KASABOT)',
  'NO MACRO/UNAUTHORIZED SOFTWARE (IF CAUGHT, BAN FROM FUTURE SCRIMMAGES)',
  'NO GHILLIE SUIT (AYAW MO PAG BINAYOT)',
  'DO NOT GET THE HEAL FROM SUPPLY (BAWAL INJECT SA SUPPLY BOX)',
  'NO TRASHTALK',
  'COMPLETE THE 6 GAMES (WAY MANG QUIT)',
  'STRICTLY NO SPECTATORS TO PROTECT PRIVACY FOR BOTH TEAMS (BISAN PAG I-LIVE NINYU, BAWAL SPECTATE!)',
];

export const EVIL_SQUAD_OPTIONS: string[] = [
  'SUPERTEAM',
  'MAINTEAM (BOYS)',
  'MAINTEAM (GIRLS)',
  'TEAM 1',
  'TEAM 2',
  'OPEN / ANY SQUAD',
];

export const JERSEY_SHOOT_PORTRAITS = [
  { id: 'portrait-1', label: 'Evil Nation Portrait #1', imageUrl: '/assets/aistudio/1_0e497bed.jpg' },
  { id: 'portrait-2', label: 'Evil Nation Portrait #2', imageUrl: '/assets/aistudio/2_44c60317.jpg' },
  { id: 'portrait-3', label: 'Evil Nation Portrait #3', imageUrl: '/assets/aistudio/3_17a8ea62.jpg' },
  { id: 'portrait-4', label: 'Evil Nation Portrait #4', imageUrl: '/assets/aistudio/4_4f4d4e7a.jpg' },
  { id: 'portrait-5', label: 'Evil Nation Portrait #5', imageUrl: '/assets/aistudio/5_b9b16f37.jpg' },
  { id: 'portrait-6', label: 'Evil Nation Portrait #6', imageUrl: '/assets/aistudio/6_70b6df35.jpg' },
  { id: 'portrait-7', label: 'Evil Nation Portrait #7', imageUrl: '/assets/aistudio/7_a1c58de9.jpg' },
  { id: 'portrait-8', label: 'Evil Nation Portrait #8', imageUrl: '/assets/aistudio/8_c885a39d.jpg' },
  { id: 'portrait-9', label: 'Evil Nation Portrait #9', imageUrl: '/assets/aistudio/9_da4d266e.jpg' },
  { id: 'portrait-10', label: 'Evil Nation Portrait #10', imageUrl: '/assets/aistudio/10_c6429e2d.jpg' },
  { id: 'portrait-11', label: 'EVIL•BOSS', imageUrl: '/assets/aistudio/BOSS AMO.png' },
  { id: 'portrait-12', label: 'Evil Nation Portrait #12', imageUrl: '/assets/aistudio/12_e89bbca1.jpg' },
  { id: 'portrait-13', label: 'Evil Nation Portrait #13', imageUrl: '/assets/aistudio/13_f322b6ae.jpg' },
  { id: 'portrait-14', label: 'Evil Nation Portrait #14', imageUrl: '/assets/aistudio/14_fbd4e905.jpg' },
  { id: 'portrait-15', label: 'Evil Nation Portrait #15', imageUrl: '/assets/aistudio/15_3479e42f.jpg' },
  { id: 'portrait-16', label: 'Evil Nation Portrait #16', imageUrl: '/assets/aistudio/16_c796d405.jpg' },
  { id: 'portrait-17', label: 'EVIL•CLAIR', imageUrl: '/assets/aistudio/CLAIR_1ead9c72.jpg' },
  { id: 'portrait-18', label: 'Evil Nation Portrait #18', imageUrl: '/assets/aistudio/18_a31821eb.jpg' },
  { id: 'portrait-19', label: 'Evil Nation Portrait #19', imageUrl: '/assets/aistudio/19_b9d78612.jpg' },
  { id: 'portrait-20', label: 'Evil Nation Portrait #20', imageUrl: '/assets/aistudio/20_5af9710a.jpg' },
  { id: 'portrait-21', label: 'Evil Nation Portrait #21', imageUrl: '/assets/aistudio/21_a33f214f.jpg' },
  {
    id: 'portrait-unnie',
    label: 'EVIL•UNNIE',
    imageUrl: '/assets/aistudio/233f013fd1e34ecb951a66f2a640b41c_4d72ac8a.png',
  },
  { id: 'portrait-tian', label: 'EVIL•TIAN', imageUrl: '/assets/aistudio/TIAN_bfce21e3.png' },
  {
    id: 'portrait-22',
    label: 'Evil Nation Portrait #22',
    imageUrl: '/assets/aistudio/353a63ca-1ce0-44a0-86cb-9cf61e549cd0_5df5dd68.jpg',
  },
  {
    id: 'portrait-23',
    label: 'Evil Nation Portrait #23',
    imageUrl: '/assets/aistudio/491eec6f-05c5-4a60-9d94-8186ba206bb8_45da80d8.jpg',
  },
  {
    id: 'portrait-24',
    label: 'Evil Nation Portrait #24',
    imageUrl: '/assets/aistudio/44146566-dc1c-4838-b023-eb69405675f7_43a6979f.jpg',
  },
  {
    id: 'portrait-25',
    label: 'Evil Nation Portrait #25',
    imageUrl: '/assets/aistudio/e17ad324-59b0-47f7-af80-94907efd2a6c_6f8e2627.jpg',
  },
  {
    id: 'portrait-26',
    label: 'Evil Nation Portrait #26',
    imageUrl: '/assets/aistudio/06defaa7-cb44-4290-9fa7-f9d73397aa10_1d5e3d61.jpg',
  },
];

export const DEFAULT_MEMBER_PORTRAITS: Record<string, string> = {
  'lead-evil-boss': '/assets/aistudio/BOSS AMO.png',
  'lead-evil-clair': '/assets/aistudio/CLAIR_1ead9c72.jpg',
  'lead-evil-tian': '/assets/aistudio/TIAN_bfce21e3.png',
  'girls-evil-clair': '/assets/aistudio/CLAIR_1ead9c72.jpg',
  'mod-unnie': '/assets/aistudio/233f013fd1e34ecb951a66f2a640b41c_4d72ac8a.png',
  'girls-evil-unnie': '/assets/aistudio/233f013fd1e34ecb951a66f2a640b41c_4d72ac8a.png',
};

export const RANK_OPTIONS: string[] = [
  'Bronze',
  'Silver',
  'Gold',
  'Platinum',
  'Diamond',
  'Master',
  'Grandmaster',
  'Legend',
];

const bundledTeamImages = import.meta.glob<string>(
  '../assets/images/teams/*.jpg',
  { eager: true, import: 'default' },
);

export const ACHIEVEMENT_DRIVE_IDS: Record<string, string> = {
  'win-ord-18-15': '1bGGM3MI8yL_4YA69nbXiGXTieZThXp82',
  'win-ord-19-13': '13lc1erJLZ-nXWq1IzNkuVw0TJ-WFTZzn',
  'win-astr-18-11': '1_FLizw9Vkp7ukPvSX4tDsosWTRPpGLR4',
  'win-astro-18-12': '1a1TRj-iTUTjY07KIOuWL4DJ2qzylJ47r',
  'win-astro-16-12': '1KWymIbn9H1ZlDFu9BLiT3ItHS7cKznE_',
  'win-astro-15-4': '1SbPFL61UzHlojfPFkA1Qd2jiD_G91owE',
  'win-goar-14-9': '1vImeMR8yhxF77O2vgMYunoXav5h6KUOo',
  'win-goar-16-11': '1VqVsBNYDplbEUSz7dtPfFkOazkmnSnlt',
  'win-goar-17-12': '1vKk7Nt56VIyPSGwz16FCv1QnN4tgAokz',
  'win-goar-15-17': '1W_DswFNJjfA-x-YO6ilkzW9nUmEyXuxH',
  'win-inf-15-0': '1SbTlQOtzHG6LkToGnfisIYvzKrHoFGxa',
  'win-inf-14-5': '1LjVWSCtRqiNMB_-nkaR0LimiLeTri-qP',
  'win-inf-15-12': '1_yh_3WyiW68An2ZURO7BhmSm5j18gcBx',
  'win-inf-15-3': '1bw2PlP3iYeYNTsxAE67Q5v_mxf1KB-cj',
  'win-inf-sheet': '18biqWeBzClcfY3qcyPghm7N9Zd8fhLke',
  'win-ord-16-9': '12wnUaXCJAIE1ek0Ran9watk2VIjm34Yx',
  'win-ord-14-2': '1bJXmRaJMxrlbchv5Q_luW0GixaK4h2Fs',
  'win-ord-17-5': '1JJzgksCbALVW8oRIEqSh1V8guJBrprjQ',
  'win-ord-19-13-aina': '1JKwG0cS2Q-hxJFnlONDTIov6XTqeiLSp',
  'win-phd-12-6': '11rQSUXjUyaosz5J-5OkKI38usuXOZctY',
  'win-phd-15-2': '1PPZwzQ-kogRIJhtTAxg2suf-tawjoscR',
  'win-phd-15-9': '1AeR8n-g6EvK4RTCl1xXRlVZ_kHMkEu0h',
  'win-rts-18-16': '1zbC3c8Y2IZ-eS5L2qPINkeNnqI-AKRTk',
  'win-rts-15-2': '1Vo9O9OnXhwlU6blVDvlCUUPDOb6rN-ec',
  'win-rts-15-1': '10hIj21yNZ7g5NQZ0f3WLwGpuDuWNtk8G',
  'win-rts-15-2-clair': '14sBeTklsCSrI55GPrlfHpiccZ7VBdk00',
  'win-rts-17-11': '13c2s3EmjsWNmisWxwWoStpqThxp922xq',
  'win-sg-15-7': '1pWpjGN8xoBeY_aaC9gbs0N6QNvNMzRVl',
  'win-sg-14-5': '1zEwAWz7axP4ZBnFy5Tod2jHnLXpEwpx_',
  'win-sg-18-9': '1WSm1Xcz71XH9PKXWj0ibCfqZFak-565w',
  'win-sg-14-4': '13zieeQ3tftsQZgdXldskWT9eqEXE5Jpk',
  'win-sg-16-17': '1gm8q9nzn0T5O8Dq1VEGGpr9Hiz0yvJs0',
  'win-white-fang-15-3': '1QaJi0du0IYyiRK4HVDO5uz_oc8adrpf-',
  'win-white-fang-18-11': '1UGNe4rlkj6VO8ruIR3k09v2zRF5MS5WP',
  'win-white-fang-15-7': '1Kn3khT70Q9-gY8DKztk80h3AXJH4bBXe',
  'win-white-fang-13-15': '1lncf4Rzfp9DhiI_MQb-lHjsUJg3yFvC4',
  'win-white-fang-17-7': '1nSESAQ9K5KFWlKChEgPnC7M51NBfXqjg',
  'win-wwky-15-5': '1ztjqEWy6ekb5ORhun1-_g0SwIp57Ih5D',
  'win-wwky-15-2': '11V8tRiNO6-yOEFr-bYzjxvGRRGsL9nR-',
  'win-wwky-15-3': '1C7bxmefAFSobrtsslcqCXTT1EEOvHtBL',
  'win-wwky-18-15': '1DPVmN2wJXpQKVlo0I4S0Nt5OSa8gCJhs',
};

function teamImg(fileName: string, achievementId: string): string {
  const bundled = bundledTeamImages[`../assets/images/teams/${fileName}`];
  if (bundled) return bundled;
  const driveId = ACHIEVEMENT_DRIVE_IDS[achievementId];
  return driveId
    ? `https://lh3.googleusercontent.com/d/${driveId}=w1200`
    : `/src/assets/images/teams/${fileName}`;
}

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'win-ord-18-15',
    title: 'Teamfight Victory vs ORD',
    opponentCrew: 'ORD',
    teamScore: '18 - 15',
    roundsScore: '3 - 2',
    mvpIgn: 'EVIL•AK4N3',
    mvpStats: '6 Kills · 3 Assists · 1379 Damage',
    matchDate: 'Dec 09 · 19:55',
    lineup: ['EVIL•AK4N3', 'EVIL•KNOX', "EVIL•K'YOS", 'EVIL•DREYY', 'EVIL•1NEL'],
    imageUrl: teamImg('ord_4_1bGGM3MI.jpg', 'win-ord-18-15'),
    displayOrder: 1,
  },
  {
    id: 'win-ord-19-13',
    title: 'Teamfight Victory vs ORD',
    opponentCrew: 'ORD',
    teamScore: '19 - 13',
    roundsScore: '3 - 2',
    mvpIgn: 'EVIL•KNOX',
    mvpStats: '9 Kills · 1 Assist · 1742 Damage',
    matchDate: 'Dec 09 · 19:38',
    lineup: ['EVIL•KNOX', 'EVIL•DREYY', "EVIL•K'YOS", 'EVIL•1NEL', 'EVIL•HYU1'],
    imageUrl: teamImg('ord_6_13lc1erJ.jpg', 'win-ord-19-13'),
    displayOrder: 2,
  },
  {
    id: 'win-ord-15-3',
    title: 'Clean Sweep Victory vs ORD',
    opponentCrew: 'ORD',
    teamScore: '15 - 3',
    roundsScore: '3 - 0',
    mvpIgn: 'EVIL•DREYY',
    mvpStats: '6 Kills · 3 Assists · 1323 Damage',
    matchDate: 'Dec 09 · 19:21',
    lineup: ['EVIL•DREYY', 'EVIL•HYU1', 'EVIL•KNOX', "EVIL•K'YOS", 'EVIL•1NEL'],
    imageUrl: '/assets/aistudio/image_c8e37ee7.png',
    displayOrder: 3,
  },
  {
    id: 'win-lam-13-11',
    title: 'Teamfight Victory vs LAM',
    opponentCrew: 'LAM',
    teamScore: '13 - 11',
    roundsScore: '2 - 1',
    mvpIgn: 'EVIL•000',
    mvpStats: '6 Kills · 2 Assists · 1071 Damage',
    matchDate: 'Dec 08',
    lineup: ['EVIL•000', 'EVIL•DΛIKI', 'EVIL•SHINN', 'EVIL•AK4N3', 'EVIL•MAXXX'],
    imageUrl: '/assets/aistudio/image_dc9b901e.png',
    displayOrder: 4,
  },
  {
    id: 'win-lam-16-11',
    title: 'Teamfight Victory vs LAM',
    opponentCrew: 'LAM',
    teamScore: '16 - 11',
    roundsScore: '3 - 2',
    mvpIgn: 'EVIL•000',
    mvpStats: '5 Kills · 4 Assists · 857 Damage',
    matchDate: 'Dec 08 · 20:19',
    lineup: ['EVIL•000', 'EVIL•DΛIKI', 'EVIL•AK4N3', 'EVIL•SHINN', 'EVIL•MAXXX'],
    imageUrl: '/assets/aistudio/image_0cb99f0c.png',
    displayOrder: 5,
  },
  {
    id: 'win-nbyx-17-6',
    title: 'Dominant Victory vs NBYX',
    opponentCrew: 'NBYX',
    teamScore: '17 - 6',
    roundsScore: '3 - 1',
    mvpIgn: 'EVIL•UNNIE',
    mvpStats: '7 Kills · 1 Assist · 978 Damage',
    matchDate: 'Dec 07 · 22:44',
    lineup: ['EVIL•UNNIE', 'EVIL•AK4N3', 'EVIL•ANOY', 'EVIL•HOWL'],
    imageUrl: '/assets/aistudio/image_5d335c7e.png',
    displayOrder: 6,
  },
  {
    id: 'win-nbyx-13-7',
    title: 'Teamfight Victory vs NBYX',
    opponentCrew: 'NBYX',
    teamScore: '13 - 7',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•HOWL',
    mvpStats: '6 Kills · 2 Assists · 1135 Damage',
    matchDate: 'Dec 07 · 22:27',
    lineup: ['EVIL•HOWL', 'EVIL•MNTΛS', 'EVIL•ANOY', 'EVIL•AK4N3', 'EVIL•UNNIE'],
    imageUrl: '/assets/aistudio/image_63565c5d.png',
    displayOrder: 7,
  },
  {
    id: 'win-nbyx-20-13',
    title: 'High-Kill Victory vs NBYX',
    opponentCrew: 'NBYX',
    teamScore: '20 - 13',
    roundsScore: '2 - 2',
    mvpIgn: 'EVIL•ANOY',
    mvpStats: '6 Kills · 1 Assist · 1568 Damage',
    matchDate: 'Dec 07 · 06:14',
    lineup: ['EVIL•ANOY', 'EVIL•HOWL', 'EVIL•AK4N3', 'EVIL•UNNIE', 'EVIL•MAXXX'],
    imageUrl: '/assets/aistudio/image_f71652f4.png',
    displayOrder: 8,
  },
  {
    id: 'win-astr-18-11',
    title: 'Teamfight Victory vs ASTRO',
    opponentCrew: 'ASTRO',
    teamScore: '18 - 11',
    roundsScore: '2 - 1',
    mvpIgn: 'EVIL•DA1KI',
    mvpStats: '9 Kills · 3 Assists · 1745 Damage',
    matchDate: 'Dec 07 · 20:11',
    lineup: ['EVIL•DA1KI', 'EVIL•SORA', 'EVIL•XAB', 'EVIL•UNNIE', 'EVIL•—KURT'],
    imageUrl: '/assets/aistudio/image_395a2863.png',
    displayOrder: 9,
  },
  {
    id: 'win-pom-13-7-aina',
    title: 'Teamfight Victory vs POM',
    opponentCrew: 'POM',
    teamScore: '13 - 7',
    roundsScore: '3 - 1',
    mvpIgn: 'EVIL•YSHA',
    mvpStats: '4 Kills · 2 Assists · 995 Damage',
    matchDate: 'Dec 07 · 20:27',
    lineup: ['EVIL•YSHA', 'EVIL•HOWL', 'EVIL•AINA', 'EVIL•`000', 'EVIL•444何'],
    imageUrl: '/assets/aistudio/image_3451fafe.png',
    displayOrder: 10,
  },
  {
    id: 'win-pom-13-7-444',
    title: 'Teamfight Victory vs POM (POV)',
    opponentCrew: 'POM',
    teamScore: '13 - 7',
    roundsScore: '3 - 1',
    mvpIgn: 'EVIL•YSHA',
    mvpStats: '4 Kills · 2 Assists · 995 Damage',
    matchDate: 'Dec 07 · 00:25',
    lineup: ['EVIL•YSHA', 'EVIL•HOWL', 'EVIL•AINA', 'EVIL•`000', 'EVIL•444何'],
    imageUrl: '/assets/aistudio/image_48aae0e5.png',
    displayOrder: 11,
  },
  {
    id: 'win-pom-21-13',
    title: 'Teamfight Victory vs POM',
    opponentCrew: 'POM',
    teamScore: '21 - 13',
    roundsScore: '2 - 2',
    mvpIgn: 'EVIL•YSHA',
    mvpStats: '6 Kills · 2 Assists · 1543 Damage',
    matchDate: 'Dec 07 · 00:43',
    lineup: ['EVIL•YSHA', 'EVIL•`000', 'EVIL•444何', 'EVIL•HOWL', 'EVIL•AINA'],
    imageUrl: '/assets/aistudio/image_1537ac5a.png',
    displayOrder: 12,
  },
  // ASTRO (Drive Folder)
  {
    id: 'win-astro-18-12',
    title: 'Teamfight Victory vs ASTRO',
    opponentCrew: 'ASTRO',
    teamScore: '18 - 12',
    roundsScore: '2 - 1',
    mvpIgn: 'EVIL•UNNIE',
    mvpStats: '6 Kills · 4 Assists · 1261 Damage',
    matchDate: 'Dec 07 · 20:55',
    lineup: ['EVIL•UNNIE', 'EVIL•SORA', 'EVIL•DA1KI', 'EVIL•XAB', 'EVIL•—KURT'],
    imageUrl: teamImg('astro_1_1a1TRj-i.jpg', 'win-astro-18-12'),
    displayOrder: 13,
  },
  {
    id: 'win-astro-16-12',
    title: 'Teamfight Victory vs ASTRO',
    opponentCrew: 'ASTRO',
    teamScore: '16 - 12',
    roundsScore: '2 - 1',
    mvpIgn: 'EVIL•SORA',
    mvpStats: '4 Kills · 1 Assist · 1486 Damage',
    matchDate: 'Dec 07 · 20:22',
    lineup: ['EVIL•SORA', 'EVIL•XAB', 'EVIL•UNNIE', 'EVIL•DA1KI', 'EVIL•—KURT'],
    imageUrl: teamImg('astro_2_1KWymIbn.jpg', 'win-astro-16-12'),
    displayOrder: 14,
  },
  {
    id: 'win-astro-15-4',
    title: 'Clean Sweep Victory vs ASTRO',
    opponentCrew: 'ASTRO',
    teamScore: '15 - 4',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•DA1KI',
    mvpStats: '6 Kills · 1 Assist · 1393 Damage',
    matchDate: 'Dec 07 · 20:39',
    lineup: ['EVIL•DA1KI', 'EVIL•XAB', 'EVIL•SORA', 'EVIL•—KURT', 'EVIL•UNNIE'],
    imageUrl: teamImg('astro_3_1SbPFL61.jpg', 'win-astro-15-4'),
    displayOrder: 15,
  },
  // GOAR (Drive Folder)
  {
    id: 'win-goar-14-9',
    title: 'Teamfight Victory vs GOAR',
    opponentCrew: 'GOAR',
    teamScore: '14 - 9',
    roundsScore: '3 - 1',
    mvpIgn: 'EVIL•SHINN',
    mvpStats: '4 Kills · 0 Assists · 473 Damage',
    matchDate: 'Dec 06 · 17:14',
    lineup: ['EVIL•SHINN', 'EVIL•MAXXX', 'EVIL•SHO', 'EVIL•HOWL', 'EVIL•NOISY'],
    imageUrl: teamImg('goar_1_1vImeMR8.jpg', 'win-goar-14-9'),
    displayOrder: 16,
  },
  {
    id: 'win-goar-16-11',
    title: 'Teamfight Victory vs GOAR',
    opponentCrew: 'GOAR',
    teamScore: '16 - 11',
    roundsScore: '2 - 2',
    mvpIgn: 'EVIL•HOWL',
    mvpStats: '6 Kills · 1 Assist · 1276 Damage',
    matchDate: 'Dec 06 · 18:05',
    lineup: ['EVIL•HOWL', 'EVIL•SHINN', 'EVIL•SHO', 'EVIL•MAXXX', 'EVIL•NOISY'],
    imageUrl: teamImg('goar_2_1VqVsBNY.jpg', 'win-goar-16-11'),
    displayOrder: 17,
  },
  {
    id: 'win-goar-17-12',
    title: 'Teamfight Victory vs GOAR',
    opponentCrew: 'GOAR',
    teamScore: '17 - 12',
    roundsScore: '2 - 2',
    mvpIgn: 'EVIL•HOWL',
    mvpStats: '5 Kills · 4 Assists · 1330 Damage',
    matchDate: 'Dec 06 · 17:40',
    lineup: ['EVIL•HOWL', 'EVIL•MAXXX', 'EVIL•SHO', 'EVIL•NOISY', 'EVIL•SHINN'],
    imageUrl: teamImg('goar_3_1vKk7Nt5.jpg', 'win-goar-17-12'),
    displayOrder: 18,
  },
  {
    id: 'win-goar-15-17',
    title: 'Clutch Victory vs GOAR',
    opponentCrew: 'GOAR',
    teamScore: '15 - 17',
    roundsScore: '2 - 2',
    mvpIgn: 'EVIL•SHO',
    mvpStats: '5 Kills · 1 Assist · 1751 Damage',
    matchDate: 'Dec 06 · 16:32',
    lineup: ['EVIL•SHO', 'EVIL•HOWL', 'EVIL•SHINN', 'EVIL•MAXXX', 'EVIL•NOISY'],
    imageUrl: teamImg('goar_4_1W_DswFN.jpg', 'win-goar-15-17'),
    displayOrder: 19,
  },
  // INF (Drive Folder)
  {
    id: 'win-inf-15-0',
    title: 'Shutout Sweep vs INF',
    opponentCrew: 'INF',
    teamScore: '15 - 0',
    roundsScore: '3 - 0',
    mvpIgn: 'EVIL•1CENT',
    mvpStats: '8 Kills · 0 Assists · 945 Damage',
    matchDate: 'Dec 05 · 18:56',
    lineup: ['EVIL•1CENT', 'EVIL•ANOY', 'EVIL•HOWL', 'EVIL•444何', 'EVIL•SHO'],
    imageUrl: teamImg('inf_1_1SbTlQOt.jpg', 'win-inf-15-0'),
    displayOrder: 20,
  },
  {
    id: 'win-inf-14-5',
    title: 'Clean Sweep Victory vs INF',
    opponentCrew: 'INF',
    teamScore: '14 - 5',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•1CENT',
    mvpStats: '3 Kills · 5 Assists · 902 Damage',
    matchDate: 'Dec 05 · 18:39',
    lineup: ['EVIL•1CENT', 'EVIL•ANOY', 'EVIL•444何', 'EVIL•HOWL', 'EVIL•SHO'],
    imageUrl: teamImg('inf_2_1LjVWSCt.jpg', 'win-inf-14-5'),
    displayOrder: 21,
  },
  {
    id: 'win-inf-15-12',
    title: 'Teamfight Victory vs INF',
    opponentCrew: 'INF',
    teamScore: '15 - 12',
    roundsScore: '3 - 2',
    mvpIgn: 'EVIL•ANOY',
    mvpStats: '8 Kills · 1 Assist · 1906 Damage',
    matchDate: 'Dec 05 · 19:11',
    lineup: ['EVIL•ANOY', 'EVIL•SHO', 'EVIL•1CENT', 'EVIL•HOWL', 'EVIL•444何'],
    imageUrl: teamImg('inf_3_1_yh_3Wy.jpg', 'win-inf-15-12'),
    displayOrder: 22,
  },
  {
    id: 'win-inf-15-3',
    title: 'Dominant Victory vs INF',
    opponentCrew: 'INF',
    teamScore: '15 - 3',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•444何',
    mvpStats: '5 Kills · 2 Assists · 986 Damage',
    matchDate: 'Dec 05 · 18:48',
    lineup: ['EVIL•444何', 'EVIL•SHO', 'EVIL•ANOY', 'EVIL•HOWL', 'EVIL•1CENT'],
    imageUrl: teamImg('inf_4_1bw2PlP3.jpg', 'win-inf-15-3'),
    displayOrder: 23,
  },
  {
    id: 'win-inf-sheet',
    title: 'Official Series Result Sheet vs INF',
    opponentCrew: 'INF',
    teamScore: 'WIN',
    roundsScore: 'Series Win',
    mvpIgn: 'EVIL•444',
    mvpStats: 'Verified Official Series Sheet · Status: WIN',
    matchDate: 'Dec 06 · 14:30',
    lineup: ['EVIL•444', 'EVIL•1CENT', 'EVIL•ANOY', 'EVIL•SHO', 'EVIL•HOWL'],
    imageUrl: teamImg('inf_5_18biqWeB.jpg', 'win-inf-sheet'),
    displayOrder: 24,
  },
  // ORD (Additional Matches from Drive Folder)
  {
    id: 'win-ord-16-9',
    title: 'Teamfight Victory vs ORD',
    opponentCrew: 'ORD',
    teamScore: '16 - 9',
    roundsScore: '2 - 1',
    mvpIgn: 'EVIL•444何',
    mvpStats: '4 Kills · 2 Assists · 1153 Damage',
    matchDate: 'Dec 06 · 19:30',
    lineup: ['EVIL•444何', 'EVIL•ANOY', 'EVIL•SHO', 'EVIL•HOWL', 'EVIL•AINA'],
    imageUrl: teamImg('ord_1_12wnUaXC.jpg', 'win-ord-16-9'),
    displayOrder: 25,
  },
  {
    id: 'win-ord-14-2',
    title: 'Clean Sweep Victory vs ORD',
    opponentCrew: 'ORD',
    teamScore: '14 - 2',
    roundsScore: '3 - 0',
    mvpIgn: 'EVIL•ANOY',
    mvpStats: '6 Kills · 2 Assists · 1321 Damage',
    matchDate: 'Dec 06 · 19:43',
    lineup: ['EVIL•ANOY', 'EVIL•SHO', 'EVIL•AINA', 'EVIL•HOWL', 'EVIL•444何'],
    imageUrl: teamImg('ord_2_1bJXmRaJ.jpg', 'win-ord-14-2'),
    displayOrder: 26,
  },
  {
    id: 'win-ord-17-5',
    title: 'Dominant Victory vs ORD',
    opponentCrew: 'ORD',
    teamScore: '17 - 5',
    roundsScore: '3 - 1',
    mvpIgn: 'EVIL•ANOY',
    mvpStats: '7 Kills · 2 Assists · 1386 Damage',
    matchDate: 'Dec 06 · 19:59',
    lineup: ['EVIL•ANOY', 'EVIL•444何', 'EVIL•HOWL', 'EVIL•AINA', 'EVIL•SHO'],
    imageUrl: teamImg('ord_3_1JJzgksC.jpg', 'win-ord-17-5'),
    displayOrder: 27,
  },
  {
    id: 'win-ord-19-13-aina',
    title: 'Teamfight Victory vs ORD',
    opponentCrew: 'ORD',
    teamScore: '19 - 13',
    roundsScore: '3 - 2',
    mvpIgn: 'EVIL•AINA',
    mvpStats: '5 Kills · 0 Assists · 560 Damage',
    matchDate: 'Dec 06 · 19:17',
    lineup: ['EVIL•AINA', 'EVIL•444何', 'EVIL•HOWL', 'EVIL•SHO', 'EVIL•ANOY'],
    imageUrl: teamImg('ord_5_1JKwG0cS.jpg', 'win-ord-19-13-aina'),
    displayOrder: 28,
  },
  // PHD (Drive Folder)
  {
    id: 'win-phd-12-6',
    title: 'Teamfight Victory vs PHD',
    opponentCrew: 'PHD',
    teamScore: '12 - 6',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•CLA1R',
    mvpStats: '5 Kills · 1 Assist · 926 Damage',
    matchDate: 'Dec 03 · 00:30',
    lineup: ['EVIL•CLA1R', 'EVIL•UNNIE', 'EVIL•ANOY', 'EVIL•AINA', 'EVIL•YSHA'],
    imageUrl: teamImg('phd_1_11rQSUXj.jpg', 'win-phd-12-6'),
    displayOrder: 29,
  },
  {
    id: 'win-phd-15-2',
    title: 'Clean Sweep Victory vs PHD',
    opponentCrew: 'PHD',
    teamScore: '15 - 2',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•ANOY',
    mvpStats: '6 Kills · 1 Assist · 1403 Damage',
    matchDate: 'Dec 03 · 00:07',
    lineup: ['EVIL•ANOY', 'EVIL•CLA1R', 'EVIL•YSHA', 'EVIL•UNNIE', 'EVIL•AINA'],
    imageUrl: teamImg('phd_2_1PPZwzQ-.jpg', 'win-phd-15-2'),
    displayOrder: 30,
  },
  {
    id: 'win-phd-15-9',
    title: 'Teamfight Victory vs PHD',
    opponentCrew: 'PHD',
    teamScore: '15 - 9',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•AINA',
    mvpStats: '8 Kills · 0 Assists · 1002 Damage',
    matchDate: 'Dec 03 · 00:18',
    lineup: ['EVIL•AINA', 'EVIL•UNNIE', 'EVIL•YSHA', 'EVIL•CLA1R', 'EVIL•ANOY'],
    imageUrl: teamImg('phd_3_1AeR8n-g.jpg', 'win-phd-15-9'),
    displayOrder: 31,
  },
  // RTS (Drive Folder)
  {
    id: 'win-rts-18-16',
    title: 'Clutch Victory vs RTS',
    opponentCrew: 'RTS',
    teamScore: '18 - 16',
    roundsScore: '2 - 2',
    mvpIgn: 'EVIL•ANOY',
    mvpStats: '6 Kills · 2 Assists · 1382 Damage',
    matchDate: 'Nov 30 · 19:30',
    lineup: ['EVIL•ANOY', 'EVIL•CLΛIR', 'EVIL•JØK3R', 'EVIL•JΞSI', 'EVIL•YSHA'],
    imageUrl: teamImg('rts_1_1zbC3c8Y.jpg', 'win-rts-18-16'),
    displayOrder: 32,
  },
  {
    id: 'win-rts-15-2',
    title: 'Clean Sweep Victory vs RTS',
    opponentCrew: 'RTS',
    teamScore: '15 - 2',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•JØK3R',
    mvpStats: '5 Kills · 1 Assist · 905 Damage',
    matchDate: 'Nov 30 · 19:47',
    lineup: ['EVIL•JØK3R', 'EVIL•LEO', 'EVIL•HYU1', 'EVIL•ANOY', 'EVIL•CLΛIR'],
    imageUrl: teamImg('rts_2_1Vo9O9On.jpg', 'win-rts-15-2'),
    displayOrder: 33,
  },
  {
    id: 'win-rts-15-1',
    title: 'Dominant Victory vs RTS',
    opponentCrew: 'RTS',
    teamScore: '15 - 1',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•CLΛIR',
    mvpStats: '5 Kills · 3 Assists · 987 Damage',
    matchDate: 'Nov 30 · 19:58',
    lineup: ['EVIL•CLΛIR', 'EVIL•JØK3R', 'EVIL•HYU1', 'EVIL•LEO', 'EVIL•ANOY'],
    imageUrl: teamImg('rts_3_10hIj21y.jpg', 'win-rts-15-1'),
    displayOrder: 34,
  },
  {
    id: 'win-rts-15-2-clair',
    title: 'Clean Sweep Victory vs RTS',
    opponentCrew: 'RTS',
    teamScore: '15 - 2',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•CLΛIR',
    mvpStats: '5 Kills · 1 Assist · 1277 Damage',
    matchDate: 'Nov 30 · 18:54',
    lineup: ['EVIL•CLΛIR', 'EVIL•YSHA', 'EVIL•JØK3R', 'EVIL•JΞSI', 'EVIL•ANOY'],
    imageUrl: teamImg('rts_4_14sBeTkl.jpg', 'win-rts-15-2-clair'),
    displayOrder: 35,
  },
  {
    id: 'win-rts-17-11',
    title: 'Teamfight Victory vs RTS',
    opponentCrew: 'RTS',
    teamScore: '17 - 11',
    roundsScore: '2 - 1',
    mvpIgn: 'EVIL•JØK3R',
    mvpStats: '5 Kills · 0 Assists · 716 Damage',
    matchDate: 'Nov 30 · 19:14',
    lineup: ['EVIL•JØK3R', 'EVIL•CLΛIR', 'EVIL•ANOY', 'EVIL•JΞSI', 'EVIL•YSHA'],
    imageUrl: teamImg('rts_5_13c2s3Em.jpg', 'win-rts-17-11'),
    displayOrder: 36,
  },
  // SG (Drive Folder)
  {
    id: 'win-sg-15-7',
    title: 'Clean Sweep Victory vs SG',
    opponentCrew: 'SG',
    teamScore: '15 - 7',
    roundsScore: '3 - 0',
    mvpIgn: 'EVIL•HOWL',
    mvpStats: '6 Kills · 2 Assists · 1132 Damage',
    matchDate: 'Nov 27 · 01:58',
    lineup: ['EVIL•HOWL', 'EVIL•AINA', 'EVIL•CLA1R', 'EVIL•SHO', 'ASHLEY"'],
    imageUrl: teamImg('sg_1_1pWpjGN8.jpg', 'win-sg-15-7'),
    displayOrder: 37,
  },
  {
    id: 'win-sg-14-5',
    title: 'Clean Sweep Victory vs SG',
    opponentCrew: 'SG',
    teamScore: '14 - 5',
    roundsScore: '3 - 0',
    mvpIgn: 'EVIL•AINA',
    mvpStats: '4 Kills · 1 Assist · 892 Damage',
    matchDate: 'Nov 27 · 01:22',
    lineup: ['EVIL•AINA', 'EVIL•CLA1R', 'EVIL•SHO', 'ASHLEY"', 'EVIL•HOWL'],
    imageUrl: teamImg('sg_2_1zEwAWz7.jpg', 'win-sg-14-5'),
    displayOrder: 38,
  },
  {
    id: 'win-sg-18-9',
    title: 'Teamfight Victory vs SG',
    opponentCrew: 'SG',
    teamScore: '18 - 9',
    roundsScore: '3 - 1',
    mvpIgn: 'EVIL•AINA',
    mvpStats: '9 Kills · 1 Assist · 1851 Damage',
    matchDate: 'Nov 27 · 00:54',
    lineup: ['EVIL•AINA', 'EVIL•HOWL', 'EVIL•SHO', 'ASHLEY"', 'EVIL•CLA1R'],
    imageUrl: teamImg('sg_3_1WSm1Xcz.jpg', 'win-sg-18-9'),
    displayOrder: 39,
  },
  {
    id: 'win-sg-14-4',
    title: 'Clean Sweep Victory vs SG',
    opponentCrew: 'SG',
    teamScore: '14 - 4',
    roundsScore: '3 - 0',
    mvpIgn: 'EVIL•SHO',
    mvpStats: '5 Kills · 3 Assists · 977 Damage',
    matchDate: 'Nov 27 · 01:08',
    lineup: ['EVIL•SHO', 'EVIL•HOWL', 'ASHLEY"', 'EVIL•CLA1R', 'EVIL•AINA'],
    imageUrl: teamImg('sg_4_13zieeQ3.jpg', 'win-sg-14-4'),
    displayOrder: 40,
  },
  {
    id: 'win-sg-16-17',
    title: 'Clutch Victory vs SG',
    opponentCrew: 'SG',
    teamScore: '16 - 17',
    roundsScore: '2 - 2',
    mvpIgn: 'EVIL•AINA',
    mvpStats: '5 Kills · 2 Assists · 1522 Damage',
    matchDate: 'Nov 27 · 01:42',
    lineup: ['EVIL•AINA', 'EVIL•SHO', 'EVIL•CLA1R', 'EVIL•HOWL', 'ASHLEY"'],
    imageUrl: teamImg('sg_5_1gm8q9nz.jpg', 'win-sg-16-17'),
    displayOrder: 41,
  },
  // WHITE FANG (Drive Folder)
  {
    id: 'win-white-fang-15-3',
    title: 'Clean Sweep vs WHITE FANG',
    opponentCrew: 'WHITE FANG',
    teamScore: '15 - 3',
    roundsScore: '3 - 0',
    mvpIgn: 'EVIL•HOWL',
    mvpStats: '4 Kills · 0 Assists · 928 Damage',
    matchDate: 'Dec 03 · 21:13',
    lineup: ['EVIL•HOWL', 'EVIL•DANZU', 'EVIL•AINA', 'EVIL•SHO', 'EVIL•444何'],
    imageUrl: teamImg('white-fang_1_1QaJi0du.jpg', 'win-white-fang-15-3'),
    displayOrder: 42,
  },
  {
    id: 'win-white-fang-18-11',
    title: 'Teamfight Victory vs WHITE FANG',
    opponentCrew: 'WHITE FANG',
    teamScore: '18 - 11',
    roundsScore: '3 - 2',
    mvpIgn: 'EVIL•DANZU',
    mvpStats: '7 Kills · 3 Assists · 1717 Damage',
    matchDate: 'Dec 04 · 17:32',
    lineup: ['EVIL•DANZU', 'EVIL•AINA', 'EVIL•444何', 'EVIL•HOWL', 'EVIL•SHO'],
    imageUrl: teamImg('white-fang_2_1UGNe4rl.jpg', 'win-white-fang-18-11'),
    displayOrder: 43,
  },
  {
    id: 'win-white-fang-15-7',
    title: 'Clean Sweep vs WHITE FANG',
    opponentCrew: 'WHITE FANG',
    teamScore: '15 - 7',
    roundsScore: '3 - 0',
    mvpIgn: 'EVIL•HOWL',
    mvpStats: '5 Kills · 0 Assists · 983 Damage',
    matchDate: 'Dec 03 · 22:07',
    lineup: ['EVIL•HOWL', 'EVIL•SHO', 'EVIL•444何', 'EVIL•DANZU', 'EVIL•AINA'],
    imageUrl: teamImg('white-fang_3_1Kn3khT7.jpg', 'win-white-fang-15-7'),
    displayOrder: 44,
  },
  {
    id: 'win-white-fang-13-15',
    title: 'Clutch Victory vs WHITE FANG',
    opponentCrew: 'WHITE FANG',
    teamScore: '13 - 15',
    roundsScore: '2 - 2',
    mvpIgn: 'EVIL•HOWL',
    mvpStats: '4 Kills · 1 Assist · 1077 Damage',
    matchDate: 'Dec 04 · 17:54',
    lineup: ['EVIL•HOWL', 'EVIL•SHO', 'EVIL•AINA', 'EVIL•DANZU', 'EVIL•444何'],
    imageUrl: teamImg('white-fang_4_1lncf4Rz.jpg', 'win-white-fang-13-15'),
    displayOrder: 45,
  },
  {
    id: 'win-white-fang-17-7',
    title: 'Dominant Victory vs WHITE FANG',
    opponentCrew: 'WHITE FANG',
    teamScore: '17 - 7',
    roundsScore: '2 - 1',
    mvpIgn: 'EVIL•444何',
    mvpStats: '7 Kills · 2 Assists · 1182 Damage',
    matchDate: 'Dec 10 · 20:36',
    lineup: ['EVIL•444何', 'EVIL•SORA', 'EVIL•GULAY', 'EVIL•JΞSI', 'EVIL•AINA'],
    imageUrl: teamImg('white-fang_5_1nSESAQ9.jpg', 'win-white-fang-17-7'),
    displayOrder: 46,
  },
  // WWKY (Drive Folder)
  {
    id: 'win-wwky-15-5',
    title: 'Clean Sweep Victory vs WWKY',
    opponentCrew: 'WWKY',
    teamScore: '15 - 5',
    roundsScore: '3 - 0',
    mvpIgn: 'EVIL•GULAY',
    mvpStats: '5 Kills · 0 Assists · 896 Damage',
    matchDate: 'Dec 02 · 18:51',
    lineup: ['EVIL•GULAY', 'EVIL•SHO', 'EVIL•ANOY', 'EVIL•MAXXX', 'EVIL•—JRAI'],
    imageUrl: teamImg('wwky_1_1ztjqEWy.jpg', 'win-wwky-15-5'),
    displayOrder: 47,
  },
  {
    id: 'win-wwky-15-2',
    title: 'Clean Sweep Victory vs WWKY',
    opponentCrew: 'WWKY',
    teamScore: '15 - 2',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•GULAY',
    mvpStats: '7 Kills · 2 Assists · 1536 Damage',
    matchDate: 'Dec 02 · 18:30',
    lineup: ['EVIL•GULAY', 'EVIL•ANOY', 'EVIL•MAXXX', 'EVIL•SHO', 'EVIL•—JRAI'],
    imageUrl: teamImg('wwky_2_11V8tRiN.jpg', 'win-wwky-15-2'),
    displayOrder: 48,
  },
  {
    id: 'win-wwky-15-3',
    title: 'Clean Sweep Victory vs WWKY',
    opponentCrew: 'WWKY',
    teamScore: '15 - 3',
    roundsScore: '2 - 0',
    mvpIgn: 'EVIL•SHO',
    mvpStats: '5 Kills · 1 Assist · 513 Damage',
    matchDate: 'Dec 02 · 19:03',
    lineup: ['EVIL•SHO', 'EVIL•GULAY', 'EVIL•ANOY', 'EVIL•—JRAI', 'EVIL•MAXXX'],
    imageUrl: teamImg('wwky_3_1C7bxmef.jpg', 'win-wwky-15-3'),
    displayOrder: 49,
  },
  {
    id: 'win-wwky-18-15',
    title: 'Series Match vs WWKY',
    opponentCrew: 'WWKY',
    teamScore: '18 - 15',
    roundsScore: '2 - 2',
    mvpIgn: 'EVIL•GULAY',
    mvpStats: '5 Kills · 1 Assist · 1847 Damage',
    matchDate: 'Dec 02 · 19:25',
    lineup: ['EVIL•GULAY', 'EVIL•ANOY', 'EVIL•SHO', 'EVIL•—JRAI', 'EVIL•MAXXX'],
    imageUrl: teamImg('wwky_4_1DPVmN2w.jpg', 'win-wwky-18-15'),
    displayOrder: 50,
  },
];

export const DEFAULT_TOURNAMENTS: Tournament[] = [
  {
    id: 'evil-invitational-s4',
    name: 'Evil Nation Fighting Field Invitational S4',
    gameDivision: 'Fighting Field 5v5 Teamfight',
    format: 'Double Elimination · 6-Game Set (Forgotten / Wheat / Old Town)',
    prizePool: 'Sponsored by EVIL•YAADS, EVIL•MAEDEN & EVIL•ELVIS',
    startDate: '2026-12-20',
    endDate: '2026-12-22',
    status: 'upcoming',
    participatingSquad: 'SUPERTEAM & MAINTEAM (BOYS)',
    placement: 'Seeded #1',
    summary:
      'Premier inter-clan 5v5 Fighting Field series enforcing strict tournament parity: zero medic, zero sword, zero macro, and full team comms.',
    displayOrder: 1,
  },
  {
    id: 'queens-division-clash',
    name: 'Queens of the Field — Girls Division Showdown',
    gameDivision: 'Fighting Field Girls Division',
    format: 'Best of 6 Series · Official Clan Rules',
    prizePool: 'Division Cup & Sponsor Backing',
    startDate: '2026-12-14',
    endDate: '2026-12-15',
    status: 'ongoing',
    participatingSquad: 'MAINTEAM (GIRLS)',
    placement: 'Upper Bracket Finals',
    summary:
      'Led by EVIL•UNNIE, EVIL•—RAI, and EVIL•YSAH, Evil Nation Girls Division competes in high-tempo coordinated teamfights.',
    displayOrder: 2,
  },
  {
    id: 'december-clan-gauntlet',
    name: 'December Inter-Crew Gauntlet vs ORD, LAM, NBYX, ASTR & POM',
    gameDivision: 'Fighting Field 5v5 Teamfight',
    format: 'Verified Crew Scrimmage & Ranked Series',
    prizePool: 'Clan Ranking Points',
    startDate: '2026-12-07',
    endDate: '2026-12-09',
    status: 'completed',
    participatingSquad: 'SUPERTEAM / TEAM 1 / TEAM 2',
    placement: '12 Verified Match Wins',
    summary:
      'Multi-crew gauntlet across Forgotten, Wheat, and Old Town featuring clean sweeps over ORD (15-3), NBYX (17-6), and POM (21-13).',
    displayOrder: 3,
  },
];

export const DEFAULT_NEWS: NewsPost[] = [
  {
    id: 'dispatch-hq-upgrade',
    title: 'EVIL NATION Launches International Competitive Operations Hub',
    category: 'Announcement',
    publishedAt: '2026-12-12',
    authorIgn: 'EVIL•BOSS & EVIL•CLAIR',
    summary:
      'Unified command directory, live Teamfight roster pools, tournament tracking, and verified Fighting Field scrimmage booking are now live.',
    body: 'Evil Nation enters its next competitive chapter with a unified operations platform under EVIL•BOSS and Co-Leader EVIL•CLAIR. Rival crews can book 6-game Fighting Field scrimmages directly against Superteam, Mainteam, or Team 1 & 2, while incoming recruits can submit verified applications for officer review.',
    pinned: true,
    displayOrder: 1,
  },
  {
    id: 'dispatch-ord-sweep',
    title: 'Teamfight Squads Record 12 Straight Verified Wins Across 5 Rival Crews',
    category: 'Match Recap',
    publishedAt: '2026-12-09',
    authorIgn: 'EVIL•TIAN',
    summary:
      'Standout MVP performances from EVIL•AK4N3, EVIL•KNOX, EVIL•DREYY, EVIL•000, EVIL•UNNIE, and EVIL•YSHA headline December match logs.',
    body: 'Across matches against ORD, LAM, NBYX, ASTR, and POM, Evil Nation squads posted dominant scorelines including a 15-3 (3-0) clean sweep over ORD and a 17-6 victory over NBYX. All verified match screenshots and MVP stat lines are archived in the Achievements hub.',
    pinned: false,
    displayOrder: 2,
  },
  {
    id: 'dispatch-recruitment-open',
    title: 'Recruitment Open for Custom, Ranked & Fighting Field Teamfight Tryouts',
    category: 'Roster',
    publishedAt: '2026-12-06',
    authorIgn: 'EVIL•SAI',
    summary:
      'Boys and Girls divisions are accepting disciplined, mic-ready players willing to carry the EVIL• tag and compete under strict zero-cheat standards.',
    body: 'Applicants with clean account standing, active Discord and microphone availability, and readiness to Change Name (CN) upon acceptance can enlist directly on the Recruitment page. Accepted players are automatically synced to the official Teamfight Boys or Girls roster pool.',
    pinned: false,
    displayOrder: 3,
  },
  {
    id: 'dispatch-scrimmage-protocol',
    title: 'Mandatory 6-Game Fighting Field Scrimmage Rules Enforced',
    category: 'Event',
    publishedAt: '2026-12-04',
    authorIgn: 'EVIL•BOSS',
    summary:
      'Forgotten (2), Wheat (2), and Old Town (2) remain the exclusive official rotation. Strictly no spectators, no medic, no sword, and no macro.',
    body: 'Every crew booking a scrimmage with Evil Nation must confirm the 10 official Fighting Field rules issued by Boss Boyoy. Full team voice comms are mandatory and all 6 scheduled games must be completed cleanly without early quits or unauthorized spectating.',
    pinned: false,
    displayOrder: 4,
  },
];

export function makeMemberId(prefix: string, ign: string): string {
  const slug = ign
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${prefix}-${slug || 'member'}`.slice(0, 80);
}

export function buildMemberProfiles(
  rosters: TeamfightRoster[],
  leadership: LeadershipMember[] = DEFAULT_LEADERSHIP,
): RosterMemberProfile[] {
  const squadMap = new Map<string, string[]>();
  for (const roster of rosters) {
    if (roster.category !== 'squad') continue;
    for (const player of roster.players) {
      const key = player.trim().toUpperCase();
      const list = squadMap.get(key) || [];
      if (!list.includes(roster.squadName)) {
        squadMap.set(key, [...list, roster.squadName]);
      }
    }
  }

  const profiles: RosterMemberProfile[] = [];
  let order = 1;

  for (const leader of leadership) {
    if (leader.tier === 'executive') {
      const isFounder = leader.id === 'evil-boss';
      profiles.push({
        memberId: `lead-${leader.id}`,
        ign: leader.ign,
        roleGroup: isFounder ? 'founder' : 'leadership',
        roleLabel: leader.title,
        squads: squadMap.get(leader.ign.toUpperCase()) || [],
        fbUrl: leader.fbUrl,
        displayOrder: order++,
      });
    }
  }

  for (const div of leadership) {
    if (div.tier === 'division') {
      profiles.push({
        memberId: `div-${div.id}`,
        ign: div.ign,
        roleGroup: 'division',
        roleLabel: div.title,
        squads: squadMap.get(div.ign.toUpperCase()) || [],
        fbUrl: div.fbUrl,
        displayOrder: order++,
      });
    }
  }

  for (const mod of leadership) {
    if (mod.tier === 'moderator') {
      profiles.push({
        memberId: `mod-${mod.id}`,
        ign: mod.ign,
        roleGroup: 'moderator',
        roleLabel: mod.title,
        squads: squadMap.get(mod.ign.toUpperCase()) || [],
        fbUrl: mod.fbUrl,
        displayOrder: order++,
      });
    }
  }

  const boysPool = rosters.find((r) => r.id === 'pool-boys')?.players || [];
  for (const ign of boysPool) {
    profiles.push({
      memberId: makeMemberId('boys', ign),
      ign,
      roleGroup: 'boys',
      roleLabel: 'Teamfight Boys',
      squads: squadMap.get(ign.trim().toUpperCase()) || [],
      displayOrder: order++,
    });
  }

  const girlsPool = rosters.find((r) => r.id === 'pool-girls')?.players || [];
  for (const ign of girlsPool) {
    profiles.push({
      memberId: makeMemberId('girls', ign),
      ign,
      roleGroup: 'girls',
      roleLabel: 'Teamfight Girls',
      squads: squadMap.get(ign.trim().toUpperCase()) || [],
      displayOrder: order++,
    });
  }

  return profiles;
}
