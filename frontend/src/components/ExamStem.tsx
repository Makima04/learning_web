import { useMemo } from "react";
import { cn } from "@/lib/utils";

export type ExamStemBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "table"; headers: string[]; rows: string[][] }
  | { kind: "code"; code: string };

const BULLET_RE = /^\s*-\s+(.+)$/;
const SEP_CELL_RE = /^:?-{2,}:?$/;
const IMAGE_ANCHOR_RE = /(?:如下表所示|如下图所示|如图所示|如下所示|如题\s*\d+\s*所示|执行下图)/;

const CODE_START_RE =
  /^\s*(?:#include\b|typedef\b|struct\b|enum\b|(?:static\s+)?(?:int|void|bool|char|float|double|unsigned|long|short|ElemType|Status|LNode|LinkList|BiTree|BiTNode|MGraph|ALGraph|SqList)\s+\*?\w+\s*[(=;[])/;
const CODE_LINE_RE =
  /^\s*(?:[{}()[\]]|\/\/|\/\*|\*\/|typedef\b|struct\b|int\b|void\b|bool\b|char\b|float\b|double\b|unsigned\b|for\s*\(|while\s*\(|if\s*\(|else\b|return\b|break;|continue;|[A-Za-z_]\w*(?:\[[^\]]*\]|->\w+|\.\w+)*\s*(?:[+\-*/]?=|\+\+|--)\s*|[A-Za-z_]\w*\s*\([^)]*\)\s*;)/;
const PROSE_HEADER_RE = /^\s*(?:[（(]\s*\d+\s*[）)]|第[一二三四五六七八九十]+步|请回答|要求[：:]|校对注[：:])/;

function parsePipeRow(line: string): string[] | null {
  const trimmed = line.trim();
  if (!trimmed || !trimmed.includes("|")) return null;
  let cells: string[];
  if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
    cells = trimmed.slice(1, -1).split("|").map((c) => c.trim());
  } else if (trimmed.includes(" | ")) {
    cells = trimmed.split(/\s*\|\s*/).map((c) => c.trim());
  } else {
    return null;
  }
  if (cells.length < 2 || cells.every((c) => !c)) return null;
  return cells;
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.length >= 2 && cells.every((c) => SEP_CELL_RE.test(c));
}

function isLikelyCodeLine(line: string, inCode: boolean): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (PROSE_HEADER_RE.test(trimmed)) return false;
  if (CODE_START_RE.test(trimmed)) return true;
  if (!inCode) return false;
  if (/^\s{2,}/.test(line) && !/^[\u4e00-\u9fff]/.test(trimmed)) return true;
  if (CODE_LINE_RE.test(trimmed)) return true;
  if (/[;{}]$/.test(trimmed) && !/[\u4e00-\u9fff][。？！]$/.test(trimmed)) return true;
  return false;
}

function nextNonBlankIndex(lines: string[], from: number): number {
  let idx = from;
  while (idx < lines.length && !lines[idx].trim()) idx++;
  return idx;
}

