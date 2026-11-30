// 408 知识卡片数据（按 2009–2026 全部 846 道真题母考点统一整理：4 科 26 章全覆盖）
import { CS408_BOOKS } from "@/data/kg/cs408";
import type { BookId } from "@/lib/kg/types";
import { CS408_CARDS_CN } from "./cs408CardsCn";
import { CS408_CARDS_CO } from "./cs408CardsCo";
import { CS408_CARDS_DS_EXTRA } from "./cs408CardsDs";
import { CS408_CARDS_OS } from "./cs408CardsOs";

export type Cs408CardBookId = Extract<BookId, "ds" | "co" | "os" | "cn">;
export type Cs408CardKind = "flow" | "diff" | "trap";

export interface Cs408CardStep {
  stage: string;
  detail: string;
  note?: string;
}

export interface Cs408CardTable {
  headers: string[];
  rows: string[][];
}

export interface Cs408KnowledgeCard {
  /** 卡组内唯一 ID */
  id: string;
  /** 卡片类型：flow 流程卡 / diff 对比卡 / trap 挖坑卡 */
  kind: Cs408CardKind;
  /** 简短标题（用于在列表与页码中定位） */
  title: string;
  /** 关联 408 知识图谱考点 ID（用于复用 kgProgress 跨设备同步） */
  kpId: string;
  /** 涉及真题年份或标签，如 ["2012·T24", "2023·T46"] */
  tags: string[];
  /** 正面：带坑提问 */
  question: string;
  /** 反面：一句话总览（可选） */
  summary?: string;
  /** 反面：有序流程步骤链（流程卡核心） */
  steps?: Cs408CardStep[];
  /** 反面：多列横向对比表（对比卡核心） */
  table?: Cs408CardTable;
  /** 反面：精炼核心要点 */
  points?: string[];
  /** 真题最易踩的坑点 */
  trap: string;
}

export interface Cs408CardDeck {
  id: string;
  bookId: Cs408CardBookId;
  /** 对应 CS408_BOOKS 中的章节 ID（如 os-intro / co-cpu / ds-graph） */
  chapterId: string;
  /** 章节显示名（如 第 1 章 · OS 概述） */
  chapterName: string;
  /** 章节排序号 */
  chapterOrder: number;
  /** 母考点主题名 */
  title: string;
  /** 简短副标题 */
  subtitle: string;
  /** 覆盖真题跨度标签 */
  years: string;
  cards: Cs408KnowledgeCard[];
}

export const CS408_CARD_BOOKS: ReadonlyArray<{ id: Cs408CardBookId; name: string; short: string }> = [
  { id: "os", name: "操作系统", short: "OS" },
  { id: "co", name: "计算机组成原理", short: "计组" },
  { id: "ds", name: "数据结构", short: "数据结构" },
  { id: "cn", name: "计算机网络", short: "计网" },
];

export const CS408_CARD_KIND_META: Record<Cs408CardKind, { label: string; tone: string }> = {
  flow: { label: "流程卡", tone: "bg-app-blue/15 text-app-blue border-app-blue/30" },
  diff: { label: "对比卡", tone: "bg-app-purple/15 text-ink-purple border-app-purple/30" },
  trap: { label: "挖坑卡", tone: "bg-app-orange/15 text-app-orange border-app-orange/30" },
};

/** 卡片全局 itemId，复用 useKgProgress.itemMarks 与 /api/kg 跨设备同步 */
export function cs408CardItemId(deckId: string, cardId: string): string {
  return `cs408card:${deckId}:${cardId}`;
}

