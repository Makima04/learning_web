import type { DsBigSceneGuide } from "@/data/kg/cs408DsBigTaxonomy";
import type { Cs408HandoutQuestion } from "@/lib/kg/cs408Handouts";
import type { KnowledgePoint } from "@/lib/kg/types";

export const CN_DLL_KPS: readonly KnowledgePoint[] = [
  { id: "cn.dll.framing", name: "成帧与差错控制（CRC/海明）", freq: 4, bigWeight: 0.3 },
  { id: "cn.dll.arq", name: "流量控制与可靠传输（ARQ/GBN/SR）", freq: 5, bigWeight: 0.55 },
  { id: "cn.dll.mac", name: "介质访问控制（CSMA/CD/CA）", freq: 4, bigWeight: 0.45 },
  { id: "cn.dll.wlan", name: "局域网与无线局域网（802.11）", freq: 4, bigWeight: 0.35 },
  { id: "cn.dll.eth", name: "以太网、交换机与 VLAN", freq: 4, bigWeight: 0.4 },
  { id: "cn.dll.ppp", name: "广域网与 PPP", freq: 2, bigWeight: 0.15 },
];

export const CN_NET_KPS: readonly KnowledgePoint[] = [
  { id: "cn.net.concept", name: "网络层功能、虚电路与 SDN", freq: 3, bigWeight: 0.2 },
  { id: "cn.net.ip", name: "IPv4 地址、分片与 NAT", freq: 5, bigWeight: 0.6 },
  { id: "cn.net.cidr", name: "子网划分、CIDR 与路由聚合", freq: 5, bigWeight: 0.7 },
  { id: "cn.net.icmp", name: "ICMP 与 ARP", freq: 3, bigWeight: 0.3 },
  { id: "cn.net.ipv6", name: "IPv6、多播与移动 IP", freq: 3, bigWeight: 0.25 },
  { id: "cn.net.route", name: "路由算法与协议（RIP/OSPF/BGP）", freq: 5, bigWeight: 0.7 },
  { id: "cn.net.router", name: "路由器结构与分组转发", freq: 4, bigWeight: 0.5 },
];

export const CN_TRANS_KPS: readonly KnowledgePoint[] = [
  { id: "cn.trans.udp", name: "传输层复用分用与 UDP", freq: 3, bigWeight: 0.25 },
  { id: "cn.trans.conn", name: "TCP 首部与连接管理（握手/挥手）", freq: 5, bigWeight: 0.65 },
  { id: "cn.trans.tcp", name: "TCP 可靠传输与流量控制", freq: 5, bigWeight: 0.75 },
  { id: "cn.trans.cong", name: "TCP 拥塞控制", freq: 5, bigWeight: 0.8 },
];

export const CO_DATA_KPS: readonly KnowledgePoint[] = [
  { id: "co.data.int", name: "数制、编码与定点数原反补移码", freq: 5, bigWeight: 0.45 },
  { id: "co.data.check", name: "校验码（奇偶/CRC/海明）", freq: 3, bigWeight: 0.3 },
  { id: "co.data.alu", name: "ALU 与加减乘除运算电路", freq: 4, bigWeight: 0.55 },
  { id: "co.data.float", name: "IEEE 754 浮点表示与范围", freq: 5, bigWeight: 0.65 },
  { id: "co.data.float-op", name: "浮点加减运算、舍入与溢出", freq: 4, bigWeight: 0.55 },
];

export const CO_MEM_KPS: readonly KnowledgePoint[] = [
  { id: "co.mem.hier", name: "存储层次、局部性与外存/SSD", freq: 4, bigWeight: 0.3 },
  { id: "co.mem.sram-dram", name: "主存芯片（SRAM/DRAM）与刷新", freq: 4, bigWeight: 0.45 },
  { id: "co.mem.connect", name: "主存扩展、多模块交叉与双口", freq: 4, bigWeight: 0.55 },
  { id: "co.mem.cache", name: "Cache 映射/替换/写策略", freq: 5, bigWeight: 0.8 },
  { id: "co.mem.virt", name: "虚拟存储器与 TLB", freq: 5, bigWeight: 0.75 },
];

