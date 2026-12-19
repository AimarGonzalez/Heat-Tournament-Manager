import { fail, ok, type GetHomeResponse } from "@shared/api/contract";
import { logChange } from "../audit/service";
import { cached, PUBLIC_CACHE_TTL_SECONDS } from "../cache/cache";
import type { Deps } from "../deps";
import { asSession, readString, type Handler } from "../http/handler";
import { readInteger } from "../http/input";
import { actorIdOf, listPlayers } from "../identity/service";
import { liveResponse } from "../live/response";
import { loadLive } from "../live/service";
import { toPublicPlayer } from "../privacy/projections";
import { registeredPlayers } from "../registration/service";
import { startChampionshipRows } from "./lifecycle";
import { HOME_CACHE_KEY, invalidateHome } from "./homeCache";
import { canStart } from "./rules";
import {
  findChampionship,
  findLiveChampionship,
  getHomeChampionship,
  listChampionships,
  toPublicChampionship,
} from "./service";

const buildHome = (deps: Deps): GetHomeResponse => {
  const championship = getHomeChampionship(deps);
  const liveChampionship = findLiveChampionship(deps);
  const live =
    liveChampionship === null ? null : loadLive(deps, liveChampionship);
  return championship === null
    ? { championship: null, registeredPlayers: [], live }
    : {
        championship: toPublicChampionship(deps, championship),
        registeredPlayers: registeredPlayers(
          deps,
          championship.championshipId,
          listPlayers(deps),
        ).map(toPublicPlayer),
        live,
      };
};

export const getHome: Handler<"getHome"> = (deps) =>
  ok(
    cached(deps.cache, HOME_CACHE_KEY, PUBLIC_CACHE_TTL_SECONDS, () =>
      buildHome(deps),
    ),
  );

export const startChampionship = asSession<"startChampionship">(
  (deps, caller, payload) => {
    const championshipId = readString(payload, "championshipId");
    const raceCount = readInteger(payload, "raceCount");
    if (championshipId === null)
      return fail("INVALID_INPUT", "championshipId is required");
    if (raceCount === null || raceCount < 1) {
      return fail("INVALID_INPUT", "raceCount must be an integer >= 1");
    }
    const championship = findChampionship(deps, championshipId);
    if (championship === null)
      return fail("NOT_FOUND", "Championship not found");
    const started = deps.store.withLock(() => {
      const allowed = canStart(championship, listChampionships(deps));
      if (allowed.ok) {
        startChampionshipRows(deps, championship, raceCount);
        logChange(
          deps,
          actorIdOf(deps, caller),
          "Championship",
          championshipId,
          championship.status,
          JSON.stringify({ status: "in_progress", raceCount }),
        );
      }
      return allowed;
    });
    if (!started.ok) return fail("CONFLICT", started.error);
    invalidateHome(deps);
    return liveResponse(deps, championshipId);
  },
);
