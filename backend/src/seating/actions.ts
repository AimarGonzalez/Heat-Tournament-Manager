import { fail } from "@shared/api/contract";
import {
  assignByCategory,
  assignRandomly,
  emptyTables as emptySeats,
  movePlayer as moveSeat,
  resizeTables,
} from "@shared/domain/tables";
import type { TableAssignment } from "@shared/domain/types";
import { logChange } from "../audit/service";
import { invalidateHome } from "../competition/homeCache";
import { updateChampionship } from "../competition/service";
import type { Deps } from "../deps";
import { asSession, readString } from "../http/handler";
import type { Caller } from "../identity/service";
import { readInteger, readNullableInteger } from "../http/input";
import { actorIdOf, listPlayers } from "../identity/service";
import { requireInProgress } from "../live/guards";
import { liveResponse } from "../live/response";
import { loadSeats, saveSeats } from "./service";

const logTables = (
  deps: Deps,
  caller: Caller,
  championshipId: string,
  oldValue: unknown,
  newValue: unknown,
): void =>
  logChange(
    deps,
    actorIdOf(deps, caller),
    "Tables",
    championshipId,
    JSON.stringify(oldValue),
    JSON.stringify(newValue),
  );

const writeSeats = (
  deps: Deps,
  championshipId: string,
  transform: (seats: readonly TableAssignment[]) => readonly TableAssignment[],
  log: () => void,
): void => {
  deps.store.withLock(() => {
    saveSeats(deps, transform(loadSeats(deps, championshipId)));
    log();
  });
  invalidateHome(deps);
};

export const setTableCount = asSession<"setTableCount">(
  (deps, caller, payload) => {
    const tableCount = readInteger(payload, "tableCount");
    if (tableCount === null || tableCount < 0) {
      return fail("INVALID_INPUT", "tableCount must be an integer >= 0");
    }
    const guard = requireInProgress(
      deps,
      readString(payload, "championshipId"),
    );
    if (!guard.ok) return guard.response;
    const { championshipId } = guard.championship;
    deps.store.withLock(() => {
      saveSeats(
        deps,
        resizeTables(loadSeats(deps, championshipId), tableCount),
      );
      updateChampionship(deps, championshipId, { tableCount });
      logTables(
        deps,
        caller,
        championshipId,
        { tableCount: guard.championship.tableCount },
        { tableCount },
      );
    });
    invalidateHome(deps);
    return liveResponse(deps, championshipId);
  },
);

export const assignTables = asSession<"assignTables">(
  (deps, caller, payload) => {
    const mode = (payload as { mode?: unknown } | null)?.mode;
    if (mode !== "category" && mode !== "random") {
      return fail("INVALID_INPUT", "mode must be 'category' or 'random'");
    }
    const guard = requireInProgress(
      deps,
      readString(payload, "championshipId"),
    );
    if (!guard.ok) return guard.response;
    const { championshipId, tableCount } = guard.championship;
    const players = listPlayers(deps);
    const categoryOf = (playerId: string) =>
      players.find((p) => p.playerId === playerId)?.category ?? null;
    writeSeats(
      deps,
      championshipId,
      (seats) =>
        mode === "category"
          ? assignByCategory(seats, categoryOf, tableCount, deps.random)
          : assignRandomly(seats, tableCount, deps.random),
      () =>
        logTables(deps, caller, championshipId, null, {
          action: "assignTables",
          mode,
        }),
    );
    return liveResponse(deps, championshipId);
  },
);

export const emptyTables = asSession<"emptyTables">((deps, caller, payload) => {
  const guard = requireInProgress(deps, readString(payload, "championshipId"));
  if (!guard.ok) return guard.response;
  const { championshipId } = guard.championship;
  writeSeats(deps, championshipId, emptySeats, () =>
    logTables(deps, caller, championshipId, null, { action: "emptyTables" }),
  );
  return liveResponse(deps, championshipId);
});

export const movePlayer = asSession<"movePlayer">((deps, caller, payload) => {
  const playerId = readString(payload, "playerId");
  const tableNumber = readNullableInteger(payload, "tableNumber");
  if (playerId === null) return fail("INVALID_INPUT", "playerId is required");
  if (!tableNumber.ok)
    return fail("INVALID_INPUT", "tableNumber must be an integer or null");
  const guard = requireInProgress(deps, readString(payload, "championshipId"));
  if (!guard.ok) return guard.response;
  const { championshipId, tableCount } = guard.championship;
  const seats = loadSeats(deps, championshipId);
  const moved = moveSeat(seats, playerId, tableNumber.value, tableCount);
  if (!moved.ok) {
    return moved.error === "unknown_player"
      ? fail("NOT_FOUND", "The player is not registered in this championship")
      : fail("INVALID_INPUT", "tableNumber is out of range");
  }
  const previous =
    seats.find((seat) => seat.playerId === playerId)?.tableNumber ?? null;
  writeSeats(
    deps,
    championshipId,
    () => moved.value,
    () =>
      logTables(
        deps,
        caller,
        championshipId,
        { playerId, tableNumber: previous },
        { playerId, tableNumber: tableNumber.value },
      ),
  );
  return liveResponse(deps, championshipId);
});