export const CO_ISA_KPS: readonly KnowledgePoint[] = [
  { id: "co.isa.format", name: "指令格式与操作码扩展", freq: 5, bigWeight: 0.5 },
  { id: "co.isa.addr", name: "指令寻址方式与有效地址", freq: 5, bigWeight: 0.55 },
  { id: "co.isa.asm", name: "程序的机器级代码表示", freq: 4, bigWeight: 0.65 },
  { id: "co.isa.ciscrisc", name: "CISC 与 RISC", freq: 3, bigWeight: 0.2 },
];

export const DS_TREE_KPS: readonly KnowledgePoint[] = [
  { id: "ds.tree.concept", name: "树的基本概念与性质", freq: 3, bigWeight: 0.2 },
  { id: "ds.tree.bt", name: "二叉树性质与存储", freq: 5, bigWeight: 0.5 },
  { id: "ds.tree.trav", name: "遍历（递归/非递归/层次）", freq: 5, bigWeight: 0.7 },
  { id: "ds.tree.thread", name: "线索二叉树", freq: 3, bigWeight: 0.25 },
  { id: "ds.tree.forest", name: "树/森林与二叉树转换", freq: 3, bigWeight: 0.35 },
  { id: "ds.tree.huffman", name: "哈夫曼树与编码", freq: 4, bigWeight: 0.45 },
  { id: "ds.tree.uf", name: "并查集", freq: 3, bigWeight: 0.4 },
];

export const DS_GRAPH_KPS: readonly KnowledgePoint[] = [
  { id: "ds.graph.concept", name: "图的基本概念与连通性", freq: 4, bigWeight: 0.25 },
  { id: "ds.graph.store", name: "邻接矩阵/邻接表与存储", freq: 4, bigWeight: 0.35 },
  { id: "ds.graph.dfs-bfs", name: "DFS/BFS 与应用", freq: 5, bigWeight: 0.65 },
  { id: "ds.graph.mst", name: "最小生成树（Prim/Kruskal）", freq: 4, bigWeight: 0.55 },
  { id: "ds.graph.sp", name: "最短路径（Dijkstra/Floyd）", freq: 4, bigWeight: 0.6 },
  { id: "ds.graph.topo", name: "拓扑排序与关键路径", freq: 4, bigWeight: 0.55 },
];

