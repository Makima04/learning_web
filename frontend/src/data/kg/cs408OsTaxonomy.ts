import type { DsBigSceneGuide } from "@/data/kg/cs408DsBigTaxonomy";
import type { Cs408HandoutQuestion } from "@/lib/kg/cs408Handouts";
import type { KnowledgePoint } from "@/lib/kg/types";

export const OS_INTRO_KPS: readonly KnowledgePoint[] = [
  { id: "os.intro.feat", name: "OS 概念与基本特征", freq: 3, bigWeight: 0.1 },
  { id: "os.intro.history", name: "OS 发展历程与内核架构", freq: 3, bigWeight: 0.15 },
  { id: "os.intro.int", name: "运行环境、中断与系统调用", freq: 4, bigWeight: 0.3 },
  { id: "os.intro.vm", name: "虚拟机与容器", freq: 3, bigWeight: 0.15 },
];

export const OS_PROCESS_KPS: readonly KnowledgePoint[] = [
  { id: "os.proc.pcb", name: "进程概念、PCB 与状态转换", freq: 5, bigWeight: 0.35 },
  { id: "os.proc.thread", name: "线程、协程与线程模型", freq: 4, bigWeight: 0.25 },
  { id: "os.proc.sched-basic", name: "调度时机、指标与调度器", freq: 4, bigWeight: 0.3 },
  { id: "os.proc.sched", name: "调度算法（FCFS/SJF/RR/多级反馈）", freq: 5, bigWeight: 0.7 },
  { id: "os.proc.sync", name: "同步互斥与信号量/管程", freq: 5, bigWeight: 0.85 },
  { id: "os.proc.classic", name: "经典同步问题", freq: 5, bigWeight: 0.8 },
  { id: "os.proc.deadlock", name: "死锁（条件/避免/银行家/检测）", freq: 5, bigWeight: 0.75 },
];

export const OS_MEM_KPS: readonly KnowledgePoint[] = [
  { id: "os.mem.alloc", name: "连续分配与动态分区", freq: 3, bigWeight: 0.3 },
  { id: "os.mem.page", name: "基本分页与多级页表", freq: 5, bigWeight: 0.65 },
  { id: "os.mem.seg", name: "分段与段页式管理", freq: 4, bigWeight: 0.35 },
  { id: "os.mem.virt", name: "请求分页与虚拟地址变换", freq: 5, bigWeight: 0.7 },
  { id: "os.mem.replace", name: "页面置换算法（OPT/FIFO/LRU/Clock）", freq: 5, bigWeight: 0.8 },
  { id: "os.mem.thrash", name: "抖动与工作集", freq: 3, bigWeight: 0.35 },
];

export const OS_FILE_KPS: readonly KnowledgePoint[] = [
  { id: "os.file.struct", name: "文件逻辑/物理结构", freq: 4, bigWeight: 0.4 },
  { id: "os.file.dir", name: "目录结构与路径检索", freq: 4, bigWeight: 0.3 },
  { id: "os.file.share", name: "文件共享、软硬链接与保护", freq: 4, bigWeight: 0.3 },
  { id: "os.file.alloc", name: "磁盘分配（连续/链接/索引）", freq: 4, bigWeight: 0.45 },
  { id: "os.file.fs", name: "文件系统实现与空闲管理", freq: 3, bigWeight: 0.4 },
];

export const OS_IO_KPS: readonly KnowledgePoint[] = [
  { id: "os.io.hw", name: "I/O 控制方式与设备管理", freq: 3, bigWeight: 0.25 },
  { id: "os.io.spool", name: "缓冲管理与 SPOOLing", freq: 3, bigWeight: 0.3 },
  { id: "os.io.dev", name: "设备独立性、分配与驱动", freq: 3, bigWeight: 0.25 },
  { id: "os.io.disk", name: "磁盘调度与 SSD", freq: 4, bigWeight: 0.45 },
];

