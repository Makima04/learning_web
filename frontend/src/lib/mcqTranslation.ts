export interface McqTranslation {
  stem?: string;
  options: Record<string, string>;
  /** 模型未按行输出标签时的整段兜底译文 */
  raw?: string;
}

export interface McqSourceSpec {
  hasStem: boolean;
  optionKeys: string[];
}

/**
 * 识别打包后的选择题译文原文（Q: ... + 至少两个 A–G: 选项行）。
 * 普通单句/段落返回 null，不走选择题完整性校验。
 */
export function detectMcqSourceSpec(source: string): McqSourceSpec | null {
  const lines = String(source || "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return null;

  let hasStem = false;
  const optionKeys: string[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    const qMatch = line.match(/^Q\s*[:：]\s*(.+)$/i);
    if (qMatch && qMatch[1].trim()) {
      hasStem = true;
      continue;
    }
    const optMatch = line.match(/^([A-G])\s*[:：]\s*(.+)$/i);
    if (optMatch && optMatch[2].trim()) {
      const key = optMatch[1].toUpperCase();
      if (!seen.has(key)) {
        seen.add(key);
        optionKeys.push(key);
      }
      continue;
    }
    return null;
  }

  if (optionKeys.length < 2) return null;
  return { hasStem, optionKeys };
}

/** 解析整题译文为题干 + 各选项译文；容忍全角冒号/点号/括号及无标签按行兜底 */
export function parseMcqTranslation(
  zh: string,
  optionKeys: string[],
  hasStem: boolean
): McqTranslation {
  const keys = optionKeys.map((k) => k.toUpperCase());
  const keySet = new Set(keys);
  const lines = String(zh || "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  let stem: string | undefined;
  const options: Record<string, string> = {};
  let lastTarget: { kind: "stem" } | { kind: "opt"; key: string } | null = null;

  for (const line of lines) {
    const qMatch = line.match(/^(?:Q|题目|题干)\s*[:：.．、)\）]\s*(.*)$/i);
    if (qMatch && hasStem) {
      const val = qMatch[1].trim();
      stem = stem ? `${stem} ${val}` : val;
      lastTarget = { kind: "stem" };
      continue;
    }
    const optMatch = line.match(/^([A-G])\s*[:：.．、)\）]\s*(.*)$/i);
    if (optMatch) {
      const key = optMatch[1].toUpperCase();
      if (keySet.has(key)) {
        const val = optMatch[2].trim();
        options[key] = options[key] ? `${options[key]} ${val}` : val;
        lastTarget = { kind: "opt", key };
        continue;
      }
    }
    if (lastTarget) {
      if (lastTarget.kind === "stem") {
        stem = stem ? `${stem} ${line}` : line;
      } else {
        options[lastTarget.key] = options[lastTarget.key]
          ? `${options[lastTarget.key]} ${line}`
          : line;
      }
    }
  }

  const parsedOptCount = Object.keys(options).length;
  if (parsedOptCount === 0 && !stem) {
    if (hasStem && lines.length === keys.length + 1) {
      stem = lines[0];
      keys.forEach((k, i) => {
        options[k] = lines[i + 1];
      });
    } else if (!hasStem && lines.length === keys.length) {
      keys.forEach((k, i) => {
        options[k] = lines[i];
      });
    } else if (zh.trim()) {
      return { options: {}, raw: zh.trim() };
    }
  }

  return { stem, options };
}

/** 校验解析后的选择题译文是否包含完整题干（如有）与全部选项 */
export function isCompleteMcqTranslation(
  parsed: McqTranslation,
  optionKeys: string[],
  hasStem: boolean
): boolean {
  if (parsed.raw) return false;
  if (hasStem && !parsed.stem?.trim()) return false;
  return optionKeys.every((k) => Boolean(parsed.options[k.toUpperCase()]?.trim()));
}

/** 若原文为打包选择题，则要求译文包含完整题干与全部选项；普通句子直接放行 */
export function isValidMcqTranslationForSource(source: string, zh: string): boolean {
  const spec = detectMcqSourceSpec(source);
  if (!spec) return true;
  const parsed = parseMcqTranslation(zh, spec.optionKeys, spec.hasStem);
  return isCompleteMcqTranslation(parsed, spec.optionKeys, spec.hasStem);
}