export const CN_CO_DS_SCENE_GUIDES: Readonly<Partial<Record<string, DsBigSceneGuide>>> = {
  "cn.dll.arq": {
    opening: "滑动窗口协议核心比较发送窗口 WT 与接收窗口 WR 相对于序号空间 2^n 的约束，以及单帧/累计确认对超时重传的影响。",
    steps: [
      "停止-等待：WT=1, WR=1；GBN：1 ≤ WT ≤ 2^n − 1, WR=1（累计确认，超时重传所有已发未确认帧）；SR：WT + WR ≤ 2^n 且通常 WT = WR ≤ 2^(n-1)。",
      "信道利用率 U = (WT × T_frame) / (T_frame + RTT + T_ack)（不超过 1）；若序号位数过小导致窗口受限，先把 WT 截断为协议允许上限。",
      "SR 接收方缓存失序但落在接收窗口内的帧，并逐帧确认。",
    ],
    check: "题目说「收到 k 号帧的累计确认」时，说明 k 号及之前的所有帧均已被正确接收，窗口直接滑动到 k+1。",
  },
  "cn.dll.wlan": {
    opening: "IEEE 802.11 无线局域网采用 CSMA/CA（碰撞避免而非检测），重点掌握 IFS 帧间间隔（SIFS < PIFS < DIFS）、RTS/CTS 预约机制与 4 地址帧格式。",
    steps: [
      "DIFS 最长，用于竞争信道发送新数据帧；SIFS 最短，用于立刻回复 ACK、CTS 或分片后续帧。",
      "802.11 帧地址字段（ToDS / FromDS）：基础设施模式下常见 3 个地址（地址1=接收端RA，地址2=发送端TA，地址3=目的/源站地址）。",
      "隐藏站问题靠 RTS/CTS 握手解决（NAV 虚拟载波监听）。",
    ],
    check: "无线局域网不能像有线以太网那样边发边检测碰撞（信号衰减大且无法同时收发），因此不采用 CSMA/CD。",
  },
  "cn.net.concept": {
    opening: "网络层负责异构网络互联与分组转发；先区分数据报网络（无连接、逐包独立路由）与虚电路网络（先建路径状态、不等于电路交换预留固定物理带宽），以及 SDN 控制平面与数据平面分离。",
    steps: [
      "数据报服务不保证按序与可靠交付，路由器仅依据目的 IP 地址查转发表转发。",
      "虚电路（VC）虽沿固定逻辑路径按序转发，但链路仍采用统计复用，无需为每条虚电路预留独占带宽。",
      "SDN 将路由计算（控制平面，集中式控制器）与分组转发（数据平面，OpenFlow 流表）分离。",
    ],
    check: "传输层提供进程到进程的端到端通信，网络层提供主机到主机的分组交付。",
  },
  "cn.net.cidr": {
    opening: "CIDR 与子网划分题遵循三步：先将 IP 与掩码按位与得网络地址，再按主机位全 0/全 1 定网络与广播地址，多网段聚合时取最长公共前缀。",
    steps: [
      "可用主机地址数 = 2^(主机位数) − 2（排除全 0 网络地址和全 1 广播地址）；/31 点对点链路和 /32 主机路由除外。",
      "路由聚合（超网）：把多个连续子网写成二进制，找出从最高位起完全相同的公共前缀长度 k，聚合网络为「公共前缀 + 补 0 / k」。",
      "路由器查表遵循**最长前缀匹配（LPM）**原则：多个表项同时匹配目的 IP 时，选子网掩码 1 最多的那一条。",
    ],
    check: "做聚合题务必核对子网数量是否为 2 的幂且地址块连续对齐，否则聚合后会把不属于自己的网段也包进去。",
  },
  "cn.net.router": {
    opening: "路由器在网络层隔离广播域（也隔离冲突域），核心掌握路由表字段（目的网络、掩码、下一跳、出接口）与跨网段转发时 IP 不变、MAC 逐跳改变的规律。",
    steps: [
      "路由表中的「下一跳 IP」必须是与当前路由器某出接口处于同一直接相连子网的相邻路由器接口 IP，或是「直接交付」。",
      "分组在跨越路由器转发过程中：源 IP、目的 IP（不考虑 NAT）保持不变；源 MAC、目的 MAC 每经过一跳重新封装。",
      "默认路由写作 0.0.0.0/0（掩码最短），只有当所有更具体路由表项都不匹配时才使用。",
    ],
    check: "二层交换机隔离冲突域不隔离广播域；路由器既隔离冲突域又隔离广播域。",
  },
  "cn.trans.conn": {
    opening: "TCP 三次握手同步双方初始序号 seq 并确认双工收发能力，四次挥手由双方各自关闭一个方向的字节流，主动关闭方在发完最后 ACK 后须等待 2MSL。",
    steps: [
      "三次握手：SYN=1, seq=x → SYN=1, ACK=1, seq=y, ack=x+1 → ACK=1, seq=x+1, ack=y+1（第三次握手可携带应用层数据，前两次 SYN 均消耗 1 个序号）。",
      "四次挥手：FIN=1, seq=u → ACK=1, ack=u+1（半关闭）→ FIN=1, ACK=1, seq=w, ack=u+1 → ACK=1, seq=u+1, ack=w+1。",
      "TIME_WAIT 等待 2MSL 的目的：确保最后的 ACK 能到达对端，并使本连接产生的所有旧报文段在网络中消逝。",
    ],
    check: "SYN=1 或 FIN=1 的报文段即使不带数据，也会消耗 1 个序号；纯 ACK 报文段不消耗序号。",
  },
  "co.data.float-op": {
    opening: "浮点加减按「对阶（小阶向大阶看齐）→ 尾数加减 → 规格化（左规/右规）→ 舍入 → 溢出判断」五步执行。",
    steps: [
      "对阶时小阶向大阶对齐，阶码增大、尾数右移，不会发生阶码上溢或下溢，但可能丢失低位精度。",
      "右规（尾数绝对值过大）和舍入（0 舍 1 入引起尾数进位）都使阶码 +1，可能引起**阶码上溢**；左规使阶码 −1，可能引起**阶码下溢**。",
      "尾数溢出（如双符号位 01 或 10）不代表整个浮点数溢出，可通过右规恢复。",
    ],
    check: "浮点数的溢出仅取决于**阶码**是否超出范围，而不是尾数是否进位。",
  },
  "co.mem.connect": {
    opening: "主存扩展分位扩展（增加数据线/芯片并联，字数不变位数乘 k）、字扩展（地址线经译码器片选，位数不变字数乘 m）与字位同时扩展；多模块交叉看低位交叉的流水访存周期。",
    steps: [
      "芯片总片数 = (目标总容量位数) / (单片容量位数) = (目标字数 / 单片字数) × (目标位数 / 单片位数)。",
      "低位交叉编址（m 体，总线传输周期 τ，存取周期 T）：连续读 m 个字耗时 T + (m − 1)τ；要实现无等待流水，需满足 m ≥ T / τ。",
      "双口 RAM 允许两个端口同时读同一单元，或同时读写不同单元；同时写入或一读一写同一单元会发生冲突。",
    ],
    check: "多体低位交叉存储器中，相邻地址分配到相邻存储体，因此主存地址最低 log2(m) 位是体号。",
  },
  "co.isa.addr": {
    opening: "寻址方式决定如何从指令字中的形式地址 A 计算出操作数有效地址 EA：先看是否访存、再看是否用寄存器（PC/基址/变址）做偏移基准。",
    steps: [
      "立即寻址（操作数就在指令中，0 次访存）→ 寄存器寻址（EA=Ri，0 次访存）→ 直接寻址（EA=A，1 次访存）→ 寄存器间接（EA=(Ri)，1 次访存）→ 一次间接（EA=(A)，2 次访存）。",
      "相对寻址：EA = (PC) + A（A 为补码位移量，注意取指后 PC 已指向下一条指令！），用于程序浮动与分支转移。",
      "基址寻址（基址寄存器 BR 面向 OS 分配、对用户透明，支持多道程序重定位）vs 变址寻址（变址寄存器 IX 面向用户，适合数组循环访问）。",
    ],
    check: "计算相对寻址目标地址时，务必先确认当前 PC 是「本指令地址 + 本指令长度」，再加补码位移量 A。",
  },
  "co.isa.asm": {
    opening: "机器级代码重点看三件事：寄存器与栈帧布局（ESP/EBP 或 sp、返回地址与参数压栈顺序）、条件码标志（CF/ZF/SF/OF）与条件跳转语义、以及大小端存储字节序。",
    steps: [
      "小端方式（x86/RISC-V）：低有效字节存低地址，高有效字节存高地址；大端方式相反。",
      "CALL 指令先将返回地址（下条指令 PC）压栈，再跳转到被调函数；RET 从栈顶弹出返回地址送入 PC。",
      "无符号比较（如 jbe/bgt）看 CF 与 ZF；有符号比较（如 jl/jg）看 SF、OF 与 ZF。",
    ],
    check: "在 C 语言数组/结构体对齐题中，先确认按多少字节边界对齐，再算成员偏移与结构体总大小（须为最大对齐值的整数倍）。",
  },
  "ds.tree.concept": {
    opening: "树的通用性质核心公式：结点总数 n = 1 + 所有结点度数之和（即边数 e + 1），且叶子结点数与各度结点数满足握手关系。",
    steps: [
      "度为 m 的树中，第 i 层（根为第 1 层）至多有 m^(i-1) 个结点；高度为 h 的 m 叉树至多有 (m^h - 1)/(m - 1) 个结点。",
      "树中结点数 n 与分支数（边数）e 满足 n = e + 1；若各度结点数为 n0, n1, ..., nk，则 n = ∑ni 且 e = ∑(i × ni)。",
      "区分「度为 m 的树」（至少有一个度为 m 的结点）与「m 叉树」（允许所有结点度均小于 m，甚至为空树）。",
    ],
    check: "求 k 叉树叶子数 n0 时，联立 n = n0 + n1 + ... + nk 与 n - 1 = n1 + 2n2 + ... + k·nk 直接消元即可。",
  },
  "ds.graph.concept": {
    opening: "图的基本概念围绕顶点数 |V|、边数 |E|、度数关系与连通性展开；务必区分无向图与有向图、连通图与强连通图的最少/最多边数界限。",
    steps: [
      "无向图所有顶点度数之和 = 2|E|（恒为偶数）；有向图所有顶点出度之和 = 入度之和 = |E|。",
      "n 个顶点的无向图：确保任何情况下都连通，至少需要 C(n-1, 2) + 1 条边；要保持连通最少需 n - 1 条边（生成树）。",
      "n 个顶点的有向图：强连通至少需要 n 条边（构成一个有向环），完全有向图有 n(n-1) 条边。",
    ],
    check: "「|E| ≥ n - 1」是无向图连通的必要非充分条件，只有「|E| > C(n-1, 2)」才是充分条件。",
  },
};

