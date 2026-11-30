// 主导航「分区上次路径」：离开子页再点回该导航时，回到上次浏览处而非一级首页。
import { practiceReturnPath } from "@/lib/kg/paths";

export interface NavSection {
  /** 与 NAV 项 to 对齐的主键 */
  id: string;
  /** 分区根路径（无记忆时的默认 to） */
  root: string;
  /** 子分区共享侧栏入口，但各自记住浏览位置 */
  navRoot?: string;
  match: (pathname: string) => boolean;
}

/** 主导航分区（含其下子路由） */
export const NAV_SECTIONS: NavSection[] = [
  {
    id: "/",
    root: "/",
    match: (p) => p === "/" || p === "/study" || p === "/today",
  },
  {
    id: "/lists",
    root: "/lists",
    match: (p) => p === "/lists" || p.startsWith("/lists/"),
  },
  {
    id: "/review-priority",
    root: "/review-priority",
    match: (p) => p === "/review-priority" || p.startsWith("/review-priority/") || p === "/kg/math/review-priority",
  },
  {
    id: "/math-handouts",
    root: "/math-handouts",
    match: (p) => p === "/math-handouts" || p.startsWith("/math-handouts/"),
  },
  {
    id: "/cs408-handouts",
    root: "/cs408-handouts",
    match: (p) => p === "/cs408-handouts" || p.startsWith("/cs408-handouts/"),
  },
  {
    id: "/cs408-cards",
    root: "/cs408-cards",
    match: (p) => p === "/cs408-cards" || p.startsWith("/cs408-cards/"),
  },
  {
    id: "/kg/exams",
    root: "/kg/exams",
    navRoot: "/cs408-handouts",
    match: (p) => p === "/kg/exams" || p.startsWith("/kg/exams/") || p === "/kg/wd" || p.startsWith("/kg/wd/"),
  },
  {
    id: "/journal",
    root: "/journal",
    match: (p) => p === "/journal" || p.startsWith("/journal/"),
  },
  {
    id: "/papers",
    root: "/papers",
    // 阅读器 + 选卷层级（注意勿吞 /papers-recite）
    match: (p) =>
      p === "/papers" ||
      p.startsWith("/papers/") ||
      p === "/reader" ||
      p.startsWith("/reader/"),
  },
  {
    id: "/papers-recite",
    root: "/papers-recite",
    match: (p) => p === "/papers-recite" || p.startsWith("/papers-recite/"),
  },
  {
    id: "/politics",
    root: "/politics",
    match: (p) => p === "/politics" || p.startsWith("/politics/"),
  },
  {
    id: "/transmgr",
    root: "/transmgr",
    match: (p) => p === "/transmgr" || p.startsWith("/transmgr/"),
  },
  {
    id: "/settings",
    root: "/settings",
    match: (p) => p === "/settings" || p.startsWith("/settings/"),
  },
];

const STORAGE_KEY = "ew.nav.memory.v1";

type MemoryMap = Record<string, string>;

let cachedRaw: string | null = null;
let cachedMap: MemoryMap = {};

function load(): MemoryMap {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedMap = {};
      return cachedMap;
    }
    if (raw === cachedRaw) return cachedMap;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") {
      cachedRaw = raw;
      cachedMap = {};
      return cachedMap;
    }
    cachedRaw = raw;
    cachedMap = parsed as MemoryMap;
    return cachedMap;
  } catch {
    return {};
  }
}

function save(map: MemoryMap) {
  try {
    const raw = JSON.stringify(map);
    cachedRaw = raw;
    cachedMap = map;
    sessionStorage.setItem(STORAGE_KEY, raw);
  } catch {
    /* ignore quota */
  }
}

export function sectionForPath(pathname: string): NavSection | undefined {
  // 更长/更具体的分区优先（避免 / 吃掉一切）
  const ranked = [...NAV_SECTIONS].sort(
    (a, b) => b.root.length - a.root.length || b.id.length - a.id.length
  );
  return ranked.find((s) => s.match(pathname));
}

/** 从其他分区临时进入的题集保留返回入口，但不覆盖本分区的导航记忆。 */
function isCrossSectionPractice(section: NavSection, search: string): boolean {
  const returnTo = practiceReturnPath(new URLSearchParams(search).get("returnTo"));
  const origin = returnTo ? sectionForPath(returnTo.split(/[?#]/)[0]) : undefined;
  return !!origin && origin.id !== section.id;
}

/** 记录当前 URL 到所属分区（pathname + search） */
export function rememberNavPath(pathname: string, search = "") {
  const section = sectionForPath(pathname);
  if (!section || isCrossSectionPractice(section, search)) return;
  const full = pathname + (search || "");
  const map = load();
  if (map[section.id] === full) return;
  map[section.id] = full;
  save(map);
}

/**
 * 某导航项应跳转的地址：有合法记忆则用记忆，否则用 root。
 * @param root 导航配置的 to
 */
export function hrefForNavRoot(root: string): string {
  const section = NAV_SECTIONS.find((s) => s.id === root || s.root === root);
  if (!section) return root;
  const mem = load()[section.id];
  if (!mem) return section.root;
  const pathOnly = mem.split("?")[0] || "";
  if (!section.match(pathOnly)) return section.root;
  // 兼容修复前已写入 sessionStorage 的跨分区题集地址。
  const queryStart = mem.indexOf("?");
  if (isCrossSectionPractice(section, queryStart < 0 ? "" : mem.slice(queryStart))) return section.root;
  return mem;
}

/** 当前路径是否属于该导航分区（用于高亮，而非仅匹配 to） */
export function isNavSectionActive(root: string, pathname: string): boolean {
  const section = sectionForPath(pathname);
  return section ? section.root === root || section.navRoot === root : pathname === root;
}
