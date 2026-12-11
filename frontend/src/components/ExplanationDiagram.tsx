import { useId } from "react";

export type DiagramTone = "focal" | "step" | "store";
export type DiagramCurve = "up" | "down";

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  tone?: DiagramTone;
  row?: number;
  col?: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
  curve?: DiagramCurve;
}

export interface DiagramSpec {
  title?: string;
  caption?: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export function parseDiagramSpec(raw: string): DiagramSpec | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.nodes) || obj.nodes.length === 0) return null;
    const nodes: DiagramNode[] = [];
    const seen = new Set<string>();
    for (const n of obj.nodes) {
      if (!n || typeof n !== "object") return null;
      const item = n as Record<string, unknown>;
      if (typeof item.id !== "string" || !item.id || typeof item.label !== "string") return null;
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      nodes.push({
        id: item.id,
        label: item.label,
        sub: typeof item.sub === "string" ? item.sub : undefined,
        tone: item.tone === "focal" || item.tone === "step" || item.tone === "store" ? item.tone : undefined,
        row: typeof item.row === "number" && Number.isFinite(item.row) ? item.row : undefined,
        col: typeof item.col === "number" && Number.isFinite(item.col) ? item.col : undefined,
      });
    }
    const edges: DiagramEdge[] = [];
    if (Array.isArray(obj.edges)) {
      for (const e of obj.edges) {
        if (!e || typeof e !== "object") continue;
        const item = e as Record<string, unknown>;
        if (typeof item.from !== "string" || typeof item.to !== "string") continue;
        if (!seen.has(item.from) || !seen.has(item.to)) continue;
        edges.push({
          from: item.from,
          to: item.to,
          label: typeof item.label === "string" ? item.label : undefined,
          dashed: Boolean(item.dashed),
          curve: item.curve === "up" || item.curve === "down" ? item.curve : undefined,
        });
      }
    }
    return {
      title: typeof obj.title === "string" ? obj.title : undefined,
      caption: typeof obj.caption === "string" ? obj.caption : undefined,
      nodes,
      edges,
    };
  } catch {
    return null;
  }
}

export interface PlacedNode extends DiagramNode {
  row: number;
  col: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

function approxTextWidth(text: string): number {
  let width = 0;
  for (const ch of text) {
    width += ch.charCodeAt(0) > 127 ? 13 : 7.5;
  }
  return width;
}

export function layoutDiagram(spec: DiagramSpec) {
  const hasExplicitGrid = spec.nodes.every((n) => typeof n.row === "number" && typeof n.col === "number");
  const rowOf = new Map<string, number>();
  const colOf = new Map<string, number>();

  if (hasExplicitGrid) {
    for (const n of spec.nodes) {
      rowOf.set(n.id, n.row!);
      colOf.set(n.id, n.col!);
    }
  } else {
    // 拓扑最长路径分层
    const indeg = new Map<string, number>(spec.nodes.map((n) => [n.id, 0]));
    const adj = new Map<string, string[]>(spec.nodes.map((n) => [n.id, []]));
    for (const e of spec.edges) {
      adj.get(e.from)?.push(e.to);
      indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
    }
    const queue = spec.nodes.filter((n) => (indeg.get(n.id) ?? 0) === 0).map((n) => n.id);
    for (const id of queue) rowOf.set(id, 0);
    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      const ru = rowOf.get(u) ?? 0;
      for (const v of adj.get(u) ?? []) {
        rowOf.set(v, Math.max(rowOf.get(v) ?? 0, ru + 1));
        const nextDeg = (indeg.get(v) ?? 0) - 1;
        indeg.set(v, nextDeg);
        if (nextDeg === 0) queue.push(v);
      }
    }
    for (const n of spec.nodes) {
      if (!rowOf.has(n.id)) rowOf.set(n.id, 0);
    }
    const perRow = new Map<number, number>();
    for (const n of spec.nodes) {
      const r = rowOf.get(n.id)!;
      const c = perRow.get(r) ?? 0;
      colOf.set(n.id, c);
      perRow.set(r, c + 1);
    }
  }

  const maxCol = Math.max(...spec.nodes.map((n) => colOf.get(n.id)!), 0);
  const maxRow = Math.max(...spec.nodes.map((n) => rowOf.get(n.id)!), 0);
  const nodeW = Math.max(
    116,
    ...spec.nodes.map((n) => Math.ceil(Math.max(approxTextWidth(n.label), approxTextWidth(n.sub ?? "")) + 28)),
  );
  const hasSub = spec.nodes.some((n) => Boolean(n.sub));
  const nodeH = hasSub ? 52 : 38;
  const colGap = spec.edges.some((e) => Boolean(e.label)) ? 68 : 44;
  const rowGap = 52;

