import { useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc, deleteDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  Search,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import {
  buildMemberProfiles,
  DEFAULT_MEMBER_PORTRAITS,
  EVIL_LOGO_URL,
  JERSEY_SHOOT_PORTRAITS,
} from '../data/evilNationDefaults';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  Achievement,
  GalleryPhoto,
  LeadershipMember,
  MemberRoleGroup,
  PageId,
  RosterMemberProfile,
  TeamfightRoster,
} from '../types';

interface PlayersGalleryPageProps {
  rosters: TeamfightRoster[];
  leadership: LeadershipMember[];
  photos: GalleryPhoto[];
  achievements: Achievement[];
  user: User | null;
  isAdmin: boolean;
  initialMode?: 'players' | 'gallery';
  onNavigate: (page: PageId, anchor?: string) => void;
}

const VALID_IMAGE_URL = /^(https:\/\/|\/assets\/aistudio\/|\/src\/assets\/images\/).+$/;

function roleLabelFor(group: MemberRoleGroup): string {
  switch (group) {
    case 'founder':
      return 'Founder';
    case 'leadership':
      return 'Leadership';
    case 'division':
      return 'Division Leader';
    case 'moderator':
      return 'Moderator';
    case 'boys':
      return 'Teamfight Boys';
    case 'girls':
      return 'Teamfight Girls';
  }
}

