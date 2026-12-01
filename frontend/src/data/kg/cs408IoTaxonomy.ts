import type { DsBigSceneGuide } from "@/data/kg/cs408DsBigTaxonomy";
import type { Cs408HandoutQuestion } from "@/lib/kg/cs408Handouts";
import type { KnowledgePoint } from "@/lib/kg/types";

export const CO_IO_KPS: readonly KnowledgePoint[] = [
  { id: "co.io.iface", name: "I/O 接口与编址方式", freq: 4, bigWeight: 0.15 },
  { id: "co.io.exception", name: "异常与内部中断机制", freq: 4, bigWeight: 0.15 },
  { id: "co.io.query", name: "程序查询与中断 I/O", freq: 5, bigWeight: 0.7 },
  { id: "co.io.dma", name: "DMA 方式", freq: 5, bigWeight: 0.75 },
];

export const CO_IO_SCENE_GUIDES: Readonly<Partial<Record<string, DsBigSceneGuide>>> = {
  "co.io.iface": {
    opening: "先分清 CPU 与 I/O 接口之间传输的三类信息（数据、状态、控制命令）各自对应的端口，再判断是统一编址（用访存指令）还是独立编址（用专用 I/O 指令）。",
    steps: [
      "I/O 接口内部核心寄存器：数据缓冲寄存器（DBR，双向或单向暂存数据）、状态寄存器（反映设备忙/就绪/错误）、控制寄存器（接收 CPU 控制命令）。状态口通常只读，控制口通常只写，部分接口可分时复用同一端口地址。",
      "独立编址（I/O 映射）：I/O 端口与主存地址空间相互独立，必须使用专门的 IN/OUT（I/O）特权指令，通过 I/O 控制线区分访存与访问外设。",
      "统一编址（存储器映射）：I/O 端口占用一部分主存地址空间，CPU 可直接用访存指令（如 LOAD/STORE）访问端口，无需专门 I/O 指令。",
    ],
    check: "I/O 指令通常在通用寄存器与 I/O 端口之间传送数据，且属于特权指令，用户态不能直接执行。",
  },
  "co.io.exception": {
    opening: "异常（内中断）与外部中断的核心区别在于来源和检测时机：异常源自当前正在执行的指令，在指令执行过程中检测；外部中断源自外设，在当前指令执行结束后检测。",
    steps: [
      "故障（Fault）：执行指令时发现的可恢复异常（如缺页、除 0 错/非法操作码前段），处理完后通常返回到**当前触发异常的指令**重新执行。",
      "自陷/陷阱（Trap）：有意安排的异常（如系统调用 syscall / int、断点指令），处理完后返回到**下一条指令**继续执行。",
      "终止（Abort）：无法恢复的致命硬件错误（如奇偶校验错、电源故障），直接终止当前进程，不再返回。",
    ],
    check: "访存缺页、除数为 0、溢出、非法指令均属于内部异常（内中断）；定时器到时、网络数据包到达、键盘/磁盘就绪才属于外部中断。",
  },
};

const EXAM_CO_IO_SCENE_OVERRIDES: Readonly<Record<string, string>> = {
  "cs408-2011-q20": "co.io.iface",
  "cs408-2012-q21": "co.io.iface",
  "cs408-2013-q19": "co.io.iface",
  "cs408-2014-q21": "co.io.iface",
  "cs408-2015-q21": "co.io.iface",
  "cs408-2017-q21": "co.io.iface",
  "cs408-2021-q20": "co.io.iface",
  "cs408-2026-q21": "co.io.iface",
  "cs408-2015-q22": "co.io.exception",
  "cs408-2016-q22": "co.io.exception",
  "cs408-2020-q18": "co.io.exception",
  "cs408-2020-q20": "co.io.exception",
  "cs408-2021-q21": "co.io.exception",
  "cs408-2023-q21": "co.io.exception",
};

const WANGDAO_SECTION_TO_SCENE: Readonly<Record<string, string>> = {
  "5.5": "co.io.exception",
  "7.1": "co.io.iface",
  "7.2": "co.io.iface",
  "7.3": "co.io.query",
  "4.3": "co.io.query",
};

export function resolveCoIoScene(question: Cs408HandoutQuestion, defaultScene: string): string {
  if (!defaultScene.startsWith("co.io.") || defaultScene === "co.io.dma") return defaultScene;
  if (question.source === "exam") {
    return EXAM_CO_IO_SCENE_OVERRIDES[question.id] ?? defaultScene;
  }
  return WANGDAO_SECTION_TO_SCENE[question.item.section] ?? defaultScene;
}
