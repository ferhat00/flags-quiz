import { describe, expect, it } from "vitest";
import { placeScore, type ScoreRow } from "./leaderboard";

describe("placeScore", () => {
  it("keeps ten scores and prefers the newer round when scores tie", () => {
    const rows: ScoreRow[] = Array.from({ length: 10 }, (_, index) => ({
      id: `round-${index + 1}`,
      name: "Maya",
      animalId: "fox",
      level: "easy",
      score: index + 1,
      at: `2026-01-${String(index + 1).padStart(2, "0")}T12:00:00.000Z`,
    }));
    const placed = placeScore(rows, {
      id: "round-new",
      name: "Leo",
      animalId: "panda",
      level: "easy",
      score: 1,
      at: "2026-02-01T12:00:00.000Z",
    });
    expect(placed).toHaveLength(10);
    expect(placed.map((row) => row.id)).not.toContain("round-1");
    expect(placed.find((row) => row.score === 1)?.id).toBe("round-new");
    expect(placed[0].score).toBe(10);
  });
});
