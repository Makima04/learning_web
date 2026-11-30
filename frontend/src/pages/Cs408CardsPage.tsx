import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import katex from "katex";
import "katex/dist/katex.min.css";
import { parseExplanationSegments } from "@/components/FormattedExplanation";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  FolderOpen,
  Layers,
  Scissors,
  Sparkles,
} from "lucide-react";
import { HandoutDirectorySearch, handoutDirectoryStyles, handoutFilterClass } from "@/components/handoutDirectory";
import { Button } from "@/components/ui/button";
import {
  CS408_CARD_BOOKS,
  CS408_CARD_DECKS,
  CS408_CARD_KIND_META,
  cs408CardItemId,
  findCs408CardDeck,
  type Cs408CardBookId,
  type Cs408CardDeck,
  type Cs408CardKind,
  type Cs408KnowledgeCard,
} from "@/data/kg/cs408Cards";
import { syncAccountData } from "@/lib/accountSync";
import type { MarkLevel, UserItemMark } from "@/lib/kg/types";
import { cn } from "@/lib/utils";
import { useKgProgress } from "@/stores/kgProgress";
import "@/styles/mathHandout.css";

const ROOT = "/cs408-cards";

const KIND_FILTERS: ReadonlyArray<{ id: "all" | Cs408CardKind; label: string }> = [
  { id: "all", label: "全部卡型" },
  { id: "flow", label: "流程卡" },
  { id: "diff", label: "对比卡" },
  { id: "trap", label: "挖坑卡" },
];

const BOOK_TONE: Record<Cs408CardBookId, string> = {
  os: "bg-app-purple",
  co: "bg-app-blue",
  ds: "bg-app-teal",
  cn: "bg-app-orange",
};

function bookNameOf(bookId: Cs408CardBookId): string {
  return CS408_CARD_BOOKS.find((b) => b.id === bookId)?.name ?? bookId;
}

function useCardMarks(): Map<string, UserItemMark> {
  const itemMarks = useKgProgress((s) => s.itemMarks);
  return useMemo(() => {
    const map = new Map<string, UserItemMark>();
    for (const m of itemMarks) {
      if (m.itemId.startsWith("cs408card:")) {
        map.set(m.itemId, m);
      }
    }
    return map;
  }, [itemMarks]);
}

function cardMatchesKind(card: Cs408KnowledgeCard, kind: "all" | Cs408CardKind): boolean {
  return kind === "all" || card.kind === kind;
}

/** 复用项目内置的 KaTeX 行内公式解析，将 $...$、次方、分数渲染为排版公式 */
function CardRichText({ text }: { text: string }) {
  const nodes = useMemo(() => {
    return parseExplanationSegments(text).map((seg, idx) => {
      if (seg.type === "text") return { key: idx, text: seg.value };
      const html = katex.renderToString(seg.tex, {
        displayMode: Boolean(seg.display),
        throwOnError: false,
        trust: false,
        strict: "ignore",
      });
      return { key: idx, html };
    });
  }, [text]);

  return (
    <span className="[&_.katex]:text-[1.02em]">
      {nodes.map((node) =>
        "html" in node ? (
          <span
            key={node.key}
            className="mx-[0.06em] inline-block align-baseline"
            dangerouslySetInnerHTML={{ __html: node.html! }}
          />
        ) : (
          <span key={node.key}>{node.text}</span>
        )
      )}
    </span>
  );
}

export function Cs408CardsPage() {
  const { deckId } = useParams<{ deckId?: string }>();
  const marks = useCardMarks();

  useEffect(() => {
    void syncAccountData().catch((err) => console.warn("408知识卡片进度同步失败", err));
  }, [deckId]);

  const deck = findCs408CardDeck(deckId);
  if (deckId && !deck) {
    return (
      <div className="mh-reader space-y-3 p-8">
        <p className="text-sm">找不到对应的 408 知识卡组。</p>
        <Link to={ROOT} className="text-sm font-bold text-primary hover:underline">
          ← 返回 408 知识卡片目录
        </Link>
      </div>
    );
  }

  if (deck) {
    return (
      <div className="mh-reader rounded-xl">
        <DeckStudyView key={deck.id} deck={deck} marks={marks} />
      </div>
    );
  }

  return <CardsDirectory marks={marks} />;
}

