import { describe, expect, it } from "vitest";
import { addStickers, dropStickers } from "./stickers";

// Gamified phonics: each word a child gets right joins their sticker book once.
describe("sticker book", () => {
  it("adds only words a player does not have yet and keeps players apart", () => {
    const first = addStickers({}, "maya", ["cat", "dog", "cat"]);
    expect(first.fresh).toEqual(["cat", "dog"]);
    const second = addStickers(first.book, "maya", ["dog", "sun"]);
    expect(second.fresh).toEqual(["sun"]);
    expect(second.book.maya).toEqual(["cat", "dog", "sun"]);
    const other = addStickers(second.book, "leo", ["dog"]);
    expect(other.fresh).toEqual(["dog"]);
    expect(dropStickers(other.book, "maya")).toEqual({ leo: ["dog"] });
  });
});