export const OS_SCENE_GUIDES: Readonly<Partial<Record<string, DsBigSceneGuide>>> = {
  "os.intro.history": {
    opening: "区分批处理（单道/多道）、分时（时间片轮转、交互性）与实时系统的核心指标，以及大内核（宏内核）与微内核在性能、可靠性和跨态消息开销上的权衡。",
    steps: [
      "多道批处理提高系统吞吐量和资源利用率，但无交互性；分时系统追求及时响应（时间片轮转），支持多用户同时交互。",
      "宏内核将进程管理、内存、文件系统等全放内核态，性能高但隔离性弱；微内核仅保留 IPC/基础调度在内核态，服务放用户态进程，可靠性与可扩展性高。",
      "分层结构、模块化内核与外核各自解决单向依赖、动态加载与硬件抽象开销问题。",
    ],
    check: "多道程序设计需要中断与通道/DMA 配合才能让 CPU 与 I/O 并行，且系统开销通常高于单道系统。",
  },
  "os.intro.vm": {
    opening: "虚拟机管理程序（VMM / Hypervisor）区分 Type 1（裸金属，直接跑在硬件上）与 Type 2（寄宿式，跑在宿主 OS 之上），以及全虚拟化、半虚拟化与容器的隔离粒度。",
    steps: [
      "Type 1 VMM 直接管理物理硬件、自身运行在最高特权级，性能与隔离性优于寄宿在宿主 OS 上的 Type 2 VMM。",
      "敏感指令未必全是特权指令（如 x86 部分读取特权状态的指令在用户态不陷入）；全虚拟化用二进制翻译/硬件辅助（VT-x）截获，半虚拟化修改 Guest OS 用 Hypercall。",
      "容器共享宿主 OS 内核，靠 Namespace（隔离视图）和 Cgroup（限制资源）实现轻量隔离，启动快、开销小。",
    ],
    check: "虚拟机虚拟化硬件并运行完整 Guest OS；容器只隔离用户态运行环境，不虚拟化硬件也不运行独立内核。",
  },
  "os.proc.thread": {
    opening: "进程是资源分配的基本单位，线程是调度的基本单位；重点区分用户级线程（ULT）、内核级线程（KLT）以及多对一、一对一、多对多模型对并发与阻塞的影响。",
    steps: [
      "同进程内线程共享地址空间、全局变量、打开文件表与信号处理，但各自拥有独立的线程控制块（TCB）、程序计数器 PC、寄存器现场与用户/内核栈。",
      "用户级线程切换无需陷入内核，开销极小，但一个线程阻塞（如系统调用）会导致整个进程阻塞，且无法利用多核并行。",
      "内核级线程由 OS 内核感知并调度，支持多核并行与单线程阻塞不影响其他线程，但创建与切换需要用户态/内核态切换。",
    ],
    check: "协程是用户态协作式调度的轻量执行流，同一时刻通常只有一个协程在线程内运行，主动让出控制权。",
  },
  "os.proc.sched-basic": {
    opening: "先分清高级（作业）、中级（内存挂起）、低级（CPU）三级调度，再判断哪些事件允许剥夺/调度（临界区或关中断时不可调度），最后核对周转时间与带权周转时间公式。",
    steps: [
      "不可进行进程调度的时机：处理中断过程中、进程处于 OS 内核程序临界区中、需要完全屏蔽中断的原子操作期间。",
      "周转时间 = 完成时间 − 到达时间；带权周转时间 = 周转时间 / 实际运行时间（恒 ≥ 1）；等待时间 = 周转时间 − 运行时间 − I/O 时间。",
      "区分用户级调度与内核级调度：进程切换一定伴随地址空间（页表/TLB）切换，同进程内线程切换不切换地址空间。",
    ],
    check: "进程处于「普通临界区」（非内核锁/可抢占）时在抢占式系统下仍可被调度，只有不可抢占内核临界区才禁止切换。",
  },
  "os.mem.seg": {
    opening: "分页面向物理内存复用（一维地址、消除外部碎片、页内碎片），分段面向逻辑模块化与共享保护（二维地址、外部碎片、无内部碎片）；段页式结合两者，先查段表再查页表。",
    steps: [
      "段表项包含：段号、段长（用于越界检查！）、段基址（或页表始址）；访问时必须同时检查段号是否越界、段内偏移是否 ≥ 段长。",
      "段页式地址结构为〈段号, 页号, 页内偏移〉，但仍属于二维逻辑地址空间（程序员需显式指定段号与段内地址）。",
      "无快表时：分页需 2 次访存（1 次页表 + 1 次数据），段页式需 3 次访存（1 次段表 + 1 次页表 + 1 次数据）。",
    ],
    check: "分段更容易实现信息共享和保护（按逻辑模块赋读/写/执行权限），纯分页一个页面可能混装代码与数据而不易共享。",
  },
  "os.mem.replace": {
    opening: "页面置换题先看物理块数、是否命中已有页面、以及淘汰策略（OPT/FIFO/LRU/Clock/改进型 Clock），再逐次画出驻留块状态统计缺页次数与置换次数。",
    steps: [
      "OPT（最佳）淘汰未来最久不用的页（理论下界）；FIFO 淘汰最早进入的页（唯一可能出现 Belady 异常的常见算法）；LRU 淘汰最近最久未用的页（需硬件/栈支持，无 Belady 异常）。",
      "简单 Clock（NRU）：按循环指针扫描，访问位为 1 则清 0 跳过，遇到第一个访问位为 0 的页淘汰并指针下移。",
      "改进型 Clock（使用位 A，修改位 M）：第 1 轮找 (0,0) 不改位；第 2 轮找 (0,1) 并把扫过的 A 置 0；若失败则重复第 1、2 轮。",
    ],
    check: "缺页次数包含初始装入空页框的次数，置换次数只统计「页框已满且替换旧页」的次数；两者不一定相等。",
  },
  "os.file.share": {
    opening: "文件共享与保护题重点区分硬链接（共享同一 inode）与符号/软链接（独立 inode 存路径），并严格分开磁盘硬链接计数（i_nlink）与内存打开引用计数（i_count）。",
    steps: [
      "硬链接：多个目录项指向同一 inode，创建时 i_nlink + 1，删除目录项时 i_nlink − 1；一般不允许跨文件系统或对目录建硬链接。",
      "符号链接（软链接）：独立文件、独立 inode，不改原文件 i_nlink；删原文件后软链接变成悬空指针，访问报错。",
      "空间回收条件：只有当磁盘硬链接计数 i_nlink = 0 且内存打开计数 i_count = 0 时，才真正释放 inode 与数据块。",
    ],
    check: "两个进程分别 open 同一文件的不同硬链接，会得到各自独立的打开文件表项与读写指针，但共享同一个内存 inode。",
  },
  "os.io.dev": {
    opening: "I/O 软件层次从上到下：用户层 I/O → 设备独立性软件 → 设备驱动程序 → 中断处理程序 → 硬件；设备分配需综合考虑设备类型、权限、状态与逻辑-物理映射。",
    steps: [
      "设备独立性（设备无关性）：应用程序使用逻辑设备名请求设备，系统通过逻辑设备表（LUT）将其映射到具体物理设备，便于替换设备与驱动。",
      "独占设备（如打印机）一次仅分配给一个进程；共享设备（如磁盘）可被多进程分时共享；虚拟设备（SPOOLing）把独占设备改造成共享逻辑设备。",
      "安全分配方式分配设备后阻塞进程，不会发生死锁；不安全分配方式允许进程继续申请其他设备，可能死锁。",
    ],
    check: "设备分配先后顺序通常是：先分配设备（DCT），再分配控制器（COCT），最后分配通道（CHCT）。",
  },
};

