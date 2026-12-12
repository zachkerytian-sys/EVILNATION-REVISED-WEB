import { useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  CircleX,
  Clock,
  ExternalLink,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { RANK_OPTIONS } from '../data/evilNationDefaults';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { CrewApplication, PageId } from '../types';

interface JoinCrewPageProps {
  applications: CrewApplication[];
  loading: boolean;
  user: User | null;
  onSignIn: () => void;
  onNavigate: (page: PageId, anchor?: string) => void;
}

const FB_URL_REGEX = /^https:\/\/(www\.|m\.|web\.)?(facebook\.com|fb\.com)\/.+$/;

function normalizeFacebookLink(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/^http:\/\//i, 'https://');
  }
  return `https://${trimmed}`;
}

export function JoinCrewPage({
  applications,
  loading,
  user,
  onSignIn,
  onNavigate,
}: JoinCrewPageProps) {
  const [ign, setIgn] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [rank, setRank] = useState('');
  const [facebookLink, setFacebookLink] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Female' | 'Male' | ''>('');
  const [playstyle, setPlaystyle] = useState<'CUSTOM' | 'RANKED' | 'TEAMFIGHT'>(
    'TEAMFIGHT',
  );
  const [availability, setAvailability] = useState<'EVERYDAY' | 'OTHERS'>(
    'EVERYDAY',
  );
  const [formerCrew, setFormerCrew] = useState('');
  const [accountLevel, setAccountLevel] = useState('');
  const [hasDiscord, setHasDiscord] = useState(true);
  const [withMic, setWithMic] = useState(true);
  const [accountViolations, setAccountViolations] = useState(false);
  const [cnAvailability, setCnAvailability] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const myApplications = useMemo(
    () =>
      user ? applications.filter((a) => a.createdByUid === user.uid) : [],
    [applications, user],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanIgn = ign.trim().slice(0, 50);
    const cleanId = playerId.trim().slice(0, 40);
    const cleanRank = rank.trim();
    const cleanFb = normalizeFacebookLink(facebookLink).slice(0, 220);
    const parsedAge = Number.parseInt(age.trim(), 10);
    const cleanFormer = formerCrew.trim().slice(0, 80);
    const parsedLevel = Number.parseInt(accountLevel.trim(), 10);

    if (cleanIgn.length < 2) {
      setErrorMsg('IGN must be at least 2 characters (e.g. EVIL•NAME).');
      return;
    }
    if (cleanId.length < 2) {
      setErrorMsg('Please enter your in-game Player ID.');
      return;
    }
    if (!RANK_OPTIONS.includes(cleanRank)) {
      setErrorMsg('Please choose your current rank.');
      return;
    }
    if (!FB_URL_REGEX.test(cleanFb)) {
      setErrorMsg(
        'Enter a valid Facebook profile link (e.g. facebook.com/yourname).',
      );
      return;
    }
    if (!Number.isInteger(parsedAge) || parsedAge < 10 || parsedAge > 99) {
      setErrorMsg('Please enter a valid age between 10 and 99.');
      return;
    }
    if (gender !== 'Male' && gender !== 'Female') {
      setErrorMsg('Please select your gender (Female or Male).');
      return;
    }
    if (
      !Number.isInteger(parsedLevel) ||
      parsedLevel < 1 ||
      parsedLevel > 500
    ) {
      setErrorMsg('Please enter a valid Account LVL between 1 and 500.');
      return;
    }
    if (!user || !user.emailVerified) {
      setErrorMsg(
        'Sign in with Google first so Evil Nation admins can verify and track your application.',
      );
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'crewApplications'), {
        ign: cleanIgn,
        playerId: cleanId,
        rank: cleanRank,
        facebookLink: cleanFb,
        age: parsedAge,
        gender,
        playstyle,
        availability,
        formerCrew: cleanFormer || 'None',
        accountLevel: parsedLevel,
        hasDiscord,
        withMic,
        accountViolations,
        cnAvailability,
        status: 'pending',
        adminNotes: '',
        createdByUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIgn('');
      setPlayerId('');
      setRank('');
      setFacebookLink('');
      setAge('');
      setGender('');
      setPlaystyle('TEAMFIGHT');
      setAvailability('EVERYDAY');
      setFormerCrew('');
      setAccountLevel('');
      setHasDiscord(true);
      setWithMic(true);
      setAccountViolations(false);
      setCnAvailability(true);
      setSuccessMsg(
        'Your Evil Nation crew application has been sent for leadership and moderator review.',
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'crewApplications');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (id: string) => {
    setBusyId(id);
    try {
      await updateDoc(doc(db, 'crewApplications', id), {
        status: 'declined',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `crewApplications/${id}`,
      );
    } finally {
      setBusyId(null);
    }
  };

  const renderStatus = (status: CrewApplication['status']) => {
    if (status === 'accepted') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Accepted
        </span>
      );
    }
    if (status === 'declined') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400">
          <CircleX className="w-3.5 h-3.5" />
          Declined
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
        <Clock className="w-3.5 h-3.5" />
        Pending Review
      </span>
    );
  };

  const segBtn = (active: boolean) =>
    `w-full py-2.5 px-3 text-xs font-semibold tracking-wider uppercase rounded border transition-colors cursor-pointer ${
      active
        ? 'border-red-600 bg-red-600/15 text-white'
        : 'border-zinc-800 bg-[#09090C] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
    }`;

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
                Evil Nation Recruitment
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.0]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                Join Crew Application
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 mt-3 max-w-2xl leading-relaxed">
                Apply to represent Evil Nation in Custom, Ranked, or Fighting
                Field Teamfight divisions. Complete every field accurately for
                fast officer verification.
              </p>
            </div>

            <a
              href="https://www.facebook.com/jhosent.camonias"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-zinc-700 bg-[#0F0F14] text-zinc-100 rounded-md hover:border-red-600 transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              <span>Recruitment Support · EVIL•SAI</span>
              <ExternalLink className="w-3.5 h-3.5 text-red-500" />
            </a>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-5 h-5 text-red-500" />
                <div>
                  <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                    Crew Enlistment Form
                  </h2>
                  <p className="text-xs text-zinc-400">
                    All fields are reviewed directly by Evil Nation Leadership &
                    Moderators.
                  </p>
                </div>
              </div>
            </div>

            {!user && (
              <div className="mb-6 p-4 rounded-md border border-zinc-800 bg-[#09090C] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-zinc-200">
                    Google Sign-In required to submit
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Sign in so you can track your application review status
                    privately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign in with Google
                </button>
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="join-ign"
                    className="block text-xs font-semibold text-zinc-200 mb-2"
                  >
                    In-Game Name (IGN)
                  </label>
                  <input
                    id="join-ign"
                    type="text"
                    required
                    maxLength={50}
                    value={ign}
                    onChange={(e) => setIgn(e.target.value)}
                    placeholder="e.g. EVIL•PLAYER"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#09090C] border border-zinc-800 rounded text-white placeholder:text-zinc-500 focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="join-id"
                    className="block text-xs font-semibold text-zinc-200 mb-2"
                  >
                    Player ID
                  </label>
                  <input
                    id="join-id"
                    type="text"
                    required
                    maxLength={40}
                    value={playerId}
                    onChange={(e) => setPlayerId(e.target.value)}
                    placeholder="Numeric ID"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#09090C] border border-zinc-800 rounded text-white placeholder:text-zinc-500 focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="join-rank"
                    className="block text-xs font-semibold text-zinc-200 mb-2"
                  >
                    Current Rank
                  </label>
                  <select
                    id="join-rank"
                    required
                    value={rank}
                    onChange={(e) => setRank(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#09090C] border border-zinc-800 rounded text-white focus:outline-none focus:border-red-600"
                  >
                    <option value="">Select rank</option>
                    {RANK_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="join-age"
                    className="block text-xs font-semibold text-zinc-200 mb-2"
                  >
                    Age
                  </label>
                  <input
                    id="join-age"
                    type="number"
                    required
                    min={10}
                    max={99}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="18"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#09090C] border border-zinc-800 rounded text-white placeholder:text-zinc-500 focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="join-fb"
                    className="block text-xs font-semibold text-zinc-200 mb-2"
                  >
                    Facebook Profile Link
                  </label>
                  <input
                    id="join-fb"
                    type="text"
                    required
                    maxLength={220}
                    value={facebookLink}
                    onChange={(e) => setFacebookLink(e.target.value)}
                    placeholder="facebook.com/yourname"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#09090C] border border-zinc-800 rounded text-white placeholder:text-zinc-500 focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div>
                <p className="block text-xs font-semibold text-zinc-200 mb-2">
                  Gender (Determines Boys / Girls Roster Assignment)
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {(['Female', 'Male'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={segBtn(gender === g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="block text-xs font-semibold text-zinc-200 mb-2">
                  Playstyle
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {(['CUSTOM', 'RANKED', 'TEAMFIGHT'] as const).map((ps) => (
                    <button
                      key={ps}
                      type="button"
                      onClick={() => setPlaystyle(ps)}
                      className={segBtn(playstyle === ps)}
                    >
                      {ps}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="block text-xs font-semibold text-zinc-200 mb-2">
                  Availability
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {(['EVERYDAY', 'OTHERS'] as const).map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setAvailability(av)}
                      className={segBtn(availability === av)}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-9">
                  <label
                    htmlFor="join-former-crew"
                    className="block text-xs font-semibold text-zinc-200 mb-2"
                  >
                    Former crew{' '}
                    <span className="font-normal text-zinc-400">
                      (leave blank if none)
                    </span>
                  </label>
                  <input
                    id="join-former-crew"
                    type="text"
                    maxLength={80}
                    value={formerCrew}
                    onChange={(e) => setFormerCrew(e.target.value)}
                    placeholder="None"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#09090C] border border-zinc-800 rounded text-white placeholder:text-zinc-500 focus:outline-none focus:border-red-600"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label
                    htmlFor="join-account-lvl"
                    className="block text-xs font-semibold text-zinc-200 mb-2"
                  >
                    Account LVL
                  </label>
                  <input
                    id="join-account-lvl"
                    type="number"
                    required
                    min={1}
                    max={500}
                    value={accountLevel}
                    onChange={(e) => setAccountLevel(e.target.value)}
                    placeholder="85"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#09090C] border border-zinc-800 rounded text-white placeholder:text-zinc-500 focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div>
                <p className="block text-xs font-semibold text-zinc-200 mb-2">
                  Discord
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setHasDiscord(true)}
                    className={segBtn(hasDiscord)}
                  >
                    YES
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasDiscord(false)}
                    className={segBtn(!hasDiscord)}
                  >
                    NO
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <p className="block text-xs font-semibold text-zinc-200 mb-2">
                    With mic
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setWithMic(true)}
                      className={segBtn(withMic)}
                    >
                      YES
                    </button>
                    <button
                      type="button"
                      onClick={() => setWithMic(false)}
                      className={segBtn(!withMic)}
                    >
                      NO
                    </button>
                  </div>
                </div>
                <div>
                  <p className="block text-xs font-semibold text-zinc-200 mb-2">
                    Account violations
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAccountViolations(true)}
                      className={segBtn(accountViolations)}
                    >
                      YES
                    </button>
                    <button
                      type="button"
                      onClick={() => setAccountViolations(false)}
                      className={segBtn(!accountViolations)}
                    >
                      NO
                    </button>
                  </div>
                </div>
                <div>
                  <p className="block text-xs font-semibold text-zinc-200 mb-2">
                    CN availability
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCnAvailability(true)}
                      className={segBtn(cnAvailability)}
                    >
                      YES
                    </button>
                    <button
                      type="button"
                      onClick={() => setCnAvailability(false)}
                      className={segBtn(!cnAvailability)}
                    >
                      NO
                    </button>
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 p-3 rounded border border-red-800/70 bg-red-950/50 text-xs text-red-300">
                  <CircleAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="flex items-start gap-2 p-3 rounded border border-emerald-800/70 bg-emerald-950/50 text-xs text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 text-xs font-bold tracking-[0.14em] uppercase bg-[#E12529] text-white hover:bg-[#c81f23] disabled:opacity-50 transition-colors cursor-pointer [clip-path:polygon(0_0,100%_0,100%_calc(100%-10px),calc(100%-10px)_100%,0_100%)]"
              >
                {submitting ? 'SENDING APPLICATION...' : 'SEND APPLICATION'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6">
              <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-zinc-800">
                <ShieldCheck className="w-5 h-5 text-red-500" />
                <div>
                  <h3 className="font-display text-xl font-bold text-white tracking-tight">
                    Your Application Status
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Private status tracker visible only to you and Evil Nation
                    admins.
                  </p>
                </div>
              </div>

              {!user ? (
                <div className="text-xs text-zinc-400 space-y-3">
                  <p>
                    Sign in with your Google account to view applications you
                    have submitted.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-4 py-2 text-xs font-semibold border border-zinc-700 text-zinc-200 rounded hover:border-red-600 hover:text-white transition-colors cursor-pointer"
                  >
                    Sign in with Google
                  </button>
                </div>
              ) : loading ? (
                <p className="text-xs text-zinc-400">
                  Loading your applications...
                </p>
              ) : myApplications.length === 0 ? (
                <p className="text-xs text-zinc-400">
                  No crew applications submitted under{' '}
                  <span className="text-zinc-200">{user.email}</span> yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {myApplications.map((app) => (
                    <div
                      key={app.id}
                      className="p-4 rounded-md border border-zinc-800 bg-[#09090C] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-lg font-bold text-white">
                          {app.ign}
                        </span>
                        {renderStatus(app.status)}
                      </div>
                      <p className="text-xs text-zinc-400 font-mono tabular-nums">
                        ID: {app.playerId} · {app.rank} · LVL {app.accountLevel}{' '}
                        · {app.gender}
                      </p>
                      <p className="text-xs text-zinc-400">
                        Playstyle:{' '}
                        <span className="text-zinc-200">{app.playstyle}</span> ·
                        Availability:{' '}
                        <span className="text-zinc-200">
                          {app.availability}
                        </span>
                      </p>
                      {app.adminNotes && (
                        <p className="text-xs text-zinc-300 border-t border-zinc-800 pt-2">
                          Officer Note: {app.adminNotes}
                        </p>
                      )}
                      {app.status === 'pending' && (
                        <div className="pt-2">
                          <button
                            type="button"
                            disabled={busyId === app.id}
                            onClick={() => void handleWithdraw(app.id)}
                            className="text-xs font-medium text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                          >
                            Withdraw Application
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 space-y-4">
              <h3 className="font-display text-xl font-bold text-white tracking-tight">
                Recruitment Screening Checklist
              </h3>
              <ul className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="text-red-500 font-mono font-bold">-</span>
                  <span>
                    Active Facebook profile required for officer interview and
                    group onboarding.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-500 font-mono font-bold">-</span>
                  <span>
                    Working microphone and Discord readiness are prioritized for
                    Teamfight tryouts.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-500 font-mono font-bold">-</span>
                  <span>
                    Clean account standing (no macro, unauthorized software, or
                    ban violations).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-500 font-mono font-bold">-</span>
                  <span>
                    Change Name (CN) availability to carry the official{' '}
                    <strong className="text-white">EVIL•</strong> clan tag once
                    accepted.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