  const edgeKeys = new Set(spec.edges.map((e) => `${e.from}->${e.to}`));
  let extraTop = 0;
  let extraBottom = 0;
  for (const e of spec.edges) {
    const sr = rowOf.get(e.from);
    const dr = rowOf.get(e.to);
    const sc = colOf.get(e.from);
    const dc = colOf.get(e.to);
    if (sr == null || dr == null || sc == null || dc == null || sr !== dr) continue;
    const isSelf = e.from === e.to;
    const hasReverse = !isSelf && edgeKeys.has(`${e.to}->${e.from}`);
    const isSkip = Math.abs(sc - dc) > 1;
    if (!isSelf && !hasReverse && !isSkip && !e.curve) continue;
    const dir: DiagramCurve = e.curve ?? (isSelf ? "up" : dc < sc ? "down" : "up");
    const spanBoost = isSelf ? 48 : 38 + Math.min(28, Math.max(0, Math.abs(sc - dc) - 1) * 12);
    if (sr === 0 && dir === "up") extraTop = Math.max(extraTop, spanBoost);
    if (sr === maxRow && dir === "down") extraBottom = Math.max(extraBottom, spanBoost);
  }

  const padX = 20;
  const padTop = 18 + extraTop;
  const padBottom = 18 + extraBottom;

  const placed: PlacedNode[] = spec.nodes.map((n) => {
    const row = rowOf.get(n.id)!;
    const col = colOf.get(n.id)!;
    return {
      ...n,
      row,
      col,
      w: nodeW,
      h: nodeH,
      x: padX + col * (nodeW + colGap),
      y: padTop + row * (nodeH + rowGap),
    };
  });

  const width = padX * 2 + (maxCol + 1) * nodeW + maxCol * colGap;
  const height = padTop + padBottom + (maxRow + 1) * nodeH + maxRow * rowGap;
  return { placed, width, height };
}

export function computeEdgePath(
  src: PlacedNode,
  dst: PlacedNode,
  opts: { curve?: DiagramCurve; hasReverse?: boolean } = {},
): { d: string; labelX: number; labelY: number } {
  const gap = 5;
  const sx = src.x + src.w / 2;
  const sy = src.y + src.h / 2;
  const dx = dst.x + dst.w / 2;
  const dy = dst.y + dst.h / 2;

  // 1) 自环边（如单结点循环链表删空后 h->next = h）
  if (src.id === dst.id) {
    const dir: DiagramCurve = opts.curve ?? "up";
    const x1 = src.x + src.w * 0.22;
    const x2 = src.x + src.w * 0.62;
    const loopH = 42;
    const centerX = (x1 + x2) / 2;
    if (dir === "up") {
      const y = src.y - gap;
      return {
        d: `M ${x1} ${y} C ${x1} ${y - loopH}, ${x2} ${y - loopH}, ${x2} ${y}`,
        labelX: centerX,
        labelY: y - loopH * 0.78,
      };
    }
    const y = src.y + src.h + gap;
    return {
      d: `M ${x1} ${y} C ${x1} ${y + loopH}, ${x2} ${y + loopH}, ${x2} ${y}`,
      labelX: centerX,
      labelY: y + loopH * 0.78,
    };
  }

  // 2) 同行边：跨节点跳连、循环回边、双向边或显式 curve 走贝塞尔弧线，避免重叠
  if (src.row === dst.row) {
    const colSpan = Math.abs(src.col - dst.col);
    const shouldCurve = Boolean(opts.curve) || colSpan > 1 || Boolean(opts.hasReverse);
    if (shouldCurve) {
      const rightward = dx > sx;
      const dir: DiagramCurve = opts.curve ?? (rightward ? "up" : "down");
      const x1 = rightward ? src.x + src.w * 0.72 : src.x + src.w * 0.32;
      const x2 = rightward ? dst.x + dst.w * 0.32 : dst.x + dst.w * 0.72;
      const midX = (x1 + x2) / 2;
      const arc = 34 + Math.min(32, Math.max(0, colSpan - 1) * 14);
      if (dir === "up") {
        const y = src.y - gap;
        return {
          d: `M ${x1} ${y} Q ${midX} ${y - arc} ${x2} ${y}`,
          labelX: midX,
          labelY: y - arc * 0.54,
        };
      }
      const y = src.y + src.h + gap;
      return {
        d: `M ${x1} ${y} Q ${midX} ${y + arc} ${x2} ${y}`,
        labelX: midX,
        labelY: y + arc * 0.54,
      };
    }

    const rightward = dx > sx;
    const x1 = rightward ? src.x + src.w + gap : src.x - gap;
    const x2 = rightward ? dst.x - gap : dst.x + dst.w + gap;
    return { d: `M ${x1} ${sy} L ${x2} ${dy}`, labelX: (x1 + x2) / 2, labelY: sy - 12 };
  }

  const downward = dy > sy;
  const y1 = downward ? src.y + src.h + gap : src.y - gap;
  const y2 = downward ? dst.y - gap : dst.y + dst.h + gap;
  const midY = (y1 + y2) / 2;

  if (Math.abs(dx - sx) < 4) {
    return { d: `M ${sx} ${y1} L ${dx} ${y2}`, labelX: sx + 8, labelY: midY };
  }

  return {
    d: `M ${sx} ${y1} C ${sx} ${midY}, ${dx} ${midY}, ${dx} ${y2}`,
    labelX: (sx + dx) / 2,
    labelY: midY,
  };
}

