import { Prisma, CategoryName, FeeStatus, GoalType, MatchStatus, TeamStatus } from "@prisma/client";
import { prisma } from "./db";
import { MAX_JERSEY, MAX_ROSTER, MATCH_MINUTES_MAX } from "./rules";
import { ageOn } from "./time";

// Errors with messages safe to show users. Anything else is a bug.
export class DataError extends Error {}

const PITCHES = ["Field 1", "Field 2"];
const SLOT_MINUTES = 75;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function isUniqueViolation(e: unknown) {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

// ---------- Events (tournaments) ----------

const eventInclude = { categories: true } satisfies Prisma.TournamentInclude;
export type EventRow = Prisma.TournamentGetPayload<{ include: typeof eventInclude }>;

// Event by id or slug. With no reference, returns the current event (the one shown publicly).
export async function getTournament(ref: { id?: string; slug?: string } = {}): Promise<EventRow> {
  const event = ref.id
    ? await prisma.tournament.findUnique({ where: { id: ref.id }, include: eventInclude })
    : ref.slug
      ? await prisma.tournament.findUnique({ where: { slug: ref.slug }, include: eventInclude })
      : (await prisma.tournament.findFirst({ where: { isCurrent: true }, include: eventInclude })) ??
        (await prisma.tournament.findFirst({ orderBy: { startDate: "desc" }, include: eventInclude }));
  if (!event) throw new DataError("Event not found.");
  return event;
}

export async function listEvents() {
  return prisma.tournament.findMany({ orderBy: { startDate: "desc" }, include: eventInclude });
}

type EventInput = {
  name: string;
  slug: string;
  venue: string;
  startDate: Date;
  endDate: Date;
  regCloseAt: Date;
  drawDate: Date | null;
  drawVenue: string | null;
  entryFee: number;
  posterUrl?: string | null; // undefined = keep the current poster
  kind?: "TEAM" | "INFO";
  details?: string | null;
};

function validateEvent(input: EventInput) {
  if (!input.name.trim()) throw new DataError("Event name is required.");
  if (!SLUG.test(input.slug)) throw new DataError("Web address can use only lowercase letters, numbers and dashes.");
  if (!Number.isInteger(input.entryFee) || input.entryFee < 0) throw new DataError("Entry fee must be a whole number.");
  if (input.endDate < input.startDate) throw new DataError("End date is before start date.");
}

export async function createEvent(input: EventInput & { makeCurrent: boolean }) {
  validateEvent(input);
  try {
    return await prisma.$transaction(async (tx) => {
      if (input.makeCurrent) await tx.tournament.updateMany({ data: { isCurrent: false } });
      const event = await tx.tournament.create({
        data: {
          name: input.name.trim(),
          slug: input.slug,
          venue: input.venue.trim(),
          year: input.startDate.getUTCFullYear(),
          startDate: input.startDate,
          endDate: input.endDate,
          regCloseAt: input.regCloseAt,
          drawDate: input.drawDate,
          drawVenue: input.drawVenue,
          entryFee: input.entryFee,
          posterUrl: input.posterUrl ?? null,
          kind: input.kind ?? "TEAM",
          details: input.details ?? null,
          isCurrent: input.makeCurrent,
        },
      });
      // Team events get the three standard categories. Info events have none.
      if ((input.kind ?? "TEAM") === "TEAM") await tx.category.createMany({
        data: [
          { tournamentId: event.id, name: CategoryName.OPEN, minAge: null },
          { tournamentId: event.id, name: CategoryName.AGE_35_PLUS, minAge: 35 },
          { tournamentId: event.id, name: CategoryName.AGE_40_PLUS, minAge: 40 },
        ],
      });
      return event;
    });
  } catch (e) {
    if (isUniqueViolation(e)) throw new DataError(`The web address "${input.slug}" is already used by another event.`);
    throw e;
  }
}

export async function updateEvent(id: string, input: EventInput) {
  validateEvent(input);
  try {
    return await prisma.tournament.update({
      where: { id },
      data: {
        name: input.name.trim(),
        slug: input.slug,
        venue: input.venue.trim(),
        year: input.startDate.getUTCFullYear(),
        startDate: input.startDate,
        endDate: input.endDate,
        regCloseAt: input.regCloseAt,
        drawDate: input.drawDate,
        drawVenue: input.drawVenue,
        entryFee: input.entryFee,
        ...(input.posterUrl !== undefined && { posterUrl: input.posterUrl }),
        kind: input.kind ?? "TEAM",
        details: input.details ?? null,
      },
    });
  } catch (e) {
    if (isUniqueViolation(e)) throw new DataError(`The web address "${input.slug}" is already used by another event.`);
    throw e;
  }
}

export async function setCurrentEvent(id: string) {
  await prisma.$transaction([
    prisma.tournament.updateMany({ data: { isCurrent: false } }),
    prisma.tournament.update({ where: { id }, data: { isCurrent: true } }),
  ]);
}

export async function deleteEvent(id: string) {
  const event = await prisma.tournament.findUnique({ where: { id } });
  if (!event) throw new DataError("Event not found.");
  if (event.isCurrent) throw new DataError("Make another event current before deleting this one.");
  const teams = await prisma.team.count({ where: { category: { tournamentId: id } } });
  if (teams > 0) throw new DataError("This event has teams. Remove them before deleting the event.");
  await prisma.$transaction([
    prisma.group.deleteMany({ where: { category: { tournamentId: id } } }),
    prisma.category.deleteMany({ where: { tournamentId: id } }),
    prisma.tournament.delete({ where: { id } }),
  ]);
}

async function getCategory(tournamentId: string, name: CategoryName) {
  const event = await getTournament({ id: tournamentId });
  const c = event.categories.find((c) => c.name === name);
  if (!c) throw new DataError("Unknown category.");
  return { ...c, tournamentStart: event.startDate };
}

// ---------- Teams ----------

const teamInclude = {
  players: { orderBy: { jerseyNumber: "asc" } },
  group: true,
  category: true,
} satisfies Prisma.TeamInclude;

export type TeamRow = Prisma.TeamGetPayload<{ include: typeof teamInclude }>;

export async function listTeams(
  tournamentId: string,
  opts: { category?: CategoryName; approvedOnly?: boolean } = {},
): Promise<TeamRow[]> {
  return prisma.team.findMany({
    where: {
      category: { tournamentId, ...(opts.category && { name: opts.category }) },
      ...(opts.approvedOnly && { status: TeamStatus.APPROVED }),
    },
    include: teamInclude,
    orderBy: { name: "asc" },
  });
}

export async function getTeam(id: string): Promise<TeamRow | null> {
  return prisma.team.findUnique({ where: { id }, include: teamInclude });
}

export async function createTeam(
  tournamentId: string,
  input: { name: string; category: CategoryName; captainName: string; captainPhone: string; captainEmail: string; logoUrl?: string; editPinHash?: string },
) {
  const cat = await getCategory(tournamentId, input.category);
  try {
    return await prisma.team.create({
      data: {
        name: input.name.trim(),
        captainName: input.captainName,
        captainPhone: input.captainPhone,
        captainEmail: input.captainEmail,
        logoUrl: input.logoUrl ?? null,
        editPinHash: input.editPinHash ?? null,
        categoryId: cat.id,
        status: TeamStatus.PENDING,
      },
    });
  } catch (e) {
    if (isUniqueViolation(e)) throw new DataError(`A team named "${input.name}" already exists in this category.`);
    throw e;
  }
}

export async function updateTeam(
  id: string,
  input: { name: string; captainName: string; captainPhone: string; captainEmail: string; logoUrl?: string },
) {
  try {
    return await prisma.team.update({
      where: { id },
      data: { ...input, name: input.name.trim(), ...(input.logoUrl !== undefined && { logoUrl: input.logoUrl }) },
    });
  } catch (e) {
    if (isUniqueViolation(e)) throw new DataError(`Another team in this category is already called "${input.name}".`);
    throw e;
  }
}

export async function setTeamStatus(id: string, status: TeamStatus) {
  await prisma.team.update({ where: { id }, data: { status } });
}

export async function setFeeStatus(id: string, feeStatus: FeeStatus) {
  await prisma.team.update({ where: { id }, data: { feeStatus } });
}

// Removes the team, its players, its fixtures and every goal in those fixtures.
// Other teams in the same group keep their fixtures.
export async function deleteTeam(id: string) {
  const involved = { OR: [{ homeTeamId: id }, { awayTeamId: id }] };
  await prisma.$transaction([
    prisma.goal.deleteMany({ where: { OR: [{ teamId: id }, { match: involved }] } }),
    prisma.match.deleteMany({ where: involved }),
    prisma.team.delete({ where: { id } }),
  ]);
}

// ---------- Players ----------

type PlayerInput = { fullName: string; jerseyNumber: number; position: string; dateOfBirth: Date };

async function validatePlayer(teamId: string, input: PlayerInput, exceptPlayerId?: string) {
  if (!input.fullName.trim()) throw new DataError("Enter the player's full name.");
  if (!Number.isInteger(input.jerseyNumber) || input.jerseyNumber < 1 || input.jerseyNumber > MAX_JERSEY) {
    throw new DataError(`Jersey number must be 1 to ${MAX_JERSEY}.`);
  }
  const clash = await prisma.player.findFirst({
    where: { teamId, jerseyNumber: input.jerseyNumber, ...(exceptPlayerId && { NOT: { id: exceptPlayerId } }) },
  });
  if (clash) throw new DataError(`Jersey ${input.jerseyNumber} is already taken on this team.`);

  const team = await getTeam(teamId);
  if (!team) throw new DataError("Team not found.");
  const cat = await getCategory(team.category.tournamentId, team.category.name);
  if (cat.minAge && ageOn(input.dateOfBirth, cat.tournamentStart) < cat.minAge) {
    throw new DataError(`${cat.minAge}+ players must be ${cat.minAge}+ on the first match day.`);
  }
}

export async function addPlayer(teamId: string, input: PlayerInput) {
  const team = await getTeam(teamId);
  if (!team) throw new DataError("Team not found.");
  if (team.players.length >= MAX_ROSTER) throw new DataError(`Roster is full (${MAX_ROSTER} players max).`);
  await validatePlayer(teamId, input);
  return prisma.player.create({ data: { ...input, fullName: input.fullName.trim(), teamId } });
}

export async function updatePlayer(playerId: string, input: PlayerInput) {
  const player = await prisma.player.findUnique({ where: { id: playerId } });
  if (!player) throw new DataError("Player not found.");
  await validatePlayer(player.teamId, input, playerId);
  return prisma.player.update({ where: { id: playerId }, data: { ...input, fullName: input.fullName.trim() } });
}

// Removes the player and the goals they scored.
export async function deletePlayer(playerId: string) {
  await prisma.$transaction([
    prisma.goal.deleteMany({ where: { playerId } }),
    prisma.player.delete({ where: { id: playerId } }),
  ]);
}

// ---------- Matches ----------

const matchInclude = {
  homeTeam: true,
  awayTeam: true,
  group: { include: { category: true } },
  goals: { include: { player: true, team: true }, orderBy: { minute: "asc" } },
} satisfies Prisma.MatchInclude;

export type MatchRow = Prisma.MatchGetPayload<{ include: typeof matchInclude }>;

export async function listMatches(
  tournamentId: string,
  opts: { category?: CategoryName; statuses?: MatchStatus[] } = {},
): Promise<MatchRow[]> {
  return prisma.match.findMany({
    where: {
      group: { category: { tournamentId, ...(opts.category && { name: opts.category }) } },
      ...(opts.statuses && { status: { in: opts.statuses } }),
    },
    include: matchInclude,
    orderBy: [{ scheduledAt: "asc" }, { matchNumber: "asc" }],
  });
}

export async function getMatch(id: string): Promise<MatchRow | null> {
  return prisma.match.findUnique({ where: { id }, include: matchInclude });
}

export async function updateMatch(id: string, input: { scheduledAt: Date | null; pitch: string; status: MatchStatus }) {
  await prisma.match.update({
    where: { id },
    data: { scheduledAt: input.scheduledAt ?? undefined, pitch: input.pitch.trim() || null, status: input.status },
  });
}

export async function addGoal(matchId: string, input: { playerId: string; minute: number; type: GoalType }) {
  const match = await getMatch(matchId);
  if (!match) throw new DataError("Match not found.");
  const player = await prisma.player.findUnique({ where: { id: input.playerId } });
  if (!player || (player.teamId !== match.homeTeamId && player.teamId !== match.awayTeamId)) {
    throw new DataError("That player is not in this match.");
  }
  if (!Number.isInteger(input.minute) || input.minute < 1 || input.minute > MATCH_MINUTES_MAX) {
    throw new DataError(`Minute must be 1 to ${MATCH_MINUTES_MAX}.`);
  }
  await prisma.goal.create({
    data: { matchId, playerId: player.id, teamId: player.teamId, minute: input.minute, type: input.type },
  });
}

export async function deleteGoal(goalId: string) {
  await prisma.goal.delete({ where: { id: goalId } });
}

// Score comes from goal events. Own goal counts for the other side.
export function scoreOf(m: { homeTeamId: string; awayTeamId: string; goals: { teamId: string; type: GoalType }[] }) {
  let home = 0;
  let away = 0;
  for (const g of m.goals) {
    const scorer =
      g.type === GoalType.OWN_GOAL ? (g.teamId === m.homeTeamId ? m.awayTeamId : m.homeTeamId) : g.teamId;
    if (scorer === m.homeTeamId) home++;
    else away++;
  }
  return { home, away };
}

// ---------- Draw ----------

// Seeded PRNG (mulberry32) so a draw can be reproduced from its seed.
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Circle method: every team meets every other team once. Odd count gets a bye.
function roundRobin(ids: string[]): [string, string][] {
  const arr: (string | null)[] = [...ids];
  if (arr.length % 2) arr.push(null);
  const n = arr.length;
  const pairs: [string, string][] = [];
  for (let round = 0; round < n - 1; round++) {
    for (let i = 0; i < n / 2; i++) {
      const a = arr[i];
      const b = arr[n - 1 - i];
      if (a && b) pairs.push([a, b]);
    }
    arr.splice(1, 0, arr.pop()!);
  }
  return pairs;
}

export async function categoryHasDraw(tournamentId: string, name: CategoryName) {
  return (await prisma.match.count({ where: { group: { category: { tournamentId, name } } } })) > 0;
}

export async function runDraw(tournamentId: string, name: CategoryName, opts: { seed?: number; replace?: boolean } = {}) {
  const cat = await getCategory(tournamentId, name);
  const eligible = await prisma.team.findMany({
    where: { categoryId: cat.id, status: TeamStatus.APPROVED },
    orderBy: { name: "asc" }, // fixed order first, so the seed reproduces the draw
  });
  if (eligible.length < 2) throw new DataError("Need at least 2 approved teams to draw.");

  const drawn = await categoryHasDraw(tournamentId, name);
  if (drawn) {
    if (!opts.replace) throw new DataError("This category is already drawn. Tick the confirm box to replace the draw.");
    const withGoals = await prisma.goal.count({ where: { match: { group: { category: { tournamentId, name } } } } });
    if (withGoals > 0) throw new DataError("Cannot replace the draw: results are already recorded.");
  }

  const seed = Number.isInteger(opts.seed) ? (opts.seed as number) : Math.floor(Math.random() * 2 ** 31);
  const rand = mulberry32(seed);
  const shuffled = [...eligible];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const numGroups = Math.ceil(shuffled.length / 4);
  const letters = Array.from({ length: numGroups }, (_, i) => String.fromCharCode(65 + i));
  const groupTeams: Record<string, string[]> = Object.fromEntries(letters.map((l) => [l, []]));
  shuffled.forEach((t, i) => groupTeams[letters[i % numGroups]].push(t.id));

  const kickoffBase = cat.tournamentStart.getTime() + 9 * 3600_000; // 09:00 on the first day

  return prisma.$transaction(async (tx) => {
    if (drawn) {
      await tx.match.deleteMany({ where: { group: { categoryId: cat.id } } });
      await tx.group.deleteMany({ where: { categoryId: cat.id } });
    }
    await tx.team.updateMany({ where: { categoryId: cat.id }, data: { groupId: null } });

    const groupIds: Record<string, string> = {};
    for (const letter of letters) {
      const g = await tx.group.create({ data: { categoryId: cat.id, name: letter } });
      groupIds[letter] = g.id;
    }
    for (const letter of letters) {
      await tx.team.updateMany({ where: { id: { in: groupTeams[letter] } }, data: { groupId: groupIds[letter] } });
    }

    // Match numbers run across the event; slots spread over the pitches.
    const existingCount = await tx.match.count({ where: { group: { category: { tournamentId } } } });
    const maxNumber = await tx.match.aggregate({
      where: { group: { category: { tournamentId } } },
      _max: { matchNumber: true },
    });
    let nextNumber = (maxNumber._max.matchNumber ?? 0) + 1;
    let slot = existingCount;
    const rows: Prisma.MatchCreateManyInput[] = [];
    for (const letter of letters) {
      for (const [home, away] of roundRobin(groupTeams[letter])) {
        rows.push({
          groupId: groupIds[letter],
          matchNumber: nextNumber++,
          homeTeamId: home,
          awayTeamId: away,
          scheduledAt: new Date(kickoffBase + Math.floor(slot / PITCHES.length) * SLOT_MINUTES * 60_000),
          pitch: PITCHES[slot % PITCHES.length],
          status: MatchStatus.SCHEDULED,
        });
        slot++;
      }
    }
    await tx.match.createMany({ data: rows });

    const names = Object.fromEntries(
      letters.map((l) => [l, groupTeams[l].map((id) => shuffled.find((t) => t.id === id)?.name ?? id)]),
    );
    await tx.auditLog.create({
      data: {
        action: "draw",
        entity: "category",
        entityId: cat.id,
        after: { category: name, seed, groups: names } as Prisma.InputJsonValue,
      },
    });
    return { seed, groups: names, matches: rows.length };
  });
}

export async function getDrawLog(tournamentId: string) {
  const categoryIds = (await getTournament({ id: tournamentId })).categories.map((c) => c.id);
  return prisma.auditLog.findMany({
    where: { action: "draw", entityId: { in: categoryIds } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
}

// ---------- Standings, scorers ----------

export type StandingRow = { teamId: string; name: string; P: number; W: number; D: number; L: number; GF: number; GA: number; GD: number; Pts: number };

export async function getStandings(tournamentId: string) {
  const groups = await prisma.group.findMany({
    where: { category: { tournamentId } },
    include: {
      category: true,
      teams: { where: { status: TeamStatus.APPROVED }, select: { id: true, name: true } },
      matches: { where: { status: MatchStatus.FINISHED }, include: { goals: true } },
    },
    orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
  });

  return groups.map((g) => {
    const rows = new Map<string, StandingRow>(
      g.teams.map((t) => [t.id, { teamId: t.id, name: t.name, P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, GD: 0, Pts: 0 }]),
    );
    for (const m of g.matches) {
      const home = rows.get(m.homeTeamId);
      const away = rows.get(m.awayTeamId);
      if (!home || !away) continue;
      const s = scoreOf(m);
      for (const [r, gf, ga] of [[home, s.home, s.away], [away, s.away, s.home]] as const) {
        r.P++;
        r.GF += gf;
        r.GA += ga;
        r.GD = r.GF - r.GA;
        if (gf > ga) { r.W++; r.Pts += 3; }
        else if (gf === ga) { r.D++; r.Pts += 1; }
        else r.L++;
      }
    }
    const sorted = [...rows.values()].sort((a, b) => b.Pts - a.Pts || b.GD - a.GD || b.GF - a.GF || a.name.localeCompare(b.name));
    return { category: g.category.name, group: g.name, rows: sorted };
  });
}

export async function getTopScorers(tournamentId: string, category?: CategoryName) {
  const goals = await prisma.goal.findMany({
    where: {
      type: { not: GoalType.OWN_GOAL },
      playerId: { not: null },
      match: { group: { category: { tournamentId, ...(category && { name: category }) } } },
    },
    include: { player: true, team: true },
  });
  const counts = new Map<string, { playerId: string; name: string; teamName: string; teamId: string; goals: number }>();
  for (const g of goals) {
    if (!g.player) continue;
    const row = counts.get(g.player.id) ?? { playerId: g.player.id, name: g.player.fullName, teamName: g.team.name, teamId: g.team.id, goals: 0 };
    row.goals++;
    counts.set(g.player.id, row);
  }
  return [...counts.values()].sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name));
}

// ---------- Team edit PIN (public registration page) ----------

export async function getTeamPin(teamId: string) {
  return prisma.team.findUnique({
    where: { id: teamId },
    select: { editPinHash: true, editPinFailures: true, editPinLockedUntil: true },
  });
}

// Counts a wrong PIN. After the limit, locks the team's PIN entry for a while.
export async function recordPinFailure(teamId: string, maxFailures: number, lockMinutes: number) {
  const team = await prisma.team.findUnique({ where: { id: teamId }, select: { editPinFailures: true } });
  const failures = (team?.editPinFailures ?? 0) + 1;
  const lock = failures >= maxFailures;
  await prisma.team.update({
    where: { id: teamId },
    data: {
      editPinFailures: lock ? 0 : failures,
      editPinLockedUntil: lock ? new Date(Date.now() + lockMinutes * 60_000) : undefined,
    },
  });
  return { locked: lock };
}

export async function clearPinFailures(teamId: string) {
  await prisma.team.update({ where: { id: teamId }, data: { editPinFailures: 0, editPinLockedUntil: null } });
}

