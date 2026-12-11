import { describe, expect, it } from "vitest";
import { parseExplanationSegments, splitExplanationBlocks } from "@/components/FormattedExplanation";
import { computeEdgePath, layoutDiagram, parseDiagramSpec } from "@/components/ExplanationDiagram";

describe("FormattedExplanation 公式与富文本解析", () => {
  it("将常见分数与科学计数法次方转为 KaTeX 片段", () => {
    const segs = parseExplanationSegments("2×(d/2×10^8 + 1.51μs) ≤ 5.12μs，解得d/10^8 ≤ 1.05μs，发送时间=512/10^8=5.12μs。");
    const maths = segs.filter((s) => s.type === "math").map((s) => s.tex);
    expect(maths).toContain("\\dfrac{d}{2 \\times 10^{8}}");
    expect(maths).toContain("\\dfrac{d}{10^{8}}");
    expect(maths).toContain("\\dfrac{512}{10^{8}}");
  });

  it("转换独立次方表达式", () => {
    const segs = parseExplanationSegments("最大退避窗口为 2^(n-1) 或 2^10 - 1，时间 10^-6 s。");
    const maths = segs.filter((s) => s.type === "math").map((s) => s.tex);
    expect(maths).toEqual(["2^{n-1}", "2^{10}", "10^{-6}"]);
  });

  it("不误伤协议名、单位和选项列表", () => {
    const sample = "CSMA/CD 和 CSMA/CA、TCP/IP、I/O 设备、速率 100Mb/s、传播速率 200m/μs、选项 A/B/C/D、0/1 编号。";
    const segs = parseExplanationSegments(sample);
    expect(segs.filter((s) => s.type === "math")).toHaveLength(0);
  });

  it("解析行内代码与加粗，且不破坏公式与代码内部符号", () => {
    const sample = "区分**一般情况（`p != q`）**与公式 $a/b + 2^k$，代码 `q = h->next; x = a/b;` 保持原样。";
    const segs = parseExplanationSegments(sample);
    const strong = segs.find((s) => s.type === "strong");
    expect(strong).toBeDefined();
    if (strong && strong.type === "strong") {
      expect(strong.children.some((c) => c.type === "code" && c.value === "p != q")).toBe(true);
    }
    const codes = segs.filter((s) => s.type === "code").map((s) => s.value);
    expect(codes).toContain("q = h->next; x = a/b;");
    const maths = segs.filter((s) => s.type === "math").map((s) => s.tex);
    expect(maths).toEqual(["a/b + 2^k"]);
  });

  it("自动识别 C/C++ 代码块并与中文解析分段", () => {
    const sample = [
      "（1）基本设计思想：出现次数超过 n/2。",
      "",
      "（2）C 语言描述：",
      "int Majority(int A[], int n){",
      "    int cand = A[0], count = 1;",
      "    return count > n / 2 ? cand : -1;",
      "}",
      "",
      "（3）时间复杂度 O(n)，空间复杂度 O(1)。",
    ].join("\n");
    const blocks = splitExplanationBlocks(sample);
    expect(blocks.map((b) => b.kind)).toEqual(["prose", "code", "prose"]);
    expect(blocks[1].kind === "code" ? blocks[1].code : "").toContain("return count > n / 2 ? cand : -1;");
  });
});

describe("ExplanationDiagram 循环与跳连弧线布局", () => {
  it("同行跨节点边、双向边和自环边生成弧线路径并扩展画布高度", () => {
    const spec = parseDiagramSpec(
      JSON.stringify({
        nodes: [
          { id: "h", label: "h", row: 0, col: 0 },
          { id: "q", label: "q", row: 0, col: 1 },
          { id: "p", label: "p", row: 0, col: 2 },
        ],
        edges: [
          { from: "h", to: "q" },
          { from: "q", to: "h", curve: "down" },
          { from: "p", to: "h", curve: "down" },
          { from: "h", to: "p", dashed: true, curve: "up" },
          { from: "h", to: "h", dashed: true, curve: "up" },
        ],
      }),
    );
    expect(spec).not.toBeNull();
    const { placed, height } = layoutDiagram(spec!);
    const byId = new Map(placed.map((n) => [n.id, n]));

    // 跨节点跳连与循环回边使用二次贝塞尔 Q
    const skip = computeEdgePath(byId.get("h")!, byId.get("p")!, { curve: "up" });
    const back = computeEdgePath(byId.get("p")!, byId.get("h")!, { curve: "down" });
    expect(skip.d).toContain(" Q ");
    expect(back.d).toContain(" Q ");
    expect(skip.labelY).toBeLessThan(byId.get("h")!.y);
    expect(back.labelY).toBeGreaterThan(byId.get("h")!.y + byId.get("h")!.h);

    // 双向边分居上下两侧，不重叠
    const fwd = computeEdgePath(byId.get("h")!, byId.get("q")!, { hasReverse: true });
    const rev = computeEdgePath(byId.get("q")!, byId.get("h")!, { hasReverse: true, curve: "down" });
    expect(fwd.d).toContain(" Q ");
    expect(rev.d).toContain(" Q ");
    expect(fwd.labelY).toBeLessThan(rev.labelY);

    // 自环使用三次贝塞尔 C，且画布高度已为上下弧线留白
    const selfLoop = computeEdgePath(byId.get("h")!, byId.get("h")!, { curve: "up" });
    expect(selfLoop.d).toContain(" C ");
    expect(selfLoop.labelY).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(130);
  });
});