export function PlayersGalleryPage({
  rosters,
  leadership,
  photos,
  achievements,
  user,
  isAdmin,
  initialMode = 'players',
  onNavigate,
}: PlayersGalleryPageProps) {
  const [viewMode, setViewMode] = useState<'players' | 'gallery'>(initialMode);
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [brokenImgs, setBrokenImgs] = useState<Record<string, boolean>>({});
  const [selectedMember, setSelectedMember] =
    useState<RosterMemberProfile | null>(null);
  const [selectedShoot, setSelectedShoot] = useState<{
    id: string;
    label: string;
    imageUrl: string;
  } | null>(null);
  const [assignMemberId, setAssignMemberId] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [captionInput, setCaptionInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [okMsg, setOkMsg] = useState('');

  const allMembers = useMemo(
    () => buildMemberProfiles(rosters, leadership),
    [rosters, leadership],
  );

  const photoMap = useMemo(() => {
    const map = new Map<string, GalleryPhoto>();
    for (const item of photos) {
      map.set(item.id, item);
    }
    return map;
  }, [photos]);

  const getMemberPhoto = (memberId: string): string => {
    return (
      photoMap.get(memberId)?.imageUrl ||
      DEFAULT_MEMBER_PORTRAITS[memberId] ||
      ''
    );
  };

  const getMvpCount = (ign: string): number => {
    const target = ign.trim().toUpperCase();
    return achievements.filter(
      (a) => a.mvpIgn.trim().toUpperCase() === target,
    ).length;
  };

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMembers.filter((m) => {
      if (groupFilter !== 'all') {
        if (groupFilter === 'leadership') {
          if (m.roleGroup !== 'founder' && m.roleGroup !== 'leadership')
            return false;
        } else if (m.roleGroup !== groupFilter) {
          return false;
        }
      }
      if (!q) return true;
      return (
        m.ign.toLowerCase().includes(q) ||
        m.roleLabel.toLowerCase().includes(q) ||
        m.squads.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [allMembers, groupFilter, searchQuery]);

  const openMemberModal = (member: RosterMemberProfile) => {
    setSelectedMember(member);
    setImageUrlInput(getMemberPhoto(member.memberId));
    setCaptionInput(photoMap.get(member.memberId)?.caption || '');
    setErrorMsg('');
    setOkMsg('');
  };

  const openShootModal = (shoot: {
    id: string;
    label: string;
    imageUrl: string;
  }) => {
    setSelectedShoot(shoot);
    if (!assignMemberId && allMembers.length > 0) {
      setAssignMemberId(allMembers[0].memberId);
    }
    setErrorMsg('');
    setOkMsg('');
  };

  const handleSaveMemberPortrait = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !user || !isAdmin) return;
    setErrorMsg('');
    setOkMsg('');
    const url = imageUrlInput.trim().slice(0, 500);
    if (!VALID_IMAGE_URL.test(url)) {
      setErrorMsg(
        'Image URL must start with https:// or /assets/aistudio/.',
      );
      return;
    }
    setSaving(true);
    try {
      await setDoc(doc(db, 'memberGallery', selectedMember.memberId), {
        ign: selectedMember.ign.slice(0, 50),
        roleGroup: selectedMember.roleGroup,
        roleLabel: selectedMember.roleLabel.slice(0, 80),
        imageUrl: url,
        caption: captionInput.trim().slice(0, 140),
        displayOrder: selectedMember.displayOrder,
        updatedByUid: user.uid,
        updatedAt: serverTimestamp(),
      });
      setBrokenImgs((prev) => ({ ...prev, [selectedMember.memberId]: false }));
      setOkMsg('Member portrait updated.');
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `memberGallery/${selectedMember.memberId}`,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAssignShoot = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedShoot || !assignMemberId || !user || !isAdmin) return;
    const target = allMembers.find((m) => m.memberId === assignMemberId);
    if (!target) return;
    setSaving(true);
    setErrorMsg('');
    setOkMsg('');
    try {
      await setDoc(doc(db, 'memberGallery', target.memberId), {
        ign: target.ign.slice(0, 50),
        roleGroup: target.roleGroup,
        roleLabel: target.roleLabel.slice(0, 80),
        imageUrl: selectedShoot.imageUrl,
        caption: '',
        displayOrder: target.displayOrder,
        updatedByUid: user.uid,
        updatedAt: serverTimestamp(),
      });
      setBrokenImgs((prev) => ({ ...prev, [target.memberId]: false }));
      setOkMsg(`Assigned portrait to ${target.ign}.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `memberGallery/${target.memberId}`,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleClearPortrait = async () => {
    if (!selectedMember || !user || !isAdmin) return;
    setSaving(true);
    setErrorMsg('');
    setOkMsg('');
    try {
      await deleteDoc(doc(db, 'memberGallery', selectedMember.memberId));
      setImageUrlInput('');
      setCaptionInput('');
      setOkMsg('Member photo cleared.');
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `memberGallery/${selectedMember.memberId}`,
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="pb-24">
      <section className="border-b border-zinc-800 bg-[#0A0A0E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12">
          <button
            type="button"
            onClick={() => onNavigate('home', 'top')}
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Evil Nation HQ
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-mono tracking-wider text-red-500 uppercase mb-2">
                Evil Nation Personnel & Media
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.0]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                {viewMode === 'gallery'
                  ? 'Member Jersey Shoot Gallery'
                  : 'Players Directory & Profiles'}
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 mt-3 max-w-2xl leading-relaxed">
                Ordered from Founder EVIL•BOSS through Leadership, Division
                Officers, Moderators, and Teamfight Boys & Girls rosters.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#121216] border border-zinc-800 rounded-md w-fit">
              <button
                type="button"
                onClick={() => setViewMode('players')}
                className={`px-4 py-2 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  viewMode === 'players'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Players Directory ({allMembers.length})
              </button>
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                className={`px-4 py-2 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  viewMode === 'gallery'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Jersey Shoot ({JERSEY_SHOOT_PORTRAITS.length})
              </button>
            </div>
          </div>

          {viewMode === 'players' && (
            <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-6 border-t border-zinc-800/80">
              <div className="flex items-center gap-1 p-1 bg-[#121216] border border-zinc-800 rounded-md overflow-x-auto">
                {[
                  { id: 'all', label: 'All Members' },
                  { id: 'leadership', label: 'Founder & Lead' },
                  { id: 'division', label: 'Division' },
                  { id: 'moderator', label: 'Moderators' },
                  { id: 'boys', label: 'Boys Pool' },
                  { id: 'girls', label: 'Girls Pool' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGroupFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      groupFilter === tab.id
                        ? 'bg-red-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search IGN, role, or squad..."
                  className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-[#121216] border border-zinc-800 rounded-md text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-red-600"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {viewMode === 'gallery' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-xs text-zinc-400">
                Click any portrait to preview in full resolution
                {isAdmin ? ' or assign directly to a roster member.' : '.'}
              </p>
              <span className="font-mono text-xs text-zinc-500 tabular-nums">
                {JERSEY_SHOOT_PORTRAITS.length} Portraits
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {JERSEY_SHOOT_PORTRAITS.map((shoot) => (
                <button
                  key={shoot.id}
                  type="button"
                  onClick={() => openShootModal(shoot)}
                  className="group border border-zinc-800 bg-[#0F0F14] rounded-lg overflow-hidden text-left hover:border-red-600/70 transition-colors cursor-pointer"
                >
                  <div className="aspect-[3/4] bg-[#08080B] overflow-hidden">
                    <img
                      src={shoot.imageUrl}
                      alt={shoot.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="px-3 py-2 border-t border-zinc-800/80">
                    <p className="text-xs font-medium text-zinc-200 truncate">
                      {shoot.label}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
            {filteredMembers.map((member) => {
              const photoUrl = getMemberPhoto(member.memberId);
              const isBroken = brokenImgs[member.memberId];
              const mvpWins = getMvpCount(member.ign);

              return (
                <button
                  key={member.memberId}
                  type="button"
                  onClick={() => openMemberModal(member)}
                  className="group border border-zinc-800 bg-[#0F0F14] rounded-lg overflow-hidden text-left hover:border-red-600/70 transition-colors flex flex-col justify-between cursor-pointer"
                >
                  <div className="relative aspect-[3/4] w-full bg-[#09090C] overflow-hidden">
                    {photoUrl && !isBroken ? (
                      <img
                        src={photoUrl}
                        alt={`${member.ign} portrait`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImgs((prev) => ({
                            ...prev,
                            [member.memberId]: true,
                          }))
                        }
                        className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[#15151C] to-[#0A0A0E]">
                        <img
                          src={EVIL_LOGO_URL}
                          alt="Evil Nation emblem"
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 object-contain opacity-80"
                        />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[11px] text-red-400 font-medium truncate">
                        {roleLabelFor(member.roleGroup)}
                      </p>
                      <h3 className="font-display text-xl font-bold text-white tracking-tight truncate">
                        {member.ign}
                      </h3>
                    </div>
                  </div>
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-zinc-400 border-t border-zinc-800/80">
                    <span className="truncate">
                      {member.squads.length > 0
                        ? member.squads.join(' · ')
                        : member.roleLabel}
                    </span>
                    {mvpWins > 0 ? (
                      <span className="inline-flex items-center gap-1 text-amber-400 font-mono text-[11px] shrink-0 tabular-nums">
                        <Trophy className="w-3 h-3" />
                        {mvpWins}
                      </span>
                    ) : (
                      isAdmin && (
                        <Camera className="w-3.5 h-3.5 text-zinc-500 group-hover:text-red-400 shrink-0" />
                      )
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Jersey Shoot Lightbox & Assignment Modal */}
      {selectedShoot && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-lg w-full border border-zinc-800 bg-[#101015] rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800">
              <h2 className="font-display text-xl font-bold text-white tracking-tight">
                {selectedShoot.label}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedShoot(null)}
                aria-label="Close portrait preview"
                className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="aspect-[3/4] max-h-[60vh] mx-auto rounded-md overflow-hidden border border-zinc-800 bg-[#08080B]">
                <img
                  src={selectedShoot.imageUrl}
                  alt={selectedShoot.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {isAdmin && (
                <form
                  onSubmit={(e) => void handleAssignShoot(e)}
                  className="pt-3 border-t border-zinc-800 space-y-3"
                >
                  <label className="block text-xs font-medium text-zinc-300">
                    Assign this portrait to a Roster Member
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={assignMemberId}
                      onChange={(e) => setAssignMemberId(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white focus:outline-none focus:border-red-600"
                    >
                      {allMembers.map((m) => (
                        <option key={m.memberId} value={m.memberId}>
                          {m.ign} ({roleLabelFor(m.roleGroup)})
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {saving ? 'Saving...' : 'Assign'}
                    </button>
                  </div>
                  {okMsg && (
                    <div className="flex items-center gap-2 text-xs text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{okMsg}</span>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Player Profile Modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-zinc-800 bg-[#101015] rounded-lg">
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
              <div>
                <p className="text-xs text-red-400 font-medium">
                  {roleLabelFor(selectedMember.roleGroup)}
                </p>
                <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                  {selectedMember.ign}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Close member portrait modal"
                className="p-2 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-5">
              <div className="md:col-span-5">
                <div className="aspect-[3/4] rounded-md overflow-hidden border border-zinc-800 bg-[#09090C] flex items-center justify-center">
                  {(imageUrlInput || getMemberPhoto(selectedMember.memberId)) &&
                  !brokenImgs[selectedMember.memberId] ? (
                    <img
                      src={
                        imageUrlInput || getMemberPhoto(selectedMember.memberId)
                      }
                      alt={`${selectedMember.ign} portrait`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImgs((prev) => ({
                          ...prev,
                          [selectedMember.memberId]: true,
                        }))
                      }
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center">
                      <img
                        src={EVIL_LOGO_URL}
                        alt="Evil Nation emblem"
                        referrerPolicy="no-referrer"
                        className="w-24 h-24 object-contain mb-3"
                      />
                      <span className="text-xs text-zinc-500">
                        Portrait Pending
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-7 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-zinc-500 mb-0.5">
                      Role / Division
                    </p>
                    <p className="text-sm text-zinc-200 font-medium">
                      {selectedMember.roleLabel}
                    </p>
                  </div>
                  {selectedMember.squads.length > 0 && (
                    <div>
                      <p className="text-xs text-zinc-500 mb-0.5">
                        Active Teamfight Squads
                      </p>
                      <p className="text-sm text-zinc-200 font-medium">
                        {selectedMember.squads.join(' · ')}
                      </p>
                    </div>
                  )}
                  {getMvpCount(selectedMember.ign) > 0 && (
                    <div>
                      <p className="text-xs text-zinc-500 mb-0.5">
                        Verified MVP Honors
                      </p>
                      <p className="text-sm text-amber-400 font-semibold tabular-nums">
                        {getMvpCount(selectedMember.ign)} Match MVP Awards
                      </p>
                    </div>
                  )}
                  {photoMap.get(selectedMember.memberId)?.caption && (
                    <div>
                      <p className="text-xs text-zinc-500 mb-0.5">Caption</p>
                      <p className="text-sm text-zinc-300">
                        {photoMap.get(selectedMember.memberId)?.caption}
                      </p>
                    </div>
                  )}
                  {selectedMember.fbUrl && (
                    <a
                      href={selectedMember.fbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300 pt-1"
                    >
                      <span>Facebook Profile</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {isAdmin && (
                  <form
                    onSubmit={(e) => void handleSaveMemberPortrait(e)}
                    className="pt-4 border-t border-zinc-800 space-y-3"
                  >
                    <p className="text-xs font-semibold text-zinc-200">
                      Admin Portrait Assignment
                    </p>
                    <div>
                      <p className="text-xs text-zinc-400 mb-1.5">
                        Pick from uploaded Jersey Shoot
                      </p>
                      <div className="grid grid-cols-6 gap-1.5 max-h-28 overflow-y-auto p-1.5 rounded bg-[#09090C] border border-zinc-800">
                        {JERSEY_SHOOT_PORTRAITS.map((shoot) => (
                          <button
                            key={shoot.id}
                            type="button"
                            onClick={() => {
                              setImageUrlInput(shoot.imageUrl);
                              setBrokenImgs((prev) => ({
                                ...prev,
                                [selectedMember.memberId]: false,
                              }));
                            }}
                            className={`aspect-square rounded overflow-hidden border cursor-pointer ${
                              imageUrlInput === shoot.imageUrl
                                ? 'border-red-500 ring-1 ring-red-500'
                                : 'border-zinc-800 hover:border-zinc-600'
                            }`}
                          >
                            <img
                              src={shoot.imageUrl}
                              alt={shoot.label}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-top"
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">
                        Or paste Image URL
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={500}
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        placeholder="https://... or /assets/aistudio/..."
                        className="w-full px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white focus:outline-none focus:border-red-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">
                        Caption (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={140}
                        value={captionInput}
                        onChange={(e) => setCaptionInput(e.target.value)}
                        placeholder="e.g. Superteam Rusher"
                        className="w-full px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white focus:outline-none focus:border-red-600"
                      />
                    </div>

                    {errorMsg && (
                      <div className="flex items-center gap-2 text-xs text-red-400">
                        <CircleAlert className="w-3.5 h-3.5 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}
                    {okMsg && (
                      <div className="flex items-center gap-2 text-xs text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{okMsg}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="flex-1 py-2 text-xs font-semibold bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                      >
                        {saving ? 'Saving...' : 'Save Portrait'}
                      </button>
                      {photoMap.has(selectedMember.memberId) && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleClearPortrait()}
                          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-zinc-700 text-zinc-300 rounded hover:text-red-400 hover:border-red-600/60 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Clear
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