const EXAM_CN_OVERRIDES: Readonly<Record<string, string>> = {
  // cn-dll
  "cs408-2011-q35": "cn.dll.arq",
  "cs408-2012-q35": "cn.dll.arq",
  "cs408-2014-q35": "cn.dll.arq",
  "cs408-2015-q35": "cn.dll.arq",
  "cs408-2016-q35": "cn.dll.arq",
  "cs408-2017-q34": "cn.dll.arq",
  "cs408-2018-q35": "cn.dll.arq",
  "cs408-2020-q36": "cn.dll.arq",
  "cs408-2023-q35": "cn.dll.arq",
  "cs408-2024-q35": "cn.dll.arq",
  "cs408-2017-q35": "cn.dll.wlan",
  "cs408-2020-q37": "cn.dll.wlan",
  "cs408-2021-q35": "cn.dll.wlan",
  "cs408-2022-q35": "cn.dll.wlan",
  // cn-net
  "cs408-2020-q34": "cn.net.concept",
  "cs408-2011-q37": "cn.net.cidr",
  "cs408-2012-q38": "cn.net.cidr",
  "cs408-2014-q37": "cn.net.cidr",
  "cs408-2016-q37": "cn.net.cidr",
  "cs408-2018-q38": "cn.net.cidr",
  "cs408-2019-q36": "cn.net.cidr",
  "cs408-2021-q37": "cn.net.cidr",
  "cs408-2022-q36": "cn.net.cidr",
  "cs408-2023-q39": "cn.net.cidr",
  "cs408-2024-q37": "cn.net.cidr",
  "cs408-2025-q36": "cn.net.cidr",
  // cn-trans
  "cs408-2011-q39": "cn.trans.conn",
  "cs408-2014-q39": "cn.trans.conn",
  "cs408-2017-q39": "cn.trans.conn",
  "cs408-2022-q39": "cn.trans.conn",
  "cs408-2024-q39": "cn.trans.conn",
  "cs408-2025-q39": "cn.trans.conn",
};