export function ExplanationDiagram({ spec }: { spec: DiagramSpec }) {
  const markerId = `diag-arrow-${useId().replace(/:/g, "")}`;
  const { placed, width, height } = layoutDiagram(spec);
  const byId = new Map(placed.map((n) => [n.id, n]));
  const edgeKeys = new Set(spec.edges.map((e) => `${e.from}->${e.to}`));

  return (
    <figure className="my-2.5 overflow-x-auto rounded-lg border border-[var(--mh-line,hsl(var(--border)))] bg-[var(--mh-paper,hsl(var(--card)))] p-3">
      {spec.title && (
        <figcaption className="mb-2 text-xs font-semibold text-[var(--mh-muted,hsl(var(--muted-foreground)))]">
          {spec.title}
        </figcaption>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        role="img"
        aria-label={spec.title ?? "结构示意图"}
        className="mx-auto block h-auto max-w-full"
      >
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 10 10"
            refX="7.5"
            refY="5"
            markerUnits="userSpaceOnUse"
            markerWidth="9"
            markerHeight="9"
            orient="auto"
          >
            <path
              d="M 2.5 1.5 L 7.5 5 L 2.5 8.5"
              fill="none"
              stroke="var(--mh-ink, hsl(var(--foreground)))"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
        </defs>

        {spec.edges.map((edge, idx) => {
          const src = byId.get(edge.from);
          const dst = byId.get(edge.to);
          if (!src || !dst) return null;
          const hasReverse = edge.from !== edge.to && edgeKeys.has(`${edge.to}->${edge.from}`);
          const { d, labelX, labelY } = computeEdgePath(src, dst, { curve: edge.curve, hasReverse });
          const pillW = edge.label ? Math.max(40, Math.ceil(approxTextWidth(edge.label) + 14)) : 0;
          return (
            <g key={`${edge.from}-${edge.to}-${idx}`}>
              <path
                d={d}
                fill="none"
                stroke="var(--mh-ink, hsl(var(--foreground)))"
                strokeOpacity={0.72}
                strokeWidth="1.4"
                strokeDasharray={edge.dashed ? "4 3" : undefined}
                markerEnd={`url(#${markerId})`}
              />
              {edge.label && (
                <>
                  <rect
                    x={labelX - pillW / 2}
                    y={labelY - 10}
                    width={pillW}
                    height={20}
                    rx={10}
                    fill="var(--mh-surface, hsl(var(--secondary)))"
                    stroke="var(--mh-line-strong, hsl(var(--border)))"
                    strokeWidth="0.9"
                  />
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="11"
                    fill="var(--mh-ink, hsl(var(--foreground)))"
                  >
                    {edge.label}
                  </text>
                </>
              )}
            </g>
          );
        })}

        {placed.map((node) => {
          const focal = node.tone === "focal";
          const step = node.tone === "step";
          const fill = focal
            ? "var(--mh-accent-soft, hsl(var(--accent)))"
            : step
              ? "var(--mh-surface, hsl(var(--secondary)))"
              : "var(--mh-paper, hsl(var(--card)))";
          const stroke = focal
            ? "var(--mh-accent, hsl(var(--primary)))"
            : "var(--mh-line-strong, hsl(var(--border)))";
          const cx = node.x + node.w / 2;
          const cy = node.y + node.h / 2;
          return (
            <g key={node.id}>
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                rx={12}
                fill={fill}
                stroke={stroke}
                strokeWidth={focal ? "1.5" : "1.1"}
              />
              <text
                x={cx}
                y={node.sub ? cy - 8 : cy}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="14"
                fontWeight="600"
                fill="var(--mh-ink, hsl(var(--foreground)))"
              >
                {node.label}
              </text>
              {node.sub && (
                <text
                  x={cx}
                  y={cy + 10}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="11.5"
                  fill="var(--mh-muted, hsl(var(--muted-foreground)))"
                >
                  {node.sub}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {spec.caption && (
        <p className="mt-1.5 text-center text-xs text-[var(--mh-muted,hsl(var(--muted-foreground)))]">
          {spec.caption}
        </p>
      )}
    </figure>
  );
}
