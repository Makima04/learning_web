import { describe, expect, it } from "vitest";
import { isValidTranslationForSource } from "@/lib/llm";
import {
  abandonTransReq,
  anchorScrollDelta,
  buildMcqTranslatePayload,
  invalidateTransReq,
  isCurrentTransReq,
  parseMcqTranslation,
  readerTransAction,
  startTransReq,
  type TransReqGate,
} from "./ReaderPage";

describe("译句请求世代", () => {
  it("句1 请求中切回已译句0：cleanup 复位旗，stale finally 不得再改", () => {
    const gate: TransReqGate = { latest: 0 };
    let loading = false;
    let translating = false;
    const transMap: Record<number, string> = { 0: "句0译文" };
    const transErr: Record<number, string> = {};

    // 句1 自动翻译发起
    const req1 = startTransReq(gate);
    translating = true;
    loading = true;

    // 点回已译句0 → effect cleanup 作废 req1 并立刻清旗
    if (invalidateTransReq(gate, req1)) {
      translating = false;
      loading = false;
    }
    // 早退：已有译文，abandon 再清旗（幂等），不发新请求
    if (transMap[0] != null) {
      abandonTransReq(gate);
      translating = false;
      loading = false;
    }

    expect(isCurrentTransReq(gate, req1)).toBe(false);
    expect(loading).toBe(false);
    expect(translating).toBe(false);

    // 句1 慢回包：finally / then 因 stale 直接 return
    if (isCurrentTransReq(gate, req1)) {
      transMap[1] = "不该写入";
      loading = false;
      translating = false;
    }
    expect(transMap[1]).toBeUndefined();
    expect(loading).toBe(false);
    expect(translating).toBe(false);

    // 空格 / 译本句：translating 已清，可再点
    expect(translating).toBe(false);
    expect(transErr[0]).toBeUndefined();
  });

  it("慢请求不得清掉新句 loading、不得写错句", () => {
    const gate: TransReqGate = { latest: 0 };
    const transMap: Record<number, string> = {};
    let loading = false;

    const req1 = startTransReq(gate);
    loading = true;

    invalidateTransReq(gate, req1);
    const req2 = startTransReq(gate);
    loading = true;

    if (isCurrentTransReq(gate, req1)) {
      transMap[1] = "句1";
      loading = false;
    }
    expect(transMap[1]).toBeUndefined();
    expect(loading).toBe(true);
    expect(isCurrentTransReq(gate, req2)).toBe(true);

    if (isCurrentTransReq(gate, req2)) {
      transMap[2] = "句2";
      loading = false;
    }
    expect(transMap[2]).toBe("句2");
    expect(loading).toBe(false);
  });
});

describe("阅读锚点滚动", () => {
  // 左栏视口 200..1000，65% 线 = 720，默认锚点 30% = 440
  const top = 200;
  const bottom = 1000;

  it("旧句在视野中部：新句落到旧句高度", () => {
    expect(anchorScrollDelta(top, bottom, 500, 620)).toBe(120);
    // 同一行：不滚
    expect(anchorScrollDelta(top, bottom, 500, 500.4)).toBe(0);
  });

  it("旧句贴底：锚点钳到 65%，留出下方视野", () => {
    expect(anchorScrollDelta(top, bottom, 880, 1000)).toBe(280);
  });

  it("旧句已滚过视野：把新句拉回上沿", () => {
    expect(anchorScrollDelta(top, bottom, 100, 150)).toBe(-66);
  });

  it("旧句在视野下方：把新句拉回下沿", () => {
    expect(anchorScrollDelta(top, bottom, 1100, 1200)).toBe(216);
  });

  it("找不到旧句时退回 30% 舒适位", () => {
    expect(anchorScrollDelta(top, bottom, null, 500)).toBe(60);
  });
});

describe("译句按钮 / 失败不进 transMap", () => {
  it("失败不算已译：按钮为重试，空格应再请求", () => {
    expect(readerTransAction(false, false, true)).toBe("retry");
    expect(readerTransAction(false, true, false)).toBe("next");
    expect(readerTransAction(true, false, true)).toBe("busy");
    expect(readerTransAction(false, false, false)).toBe("translate");
  });

  it("失败只写 transErr，成功再清 error 并写入 transMap", () => {
    const transMap: Record<number, string> = {};
    let transErr: Record<number, string> = {};

    // 失败：不进 transMap
    transErr = { ...transErr, 1: "网关 503" };
    expect(transMap[1]).toBeUndefined();
    expect(readerTransAction(false, transMap[1] != null, transErr[1] != null)).toBe(
      "retry"
    );

    // 成功：写入译文并清该句 error
    transMap[1] = "正确译文";
    delete transErr[1];
    expect(transErr[1]).toBeUndefined();
    expect(readerTransAction(false, transMap[1] != null, transErr[1] != null)).toBe(
      "next"
    );
  });
});

