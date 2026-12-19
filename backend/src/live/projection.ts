import type {
  LiveChampionship,
  LiveNextRace,
  PublicChampionship,
} from "@shared/api/contract";
import { pointsForPosition } from "@shared/domain/points";
import { isRaceFinished, nextRace } from "@shared/domain/races";
import { computeStandings } from "@shared/domain/standings";
import {
  displayName,
  type Championship,
  type ChampionshipDate,
  type Player,
  type PointsRow,
  type RaceResult,
  type TableAssignment,
} from "@shared/domain/types";
import { toPublicPlayer } from "../privacy/projections";
import { seatRegistered } from "../seating/rules";

export type LiveInput = {
  readonly championship: Championship;
  readonly publicChampionship: PublicChampionship;
  readonly dates: readonly ChampionshipDate[];
  readonly allPlayers: readonly Player[];
  readonly registeredPlayers: readonly Player[];
  readonly assignments: readonly TableAssignment[];
  readonly results: readonly RaceResult[];
  readonly pointsTable: readonly PointsRow[];
  readonly today: string;
};

const range = (count: number): readonly number[] =>
  Array.from({ length: Math.max(0, count) }, (_, i) => i + 1);

type Standing = LiveChampionship["standings"][number];

// Registered players with no result yet rank after everyone with results, tied among themselves.
export const withUnrankedPlayers = (
  standings: readonly Standing[],
  registeredPlayers: readonly Player[],
): readonly Standing[] => {
  const ranked = new Set(standings.map((s) => s.player.playerId));
  const rank = standings.length + 1;
  return [
    ...standings,
    ...registeredPlayers
      .filter((p) => !ranked.has(p.playerId))
      .map((p) => ({ player: toPublicPlayer(p), totalPoints: 0, rank })),
  ];
};

const byRaceTablePosition = (a: RaceResult, b: RaceResult): number =>
  a.raceNumber - b.raceNumber ||
  a.tableNumber - b.tableNumber ||
  a.position - b.position;

export const buildLiveChampionship = (input: LiveInput): LiveChampionship => {
  const {
    championship,
    publicChampionship,
    allPlayers,
    registeredPlayers,
    results,
    pointsTable,
  } = input;
  const seats = seatRegistered(
    championship.championshipId,
    registeredPlayers.map((p) => p.playerId),
    input.assignments,
  );
  const playerOf = (playerId: string) =>
    allPlayers.find((p) => p.playerId === playerId);
  const seatedAt = (tableNumber: number | null) =>
    registeredPlayers
      .filter(
        (p) =>
          seats.find((s) => s.playerId === p.playerId)?.tableNumber ===
          tableNumber,
      )
      .map(toPublicPlayer);
  const upcoming = nextRace(
    championship,
    seats,
    results,
    input.dates,
    input.today,
  );
  const next: LiveNextRace | null =
    upcoming === null
      ? null
      : {
          raceNumber: upcoming.raceNumber,
          date:
            publicChampionship.dates.find(
              (d) => d.dateId === upcoming.date?.dateId,
            ) ?? null,
        };

  return {
    ...publicChampionship,
    raceCount: championship.raceCount,
    tableCount: championship.tableCount,
    tables: range(championship.tableCount).map((tableNumber) => ({
      tableNumber,
      players: seatedAt(tableNumber),
    })),
    bench: seatedAt(null),
    races: range(championship.raceCount).map((raceNumber) => ({
      raceNumber,
      finished: isRaceFinished(raceNumber, seats, results),
    })),
    results: [...results].sort(byRaceTablePosition).map((result) => {
      const author = playerOf(result.updatedBy);
      return {
        raceNumber: result.raceNumber,
        playerId: result.playerId,
        tableNumber: result.tableNumber,
        position: result.position,
        points: pointsForPosition(result.position, pointsTable),
        updatedBy:
          author === undefined ? result.updatedBy : displayName(author),
        updatedAt: result.updatedAt,
      };
    }),
    standings: withUnrankedPlayers(
      computeStandings(results, pointsTable).flatMap((standing) => {
        const player = playerOf(standing.playerId);
        return player === undefined
          ? []
          : [
              {
                player: toPublicPlayer(player),
                totalPoints: standing.totalPoints,
                rank: standing.rank,
              },
            ];
      }),
      registeredPlayers,
    ),
    nextRace: next,
  };
};