/** 数据结构第 5 章（图）标杆卡组（基于 09–26 全部 43 道图论真题） */
const DS_GRAPH_DECKS: Cs408CardDeck[] = [
  {
    id: "ds-graph-store-trav",
    bookId: "ds",
    chapterId: "ds-graph",
    chapterName: "第 5 章 · 图",
    chapterOrder: 5,
    title: "图存储结构、边数极值与 DFS/BFS 遍历",
    subtitle: "汇总 09–26 全部 43 道图论真题中的存储、度、欧拉路径与遍历高频考法",
    years: "2010–2026 真题全覆盖",
    cards: [
      {
        id: "diff-storage-matrix-list",
        kind: "diff",
        title: "四种图存储结构对比与邻接矩阵幂次/求度",
        kpId: "ds.graph.store",
        tags: ["2011·T8", "2013·T7", "2015·T42", "2023·T41", "2024·T4", "2026·T6"],
        question:
          "邻接矩阵、邻接表、十字链表、邻接多重表各自适合什么图？在邻接矩阵和邻接表中，求有向图某顶点的「出度 / 入度」复杂度分别是多少？邻接矩阵 $A^m[i][j]$ 代表什么含义？",
        table: {
          headers: ["存储结构", "适用图类", "空间复杂度", "求有向图某点出度 / 入度", "真题核心考点"],
          rows: [
            ["邻接矩阵", "稠密图", "$O(|V|^2)$", "出度 $O(|V|)$（扫第 $i$ 行）；入度 $O(|V|)$（扫第 $i$ 列）", "$A^m[i][j]$ 为 $i$ 到 $j$ 长度为 $m$ 的路径条数（2015·T42）；有向图总度 = 行和 + 列和（2013·T7、2023·T41）"],
            ["邻接表", "稀疏图", "$O(|V|+|E|)$", "出度 $O(\\text{outdeg}(i))$；入度 $O(|V|+|E|)$（需扫全表）", "无向图边表结点数 $= 2|E|$；有向图求某点入度必须扫所有顶点出边表（2026·T6）"],
            ["十字链表", "有向图", "$O(|V|+|E|)$", "出度、入度均可沿各自链表直接顺找", "解决邻接表找有向图入边慢的问题"],
            ["邻接多重表", "无向图", "$O(|V|+|E|)$", "沿顶点边指针域顺找，每条无向边只存 1 个结点", "真题给邻接多重表结构图直接读顶点度数（2024·T4）"],
          ],
        },
        trap: "2026·T6 刚考过：有向图用邻接表存储，求某点「入度」不是 $O(|E|)$，而是 $O(|V|+|E|)$（因为还要遍历所有 $|V|$ 个表头）；另外邻接表表示不唯一，邻接矩阵（定好顶点序后）唯一。",
      },
      {
        id: "trap-graph-bounds-euler",
        kind: "trap",
        title: "连通性边数极值、握手定理、欧拉路径与环路判定",
        kpId: "ds.graph.store",
        tags: ["2010·T7", "2011·T8", "2017·T7", "2021·T41", "2022·T6", "2026·T7"],
        question:
          "$n$ 个顶点的无向图：「可能连通」最少几条边？「任意情况下保证连通」最少几条边？存在欧拉路径（EL 路径）的充要条件是什么？有向图无环时最长路径最多几条边？",
        table: {
          headers: ["性质 / 命题", "精确公式或充要条件", "对应真题"],
          rows: [
            ["无向图「可能连通」最少边数", "$n - 1$ 条边（生成树）；强连通有向图最少 $n$ 条弧（有向环）", "2022·T6"],
            ["无向图「任意情况必连通」最少边数", "$\\binom{n-1}{2} + 1 = \\frac{(n-1)(n-2)}{2} + 1$（前 $n-1$ 点完全图再加 1 边）", "2010·T7（7 顶点 $= 16$）"],
            ["握手定理（反推最少顶点数）", "$\\sum \\deg(v) = 2|E|$；求最少顶点数时让未知点尽量取最大允许度", "2017·T7"],
            ["无向连通图存在欧拉路径（EL 路径）", "度为奇数的顶点个数为 $0$（欧拉回路）或 $2$（欧拉路径）", "2021·T41 算法大题"],
            ["有限有向图无环（DAG）的路径长度", "无环 $\\Leftrightarrow$ 任意路径不重复经顶点 $\\Rightarrow$ 最长路径边数 $\\le n - 1$，路径集合有限", "2026·T7"],
          ],
        },
        trap: "2011·T8 易错辨析：「回路」不一定是「简单路径」（只有除首尾外顶点均不重复的简单回路才是）；2010·T7 别把「保证连通」错算成 $n-1$。",
      },
      {
        id: "diff-dfs-bfs-variants",
        kind: "diff",
        title: "DFS vs BFS 复杂度与两大真题神仙变体（逆拓扑 & 无权最短路）",
        kpId: "ds.graph.dfs-bfs",
        tags: ["2012·T5", "2015·T5", "2020·T6", "2023·T6", "2025·T6"],
        question:
          "DFS 和 BFS 在邻接矩阵/邻接表下的时间复杂度分别是多少？把递归 DFS 的输出语句移到「退出递归前」，对 DAG 遍历输出的是什么序列？所有边权均为 1 的图求单源最短路该用什么算法？",
        table: {
          headers: ["维度", "深度优先搜索（DFS）", "广度优先搜索（BFS）"],
          rows: [
            ["辅助数据结构", "栈 / 递归工作栈（空间最坏 $O(|V|)$）", "队列（空间最坏 $O(|V|)$）"],
            ["时间复杂度", "邻接矩阵 $O(|V|^2)$ / 邻接表 $O(|V|+|E|)$", "邻接矩阵 $O(|V|^2)$ / 邻接表 $O(|V|+|E|)$（2012·T5）"],
            ["生成树高度", "DFS 生成树树高 $\\ge$ BFS 生成树树高", "BFS 生成树树高最小（按层扩展）"],
            ["真题核心变体应用", "退出递归前输出顶点 $\\Rightarrow$ DAG 的「逆拓扑序列」（2020·T6）；也可用于有向图判环", "无权图 / 所有边权均为 1 的单源最短路径 $\\Rightarrow$ 必用 BFS（2023·T6，Prim/Kruskal 都不行）"],
          ],
        },
        trap: "2020·T6 是超高频神题：递归 DFS 先压入前驱 $u$、必须等所有后继 $v$ 递归返回后 $u$ 才退出，所以退出前打印一定满足「后继先于前驱输出」，即逆拓扑序列（反过来才是拓扑序列）。",
      },
    ],
  },
  {
    id: "ds-graph-algo",
    bookId: "ds",
    chapterId: "ds-graph",
    chapterName: "第 5 章 · 图",
    chapterOrder: 5,
    title: "MST、最短路径、拓扑排序与 AOE 关键路径",
    subtitle: "吃透 Prim/Kruskal 差异、Dijkstra 迭代、拓扑唯一性与 AOE 算表流程",
    years: "2009–2025 真题全覆盖",
    cards: [
      {
        id: "diff-mst-prim-kruskal",
        kind: "diff",
        title: "最小生成树：Prim vs Kruskal 选边差异与唯一性定理",
        kpId: "ds.graph.mst",
        tags: ["2012·T8", "2015·T6", "2017·T42", "2018·T42", "2020·T7"],
        question:
          "Prim 和 Kruskal 的选边策略和复杂度有何区别？MST 的总权值一定唯一吗？权值最小的边一定在所有 MST 中吗？MST 唯一的充分条件和充要条件分别是什么？",
        table: {
          headers: ["维度", "Prim 算法", "Kruskal 算法"],
          rows: [
            ["选边方式", "从当前已连通顶点集出发，选连向未访问点的最小权边（始终保持连通）", "全局按边权从小到大选，不构成环就加入（中间过程可不连通，用并查集判环）"],
            ["时间复杂度", "朴素 $O(|V|^2)$（适合稠密图，与 $|E|$ 无关）", "$O(|E|\\log|E|)$（适合稀疏图，与 $|V|$ 几乎无关）"],
            ["真题高频考法", "从指定起点出发依次列出选出的边（2015·T6、2017·T42）", "对比第 $k$ 步 Kruskal 能选但 Prim 不能选的边（2015·T6、2020·T7）"],
          ],
        },
        points: [
          "MST 总权值（代价）一定唯一，但树形不一定唯一（2012·T8、2018·T42）。",
          "唯一性充分条件：所有边权值互不相等 $\\Rightarrow$ MST 唯一；但反过来不成立（权值有相等时 MST 仍可能唯一）。",
          "唯一性充要条件（2017·T42 第 3 问）：图中任意环上权值最大的边唯一（等价于不存在与环上最大边等权的替换边）。",
        ],
        trap: "2012·T8 经典坑：「所有权值最小的边一定会出现在所有 MST 中」是错的——如果多条最小权边自己构成环，必然有一条会被舍弃。",
      },
      {
        id: "flow-dijkstra-vs-greedy",
        kind: "flow",
        title: "Dijkstra 迭代流程与「局部最近邻贪心」误区对比",
        kpId: "ds.graph.sp",
        tags: ["2009·T41", "2012·T7", "2014·T42", "2016·T8", "2021·T8"],
        question:
          "Dijkstra 求单源最短路径每趟怎么更新 $\\text{dist}[]$ 并确定下一个顶点？为什么「每次只从当前点 $u$ 走最近邻边」的局部贪心不能求最短路？Dijkstra 和 Floyd 对负权边态度有何不同？",
        steps: [
          {
            stage: "1. 初始化集合 $S$ 与 $\\text{dist}[]$",
            detail: "$S = \\{s\\}$；源点 $s$ 有直接出边到 $v$ 则 $\\text{dist}[v] = w(s,v)$，否则置 $\\infty$。",
          },
          {
            stage: "2. 选全局最小 $\\text{dist}$ 顶点入 $S$",
            detail: "在所有未确定顶点（$V - S$）中，挑出 $\\text{dist}[u]$ 最小的顶点 $u$ 加入 $S$（比的是到源点 $s$ 的累计距离，不是上一跳边权）。",
            note: "2012·T7 / 2016·T8 常考依次入 $S$ 的目标顶点顺序",
          },
          {
            stage: "3. 松弛（Relax）更新邻接点",
            detail: "仅扫描刚入 $S$ 的顶点 $u$ 的所有出边 $(u, v)$：若 $\\text{dist}[u] + w(u,v) < \\text{dist}[v]$，则更新 $\\text{dist}[v]$ 与 $\\text{path}[v] = u$。",
            note: "2021·T8 直接考求出第 2 条最短路后 $\\text{dist}[]$ 数组内容",
          },
          {
            stage: "4. 重复 $|V|-1$ 趟结束",
            detail: "朴素邻接矩阵实现 $O(|V|^2)$；注意一旦某点进入 $S$，非负权前提下其最短路即永久锁定。",
          },
        ],
        points: [
          "2009·T41 反例核心：局部贪心只看「当前点 $u$ 出发的最短边」，无法回溯利用源点经其他分支绕出的更短路径。",
          "负权边对比：Dijkstra 不允许负权边（会破坏已入 $S$ 顶点距离不可再小的假设）；Floyd（$O(|V|^3)$）允许负权边但不允许负权回路。",
        ],
        trap: "模拟 Dijkstra 时最容易错的一步：每趟只用「新加入 $S$ 的那个顶点」去松弛它的直接邻接点，且已入 $S$ 的顶点不再更新。",
      },
      {
        id: "diff-topo-unique-matrix",
        kind: "diff",
        title: "拓扑排序、唯一性判别与邻接矩阵上三角",
        kpId: "ds.graph.topo",
        tags: ["2010·T8", "2011·T41", "2012·T6", "2016·T7", "2021·T7", "2024·T41"],
        question:
          "拓扑排序在邻接表和邻接矩阵下的复杂度分别是多少？如何判定一个 DAG 的拓扑序列是否唯一？邻接矩阵为上三角与「存在拓扑序列」是什么逻辑关系？",
        table: {
          headers: ["高频命题 / 考法", "结论与判别方法", "真题出处"],
          rows: [
            ["拓扑排序时间复杂度", "邻接表 $O(|V|+|E|)$；邻接矩阵 $O(|V|^2)$", "2016·T7"],
            ["拓扑序列唯一性充要条件", "每一步删点后，当前入度为 $0$ 的候选顶点「恰好只有 1 个」（等价于存在唯一哈密顿路径）", "2021·T7、2024·T41（13 分算法大题）"],
            ["邻接矩阵上三角 $\\Rightarrow$ 存在拓扑序列", "成立（边只从小编号指向大编号，必无环），但拓扑序列未必唯一", "2011·T41、2012·T6"],
            ["存在拓扑序列 $\\Rightarrow$ 矩阵必为上三角", "不成立！只有将顶点「按拓扑序重新编号」后才必为上三角", "2012·T6 高频干扰项"],
          ],
        },
        trap: "2024·T41 算法大题核心破题点：在 Kahn 拓扑排序（统计入度数组）里，每一轮循环检查「当前入度为 0 的顶点数是否严格等于 1」，只要某轮 $\\ge 2$（不唯一）或 $= 0$（有环）立即返回 0。",
      },
      {
        id: "flow-aoe-critical-path",
        kind: "flow",
        title: "AOE 网关键路径、时间余量与「缩短/延长工期」铁律",
        kpId: "ds.graph.topo",
        tags: ["2011·T41", "2013·T9", "2019·T5", "2020·T8", "2022·T7", "2025·T42"],
        question:
          "AOE 网中如何按步骤计算事件最早/最迟时间 $ve$、$vl$ 与活动时间余量？当存在多条关键路径时，缩短一条关键活动能缩短总工期吗？延长一条关键活动呢？",
        steps: [
          {
            stage: "1. 正向拓扑序算事件最早发生时间 $ve$",
            detail: "源点 $ve(\\text{start}) = 0$；其余事件 $ve(j) = \\max\\{ ve(i) + w(i, j) \\}$（必须等所有前驱活动全部完成，所以取 $\\max$）。",
            note: "终点 $ve(\\text{end})$ 即工程最短总工期",
          },
          {
            stage: "2. 逆向拓扑序算事件最迟发生时间 $vl$",
            detail: "终点 $vl(\\text{end}) = ve(\\text{end})$；其余事件 $vl(i) = \\min\\{ vl(j) - w(i, j) \\}$（不能耽误任何后继，所以取 $\\min$）。",
          },
          {
            stage: "3. 算活动最早 $e$、最迟 $l$ 与时间余量 $d$",
            detail: "对活动弧 $a = \\langle i, j \\rangle$：$e(a) = ve(i)$，$l(a) = vl(j) - w(a)$，时间余量 $d(a) = l(a) - e(a) = vl(j) - ve(i) - w(a)$。",
            note: "$d(a) = 0$ 的活动即为关键活动（2019·T5、2022·T7、2025·T42）",
          },
        ],
        points: [
          "多条关键路径缩短工期（2013·T9、2020·T8）：只缩短单条关键路径上的非公共活动「无法」缩短总工期，必须同时缩短覆盖所有关键路径的活动集合。",
          "延长工期不对称铁律：无论有几条关键路径，只要延长「任意一个」关键活动的时间，总工期立刻延长。",
          "2025·T42 新考法「可能同时进行的活动」：检查两活动的时间区间 $[e, l+w]$ 是否存在交集，且两活动之间不存在先后依赖路径。",
        ],
        trap: "算 $ve$ 取 $\\max$、算 $vl$ 取 $\\min$ 最容易反着算；另外注意关键路径是「权值之和最大」的路径，不是「边数最多」的路径（2020·T8）。",
      },
    ],
  },
];

const CS408_CARDS_DS: Cs408CardDeck[] = [...CS408_CARDS_DS_EXTRA, ...DS_GRAPH_DECKS].sort(
  (a, b) => a.chapterOrder - b.chapterOrder,
);

export const CS408_CARD_DECKS: Cs408CardDeck[] = [
  ...CS408_CARDS_OS,
  ...CS408_CARDS_CO,
  ...CS408_CARDS_DS,
  ...CS408_CARDS_CN,
];

export function findCs408CardDeck(deckId: string | undefined): Cs408CardDeck | undefined {
  if (!deckId) return undefined;
  return CS408_CARD_DECKS.find((deck) => deck.id === deckId);
}

/** 校验所有章节 ID 与考点 ID 是否与 CS408_BOOKS 对齐（供单测使用） */
export function collectCs408BookMeta() {
  const chapters = new Set<string>();
  const kps = new Set<string>();
  for (const book of CS408_BOOKS) {
    for (const mod of book.modules) {
      chapters.add(mod.id);
      for (const kp of mod.kps) kps.add(kp.id);
    }
  }
  return { chapters, kps };
}