const EXAM_CO_OVERRIDES: Readonly<Record<string, string>> = {
  "cs408-2015-q14": "co.data.float-op",
  "cs408-2017-q15": "co.data.float-op",
  "cs408-2019-q14": "co.data.float-op",
  "cs408-2022-q14": "co.data.float-op",
  "cs408-2013-q15": "co.data.check",
  "cs408-2013-q16": "co.mem.connect",
  "cs408-2017-q13": "co.mem.connect",
  "cs408-2018-q17": "co.mem.connect",
  "cs408-2021-q14": "co.mem.connect",
  "cs408-2022-q15": "co.mem.connect",
  "cs408-2011-q16": "co.isa.addr",
  "cs408-2013-q18": "co.isa.addr",
  "cs408-2014-q17": "co.isa.addr",
  "cs408-2016-q16": "co.isa.addr",
  "cs408-2018-q18": "co.isa.addr",
  "cs408-2021-q15": "co.isa.addr",
  "cs408-2023-q17": "co.isa.addr",
  "cs408-2012-q18": "co.isa.asm",
  "cs408-2019-q17": "co.isa.asm",
  "cs408-2022-q18": "co.isa.asm",
  "cs408-2024-q17": "co.isa.asm",
  "cs408-2025-q17": "co.isa.asm",
};