function CardsDirectory({ marks }: { marks: Map<string, UserItemMark> }) {
  const [search, setSearch] = useSearchParams();
  const [query, setQuery] = useState("");
  const [showRetired, setShowRetired] = useState(false);
  const unretireItem = useKgProgress((s) => s.unretireItem);

  const selectedBook = (search.get("book") ?? "all") as "all" | Cs408CardBookId;
  const selectedKind = (search.get("kind") ?? "all") as "all" | Cs408CardKind;

  function setFilter(next: { book?: "all" | Cs408CardBookId; kind?: "all" | Cs408CardKind }) {
    const params = new URLSearchParams(search);
    const b = next.book ?? selectedBook;
    const k = next.kind ?? selectedKind;
    if (b === "all") params.delete("book");
    else params.set("book", b);
    if (k === "all") params.delete("kind");
    else params.set("kind", k);
    setSearch(params, { replace: true, state: { preserveScroll: true } });
  }

  const stats = useMemo(() => {
    let total = 0;
    let passed = 0;
    let weak = 0;
    const retired: Array<{ itemId: string; deck: Cs408CardDeck; card: Cs408KnowledgeCard; retiredAt: number }> = [];
    for (const deck of CS408_CARD_DECKS) {
      for (const card of deck.cards) {
        total += 1;
        const itemId = cs408CardItemId(deck.id, card.id);
        const rec = marks.get(itemId);
        if (rec?.mark === "pass") passed += 1;
        else if (rec?.mark === "fuzzy" || rec?.mark === "fail") weak += 1;
        if (rec?.retired) {
          retired.push({ itemId, deck, card, retiredAt: rec.retiredAt ?? rec.ts });
        }
      }
    }
    retired.sort((a, b) => b.retiredAt - a.retiredAt);
    return { total, passed, weak, retired };
  }, [marks]);

  const term = query.trim().toLowerCase();

  // 按「科目 → 章节」组织展示，确保分科目、分章节一目了然
  const subjectGroups = useMemo(() => {
    const books =
      selectedBook === "all"
        ? CS408_CARD_BOOKS
        : CS408_CARD_BOOKS.filter((b) => b.id === selectedBook);

    return books
      .map((book) => {
        const decksInBook = CS408_CARD_DECKS.filter((d) => d.bookId === book.id)
          .map((deck) => {
            const matchedCards = deck.cards.filter((card) => {
              if (!cardMatchesKind(card, selectedKind)) return false;
              if (!term) return true;
              return [
                book.name,
                deck.chapterName,
                deck.title,
                deck.subtitle,
                card.title,
                card.question,
                ...card.tags,
              ].some((text) => text.toLowerCase().includes(term));
            });
            return { deck, matchedCards };
          })
          .filter((entry) => entry.matchedCards.length > 0)
          .sort((a, b) => a.deck.chapterOrder - b.deck.chapterOrder);

        // 按章节聚合
        const chapterMap = new Map<
          string,
          { chapterId: string; chapterName: string; chapterOrder: number; entries: typeof decksInBook }
        >();
        for (const entry of decksInBook) {
          const existing = chapterMap.get(entry.deck.chapterId);
          if (existing) {
            existing.entries.push(entry);
          } else {
            chapterMap.set(entry.deck.chapterId, {
              chapterId: entry.deck.chapterId,
              chapterName: entry.deck.chapterName,
              chapterOrder: entry.deck.chapterOrder,
              entries: [entry],
            });
          }
        }
        const chapters = [...chapterMap.values()].sort((a, b) => a.chapterOrder - b.chapterOrder);
        return { book, chapters };
      })
      .filter((group) => group.chapters.length > 0);
  }, [selectedBook, selectedKind, term]);

  const cardBox = handoutDirectoryStyles.stat;
  const statLabel = "flex items-center gap-1 text-xs font-semibold text-muted-foreground";
  const statValue = "mt-0.5 text-lg font-extrabold";
  const statSub = "text-xs font-semibold text-muted-foreground";

  return (
    <section className={handoutDirectoryStyles.page}>
      <div className={cn(handoutDirectoryStyles.header, "space-y-5")}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className={handoutDirectoryStyles.title}>408知识卡片</h1>
            <p className="mt-1 text-xs font-semibold text-muted-foreground">
              09–26 历年真题母考点统一整理 · 分科目、分章节 · 流程卡 / 对比卡 / 挖坑卡
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="text-xs">
            <Link to="/cs408-handouts">
              去 408 手稿刷真题 <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <dl className={handoutDirectoryStyles.stats}>
          <div className={cardBox}>
            <dt className={statLabel}>
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              卡片总量
            </dt>
            <dd className={statValue}>
              {stats.total} <span className={statSub}>张 · {CS408_CARD_DECKS.length} 主题簇</span>
            </dd>
          </div>
          <div className={cardBox}>
            <dt className={statLabel}>已掌握</dt>
            <dd className={cn(statValue, "text-primary")}>
              {stats.passed} <span className={statSub}>/ {stats.total}</span>
            </dd>
          </div>
          <div className={cn(cardBox, stats.weak > 0 && "bg-app-orange/10")}>
            <dt className={statLabel}>模糊 / 不会</dt>
            <dd className={cn(statValue, stats.weak > 0 && "text-app-orange")}>
              {stats.weak} <span className={statSub}>张待巩固</span>
            </dd>
          </div>
          <div className={cardBox}>
            <dt className={statLabel}>
              <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
              已斩卡片
            </dt>
            <dd className="flex flex-wrap items-baseline gap-x-2">
              <span className={statValue}>{stats.retired.length} 张</span>
              {stats.retired.length > 0 && (
                <button
                  type="button"
                  aria-expanded={showRetired}
                  onClick={() => setShowRetired((v) => !v)}
                  className="rounded text-xs font-bold text-primary hover:underline"
                >
                  {showRetired ? "收起" : "管理"}
                </button>
              )}
            </dd>
          </div>
        </dl>

        {showRetired && stats.retired.length > 0 && (
          <div className="rounded-2xl border border-border bg-secondary/35 px-3.5 py-2.5">
            <ul className="max-h-56 divide-y divide-border overflow-y-auto">
              {stats.retired.map(({ itemId, deck, card }) => (
                <li key={itemId} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <Link
                    to={`${ROOT}/${deck.id}?card=${card.id}`}
                    className="font-semibold hover:text-primary hover:underline"
                  >
                    {bookNameOf(deck.bookId)} · {deck.chapterName} · {card.title}
                  </Link>
                  <Button type="button" variant="outline" size="sm" onClick={() => unretireItem(itemId)}>
                    移回刷卡
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 科目筛选 + 卡型筛选 + 搜索 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap gap-1.5 sm:gap-2" aria-label="408知识卡片科目">
          <button
            type="button"
            aria-pressed={selectedBook === "all"}
            onClick={() => setFilter({ book: "all" })}
            className={handoutFilterClass(selectedBook === "all")}
          >
            全部科目
          </button>
          {CS408_CARD_BOOKS.map((book) => {
            const count = CS408_CARD_DECKS.filter((d) => d.bookId === book.id).reduce(
              (sum, d) => sum + d.cards.length,
              0
            );
            return (
              <button
                key={book.id}
                type="button"
                aria-pressed={selectedBook === book.id}
                onClick={() => setFilter({ book: book.id })}
                className={handoutFilterClass(selectedBook === book.id)}
              >
                {book.name}
                <span className="ml-1 text-[11px] opacity-75">{count}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="卡型筛选">
            {KIND_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={selectedKind === item.id}
                onClick={() => setFilter({ kind: item.id })}
                className={handoutFilterClass(selectedKind === item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <HandoutDirectorySearch
            value={query}
            onChange={setQuery}
            placeholder="搜索章节、考点或关键词"
            className="min-w-0 flex-1 sm:flex-none"
          />
        </div>
      </div>

      {/* 分科目 → 分章节展示 */}
      <div className="space-y-8">
        {subjectGroups.map(({ book, chapters }) => (
          <section key={book.id} className="space-y-4" aria-label={book.name}>
            <div className={handoutDirectoryStyles.sectionHeading}>
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className={cn("h-5 w-1.5 rounded-full", BOOK_TONE[book.id])} />
                <h2 className={handoutDirectoryStyles.sectionTitle}>{book.name}</h2>
              </div>
              <span className="text-xs font-semibold text-muted-foreground">
                {chapters.length} 章 ·{" "}
                {chapters.reduce((sum, ch) => sum + ch.entries.reduce((s, e) => s + e.matchedCards.length, 0), 0)} 张卡
              </span>
            </div>

            <div className="space-y-4">
              {chapters.map((chapter) => (
                <div key={chapter.chapterId} className="space-y-2.5">
                  <h3 className="flex items-center gap-2 px-1 text-xs font-extrabold tracking-wide text-muted-foreground">
                    <FolderOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>{chapter.chapterName}</span>
                  </h3>

                  <div className="grid gap-3.5 md:grid-cols-2">
                    {chapter.entries.map(({ deck, matchedCards }) => {
                      const passedCount = deck.cards.filter(
                        (c) => marks.get(cs408CardItemId(deck.id, c.id))?.mark === "pass"
                      ).length;
                      const percent = deck.cards.length ? Math.round((passedCount / deck.cards.length) * 100) : 0;
                      const kindCounts = {
                        flow: matchedCards.filter((c) => c.kind === "flow").length,
                        diff: matchedCards.filter((c) => c.kind === "diff").length,
                        trap: matchedCards.filter((c) => c.kind === "trap").length,
                      };
                      const href =
                        selectedKind === "all"
                          ? `${ROOT}/${deck.id}`
                          : `${ROOT}/${deck.id}?kind=${selectedKind}`;

                      return (
                        <article
                          key={deck.id}
                          className={cn(
                            handoutDirectoryStyles.card,
                            "group flex min-w-0 flex-col border-border/80 hover:border-primary/60"
                          )}
                        >
                          <Link to={href} className="block flex-1 rounded-2xl p-4">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-base font-extrabold leading-snug group-hover:text-primary">
                                {deck.title}
                              </h4>
                              <ChevronRight
                                aria-hidden="true"
                                className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                              />
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{deck.subtitle}</p>

                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                              <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
                                {deck.years}
                              </span>
                              {(["flow", "diff", "trap"] as const).map((k) =>
                                kindCounts[k] > 0 ? (
                                  <span
                                    key={k}
                                    className={cn(
                                      "rounded-full border px-2 py-0.5 text-[11px] font-bold",
                                      CS408_CARD_KIND_META[k].tone
                                    )}
                                  >
                                    {CS408_CARD_KIND_META[k].label} {kindCounts[k]}
                                  </span>
                                ) : null
                              )}
                            </div>

                            <div className="mt-3.5 space-y-1">
                              <div className="flex justify-between gap-2 text-xs font-semibold text-muted-foreground">
                                <span>
                                  已掌握 {passedCount}/{deck.cards.length}
                                </span>
                                <span>{percent}%</span>
                              </div>
                              <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-secondary">
                                <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
                              </div>
                            </div>
                          </Link>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        {subjectGroups.length === 0 && (
          <p role="status" className="py-6 text-sm text-muted-foreground">
            没有匹配的知识卡片，换个筛选条件或关键词试试。
          </p>
        )}
      </div>
    </section>
  );
}

function DeckStudyView({ deck, marks }: { deck: Cs408CardDeck; marks: Map<string, UserItemMark> }) {
  const [search, setSearch] = useSearchParams();
  const [hideRetired, setHideRetired] = useState(false);
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [autoReveal, setAutoReveal] = useState(false);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const stageRef = useRef<HTMLElement>(null);

  const kindParam = search.get("kind");
  const activeKind: "all" | Cs408CardKind =
    kindParam === "flow" || kindParam === "diff" || kindParam === "trap" ? kindParam : "all";

  const visibleCards = useMemo(() => {
    return deck.cards.filter((card) => {
      if (!cardMatchesKind(card, activeKind)) return false;
      const rec = marks.get(cs408CardItemId(deck.id, card.id));
      if (hideRetired && rec?.retired) return false;
      if (onlyUnmastered && rec?.mark === "pass") return false;
      return true;
    });
  }, [deck, activeKind, hideRetired, onlyUnmastered, marks]);

  const requestedCardId = search.get("card");
  const currentIndex = Math.max(
    0,
    visibleCards.findIndex((c) => c.id === requestedCardId)
  );
  const currentCard = visibleCards[currentIndex];
  const currentItemId = currentCard ? cs408CardItemId(deck.id, currentCard.id) : "";
  const currentMark = currentItemId ? marks.get(currentItemId) : undefined;
  const isRevealed = currentCard ? (revealedMap[currentCard.id] ?? autoReveal) : false;

  const retiredCount = deck.cards.filter((c) => marks.get(cs408CardItemId(deck.id, c.id))?.retired).length;
  const passedCount = deck.cards.filter((c) => marks.get(cs408CardItemId(deck.id, c.id))?.mark === "pass").length;

  // 同科目下一卡组，方便连刷
  const siblingDecks = useMemo(
    () =>
      CS408_CARD_DECKS.filter((d) => d.bookId === deck.bookId).sort(
        (a, b) => a.chapterOrder - b.chapterOrder
      ),
    [deck.bookId]
  );
  const nextDeck = siblingDecks[siblingDecks.findIndex((d) => d.id === deck.id) + 1];

  function openCard(cardId: string) {
    const params = new URLSearchParams(search);
    params.set("card", cardId);
    setSearch(params, { replace: true, state: { preserveScroll: true } });
    window.requestAnimationFrame(() => {
      stageRef.current?.focus({ preventScroll: true });
    });
  }

  function toggleReveal() {
    if (!currentCard) return;
    setRevealedMap((prev) => ({ ...prev, [currentCard.id]: !(prev[currentCard.id] ?? autoReveal) }));
  }

  function applyMark(mark: Exclude<MarkLevel, "skip">) {
    if (!currentCard) return;
    useKgProgress.getState().markItem({
      itemId: cs408CardItemId(deck.id, currentCard.id),
      mark,
      primaryKpId: currentCard.kpId,
    });
  }

  function toggleRetire() {
    if (!currentCard) return;
    const itemId = cs408CardItemId(deck.id, currentCard.id);
    const kg = useKgProgress.getState();
    if (marks.get(itemId)?.retired) {
      kg.unretireItem(itemId);
    } else {
      kg.retireItem({ itemId, primaryKpId: currentCard.kpId });
      if (hideRetired && visibleCards.length > 1) {
        const next = visibleCards[currentIndex + 1] ?? visibleCards[currentIndex - 1];
        if (next) openCard(next.id);
      }
    }
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.defaultPrevented || event.isComposing) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select"))) {
        return;
      }
      if (event.code === "Space" && currentCard && !(target instanceof HTMLElement && target.closest("button, a"))) {
        event.preventDefault();
        toggleReveal();
      } else if (event.key === "ArrowLeft" && currentIndex > 0) {
        event.preventDefault();
        openCard(visibleCards[currentIndex - 1].id);
      } else if (event.key === "ArrowRight" && currentIndex < visibleCards.length - 1) {
        event.preventDefault();
        openCard(visibleCards[currentIndex + 1].id);
      } else if (currentCard && !event.repeat) {
        const retired = Boolean(currentMark?.retired);
        if (event.key === "1" && !retired) {
          event.preventDefault();
          applyMark("pass");
        } else if (event.key === "2" && !retired) {
          event.preventDefault();
          applyMark("fuzzy");
        } else if (event.key === "3" && !retired) {
          event.preventDefault();
          applyMark("fail");
        } else if (event.key === "4") {
          event.preventDefault();
          toggleRetire();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const directoryHref = `${ROOT}?book=${deck.bookId}`;

  return (
    <div className="mh-layout">
      <aside className="mh-toc">
        <Link to={directoryHref} className="mh-toc-back">
          ← 返回{bookNameOf(deck.bookId)}卡片
        </Link>
        <p className="mh-toc-title">{deck.title}</p>
        <p className="mh-toc-meta">
          {deck.chapterName} · 已会 {passedCount}/{deck.cards.length}
        </p>

        <div className="mh-toc-label mt-3">本组卡片</div>
        <nav className="mh-scene-nav" aria-label="本组知识卡片列表">
          {deck.cards.map((card, idx) => {
            const rec = marks.get(cs408CardItemId(deck.id, card.id));
            const active = currentCard?.id === card.id;
            const kindMeta = CS408_CARD_KIND_META[card.kind];
            return (
              <button
                key={card.id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => openCard(card.id)}
                className={cn("mh-scene-item", active && "is-active")}
              >
                <span className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-xs font-bold">
                    {idx + 1}. {card.title}
                  </span>
                  <span className="mt-0.5 inline-block text-[10px] opacity-75">{kindMeta.label}</span>
                </span>
                <span
                  className={cn(
                    "mh-scene-prog shrink-0",
                    rec?.retired || rec?.mark === "pass" ? "is-done" : ""
                  )}
                >
                  {rec?.retired ? (
                    <Scissors className="h-3.5 w-3.5" aria-label="已斩掉" />
                  ) : rec?.mark === "pass" ? (
                    <Check className="h-4 w-4" aria-label="已会" />
                  ) : rec?.mark === "fuzzy" ? (
                    "模糊"
                  ) : rec?.mark === "fail" ? (
                    "不会"
                  ) : (
                    "—"
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mh-toc-group space-y-2">
          <button
            type="button"
            className="mh-btn w-full justify-center"
            aria-pressed={autoReveal}
            onClick={() => {
              setAutoReveal((v) => !v);
              setRevealedMap({});
            }}
          >
            {autoReveal ? "默认先隐藏答案" : "默认展开答案"} <kbd className="mh-kbd">Space</kbd>
          </button>
          <button
            type="button"
            className="mh-btn mh-btn-subtle w-full justify-center"
            aria-pressed={onlyUnmastered}
            onClick={() => setOnlyUnmastered((v) => !v)}
          >
            {onlyUnmastered ? "显示全部卡片" : "只看未掌握"}
          </button>
          {retiredCount > 0 && (
            <button
              type="button"
              className="mh-btn mh-btn-subtle w-full justify-center"
              aria-pressed={hideRetired}
              onClick={() => setHideRetired((v) => !v)}
            >
              {hideRetired ? "显示已斩" : "隐藏已斩"}（{retiredCount}）
            </button>
          )}
        </div>
      </aside>

      <div className="mh-main">
        <div className="mh-mobile-bar gap-2">
          <div className="mh-mobile-head">
            <Link to={directoryHref} className="mh-toc-back">
              ← 返回{bookNameOf(deck.bookId)}卡片
            </Link>
            <span className="mh-mobile-title">{deck.chapterName}</span>
          </div>
        </div>

        <section
          ref={stageRef}
          tabIndex={-1}
          aria-label={deck.title}
          className="mh-stage scroll-mt-20 focus:outline-none"
        >
          <div className="mh-stage-header">
            <div className="mh-stage-title-row">
              <h2 className="mh-stage-title">{deck.title}</h2>
              <span className="mh-stage-status">
                {visibleCards.length > 0 ? `第 ${currentIndex + 1} / ${visibleCards.length} 张` : "无符合筛选的卡片"} ·
                已会 {passedCount}/{deck.cards.length}
              </span>
            </div>

            {visibleCards.length > 0 && (
              <div className="mh-q-dots min-w-0 !flex-nowrap overflow-x-auto pb-1" role="navigation" aria-label="本组卡号">
                {visibleCards.map((card, idx) => {
                  const rec = marks.get(cs408CardItemId(deck.id, card.id));
                  const active = currentCard?.id === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      title={`${idx + 1}. ${card.title}`}
                      aria-current={active ? "step" : undefined}
                      onClick={() => openCard(card.id)}
                      className={cn(
                        "mh-q-dot shrink-0",
                        active && "is-current",
                        rec?.retired ? "is-retired" : rec?.mark && `is-${rec.mark}`
                      )}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mh-stage-body space-y-5">
            {currentCard ? (
              <>
                {/* 卡片正面：带坑提问 */}
                <div className="rounded-2xl border-2 border-border bg-card p-5 shadow-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-extrabold",
                        CS408_CARD_KIND_META[currentCard.kind].tone
                      )}
                    >
                      {CS408_CARD_KIND_META[currentCard.kind].label}
                    </span>
                    <span className="text-sm font-extrabold text-foreground">{currentCard.title}</span>
                    <div className="ml-auto flex flex-wrap gap-1.5">
                      {currentCard.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="mt-4 text-base font-bold leading-relaxed text-foreground">
                    <CardRichText text={currentCard.question} />
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3.5">
                    <Button type="button" size="sm" variant={isRevealed ? "outline" : "default"} onClick={toggleReveal}>
                      {isRevealed ? (
                        <>
                          <EyeOff className="mr-1.5 h-4 w-4" />
                          收起答案
                        </>
                      ) : (
                        <>
                          <Eye className="mr-1.5 h-4 w-4" />
                          翻面看答案
                        </>
                      )}
                      <kbd className="ml-2 rounded bg-background/20 px-1.5 py-0.5 text-[10px]">Space</kbd>
                    </Button>

                    {/* 掌握度快捷打标 */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          ["pass", "1 会", "border-app-green/50 text-app-green hover:bg-app-green hover:text-white", "bg-app-green text-white border-app-green"],
                          ["fuzzy", "2 模糊", "border-app-orange/50 text-app-orange hover:bg-app-orange hover:text-white", "bg-app-orange text-white border-app-orange"],
                          ["fail", "3 不会", "border-app-red/50 text-app-red hover:bg-app-red hover:text-white", "bg-app-red text-white border-app-red"],
                        ] as const
                      ).map(([level, label, idleCls, activeCls]) => {
                        const active = !currentMark?.retired && currentMark?.mark === level;
                        return (
                          <button
                            key={level}
                            type="button"
                            disabled={Boolean(currentMark?.retired)}
                            onClick={() => applyMark(level)}
                            className={cn(
                              "rounded-full border px-3 py-1 text-xs font-extrabold transition-colors disabled:opacity-40",
                              active ? activeCls : idleCls
                            )}
                          >
                            {label}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={toggleRetire}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-extrabold transition-colors",
                          currentMark?.retired
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
                        )}
                      >
                        4 {currentMark?.retired ? "已斩（撤销）" : "斩掉"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 卡片反面：结构化流程 / 对比表 / 要点 + 真题坑点 */}
                {isRevealed ? (
                  <div className="space-y-4 rounded-2xl border border-primary/25 bg-secondary/25 p-5">
                    {currentCard.summary && (
                      <p className="text-sm font-bold leading-relaxed text-foreground">
                        <CardRichText text={currentCard.summary} />
                      </p>
                    )}

                    {/* 流程步骤链 */}
                    {currentCard.steps && currentCard.steps.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-app-blue">
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          执行流程（严格先后顺序）
                        </h3>
                        <ol className="space-y-2.5 border-l-2 border-app-blue/35 pl-4">
                          {currentCard.steps.map((step, i) => (
                            <li key={i} className="relative rounded-xl border border-border/80 bg-card p-3">
                              <span
                                aria-hidden="true"
                                className="absolute -left-[22px] top-3.5 h-2.5 w-2.5 rounded-full border-2 border-app-blue bg-background"
                              />
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-extrabold text-foreground">
                                  <CardRichText text={step.stage} />
                                </span>
                                {step.note && (
                                  <span className="rounded-full bg-app-blue/12 px-2 py-0.5 text-[11px] font-bold text-app-blue">
                                    <CardRichText text={step.note} />
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                <CardRichText text={step.detail} />
                              </p>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* 多列横向对比表 */}
                    {currentCard.table && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-extrabold tracking-wide text-ink-purple">核心对比矩阵</h3>
                        <div className="overflow-x-auto rounded-xl border border-border bg-card">
                          <table className="w-full border-collapse text-left text-sm">
                            <thead>
                              <tr className="border-b border-border bg-secondary/60">
                                {currentCard.table.headers.map((head, idx) => (
                                  <th key={idx} className="whitespace-nowrap px-3.5 py-2.5 text-xs font-extrabold text-foreground">
                                    {head}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border/70">
                              {currentCard.table.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-secondary/30">
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className={cn(
                                        "px-3.5 py-2.5 align-top leading-relaxed",
                                        cIdx === 0 ? "whitespace-nowrap font-bold text-foreground" : "text-muted-foreground"
                                      )}
                                    >
                                      <CardRichText text={cell} />
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* 精炼要点 */}
                    {currentCard.points && currentCard.points.length > 0 && (
                      <ul className="space-y-1.5 rounded-xl border border-border/80 bg-card p-3.5 text-sm leading-relaxed text-foreground">
                        {currentCard.points.map((pt, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                            <span><CardRichText text={pt} /></span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* 真题坑点警示块 */}
                    <div className="flex items-start gap-2.5 rounded-xl border border-app-orange/40 bg-app-orange/10 p-3.5 text-sm">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-app-orange" aria-hidden="true" />
                      <div>
                        <span className="font-extrabold text-app-orange">真题坑点：</span>
                        <span className="leading-relaxed text-foreground">
                          <CardRichText text={currentCard.trap} />
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-border bg-secondary/20 px-5 py-8 text-center text-sm text-muted-foreground">
                    先在脑中默念流程、对比边界或结论，再按 <kbd className="mh-kbd">Space</kbd> 翻面核对。
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3 rounded-2xl border border-border bg-card p-6 text-center">
                <p className="text-sm font-bold text-foreground">当前筛选条件下没有剩余卡片。</p>
                <div className="flex justify-center gap-2">
                  {onlyUnmastered && (
                    <Button type="button" size="sm" variant="outline" onClick={() => setOnlyUnmastered(false)}>
                      取消「只看未掌握」
                    </Button>
                  )}
                  {hideRetired && (
                    <Button type="button" size="sm" variant="outline" onClick={() => setHideRetired(false)}>
                      显示已斩卡片
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mh-stage-footer">
            <button
              type="button"
              className="mh-step-nav-btn"
              disabled={currentIndex <= 0}
              onClick={() => currentIndex > 0 && openCard(visibleCards[currentIndex - 1].id)}
            >
              <ChevronLeft className="h-4 w-4" />
              上一张
            </button>
            <span className="mh-stage-kbd-hint">
              <kbd className="mh-kbd">←</kbd> <kbd className="mh-kbd">→</kbd> 切卡 · <kbd className="mh-kbd">Space</kbd>{" "}
              翻面 · <kbd className="mh-kbd">1</kbd>-<kbd className="mh-kbd">4</kbd> 会/模糊/不会/斩掉
            </span>
            {currentIndex < visibleCards.length - 1 ? (
              <button
                type="button"
                className="mh-step-nav-btn is-primary"
                onClick={() => openCard(visibleCards[currentIndex + 1].id)}
              >
                下一张
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : nextDeck ? (
              <Link className="mh-step-nav-btn is-primary" to={`${ROOT}/${nextDeck.id}`}>
                下一主题：{nextDeck.title}
                <ChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link className="mh-step-nav-btn" to={directoryHref}>
                返回{bookNameOf(deck.bookId)}目录
              </Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
