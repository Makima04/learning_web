// 真题列表深链：variant / year 与 papers 数组下标互查
import { isClickableSurface, lookupWord } from "@/lib/lookup";
import { getPapers } from "@/lib/words";
import type { Paper, PassageItem, PassageWord } from "@/types/words";

export type PaperVariant = "en1" | "en2";

export function normalizeVariant(v: string | undefined | null): PaperVariant {
  return v === "en2" ? "en2" : "en1";
}

/** 某 variant 下按年唯一的 paper 在 PAPERS 中的下标（同年取首次） */
export function findPaperIndex(variant: PaperVariant, year: number): number {
  const papers = getPapers();
  return papers.findIndex(
    (p) => (p.variant || "en1") === variant && p.year === year
  );
}

export function getPaperByVariantYear(
  variant: PaperVariant,
  year: number
): { paper: Paper; index: number } | null {
  const index = findPaperIndex(variant, year);
  if (index < 0) return null;
  return { paper: getPapers()[index], index };
}

export function papersListPath(variant: PaperVariant = "en1"): string {
  return `/papers/${variant}`;
}

export function papersYearPath(variant: PaperVariant, year: number): string {
  return `/papers/${variant}/${year}`;
}

export function papersReciteListPath(variant: PaperVariant = "en1"): string {
  return `/papers-recite/${variant}`;
}

export function papersReciteYearPath(variant: PaperVariant, year: number): string {
  return `/papers-recite/${variant}/${year}`;
}

/**
 * 从 PAPERS 下标回到记词页：有年份则进该年题型列表，否则回 variant 年列表。
 * paperIdx 非法时退回 fallbackVariant（默认英语一）总列表。
 */
export function papersRecitePathFromPaperIdx(
  paperIdx: number | null | undefined,
  fallbackVariant?: PaperVariant
): string {
  const fallback = normalizeVariant(fallbackVariant);
  if (paperIdx == null || paperIdx < 0) return papersReciteListPath(fallback);
  const papers = getPapers();
  const paper = papers[paperIdx];
  if (!paper) return papersReciteListPath(fallback);
  const variant = normalizeVariant(paper.variant);
  if (paper.year != null && Number.isFinite(paper.year)) {
    return papersReciteYearPath(variant, paper.year);
  }
  return papersReciteListPath(variant);
}

/** 该 variant 下去重年份列表（新→旧），带原始 index */
export function listYearsForVariant(variant: PaperVariant): {
  year: number;
  index: number;
  paper: Paper;
}[] {
  const papers = getPapers();
  const list = papers
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => (p.variant || "en1") === variant);
  const seen = new Map<number, number>();
  for (const { p, i } of list) {
    if (p.year != null && !seen.has(p.year)) seen.set(p.year, i);
  }
  return Array.from(seen.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, index]) => ({ year, index, paper: papers[index] }));
}

function withTerminal(text: string): string {
  const t = text.trim();
  if (!t) return "";
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

/** 未跑 ew_pipeline 重建 papers.js 时的兜底：直接从题干和选项中提取红宝书词 */
function extractWordsFromItems(items: PassageItem[]): PassageWord[] {
  const hits = new Map<number, PassageWord>();
  const sentences: string[] = [];
  for (const item of items) {
    const stem = withTerminal(item.stem || "");
    if (stem) sentences.push(stem);
    const opts = item.options || {};
    for (const key of Object.keys(opts).sort()) {
      const val = (opts[key] || "").trim();
      if (val) sentences.push(withTerminal(`${key}) ${val}`));
    }
  }
  for (const sent of sentences) {
    const tokens = sent.match(/[A-Za-z][A-Za-z\-']*/g);
    if (!tokens) continue;
    for (const tok of tokens) {
      if (tok.length <= 1 || !isClickableSurface(tok)) continue;
      const entry = lookupWord(tok);
      if (!entry) continue;
      const [idx, english, senses] = entry;
      const existing = hits.get(idx);
      if (!existing) {
        hits.set(idx, {
          idx,
          english,
          senses,
          count: 1,
          sentences: [sent],
        });
      } else {
        existing.count += 1;
        if (existing.sentences.length < 5 && !existing.sentences.includes(sent)) {
          existing.sentences.push(sent);
        }
      }
    }
  }
  return Array.from(hits.values());
}

/**
 * 汇总某语种全部年份「阅读 A（reading_a）」题干与选项命中的词汇：
 * - 优先读取 ew_pipeline 预生成的 itemWords；若旧版 papers.js 尚未含该字段，自动从 items 兜底提取；
 * - 按词 idx 去重合并，累加出现频次 count；
 * - 合并去重最多 5 条题干/选项例句（优先较近年份）；
 * - 按总出现频次降序排序（高频题目词先背）。
 */
export function collectReadingItemWords(variant: PaperVariant): {
  words: PassageWord[];
  yearCount: number;
  itemCount: number;
} {
  const years = listYearsForVariant(variant);
  const merged = new Map<number, PassageWord>();
  let yearCount = 0;
  let itemCount = 0;

  for (const { paper } of years) {
    let yearHasItems = false;
    for (const sec of paper.sections || []) {
      if (sec.type !== "reading_a") continue;
      for (const psg of sec.passages || []) {
        const list =
          psg.itemWords !== undefined
            ? psg.itemWords
            : psg.items?.length
              ? extractWordsFromItems(psg.items)
              : [];
        if (list.length > 0) yearHasItems = true;
        itemCount += psg.itemCount ?? psg.items?.length ?? 0;
        for (const w of list) {
          const existing = merged.get(w.idx);
          if (!existing) {
            const sentences: string[] = [];
            for (const s of w.sentences || []) {
              const t = s?.trim();
              if (t && !sentences.includes(t) && sentences.length < 5) {
                sentences.push(t);
              }
            }
            merged.set(w.idx, {
              ...w,
              count: w.count || 1,
              sentences,
            });
          } else {
            existing.count += w.count || 1;
            if (existing.sentences.length < 5) {
              for (const s of w.sentences || []) {
                const t = s?.trim();
                if (t && !existing.sentences.includes(t)) {
                  existing.sentences.push(t);
                  if (existing.sentences.length >= 5) break;
                }
              }
            }
          }
        }
      }
    }
    if (yearHasItems) yearCount++;
  }

  const words = Array.from(merged.values()).sort(
    (a, b) => b.count - a.count || a.idx - b.idx
  );
  return { words, yearCount, itemCount };
}