describe("已选选择题翻译打包与解析", () => {
  it("阅读理解整题打包并按 Q / A–D 标签解析", () => {
    const payload = buildMcqTranslatePayload({
      n: 26,
      stem: "Business-method patents have recently aroused concern because of",
      options: {
        A: "their limited value to businesses.",
        B: "their connection with asset allocation.",
        C: "the possible restriction on their granting.",
        D: "the controversy over their authorization.",
      },
    });
    expect(payload).toContain("Q: Business-method patents");
    expect(payload).toContain("A: their limited value");
    expect(payload).toContain("D: the controversy");

    const parsed = parseMcqTranslation(
      [
        "Q：商业方法专利近来引起担忧，是因为",
        "A. 它们对企业的价值有限。",
        "B：它们与资产配置有关。",
        "C、对其授予可能施加限制。",
        "D) 对其授权存在争议。",
      ].join("\n"),
      ["A", "B", "C", "D"],
      true
    );
    expect(parsed.stem).toBe("商业方法专利近来引起担忧，是因为");
    expect(parsed.options.A).toBe("它们对企业的价值有限。");
    expect(parsed.options.B).toBe("它们与资产配置有关。");
    expect(parsed.options.C).toBe("对其授予可能施加限制。");
    expect(parsed.options.D).toBe("对其授权存在争议。");
    expect(parsed.raw).toBeUndefined();
  });

  it("完形填空无题干时仅打包选项，无标签时按行兜底", () => {
    const payload = buildMcqTranslatePayload({
      n: 1,
      stem: "",
      options: { A: "affected", B: "achieved", C: "extracted", D: "restored" },
    });
    expect(payload).not.toContain("Q:");
    expect(payload.length).toBeGreaterThanOrEqual(12);

    const parsed = parseMcqTranslation(
      "影响\n实现\n提取\n恢复",
      ["A", "B", "C", "D"],
      false
    );
    expect(parsed.stem).toBeUndefined();
    expect(parsed.options).toEqual({ A: "影响", B: "实现", C: "提取", D: "恢复" });
  });

  it("模型返回单段无结构译文时保留 raw 兜底不丢内容", () => {
    const parsed = parseMcqTranslation(
      "这道题问的是商业方法专利引起担忧的原因，各选项分别讨论价值、资产配置、授予限制与授权争议。",
      ["A", "B", "C", "D"],
      true
    );
    expect(parsed.raw).toContain("商业方法专利");
    expect(Object.keys(parsed.options)).toHaveLength(0);
  });
});

describe("选择题译文完整性校验（防止残缺译文落入缓存锁死）", () => {
  const q32Payload = buildMcqTranslatePayload({
    n: 32,
    stem: "The author suggests that the “two-step-flow theory”",
    options: {
      A: "serves as a solution to marketing problems.",
      B: "has helped explain certain prevalent trends.",
      C: "has won support from influentials.",
      D: "requires solid evidence for its validity.",
    },
  });

  it("拦截只翻译了题干与单个选项的残缺译文", () => {
    expect(
      isValidTranslationForSource(
        q32Payload,
        "作者认为“两级传播理论”\n有助于解释某些流行趋势。"
      )
    ).toBe(false);
    expect(
      isValidTranslationForSource(
        q32Payload,
        "Q: 作者认为“两级传播理论”\nB: 有助于解释某些流行趋势。"
      )
    ).toBe(false);
  });

  it("放行完整的带标签译文与行数严格对齐的无标签译文", () => {
    expect(
      isValidTranslationForSource(
        q32Payload,
        [
          "Q: 作者认为“两级传播理论”",
          "A: 可作为营销问题的解决方案。",
          "B: 有助于解释某些流行趋势。",
          "C: 赢得了有影响力者的支持。",
          "D: 需要确凿证据来证实其有效性。",
        ].join("\n")
      )
    ).toBe(true);
    expect(
      isValidTranslationForSource(
        q32Payload,
        [
          "作者认为“两级传播理论”",
          "可作为营销问题的解决方案。",
          "有助于解释某些流行趋势。",
          "赢得了有影响力者的支持。",
          "需要确凿证据来证实其有效性。",
        ].join("\n")
      )
    ).toBe(true);
  });

  it("普通单句不受选择题规则影响", () => {
    expect(
      isValidTranslationForSource(
        "In his book The Tipping Point, Malcolm Gladwell argues that social epidemics are driven by influentials.",
        "在《引爆点》一书中，马尔科姆·格拉德威尔认为社会流行潮由有影响力者推动。"
      )
    ).toBe(true);
  });
});
