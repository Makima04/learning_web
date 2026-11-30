import type { DsBigSceneGuide } from "@/data/kg/cs408DsBigTaxonomy";
import type { Cs408HandoutQuestion } from "@/lib/kg/cs408Handouts";
import type { KnowledgePoint } from "@/lib/kg/types";

export const CO_CPU_KPS: readonly KnowledgePoint[] = [
  { id: "co.cpu.reg", name: "CPU 功能与寄存器结构", freq: 4, bigWeight: 0.2 },
  { id: "co.cpu.cycle", name: "指令周期与执行过程", freq: 4, bigWeight: 0.3 },
  { id: "co.cpu.datapath", name: "数据通路与总线控制", freq: 5, bigWeight: 0.85 },
  { id: "co.cpu.hardsoft", name: "硬布线与微程序控制器", freq: 4, bigWeight: 0.45 },
  { id: "co.cpu.pipeline", name: "指令流水线与冒险", freq: 5, bigWeight: 0.85 },
  { id: "co.cpu.smp", name: "多处理器与硬件多线程", freq: 3, bigWeight: 0.15 },
];

export const CO_CPU_SCENE_GUIDES: Readonly<Partial<Record<string, DsBigSceneGuide>>> = {
  "co.cpu.reg": {
    opening: "先区分用户可见寄存器（通用寄存器、PSW、PC）与透明寄存器（MAR、MDR、IR、暂存器），再核对各部件位宽与机器字长、指令字长、存储字长的对应关系。",
    steps: [
      "ALU 运算位数、通用寄存器宽度一定等于机器字长；IR 位数等于指令字长；MAR 位数取决于物理地址空间大小，MDR 位数等于存储字长。",
      "用户/程序员可见：通用寄存器组、程序计数器 PC、程序状态字 PSW（标志位）；对汇编程序员透明：IR、MAR、MDR、指令译码器 ID、暂存寄存器。",
      "条件转移/中断判断看 PSW 中的标志位（ZF/CF/OF/SF），注意无符号溢出看 CF，有符号溢出看 OF。",
    ],
    check: "勿把 PC 算作通用寄存器（特例除外），也不要把「指令字长」与「机器字长」混为一谈。",
  },
  "co.cpu.cycle": {
    opening: "指令周期分为取指（FE）、间址（IND）、执行（EX）、中断（INT）四个子周期；先用触发器/周期标志判断当前处于哪个周期，再看每个周期内微操作与主存访存的先后依赖。",
    steps: [
      "取指周期固定动作：PC → MAR → 读主存 → MDR → IR，同时 PC + 指令长度 → PC；所有指令的取指周期完全相同。",
      "间址周期：把 IR（或 MDR）中的形式地址送到 MAR 读主存，取回有效地址 EA；只有需要间接寻址的指令才进入间址周期。",
      "中断周期（由中断隐指令完成）：关中断 → 保存断点（PC 入栈/存 0 号单元）→ 引出中断服务程序入口地址（向量地址送 PC）。",
    ],
    check: "时钟周期以相邻状态单元间组合逻辑的最大延迟为基准；处理器并非每个时钟脉冲都开始执行一条新指令（多周期或流水停顿时除外）。",
  },
  "co.cpu.smp": {
    opening: "多处理器重点区分 Flynn 分类（SISD/SIMD/MIMD）、共享存储器结构（UMA/NUMA）以及硬件多线程（细粒度/粗粒度/SMT）对发射与上下文切换的差异。",
    steps: [
      "Flynn 分类看指令流与数据流数量：单核属于 SISD；向量/阵列处理器属于 SIMD；多核/多处理器属于 MIMD；MISD 仅用于特定容错流水结构。",
      "共享存储对称多处理器（SMP/UMA）各核访存延迟一致，NUMA 本地内存比远端内存快；核心难题是私有 Cache 一致性（监听/目录协议）。",
      "同时多线程（SMT / 超线程）可在同一时钟周期内发射来自不同线程的多条指令，共享执行单元但各自保留一套 PC 与寄存器状态。",
    ],
    check: "多核处理器每个核有独立 PC 和通用寄存器组，但通常共享末级 Cache（LLC）和主存总线。",
  },
};

const EXAM_CO_CPU_SCENE_OVERRIDES: Readonly<Record<string, string>> = {
  "cs408-2010-q12": "co.cpu.cycle",
  "cs408-2019-q16": "co.cpu.cycle",
};

const WANGDAO_SECTION_TO_SCENE: Readonly<Record<string, string>> = {
  "5.1": "co.cpu.reg",
  "5.2": "co.cpu.cycle",
  "5.3": "co.cpu.datapath",
  "5.4": "co.cpu.hardsoft",
  "5.6": "co.cpu.pipeline",
  "5.7": "co.cpu.smp",
};

export function resolveCoCpuScene(question: Cs408HandoutQuestion, defaultScene: string): string {
  if (!defaultScene.startsWith("co.cpu.")) return defaultScene;
  if (question.source === "exam") {
    return EXAM_CO_CPU_SCENE_OVERRIDES[question.id] ?? defaultScene;
  }
  return WANGDAO_SECTION_TO_SCENE[question.item.section] ?? defaultScene;
}
