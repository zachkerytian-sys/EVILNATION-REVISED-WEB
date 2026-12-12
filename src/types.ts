export type PageId =
  | 'home'
  | 'leadership'
  | 'teams'
  | 'players'
  | 'gallery'
  | 'scrimmage'
  | 'tournaments'
  | 'achievements'
  | 'news'
  | 'join'
  | 'about'
  | 'admin';

export type LeadershipTier = 'executive' | 'division' | 'moderator';

export interface LeadershipMember {
  id: string;
  ign: string;
  title: string;
  roleDetail: string;
  tier: LeadershipTier;
  fbUrl?: string;
  photoUrl?: string;
  displayOrder: number;
}

export interface TeamfightRoster {
  id: string;
  squadName: string;
  category: 'squad' | 'pool';
  displayOrder: number;
  players: string[];
}

export interface Sponsor {
  id: string;
  name: string;
  tier: string;
  description: string;
  link: string;
  displayOrder: number;
  isActive: boolean;
}

export interface Scrimmage {
  id: string;
  crew: string;
  contactPersonName: string;
  contactPersonFb: string;
  scheduleDate: string;
  scheduleTime: string;
  lineup: string[];
  evilSquad: string;
  maps: string;
  rulesAgreed: boolean;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes: string;
  createdByUid: string;
}

export interface CrewApplication {
  id: string;
  ign: string;
  playerId: string;
  rank: string;
  facebookLink: string;
  age: number;
  gender: 'Female' | 'Male';
  playstyle: 'CUSTOM' | 'RANKED' | 'TEAMFIGHT';
  availability: 'EVERYDAY' | 'OTHERS';
  formerCrew: string;
  accountLevel: number;
  hasDiscord: boolean;
  withMic: boolean;
  accountViolations: boolean;
  cnAvailability: boolean;
  status: 'pending' | 'accepted' | 'declined';
  adminNotes: string;
  createdByUid: string;
}

export type MemberRoleGroup =
  | 'founder'
  | 'leadership'
  | 'division'
  | 'moderator'
  | 'boys'
  | 'girls';

export interface GalleryPhoto {
  id: string;
  ign: string;
  roleGroup: MemberRoleGroup;
  roleLabel: string;
  imageUrl: string;
  caption: string;
  displayOrder: number;
}

export interface RosterMemberProfile {
  memberId: string;
  ign: string;
  roleGroup: MemberRoleGroup;
  roleLabel: string;
  squads: string[];
  fbUrl?: string;
  displayOrder: number;
}

export interface Achievement {
  id: string;
  title: string;
  opponentCrew: string;
  teamScore: string;
  roundsScore: string;
  mvpIgn: string;
  mvpStats: string;
  matchDate: string;
  lineup: string[];
  imageUrl: string;
  displayOrder: number;
}

export interface Tournament {
  id: string;
  name: string;
  gameDivision: string;
  format: string;
  prizePool: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  participatingSquad: string;
  placement: string;
  summary: string;
  displayOrder: number;
}

export type NewsCategory = 'Announcement' | 'Roster' | 'Match Recap' | 'Event';

export interface NewsPost {
  id: string;
  title: string;
  category: NewsCategory;
  publishedAt: string;
  authorIgn: string;
  summary: string;
  body: string;
  pinned: boolean;
  displayOrder: number;
}
