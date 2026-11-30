import { describe, expect, it } from "vitest";
import {
  CS408_CARD_BOOKS,
  CS408_CARD_DECKS,
  collectCs408BookMeta,
  cs408CardItemId,
  findCs408CardDeck,
} from "./cs408Cards";

describe("cs408Cards 数据完整性", () => {
  it("100% 覆盖全部四科 26 章且所有章节 ID 与考点 ID 均与 CS408_BOOKS 对齐", () => {
    const { chapters, kps } = collectCs408BookMeta();
    const booksCovered = new Set(CS408_CARD_DECKS.map((d) => d.bookId));
    for (const book of CS408_CARD_BOOKS) {
      expect(booksCovered.has(book.id)).toBe(true);
    }

    const chaptersCovered = new Set(CS408_CARD_DECKS.map((d) => d.chapterId));
    for (const chapterId of chapters) {
      expect(chaptersCovered.has(chapterId), `缺少章节卡片: ${chapterId}`).toBe(true);
    }
    expect(chaptersCovered.size).toBe(chapters.size);

    const deckIds = new Set<string>();
    const itemIds = new Set<string>();

    for (const deck of CS408_CARD_DECKS) {
      expect(deckIds.has(deck.id)).toBe(false);
      deckIds.add(deck.id);
      expect(findCs408CardDeck(deck.id)?.id).toBe(deck.id);
      expect(chapters.has(deck.chapterId)).toBe(true);
      expect(deck.cards.length).toBeGreaterThan(0);

      for (const card of deck.cards) {
        const itemId = cs408CardItemId(deck.id, card.id);
        expect(itemIds.has(itemId)).toBe(false);
        itemIds.add(itemId);
        expect(kps.has(card.kpId), `无效考点 ID: ${card.kpId} (${deck.id}/${card.id})`).toBe(true);
        expect(card.tags.length).toBeGreaterThan(0);
        expect(card.question.trim().length).toBeGreaterThan(0);
        expect(card.trap.trim().length).toBeGreaterThan(0);
        const hasStructuredAnswer =
          Boolean(card.steps?.length) || Boolean(card.table?.rows.length) || Boolean(card.points?.length);
        expect(hasStructuredAnswer).toBe(true);
      }
    }
  });
});
