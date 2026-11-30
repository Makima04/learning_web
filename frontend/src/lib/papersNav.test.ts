import { afterEach, describe, expect, it } from "vitest";
import {
  collectReadingItemWords,
  normalizeVariant,
  papersListPath,
  papersReciteListPath,
  papersRecitePathFromPaperIdx,
  papersReciteYearPath,
  papersYearPath,
} from "./papersNav";
import type { Paper, WordEntry } from "@/types/words";

describe("papersNav paths", () => {
  afterEach(() => {
    delete (globalThis as { window?: { PAPERS?: Paper[]; WORDS?: WordEntry[] } }).window;
  });

  it("normalizes variant", () => {
    expect(normalizeVariant("en2")).toBe("en2");
    expect(normalizeVariant("en1")).toBe("en1");
    expect(normalizeVariant("x")).toBe("en1");
  });

  it("builds list and year paths", () => {
    expect(papersListPath("en1")).toBe("/papers/en1");
    expect(papersYearPath("en2", 2006)).toBe("/papers/en2/2006");
    expect(papersReciteListPath("en1")).toBe("/papers-recite/en1");
    expect(papersReciteYearPath("en1", 2010)).toBe("/papers-recite/en1/2010");
  });

  it("papersRecitePathFromPaperIdx falls back without papers data", () => {
    expect(papersRecitePathFromPaperIdx(null)).toBe("/papers-recite/en1");
    expect(papersRecitePathFromPaperIdx(-1)).toBe("/papers-recite/en1");
    expect(papersRecitePathFromPaperIdx(-1, "en2")).toBe("/papers-recite/en2");
    expect(papersRecitePathFromPaperIdx(99999)).toBe("/papers-recite/en1");
  });

  it("collectReadingItemWords merges across years, sorts by count desc, and caps sentences", () => {
    const papers: Paper[] = [
      {
        year: 2024,
        variant: "en1",
        sections: [
          {
            type: "reading_a",
            title: "Reading A",
            passages: [
              {
                label: "Text 1",
                body: "",
                words: [],
                itemCount: 5,
                itemWords: [
                  {
                    idx: 10,
                    english: "indicate",
                    senses: [["v.", "表明"]],
                    count: 2,
                    sentences: ["S1", "S2", "S3"],
                  },
                  {
                    idx: 20,
                    english: "undermine",
                    senses: [["v.", "削弱"]],
                    count: 1,
                    sentences: ["U1"],
                  },
                ],
              },
            ],
          },
          {
            type: "use_of_english",
            title: "Cloze",
            passages: [
              {
                label: "完形填空",
                body: "",
                words: [],
                itemCount: 20,
                itemWords: [
                  {
                    idx: 99,
                    english: "ignore",
                    senses: [["v.", "忽略"]],
                    count: 10,
                    sentences: ["Cloze"],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        year: 2023,
        variant: "en1",
        sections: [
          {
            type: "reading_a",
            title: "Reading A",
            passages: [
              {
                label: "Text 1",
                body: "",
                words: [],
                itemCount: 5,
                itemWords: [
                  {
                    idx: 10,
                    english: "indicate",
                    senses: [["v.", "表明"]],
                    count: 3,
                    sentences: ["S3", "S4", "S5", "S6"],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        year: 2024,
        variant: "en2",
        sections: [
          {
            type: "reading_a",
            title: "Reading A",
            passages: [
              {
                label: "Text 1",
                body: "",
                words: [],
                itemCount: 5,
                itemWords: [
                  {
                    idx: 30,
                    english: "other",
                    senses: [["adj.", "其他"]],
                    count: 4,
                    sentences: ["EN2"],
                  },
                ],
              },
            ],
          },
        ],
      },
    ];
    (globalThis as { window?: { PAPERS?: Paper[] } }).window = { PAPERS: papers };

    const res = collectReadingItemWords("en1");
    expect(res.yearCount).toBe(2);
    expect(res.itemCount).toBe(10);
    expect(res.words.map((w) => [w.idx, w.count])).toEqual([
      [10, 5],
      [20, 1],
    ]);
    expect(res.words[0].sentences).toEqual(["S1", "S2", "S3", "S4", "S5"]);
  });

  it("falls back to extracting from items when itemWords is absent", () => {
    const papers: Paper[] = [
      {
        year: 2024,
        variant: "en1",
        sections: [
          {
            type: "reading_a",
            title: "Reading A",
            passages: [
              {
                label: "Text 1",
                body: "The glacier melted.",
                words: [],
                itemCount: 1,
                items: [
                  {
                    n: 21,
                    stem: "The author indicates that",
                    options: {
                      A: "policies undermine trust",
                      B: "trust indicates stability",
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
    ];
    (globalThis as { window?: { PAPERS?: Paper[]; WORDS?: WordEntry[] } }).window = {
      PAPERS: papers,
      WORDS: [
        [10, "indicate", [["v.", "表明"]]],
        [20, "undermine", [["v.", "削弱"]]],
        [30, "glacier", [["n.", "冰川"]]],
      ],
    };

    const res = collectReadingItemWords("en1");
    expect(res.yearCount).toBe(1);
    expect(res.itemCount).toBe(1);
    expect(res.words.map((w) => [w.idx, w.count])).toEqual([
      [10, 2],
      [20, 1],
    ]);
    expect(res.words[0].sentences).toEqual([
      "The author indicates that.",
      "B) trust indicates stability.",
    ]);
  });
});