export function parseExamStemBlocks(stem: string): ExamStemBlock[] {
  const normalized = stem.replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");
  const blocks: ExamStemBlock[] = [];
  let paraBuf: string[] = [];

  const flushParagraph = () => {
    const joined = paraBuf.join("\n").trim();
    if (joined) blocks.push({ kind: "paragraph", text: joined });
    paraBuf = [];
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      i++;
      continue;
    }

    // 1) 围栏代码块 ```...```
    if (/^```/.test(trimmed)) {
      flushParagraph();
      i++;
      const codeLines: string[] = [];
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const code = codeLines.join("\n").trim();
      if (code) blocks.push({ kind: "code", code });
      continue;
    }

    // 2) 非围栏 C/C++ 代码块（如 typedef struct ...）
    if (isLikelyCodeLine(line, false)) {
      flushParagraph();
      const codeLines: string[] = [line];
      i++;
      while (i < lines.length) {
        if (!lines[i].trim()) {
          const next = nextNonBlankIndex(lines, i + 1);
          if (next < lines.length && next - i <= 2 && isLikelyCodeLine(lines[next], true)) {
            codeLines.push("");
            i++;
            continue;
          }
          break;
        }
        if (isLikelyCodeLine(lines[i], true)) {
          codeLines.push(lines[i]);
          i++;
        } else {
          break;
        }
      }
      while (codeLines.length && !codeLines[codeLines.length - 1].trim()) codeLines.pop();
      blocks.push({ kind: "code", code: codeLines.join("\n") });
      continue;
    }

    // 3) 管道表格（至少 2 行非分隔行，列数一致，兼容行间单空行与 Markdown 分隔行）
    const firstRow = parsePipeRow(line);
    if (firstRow && !isSeparatorRow(firstRow)) {
      const tableRows: string[][] = [firstRow];
      let j = i + 1;
      let lastConsumed = i;
      while (j < lines.length) {
        let probe = j;
        if (!lines[probe].trim()) {
          probe++;
          if (probe >= lines.length || !lines[probe].trim()) break;
        }
        const cells = parsePipeRow(lines[probe]);
        if (!cells) break;
        if (isSeparatorRow(cells)) {
          lastConsumed = probe;
          j = probe + 1;
          continue;
        }
        if (cells.length !== firstRow.length) break;
        tableRows.push(cells);
        lastConsumed = probe;
        j = probe + 1;
      }
      if (tableRows.length >= 2) {
        flushParagraph();
        blocks.push({ kind: "table", headers: tableRows[0], rows: tableRows.slice(1) });
        i = lastConsumed + 1;
        continue;
      }
    }

    // 4) 无序列表（- 开头，兼容列表项之间夹杂单个空行）
    const bulletMatch = BULLET_RE.exec(line);
    if (bulletMatch) {
      flushParagraph();
      const items: string[] = [bulletMatch[1].trim()];
      let j = i + 1;
      let lastConsumed = i;
      while (j < lines.length) {
        let probe = j;
        if (!lines[probe].trim()) {
          probe++;
          if (probe >= lines.length || !lines[probe].trim()) break;
        }
        const m = BULLET_RE.exec(lines[probe]);
        if (!m) break;
        items.push(m[1].trim());
        lastConsumed = probe;
        j = probe + 1;
      }
      blocks.push({ kind: "list", items });
      i = lastConsumed + 1;
      continue;
    }

    // 5) 普通段落行
    paraBuf.push(line);
    i++;
  }

  flushParagraph();
  return blocks;
}

export function findImageAnchorIndex(blocks: ExamStemBlock[]): number {
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.kind === "paragraph" && IMAGE_ANCHOR_RE.test(b.text)) return i;
  }
  return -1;
}

interface ExamStemProps {
  stem: string;
  images?: string[];
  questionNumber: number;
  className?: string;
}

export function ExamStem({ stem, images, questionNumber, className }: ExamStemProps) {
  const blocks = useMemo(() => parseExamStemBlocks(stem), [stem]);
  const hasImages = Boolean(images && images.length > 0);
  const anchorIdx = useMemo(() => (hasImages ? findImageAnchorIndex(blocks) : -1), [blocks, hasImages]);

  const renderImages = () =>
    hasImages ? (
      <div className="space-y-2">
        {images!.map((src, index) => (
          <img
            key={src}
            src={src}
            alt={`第 ${questionNumber} 题附图 ${index + 1}${images!.length > 1 ? `/${images!.length}` : ""}`}
            loading="lazy"
            className="max-w-full rounded-md border border-border/60 bg-white"
          />
        ))}
      </div>
    ) : null;

  return (
    <div className={cn("space-y-2.5 break-words text-sm leading-7", className)}>
      {blocks.map((block, index) => (
        <div key={index} className="space-y-2.5">
          {block.kind === "paragraph" ? (
            <p className="whitespace-pre-wrap">{block.text}</p>
          ) : block.kind === "list" ? (
            <ul className="list-disc space-y-1 pl-5">
              {block.items.map((item, idx) => (
                <li key={idx} className="whitespace-pre-wrap">
                  {item}
                </li>
              ))}
            </ul>
          ) : block.kind === "table" ? (
            <div className="max-w-full overflow-x-auto rounded-lg border border-border/70">
              <table className="w-full border-collapse text-left text-xs leading-6">
                <thead>
                  <tr className="bg-muted/60">
                    {block.headers.map((header, col) => (
                      <th
                        key={col}
                        scope="col"
                        className="border-b border-border/70 px-3 py-1.5 font-semibold text-foreground"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rowIdx) => (
                    <tr key={rowIdx} className="border-b border-border/40 last:border-b-0">
                      {row.map((cell, col) => (
                        <td key={col} className="px-3 py-1.5 tabular-nums">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <pre className="overflow-x-auto rounded-lg border border-border/70 bg-muted/60 px-3.5 py-2.5 font-mono text-[13px] leading-6 text-foreground">
              <code>{block.code}</code>
            </pre>
          )}
          {hasImages && anchorIdx === index && renderImages()}
        </div>
      ))}
      {hasImages && anchorIdx === -1 && renderImages()}
    </div>
  );
}
