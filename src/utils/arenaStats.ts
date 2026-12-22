import {
  type ArenaData,
  type MemberRecord,
  POKEMON_TYPES,
} from '../types/arena';

export interface MemberProgress {
  specOk: boolean;
  dispoOk: boolean;
  duosOk: boolean;
  candiesOk: boolean;
  towersOk: boolean;
  talentsOk: boolean;
  okCount: number;
  percent: number;
  status: 'Complet' | 'À compléter' | 'À recruter';
}

export function computeMemberProgress(
  member: MemberRecord,
  totalDuosCount: number
): MemberProgress {
  const pseudo = member.pseudo.trim();
  if (!pseudo || pseudo === '?') {
    return {
      specOk: false,
      dispoOk: false,
      duosOk: false,
      candiesOk: false,
      towersOk: false,
      talentsOk: false,
      okCount: 0,
      percent: 0,
      status: 'À recruter',
    };
  }

  const specOk = member.specializations.validation === 'Validé';
  const dispoOk =
    member.availability.days.filter((d) => d.trim() !== '').length === 7;
  const filledDuos = Object.values(member.duos).filter(
    (v) => v.trim() !== ''
  ).length;
  const duosOk = totalDuosCount > 0 && filledDuos >= totalDuosCount;
  const candiesOk =
    member.candies.filter((c) => typeof c === 'number' && !Number.isNaN(c))
      .length === 12;
  const towersOk = POKEMON_TYPES.every(
    (t) => typeof member.towers[t] === 'number' && !Number.isNaN(member.towers[t])
  );
  const talentsOk = member.talents.completed === true;

  const okCount = [
    specOk,
    dispoOk,
    duosOk,
    candiesOk,
    towersOk,
    talentsOk,
  ].filter(Boolean).length;

  return {
    specOk,
    dispoOk,
    duosOk,
    candiesOk,
    towersOk,
    talentsOk,
    okCount,
    percent: Math.round((okCount / 6) * 100),
    status: okCount === 6 ? 'Complet' : 'À compléter',
  };
}

export function getTicketBadge(remaining: number | null): {
  label: string;
  tone: 'danger' | 'warning' | 'info' | 'purple' | 'success' | 'muted';
} {
  if (remaining === null || Number.isNaN(remaining)) {
    return { label: 'Non renseigné', tone: 'muted' };
  }
  if (remaining <= 0) return { label: 'Épuisés', tone: 'danger' };
  if (remaining <= 3) return { label: 'Faible', tone: 'warning' };
  if (remaining <= 6) return { label: 'À utiliser', tone: 'info' };
  if (remaining <= 9) return { label: 'Élevé', tone: 'purple' };
  return { label: 'Prioritaire', tone: 'success' };
}

export function parseMoveLevel(val: string | undefined): number | null {
  if (!val) return null;
  const v = val.trim();
  if (!v) return null;
  if (v === '∅') return 0;
  const m = /^(\d+)\/5$/.exec(v);
  if (m) return Number(m[1]);
  return null;
}

export interface NerdsStats {
  activeMembersCount: number;
  duosTrackedCount: number;
  totalSlots: number;
  ownedCount: number;
  absentCount: number;
  unfilledCount: number;
  coveragePct: number;
  totalDupes: number;
  avgDupes: number;
  threePlusCount: number;
  fivePlusCount: number;
  sixPlusCount: number;
  tenFiveCount: number;
  missingTo5: number;
  distribution: Array<{ level: number; label: string; count: number; pct: number }>;
  memberLeaderboard: Array<{
    id: string;
    pseudo: string;
    owned: number;
    coveragePct: number;
    threePlus: number;
    fivePlus: number;
    sixPlus: number;
    tenFive: number;
    totalDupes: number;
    avgDupes: number;
    missingTo5: number;
  }>;
  typePower: Array<{
    type: string;
    trackedDuos: number;
    owned: number;
    coveragePct: number;
    threePlus: number;
    fivePlus: number;
    sixPlus: number;
    tenFive: number;
    totalDupes: number;
    avgDupes: number;
    missingTo5: number;
  }>;
}