const ARQ_RE = /停止.?等待|GBN|SR|后退\s*N|选择重传|滑动窗口|信道利用率|序号位数/;
const WLAN_RE = /802\.11|无线|CSMA\/CA|AP|IFS|SIFS|DIFS|RTS|CTS|隐藏站/;
const CIDR_RE = /CIDR|子网|掩码|聚合|超网|NAT|划分|广播地址|网络地址|可用.*IP/;
const TCP_CONN_RE = /三次握手|四次挥手|SYN|FIN|TIME_WAIT|MSL|建立|释放|连接管理|报文段首部|端口号/;
const CHECK_RE = /奇偶校验|海明码|CRC|循环冗余|校验位|纠错/;
const FLOAT_OP_RE = /对阶|左规|右规|尾数舍入|舍入|阶码上溢|阶码下溢|加减/;
const THREAD_TREE_RE = /线索|前驱|后继|ltag|rtag/;

export function resolveCnCoDsScene(question: Cs408HandoutQuestion, defaultScene: string): string {
  const sec = question.source === "wangdao" ? question.item.section : "";
  const stem = question.item.stem ?? "";
  const text = question.source === "wangdao" ? `${stem} ${(question.item.explanation ?? "").slice(0, 60)}` : stem;

  if (question.source === "exam") {
    const cnOv = EXAM_CN_OVERRIDES[question.id];
    if (cnOv) return cnOv;
    const coOv = EXAM_CO_OVERRIDES[question.id];
    if (coOv) return coOv;
    if (defaultScene === "cn.dll.framing" && ARQ_RE.test(stem)) return "cn.dll.arq";
    if (defaultScene === "cn.dll.eth" && WLAN_RE.test(stem)) return "cn.dll.wlan";
    if (defaultScene === "cn.net.ip" && CIDR_RE.test(stem)) return "cn.net.cidr";
    if (defaultScene === "cn.trans.tcp" && TCP_CONN_RE.test(stem)) return "cn.trans.conn";
    if (defaultScene === "co.data.int" && CHECK_RE.test(stem)) return "co.data.check";
    if (defaultScene === "co.data.float" && FLOAT_OP_RE.test(stem)) return "co.data.float-op";
    return defaultScene;
  }

  // Wangdao routing
  if (defaultScene === "cn.dll.framing") {
    return sec === "3.4" ? "cn.dll.arq" : "cn.dll.framing";
  }
  if (defaultScene === "cn.dll.eth") {
    if (sec === "3.6" && WLAN_RE.test(text)) return "cn.dll.wlan";
    return sec === "3.6" ? "cn.dll.wlan" : "cn.dll.eth";
  }
  if (defaultScene === "cn.net.ip") {
    if (sec === "4.1") return "cn.net.concept";
    if (sec === "4.5" || sec === "4.6") return "cn.net.ipv6";
    if (sec === "4.2" && CIDR_RE.test(text)) return "cn.net.cidr";
    return "cn.net.ip";
  }
  if (defaultScene === "cn.net.route") {
    return sec === "4.7" ? "cn.net.router" : "cn.net.route";
  }
  if (defaultScene === "cn.trans.tcp") {
    if (sec === "5.1") return "cn.trans.udp";
    if (sec === "5.3" && TCP_CONN_RE.test(text)) return "cn.trans.conn";
    return "cn.trans.tcp";
  }
  if (defaultScene === "co.data.int" && CHECK_RE.test(text)) return "co.data.check";
  if (defaultScene === "co.data.float" && FLOAT_OP_RE.test(text)) return "co.data.float-op";
  if (defaultScene === "co.mem.sram-dram") {
    return sec === "3.3" ? "co.mem.connect" : "co.mem.sram-dram";
  }
  if (defaultScene === "co.isa.format") {
    if (sec === "4.2") return "co.isa.addr";
    if (sec === "4.3") return "co.isa.asm";
    return "co.isa.format";
  }
  if (defaultScene === "ds.tree.bt") {
    return sec === "5.1" ? "ds.tree.concept" : "ds.tree.bt";
  }
  if (defaultScene === "ds.tree.thread") {
    return THREAD_TREE_RE.test(text) ? "ds.tree.thread" : "ds.tree.trav";
  }
  if (defaultScene === "ds.graph.store") {
    return sec === "6.1" ? "ds.graph.concept" : "ds.graph.store";
  }
  return defaultScene;
}