const EXAM_OS_OVERRIDES: Readonly<Record<string, string>> = {
  // os-intro
  "cs408-2023-q23": "os.intro.history",
  "cs408-2016-q23": "os.intro.history",
  "cs408-2017-q28": "os.intro.history",
  // os-process
  "cs408-2016-q30": "os.proc.thread",
  "cs408-2018-q25": "os.proc.thread",
  "cs408-2019-q23": "os.proc.thread",
  "cs408-2022-q25": "os.proc.thread",
  "cs408-2024-q23": "os.proc.thread",
  "cs408-2025-q23": "os.proc.thread",
  // os-mem
  "cs408-2014-q30": "os.mem.replace",
  "cs408-2015-q27": "os.mem.replace",
  "cs408-2016-q28": "os.mem.replace",
  "cs408-2019-q28": "os.mem.replace",
  "cs408-2020-q29": "os.mem.replace",
  "cs408-2021-q29": "os.mem.replace",
  "cs408-2022-q30": "os.mem.replace",
  "cs408-2024-q29": "os.mem.replace",
  "cs408-2025-q28": "os.mem.replace",
  "cs408-2026-q28": "os.mem.replace",
  // os-file
  "cs408-2009-q31": "os.file.share",
  "cs408-2017-q31": "os.file.share",
  "cs408-2018-q32": "os.file.share",
  "cs408-2021-q30": "os.file.share",
  "cs408-2025-q31": "os.file.share",
};

