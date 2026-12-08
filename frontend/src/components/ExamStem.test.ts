import { describe, expect, it } from "vitest";
import { findImageAnchorIndex, parseExamStemBlocks } from "@/components/ExamStem";

describe("ExamStem 题干块解析", () => {
  it("将双空行分隔的无序列表合并为单个 list 块，并在『如下表所示』处定位附图", () => {
    const stem = [
      "（本题满分 10 分）",
      "",
      "某 16 位计算机按字节编址，指令格式有 R 型、I 型、M 型三种，如下表所示。",
      "",
      "其中：",
      "",
      "- OP1 为 0001、0010 分别表示加、左移指令；",
      "",
      "- OP2 为 0100 表示加立即数指令；",
      "",
      "- M[addr] 表示存储器地址 addr 中的内容。",
      "",
      "请回答下列问题：",
      "",
      "题 43 表：",
      "",
      "地址 | 内容",
      "",
      "11 | ① 0000 0000 0000",
      "",
      "12 | 0000 ② 0010",
    ].join("\n");

    const blocks = parseExamStemBlocks(stem);
    expect(blocks.map((b) => b.kind)).toEqual([
      "paragraph",
      "paragraph",
      "paragraph",
      "list",
      "paragraph",
      "paragraph",
      "table",
    ]);
    expect(findImageAnchorIndex(blocks)).toBe(1);
    const listBlock = blocks[3];
    expect(listBlock.kind === "list" ? listBlock.items : []).toHaveLength(3);
    const tableBlock = blocks[6];
    expect(tableBlock.kind === "table" ? tableBlock.headers : []).toEqual(["地址", "内容"]);
    expect(tableBlock.kind === "table" ? tableBlock.rows : []).toHaveLength(2);
  });

  it("解析带 Markdown 分隔行与双空行的管道表格（2026 Q28）", () => {
    const stem = [
      "若 64 位的系统采用三级虚拟分页存储管理方式，其结构如下图所示：",
      "",
      "| 字段 | 补充位 | 一级页表索引 | 二级页表索引 | 三级页表索引 | 页内偏移 |",
      "",
      "| --- | --- | --- | --- | --- | --- |",
      "",
      "| 位数 | 25 | 9 | 9 | 9 | 12 |",
    ].join("\n");

    const blocks = parseExamStemBlocks(stem);
    expect(blocks.map((b) => b.kind)).toEqual(["paragraph", "table"]);
    const table = blocks[1];
    expect(table.kind === "table" ? table.headers : []).toEqual([
      "字段",
      "补充位",
      "一级页表索引",
      "二级页表索引",
      "三级页表索引",
      "页内偏移",
    ]);
    expect(table.kind === "table" ? table.rows : []).toEqual([["位数", "25", "9", "9", "9", "12"]]);
  });

  it("解析无分隔行的管道表格与列表（2026 Q45）", () => {
    const stem = [
      "规则：",
      "",
      "- 时钟中断间隔 = 10 ms",
      "",
      "- 进程首次进入就绪队列时，其时间片 = 50 ms",
      "",
      "进程 | 到达就绪队列时间 (ms) | 优先级 | CPU 运行时间 (ms)",
      "",
      "P₁ | 10 | 3 | 95",
      "",
      "P₂ | 10 | 4 | 20",
    ].join("\n");

    const blocks = parseExamStemBlocks(stem);
    expect(blocks.map((b) => b.kind)).toEqual(["paragraph", "list", "table"]);
    const table = blocks[2];
    expect(table.kind === "table" ? table.headers : []).toHaveLength(4);
    expect(table.kind === "table" ? table.rows : []).toHaveLength(2);
  });

  it("识别 C 结构体代码块并与前后中文段落分离（2026 Q41）", () => {
    const stem = [
      "假定二叉搜索树使用二叉链表存储，存储结构如下：",
      "",
      "typedef struct BSTNode {",
      "    int data;",
      "    struct BSTNode *left, *right;",
      "} BSTNode;",
      "typedef BSTNode BTNode;",
      "",
      "给一棵二叉搜索树 T 和整数 K，查找结点。",
    ].join("\n");

    const blocks = parseExamStemBlocks(stem);
    expect(blocks.map((b) => b.kind)).toEqual(["paragraph", "code", "paragraph"]);
    expect(blocks[1].kind === "code" ? blocks[1].code : "").toContain("typedef struct BSTNode");
  });

  it("不将数学绝对值竖线误判为表格（2015/2016/2020/2021）", () => {
    const stem = "定义三元组距离 D = |a - b| + |b - c|，且 |n1 - n2| 最小，|E| > 0。";
    const blocks = parseExamStemBlocks(stem);
    expect(blocks).toEqual([{ kind: "paragraph", text: stem }]);
    expect(findImageAnchorIndex(blocks)).toBe(-1);
  });
});
