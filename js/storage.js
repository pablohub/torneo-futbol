const STORAGE_KEY = "torneo_futbol_state_v2";

const DEFAULT_MATCH_TIMES = [
  "20:00 - 20:14",
  "20:16 - 20:30",
  "20:32 - 20:46",
  "20:48 - 21:02",
  "21:04 - 21:18",
  "21:20 - 21:34",
];

const DEFAULT_STATE = {
  activeTarget: { type: "match", id: 1 }, // { type: "match", id } | { type: "final" }
  timerPhase: "match", // "idle" | "match" | "break"
  teams: [
    { id: 1, name: "Team 1" },
    { id: 2, name: "Team 2" },
    { id: 3, name: "Team 3" },
    { id: 4, name: "Team 4" },
  ],
  matches: [
    { id: 1, time: DEFAULT_MATCH_TIMES[0], homeId: 1, awayId: 2, homeGoals: 0, awayGoals: 0, played: false, finalized: false },
    { id: 2, time: DEFAULT_MATCH_TIMES[1], homeId: 3, awayId: 4, homeGoals: 0, awayGoals: 0, played: false, finalized: false },
    { id: 3, time: DEFAULT_MATCH_TIMES[2], homeId: 1, awayId: 3, homeGoals: 0, awayGoals: 0, played: false, finalized: false },
    { id: 4, time: DEFAULT_MATCH_TIMES[3], homeId: 2, awayId: 4, homeGoals: 0, awayGoals: 0, played: false, finalized: false },
    { id: 5, time: DEFAULT_MATCH_TIMES[4], homeId: 1, awayId: 4, homeGoals: 0, awayGoals: 0, played: false, finalized: false },
    { id: 6, time: DEFAULT_MATCH_TIMES[5], homeId: 2, awayId: 3, homeGoals: 0, awayGoals: 0, played: false, finalized: false },
  ],
  final: {
    homeGoals: 0,
    awayGoals: 0,
    played: false,
    finalized: false,
    shootoutOpen: false,
    shootoutFinalized: false,
    homeShots: [],
    awayShots: [],
    homePens: 0,
    awayPens: 0,
  },
};

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadTournamentState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneData(DEFAULT_STATE);
    const parsed = JSON.parse(raw);

    const activeTarget = parsed.activeTarget
      ? parsed.activeTarget
      : { type: "match", id: parsed.activeMatchId ?? 1 };

    const mergedFinal = { ...cloneData(DEFAULT_STATE.final), ...(parsed.final || {}) };
    mergedFinal.homeShots = Array.isArray(mergedFinal.homeShots) ? mergedFinal.homeShots : [];
    mergedFinal.awayShots = Array.isArray(mergedFinal.awayShots) ? mergedFinal.awayShots : [];

    return {
      activeTarget,
      timerPhase: parsed.timerPhase || "match",
      teams: Array.isArray(parsed.teams) && parsed.teams.length ? parsed.teams : cloneData(DEFAULT_STATE.teams),
      matches: Array.isArray(parsed.matches) ? parsed.matches : cloneData(DEFAULT_STATE.matches),
      final: mergedFinal,
    };
  } catch {
    return cloneData(DEFAULT_STATE);
  }
}

function saveTournamentState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function clearTournamentStorage() {
  Object.keys(localStorage)
    .filter((key) => key.startsWith("torneo_futbol_"))
    .forEach((key) => localStorage.removeItem(key));
}

function buildRoundRobinMatches(teams) {
  const matches = [];
  let matchNumber = 1;

  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      matches.push({
        id: matchNumber,
        time: DEFAULT_MATCH_TIMES[matchNumber - 1] || `Partido ${matchNumber}`,
        homeId: teams[i].id,
        awayId: teams[j].id,
        homeGoals: 0,
        awayGoals: 0,
        played: false,
        finalized: false,
      });
      matchNumber++;
    }
  }

  return matches;
}