const THREAD_RE = /线程|协程|TCB|内核级|用户级|一对一|多对多/;
const SCHED_ALGO_RE = /FCFS|SJF|SRTF|RR|时间片|优先级|优先权|多级反馈|高响应比|HRRN|短作业|先来先服务/;
const SEG_RE = /分段|段页|段表|段号|二维/;
const REPLACE_RE = /置换|LRU|FIFO|OPT|CLOCK|Clock|缺页|Belady|页面淘汰/;
const FILE_SHARE_RE = /硬链接|软链接|符号链接|共享|保护|访问控制|权限|打开文件表/;
const IO_SPOOL_RE = /SPOOLing|假脱机|缓冲/;

export function resolveOsScene(question: Cs408HandoutQuestion, defaultScene: string): string {
  if (!defaultScene.startsWith("os.")) return defaultScene;
  if (question.source === "exam") {
    const ov = EXAM_OS_OVERRIDES[question.id];
    if (ov) return ov;
    const stem = question.item.stem;
    if (defaultScene === "os.proc.pcb" && THREAD_RE.test(stem)) return "os.proc.thread";
    if (defaultScene === "os.proc.sched" && !SCHED_ALGO_RE.test(stem)) return "os.proc.sched-basic";
    if (defaultScene === "os.mem.page" && SEG_RE.test(stem)) return "os.mem.seg";
    if (defaultScene === "os.mem.virt" && REPLACE_RE.test(stem)) return "os.mem.replace";
    if (defaultScene === "os.file.dir" && FILE_SHARE_RE.test(stem)) return "os.file.share";
    if (defaultScene === "os.io.spool" && !IO_SPOOL_RE.test(stem)) return "os.io.dev";
    return defaultScene;
  }

  const sec = question.item.section;
  const text = `${question.item.stem} ${(question.item.explanation ?? "").slice(0, 60)}`;
  if (defaultScene === "os.intro.feat") {
    if (sec === "1.2") return "os.intro.history";
    if (sec === "1.6") return "os.intro.vm";
    return "os.intro.feat";
  }
  if (defaultScene === "os.proc.pcb" && THREAD_RE.test(text)) return "os.proc.thread";
  if (defaultScene === "os.proc.sched" && !SCHED_ALGO_RE.test(text)) return "os.proc.sched-basic";
  if (defaultScene === "os.mem.page" && SEG_RE.test(text)) return "os.mem.seg";
  if (defaultScene === "os.mem.virt" && REPLACE_RE.test(text)) return "os.mem.replace";
  if (defaultScene === "os.file.dir" && FILE_SHARE_RE.test(text)) return "os.file.share";
  if (defaultScene === "os.io.spool" && !IO_SPOOL_RE.test(text)) return "os.io.dev";
  return defaultScene;
}