export function computeNerdsStats(data: ArenaData): NerdsStats {
  const activeMembers = data.members.filter(
    (m) => m.pseudo.trim() !== '' && m.pseudo.trim() !== '?'
  );
  // Only count members who have at least 1 duo filled (matching sheet's active roster)
  const membersWithBox = activeMembers.filter((m) =>
    Object.values(m.duos).some((v) => v.trim() !== '')
  );

  const duosTrackedCount = data.duosCatalog.length;
  const totalSlots = membersWithBox.length * duosTrackedCount;

  let ownedCount = 0;
  let absentCount = 0;
  let unfilledCount = 0;
  let totalDupes = 0;
  let threePlusCount = 0;
  let fivePlusCount = 0;
  let sixPlusCount = 0;
  let tenFiveCount = 0;
  let missingTo5 = 0;

  const distCounts = new Map<number, number>();
  for (let lvl = 1; lvl <= 10; lvl++) distCounts.set(lvl, 0);

  const memberLeaderboard = membersWithBox.map((member) => {
    let mOwned = 0;
    let mThreePlus = 0;
    let mFivePlus = 0;
    let mSixPlus = 0;
    let mTenFive = 0;
    let mDupes = 0;
    let mMissing5 = 0;

    for (const duo of data.duosCatalog) {
      const lvl = parseMoveLevel(member.duos[String(duo.index)]);
      if (lvl === null) {
        unfilledCount++;
      } else if (lvl === 0) {
        absentCount++;
      } else {
        ownedCount++;
        totalDupes += lvl;
        distCounts.set(lvl, (distCounts.get(lvl) ?? 0) + 1);
        mOwned++;
        mDupes += lvl;
        if (lvl >= 3) {
          threePlusCount++;
          mThreePlus++;
        }
        if (lvl >= 5) {
          fivePlusCount++;
          mFivePlus++;
        } else {
          missingTo5 += 5 - lvl;
          mMissing5 += 5 - lvl;
        }
        if (lvl >= 6) {
          sixPlusCount++;
          mSixPlus++;
        }
        if (lvl === 10) {
          tenFiveCount++;
          mTenFive++;
        }
      }
    }

    return {
      id: member.id,
      pseudo: member.pseudo,
      owned: mOwned,
      coveragePct: duosTrackedCount > 0 ? (mOwned / duosTrackedCount) * 100 : 0,
      threePlus: mThreePlus,
      fivePlus: mFivePlus,
      sixPlus: mSixPlus,
      tenFive: mTenFive,
      totalDupes: mDupes,
      avgDupes: mOwned > 0 ? mDupes / mOwned : 0,
      missingTo5: mMissing5,
    };
  });

  memberLeaderboard.sort((a, b) => b.totalDupes - a.totalDupes);

  const distribution = Array.from({ length: 10 }, (_, idx) => {
    const level = idx + 1;
    const count = distCounts.get(level) ?? 0;
    return {
      level,
      label: `${level}/5`,
      count,
      pct: ownedCount > 0 ? (count / ownedCount) * 100 : 0,
    };
  });

  const typePower = data.pokemonTypes.map((typeName) => {
    const typeDuos = data.duosCatalog.filter((d) => d.type === typeName);
    const typeSlots = membersWithBox.length * typeDuos.length;
    let tOwned = 0;
    let tThree = 0;
    let tFive = 0;
    let tSix = 0;
    let tTen = 0;
    let tDupes = 0;
    let tMissing5 = 0;

    for (const member of membersWithBox) {
      for (const duo of typeDuos) {
        const lvl = parseMoveLevel(member.duos[String(duo.index)]);
        if (lvl !== null && lvl > 0) {
          tOwned++;
          tDupes += lvl;
          if (lvl >= 3) tThree++;
          if (lvl >= 5) {
            tFive++;
          } else {
            tMissing5 += 5 - lvl;
          }
          if (lvl >= 6) tSix++;
          if (lvl === 10) tTen++;
        }
      }
    }

    return {
      type: typeName,
      trackedDuos: typeDuos.length,
      owned: tOwned,
      coveragePct: typeSlots > 0 ? (tOwned / typeSlots) * 100 : 0,
      threePlus: tThree,
      fivePlus: tFive,
      sixPlus: tSix,
      tenFive: tTen,
      totalDupes: tDupes,
      avgDupes: tOwned > 0 ? tDupes / tOwned : 0,
      missingTo5: tMissing5,
    };
  });

  return {
    activeMembersCount: membersWithBox.length,
    duosTrackedCount,
    totalSlots,
    ownedCount,
    absentCount,
    unfilledCount,
    coveragePct: totalSlots > 0 ? (ownedCount / totalSlots) * 100 : 0,
    totalDupes,
    avgDupes: ownedCount > 0 ? totalDupes / ownedCount : 0,
    threePlusCount,
    fivePlusCount,
    sixPlusCount,
    tenFiveCount,
    missingTo5,
    distribution,
    memberLeaderboard,
    typePower,
  };
}
