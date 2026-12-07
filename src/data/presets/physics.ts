import { Course } from '../../types';

export const physicsCourse: Course = {
  id: 'buct-physics-1',
  title: '大学物理（电磁学）',
  subtitle: '高斯定理、安培环路定理与法拉第电磁感应',
  code: 'PHYS102 · 期末压轴专题',
  accent: 'amber',
  emoji: '⚡',
  group: '示例课程',
  examHint: '对称性求场强 + 动生/感生电动势计算是北化大物期末核心大题',
  isPreset: true,
  createdAt: Date.now() - 86400000,
  sections: [
    {
      id: 'phy-sec-1',
      order: 1,
      title: '静电场高斯定理与对称性三板斧',
      tag: '第 1 讲 · 静电场核心',
      summary: '穿过任意闭合曲面的电通量，只取决于曲面“包住的”净电荷，与外面的电荷无关！',
      userNotes: ['高斯面选法口诀：球对称画同心球，柱对称画同轴圆柱，面对称画穿面药盒！'],
      blocks: [
        {
          id: 'phy-b1',
          type: 'formula',
          title: '真空静电场高斯定理',
          relatedConceptId: 'phy-c-gauss',
          content:
            '$$\\oint_S \\vec{E} \\cdot d\\vec{S} = \\frac{1}{\\varepsilon_0} \\sum q_{\\text{内}}$$',
        },
        {
          id: 'phy-b2',
          type: 'text',
          title: '高频考场坑：$\\vec{E}$ 是谁产生的？',
          relatedConceptId: 'phy-c-gauss',
          content:
            '等式右边的 $\\sum q_{\\text{内}}$ 只算闭合面**内部**的电荷，但等式左边的电场强度 $\\vec{E}$ 是**空间所有电荷（内部 + 外部）共同叠加的总场强**！外部电荷的电力线“一进一出”，总通量刚好抵消为 0。',
        },
        {
          id: 'phy-b3',
          type: 'tip',
          title: '用高斯定理反求场强的唯一前提',
          relatedConceptId: 'phy-c-gauss',
          content:
            '只有电荷分布具备高度对称性（**球对称、无限长柱对称、无限大平面对称**），能把标量 $E$ 提出积分号外时，才能用高斯定理直接算出 $E$！否则定理虽然成立，但积不出来。',
        },
      ],
    },
    {
      id: 'phy-sec-2',
      order: 2,
      title: '稳恒磁场与安培环路定理',
      tag: '第 2 讲 · 磁场核心',
      summary: '磁场没有“磁单极子”，磁感线永远是闭合圈——因此磁场高斯通量为 0，但环流取决于穿过的电流。',
      userNotes: [],
      blocks: [
        {
          id: 'phy-b4',
          type: 'formula',
          title: '安培环路定理',
          relatedConceptId: 'phy-c-ampere',
          content:
            '$$\\oint_L \\vec{B} \\cdot d\\vec{l} = \\mu_0 \\sum I_{\\text{内}}$$',
        },
        {
          id: 'phy-b5',
          type: 'text',
          title: '三大经典对称磁场结论（期末速查）',
          relatedConceptId: 'phy-c-ampere',
          content:
            '① 无限长直导线外：$B = \\frac{\\mu_0 I}{2\\pi r}$；\n② 无限长密绕螺线管内部：$B = \\mu_0 n I$（管外近似为 0）；\n③ 环形螺绕环内部：$B = \\frac{\\mu_0 N I}{2\\pi r}$。',
        },
        {
          id: 'phy-b6',
          type: 'tip',
          title: '电流正负号判断（右手螺旋法则）',
          relatedConceptId: 'phy-c-ampere',
          content:
            '右手四指沿着你选定的环路积分方向 $L$ 弯曲，大拇指指向即为**正方向**。与大拇指同向穿过环路的电流取 $+I$，反向取 $-I$！',
        },
      ],
    },
    {
      id: 'phy-sec-3',
      order: 3,
      title: '法拉第电磁感应：动生 vs 感生电动势',
      tag: '第 3 讲 · 压轴计算必考',
      summary: '磁通量变化就生电动势！关键分清是“导体自己动（动生）”还是“磁场在变化（感生）”。',
      userNotes: ['转动金属棒求动生电动势，一定要从转轴积分到末端，别直接用末端速度！'],
      blocks: [
        {
          id: 'phy-b7',
          type: 'formula',
          title: '法拉第定律与动生电动势微元式',
          relatedConceptId: 'phy-c-faraday',
          content:
            '$$\\mathcal{E} = -\\frac{d\\Phi_m}{dt}, \\qquad \\mathcal{E}_{\\text{动}} = \\int_a^b (\\vec{v} \\times \\vec{B}) \\cdot d\\vec{l}$$',
        },
        {
          id: 'phy-b8',
          type: 'text',
          title: '动生与感生的本质区别（简答+计算高频）',
          relatedConceptId: 'phy-c-faraday',
          content:
            '• **动生电动势**：磁场 $\\vec{B}$ 不变，导体在动。提供非静电力的是**洛伦兹力**，方向沿 $\\vec{v} \\times \\vec{B}$；\n• **感生电动势**：导体不动，磁场 $\\vec{B}(t)$ 随时间变化。变化的磁场激发了闭合的**感生（涡旋）电场 $\\vec{E}_i$**，满足 $\\oint \\vec{E}_i \\cdot d\\vec{l} = -\\frac{d\\Phi_m}{dt}$。',
        },
        {
          id: 'phy-b9',
          type: 'example',
          title: '高频必考模型：匀强磁场中绕一端旋转的金属棒',
          relatedConceptId: 'phy-c-faraday',
          content:
            '长度为 $L$ 的金属棒以角速度 $\\omega$ 绕端点 $O$ 在垂直磁场 $B$ 中旋转：距轴 $r$ 处速度 $v = \\omega r$，积分得 $\\mathcal{E} = \\int_0^L \\omega r B\\,dr = \\frac{1}{2} B \\omega L^2$！',
        },
      ],
    },
  ],
  concepts: [
    {
      id: 'phy-c-gauss',
      sectionId: 'phy-sec-1',
      title: '静电场高斯定理与对称高斯面选取',
      importance: '必考压轴',
      summary: '利用电通量只与内部净电荷有关的特性，配合对称面把复杂的面积分降维成简单乘法 $E \\cdot S$。',
      formula: '\\oint_S \\vec{E} \\cdot d\\vec{S} = \\frac{1}{\\varepsilon_0} \\sum q_{\\text{内}}',
      formulaBreakdown: [
        { symbol: '\\oint_S', meaning: '对一个自己假想出来的“全封闭曲面”（高斯面）求积分' },
        { symbol: '\\vec{E} \\cdot d\\vec{S}', meaning: '垂直穿出微元面积 dS 的电场通量（有正负，出为正、进为负）' },
        { symbol: '\\sum q_{\\text{内}}', meaning: '只统计被高斯面包在肚子里的总电荷代数和' },
      ],
      intuition:
        '把电荷想象成“水龙头”（正电荷喷水、负电荷吸水），高斯面是一个假想滤网袋：每秒从袋子表面净流出的水量（电通量），只取决于袋子里装了几个水龙头，袋子外面的水龙头冲进袋子多少水就一定会从另一侧流出多少水！',
      examTrap: '极易混淆概念：“若高斯面内净电荷为 0，是否说明高斯面上处处 $E=0$？”——**错！** 只是总通量为 0，面上仍可能有外部电荷产生的非零电场！',
      mastery: 'weak',
      prerequisites: [
        {
          id: 'phy-p-flux',
          title: '通量与矢量点乘的物理直觉',
          level: 1,
          analogy: '拿捕蝶网迎风站着：网口正对风向（夹角 0°）进风量最大，网口侧对着风（夹角 90°）进风量为 0。',
          explanation:
            '面元矢量 $d\\vec{S}$ 的方向定义为**垂直于表面向外（法线方向）**。点乘 $\\vec{E}\\cdot d\\vec{S} = E\\,dS\\cos\\theta$ 自动挑出垂直穿过的有效分量。',
          formula: 'd\\Phi_e = \\vec{E} \\cdot d\\vec{S} = E\\,dS\\cos\\theta',
          bridgeToParent: '只有保证高斯面上要么 $\\theta=0^\\circ$（全垂直穿过且 $E$ 处处相等），要么 $\\theta=90^\\circ$（擦边而过通量为 0），才能把 $E$ 从积分号里提出来！',
          prerequisites: [
            {
              id: 'phy-p-density',
              title: '体电荷密度 ρ 积分求 q_内',
              level: 2,
              analogy: '如果一个球里电荷分布不均匀（越往外越密），就把它切成一层层洋葱皮，把每层皮的电荷加起来！',
              explanation:
                '球对称非均匀带电球体求半径 $r$ 内部电荷：薄球壳体积 $dV = 4\\pi r^2 dr$，因此 $q_{\\text{内}} = \\int_0^r \\rho(r\') \\cdot 4\\pi r\'^2 dr\'$。',
              formula: 'dV_{\\text{球壳}} = 4\\pi r^2 dr, \\quad dV_{\\text{柱壳}} = 2\\pi r L\\,dr',
              bridgeToParent: '北化大物期末最爱考“带电密度 $\\rho = Ar$ 的非均匀球/圆柱求场强”，核心卡点就是写出球壳/柱壳微元体积！',
            },
          ],
        },
      ],
    },
    {
      id: 'phy-c-ampere',
      sectionId: 'phy-sec-2',
      title: '安培环路定理与对称磁场计算',
      importance: '高频核心',
      summary: '磁场版的“快捷通道”：沿着磁感线选闭合环路，把环路积分直接变成 $B \\cdot L = \\mu_0 \\sum I_{\\text{内}}$。',
      formula: '\\oint_L \\vec{B} \\cdot d\\vec{l} = \\mu_0 \\sum I_{\\text{内}}',
      formulaBreakdown: [
        { symbol: '\\oint_L', meaning: '沿一条自己假想的闭合路径（安培环路）绕一圈积分' },
        { symbol: '\\mu_0', meaning: '真空磁导率（$4\\pi \\times 10^{-7}\\;\\text{T}\\cdot\\text{m/A}$）' },
        { symbol: '\\sum I_{\\text{内}}', meaning: '穿过环路所围面积的净电流（按右手定则定正负）' },
      ],
      intuition:
        '静电场像喷泉（有源无旋，绕一圈做功为 0），而稳恒磁场像浴缸排水口的漩涡（无源有旋）：绕着电流转一圈累积的“旋涡强度”，正比于圈里套住了多大电流！',
      examTrap: '同样注意：环路上某点的 $\\vec{B}$ 是**环路内外所有电流共同产生的**，只是环路外电流绕一圈的积分刚好正负抵消。',
      mastery: 'learning',
      prerequisites: [
        {
          id: 'phy-p-cur-density',
          title: '粗圆柱导线内部电流占比计算',
          level: 1,
          analogy: '切一根均匀火腿肠，半径只有原来一半的小圆心，截面积只有原来的四分之一！',
          explanation:
            '对于半径为 $R$、均匀通电流 $I$ 的长直粗导线，在内部半径 $r < R$ 处，环路套住的电流按**截面积比例**算：$I_{\\text{内}} = I \\cdot \\frac{\\pi r^2}{\\pi R^2} = I\\frac{r^2}{R^2}$。',
          formula: 'B_{\\text{内}} = \\frac{\\mu_0 I}{2\\pi R^2} r \\propto r',
          bridgeToParent: '记住截面按 $r^2$ 算（而不是按 $r$），就能避开同轴电缆和粗导线大题最常见的算错坑！',
        },
      ],
    },
    {
      id: 'phy-c-faraday',
      sectionId: 'phy-sec-3',
      title: '动生电动势与感生涡旋电场',
      importance: '必考压轴',
      summary: '熟练用微元积分求变速/转动导体的动生电动势，并能用涡旋电场求变化磁场产生的感生电动势。',
      formula: '\\begin{gathered} \\mathcal{E}_{\\text{动}} = \\int_a^b (\\vec{v} \\times \\vec{B}) \\cdot d\\vec{l} \\\\[4pt] \\oint \\vec{E}_i \\cdot d\\vec{l} = -\\frac{d\\Phi_m}{dt} \\end{gathered}',
      formulaBreakdown: [
        { symbol: '\\vec{v} \\times \\vec{B}', meaning: '单位正电荷受到的洛伦兹非静电力，方向决定电源“正极”指向！' },
        { symbol: '\\vec{E}_i', meaning: '涡旋（感生）电场：电力线闭合，是非保守场！' },
        { symbol: '-\\frac{d\\Phi_m}{dt}', meaning: '负号即楞次定律：感应效果总是反抗引起它的磁通量变化' },
      ],
      intuition:
        '动生电动势是金属棒里的自由电子跟着棒一起运动，被洛伦兹力赶到棒的一端形成电压；感生电动势则是变化的磁场在空中凭空搅动出一个“电漩涡”，推着电子转圈！',
      examTrap: '判断金属棒哪端电势高：在电源**内部**，非静电力把正电荷从负极推向正极，所以 **$\\vec{v} \\times \\vec{B}$ 指向的那一端是高电势（正极）**！别搞反！',
      mastery: 'weak',
      prerequisites: [
        {
          id: 'phy-p-cross',
          title: '矢量叉乘与电势高低判定',
          level: 1,
          analogy: '右手四指先指速度 $\\vec{v}$，再弯向磁场 $\\vec{B}$，大拇指指向的就是正电荷被推去的“高地”（高电势端）！',
          explanation:
            '叉乘大小 $|\\vec{v} \\times \\vec{B}| = vB\\sin\\theta$。如果导体上各点速度 $v$ 不同（如转动棒）或磁场 $B$ 不均匀（如直导线旁边的金属棒），必须取微元 $dl$ 写积分！',
          formula: 'd\\mathcal{E} = (\\vec{v} \\times \\vec{B}) \\cdot d\\vec{l}',
          bridgeToParent: '北化大物期末最经典的压轴题就是“无限长载流直导线旁，一根垂直金属棒以速度 $v$ 运动”，因 $B(r)=\\frac{\\mu_0 I}{2\\pi r}$ 不均匀，必须用这个微元公式对 $r$ 积分出 $\\ln$！',
        },
      ],
    },
  ],
  flashcards: [
    {
      id: 'phy-fc-1',
      conceptId: 'phy-c-gauss',
      sectionId: 'phy-sec-1',
      tag: '高频陷阱',
      front: '如果闭合高斯面内部净电荷 $\\sum q_{\\text{内}} = 0$，能否断定高斯面上每一点的电场强度 $\\vec{E} = 0$？',
      back: '**不能！** 只能断定穿过高斯面的**总电通量为 0**。\n高斯面上的 $\\vec{E}$ 是内外所有电荷共同叠加的总场强，外面若有电荷，面上场强就不为 0（只是进出通量抵消）。',
      mnemonic: '通量只看里，场强看全体！',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'phy-fc-2',
      conceptId: 'phy-c-faraday',
      sectionId: 'phy-sec-3',
      tag: '期末必背模型',
      front: '长为 $L$ 的金属棒绕一端以角速度 $\\omega$ 在垂直匀强磁场 $B$ 中匀速转动，两端动生电动势是多少？',
      back: '$$\\mathcal{E} = \\int_0^L \\omega r B\\,dr = \\frac{1}{2} B \\omega L^2$$\n记住系数是 **$\\frac{1}{2}$**（相当于用棒中点的平均线速度 $\\frac{1}{2}\\omega L$）！',
      mnemonic: '转棒电动势，二分之一 B ω L 方！',
      pitfall: '千万不要直接用末端速度 $\\omega L$ 错写成 $B\\omega L^2$！',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'phy-fc-3',
      conceptId: 'phy-c-faraday',
      sectionId: 'phy-sec-3',
      tag: '电势正负判定',
      front: '运动导体切割磁感线产生动生电动势时，如何快速判断哪一端电势更高？',
      back: '伸出右手，四指从 $\\vec{v}$ 转向 $\\vec{B}$，**大拇指（$\\vec{v} \\times \\vec{B}$）指向的一端为电源正极，电势更高**！',
      mnemonic: 'v 叉 B 指向高电势（电源内部低推高）！',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'phy-fc-4',
      conceptId: 'phy-c-ampere',
      sectionId: 'phy-sec-2',
      tag: '对称磁场速记',
      front: '无限长直导线外、无限长密绕螺线管内、环形螺绕环内的磁感应强度 $B$ 分别是多少？',
      back: '• 长直导线外：$B = \\frac{\\mu_0 I}{2\\pi r}$\n• 无限长螺线管内：$B = \\mu_0 n I$（$n$ 为单位长度匝数）\n• 环形螺绕环内：$B = \\frac{\\mu_0 N I}{2\\pi r}$',
      mnemonic: '直导除二派 r，长管 μ₀nI 恒定！',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'phy-fc-5',
      conceptId: 'phy-c-faraday',
      sectionId: 'phy-sec-3',
      tag: '本质对比',
      front: '静电场与感生（涡旋）电场在电力线形状和环路积分上有何根本区别？',
      back: '• **静电场**：电力线起于正电荷终于负电荷（不闭合），保守场 $\\oint \\vec{E}_s \\cdot d\\vec{l} = 0$；\n• **感生电场**：由变化磁场激发，电力线是**闭合曲线**，非保守场 $\\oint \\vec{E}_i \\cdot d\\vec{l} = -\\frac{d\\Phi_m}{dt} \\neq 0$。',
      mnemonic: '静有源无旋，感无源有旋！',
      status: 'mastered',
      repetitions: 2,
      intervalDays: 4,
      easeFactor: 2.6,
      nextReviewAt: Date.now() + 86400000 * 4,
      source: 'preset',
    },
  ],
  quizzes: [
    {
      id: 'phy-q-1',
      conceptId: 'phy-c-gauss',
      sectionId: 'phy-sec-1',
      type: 'boolean',
      difficulty: '基础',
      question: '判断：将一点电荷 $q$ 放在高斯面外部，由于它不在面内，所以它不会改变高斯面上任意一点的电场强度 $\\vec{E}$。',
      options: ['正确', '错误'],
      correctIndex: 1,
      explanation:
        '错误！外部电荷不会改变穿过整个高斯面的**总电通量**，但它一定会改变高斯面上各点的**电场强度 $\\vec{E}$**！',
      trapNote: '大物期末选择题第一高频杀手：务必区分“总通量只看内部”与“场强由内外共同决定”！',
    },
    {
      id: 'phy-q-2',
      conceptId: 'phy-c-ampere',
      sectionId: 'phy-sec-2',
      type: 'single',
      difficulty: '进阶',
      question: '半径为 $R$ 的无限长实心圆柱直导线均匀通有电流 $I$，则在导线**内部**距轴线 $r$（$r < R$）处的磁感应强度 $B$ 大小为（ ）。',
      options: [
        '$\\frac{\\mu_0 I}{2\\pi r}$',
        '$\\frac{\\mu_0 I r}{2\\pi R^2}$',
        '$\\frac{\\mu_0 I}{2\\pi R}$',
        '$0$',
      ],
      correctIndex: 1,
      explanation:
        '取半径 $r$ 的同轴圆形安培环路，套住电流 $I_{\\text{内}} = I \\frac{r^2}{R^2}$。由 $B \\cdot 2\\pi r = \\mu_0 I \\frac{r^2}{R^2}$ 解得 $B = \\frac{\\mu_0 I r}{2\\pi R^2}$，随 $r$ 线性增大！',
      trapNote: '如果是**空心薄壁圆筒**，内部无电流才为 $0$；实心导线内部按面积比 $r^2/R^2$ 算！',
    },
    {
      id: 'phy-q-3',
      conceptId: 'phy-c-faraday',
      sectionId: 'phy-sec-3',
      type: 'single',
      difficulty: '期末真题',
      question: '长 $L$ 的导体棒在垂直纸面向里的匀强磁场 $B$ 中，绕端点 $O$ 顺时针以角速度 $\\omega$ 旋转，棒两端的电动势大小和电势高低为（ ）。',
      options: [
        '$B\\omega L^2$，末端电势高',
        '$\\frac{1}{2}B\\omega L^2$，端点 $O$ 电势高',
        '$\\frac{1}{2}B\\omega L^2$，末端电势高',
        '$B\\omega L^2$，端点 $O$ 电势高',
      ],
      correctIndex: 1,
      explanation:
        '大小由积分 $\\int_0^L \\omega r B\\,dr = \\frac{1}{2}B\\omega L^2$；顺时针旋转时速度 $\\vec{v}$ 沿顺时针切向，$\\vec{B}$ 向里，右手定则 $\\vec{v} \\times \\vec{B}$ 指向圆心 $O$，故 $O$ 端为电源正极、电势更高！',
      trapNote: '既考积分系数 $1/2$ 又考叉乘定电势高低，一步错全题丢分！',
    },
    {
      id: 'phy-q-4',
      conceptId: 'phy-c-faraday',
      sectionId: 'phy-sec-3',
      type: 'single',
      difficulty: '期末真题',
      question: '一无限长直导线通恒定电流 $I$，旁边有一长 $L$ 的金属棒垂直导线放置（近端距导线 $a$，远端 $a+L$），以速度 $v$ 平行导线向上运动，棒中动生电动势大小为（ ）。',
      options: [
        '$\\frac{\\mu_0 I v L}{2\\pi a}$',
        '$\\frac{\\mu_0 I v}{2\\pi} \\ln\\left(1 + \\frac{L}{a}\\right)$',
        '$\\frac{\\mu_0 I v}{2\\pi} \\ln\\left(\\frac{L}{a}\\right)$',
        '$0$',
      ],
      correctIndex: 1,
      explanation:
        '距直导线 $r$ 处磁场 $B(r)=\\frac{\\mu_0 I}{2\\pi r}$，微元电动势 $d\\mathcal{E} = v B(r) dr$，从 $a$ 积到 $a+L$ 得 $\\mathcal{E} = \\frac{\\mu_0 I v}{2\\pi} \\ln\\frac{a+L}{a} = \\frac{\\mu_0 I v}{2\\pi} \\ln\\left(1+\\frac{L}{a}\\right)$。',
      trapNote: '因为磁场随距离 $r$ 衰减，不能把 $B$ 当常量直接乘 $L$，必须积分出现 $\\ln$！',
    },
  ],
  presetQA: [
    {
      keywords: ['不能用', '高斯', '对称'],
      sectionId: 'phy-sec-1',
      conceptId: 'phy-c-gauss',
      directAnswer:
        '**什么时候不能用高斯定理反求场强 $\\vec{E}$？**\n高斯定理 $\\oint_S \\vec{E}\\cdot d\\vec{S} = \\frac{1}{\\varepsilon_0}\\sum q_{\\text{内}}$ **永远成立**，但只有在电荷分布具备**球对称、无限长柱对称、无限大平面对称**时，才能找到一个闭合面让标量 $E$ 处处相等并提到积分号外面。\n遇到**有限长带电直棒、有限大圆盘、电偶极子**等缺乏高度对称性的分布，定理虽对但积不出来，必须改用库仑定律微元积分求 $\\vec{E}$！',
      socraticAnswer:
        '想一想一根**有限长**的均匀带电细棒：如果在它外面套一个圆柱面，圆柱面上靠近两端和靠近中点的电场大小一样吗？如果大小处处不等，还能把 $E$ 直接提到积分号外面写成 $E \\cdot S$ 吗？',
      followUps: ['高斯定理大题怎么分 4 步拿满分？', '同心金属球壳静电平衡怎么分析？'],
    },
    {
      keywords: ['高斯', '电通量', '球壳', '场强', '静电平衡'],
      sectionId: 'phy-sec-1',
      conceptId: 'phy-c-gauss',
      directAnswer:
        '**高斯定理大题 4 步得分模板：**\n1. **判对称性**：点/球→画同心球面（$S=4\\pi r^2$）；无限长线/柱→画同轴圆柱侧面（$S=2\\pi r L$）；无限大平面→画垂直穿过的圆柱盒（上下两底面 $2S$）；\n2. **算内部总电荷 $q_{\\text{内}}$**：若密度不均匀，球壳微元用 $dV=4\\pi r^2 dr$ 积分；遇到同心金属球壳，先利用导体内部 $E=0 \\implies$ 内表面感应出 $-q$，再由电荷守恒求外表面电量；\n3. **列式求解**：$E \\cdot S = \\frac{q_{\\text{内}}}{\\varepsilon_0}$；\n4. **分段讨论**：球内（$r<R$）和球外（$r>R$）务必分开写！',
      socraticAnswer:
        '想一想：如果一个实心球电荷密度 $\\rho = Ar$（越靠近表面越密），我们要求距离球心 $r$ 处的电场，为什么不能直接拿 $\\rho(r)$ 乘以整个球体积 $\\frac{4}{3}\\pi r^3$？\n\n提示：把半径 $r$ 的球想象成一颗洋葱 🧅，每一层洋葱皮上的密度才是一样的，那半径 $r\'$、厚度 $dr\'$ 的一层洋葱皮体积是多少？',
      followUps: ['什么时候不能用高斯定理求场强？', '动生和感生电动势怎么区分？'],
    },
    {
      keywords: ['动生', '感生', '电动势', '转动', '电势', '涡旋', '矩形框'],
      sectionId: 'phy-sec-3',
      conceptId: 'phy-c-faraday',
      directAnswer:
        '**动生 vs 感生考场急救指南：**\n• **棒动场不变 → 动生**：用微元 $\\mathcal{E} = \\int (\\vec{v} \\times \\vec{B}) \\cdot d\\vec{l}$。记住两大必背结论：① 转动棒 $\\frac{1}{2}B\\omega L^2$；② 直导线旁平动棒 $\\frac{\\mu_0 I v}{2\\pi}\\ln\\frac{a+L}{a}$。\n• **棒不动场在变 → 感生**：算 $\\mathcal{E} = -\\frac{d\\Phi_m}{dt}$，或者对称圆柱变化磁场用 $E_i \\cdot 2\\pi r = \\pi r^2 |\\frac{dB}{dt}|$ 求涡旋电场 $E_i$！',
      socraticAnswer:
        '给你一道超级容易做反方向的题：金属棒切割磁感线时，它自己就变成了一节干电池 🔋。在干电池**内部**，电荷是被推向正极还是负极？\n\n想清楚这点，再伸出右手比划 $\\vec{v} \\times \\vec{B}$，你就永远不会把高电势端标反！',
      followUps: ['安培环路定理怎么判断电流正负？', '什么时候不能用高斯定理求场强？'],
    },
    {
      keywords: ['安培', '环路', '螺线管', '电流', '磁场', '同轴电缆'],
      sectionId: 'phy-sec-2',
      conceptId: 'phy-c-ampere',
      directAnswer:
        '**安培环路定理核心要点：**\n1. 环路要选在磁场大小处处相等、方向沿切线的地方（同心圆或矩形）；\n2. 右手四指沿积分方向，大拇指同向电流取 $+$，反向取 $-$；\n3. 遇到**实心粗导线内部（$r<R$）**，别忘了电流只套住了一部分：$I_{\\text{内}} = I \\cdot \\frac{r^2}{R^2}$；同轴电缆外部因内外电流大小相等方向相反，$\\sum I_{\\text{内}} = 0 \\implies B = 0$！',
      socraticAnswer:
        '对比一下静电场高斯定理和磁场安培环路定理：如果把一块闭合曲面包住一根通电导线，穿过曲面的总磁通量是多少？为什么它永远等于 $0$？',
      followUps: ['动生和感生电动势怎么区分？', '高斯定理大题怎么分 4 步拿满分？'],
    },
  ],
};
