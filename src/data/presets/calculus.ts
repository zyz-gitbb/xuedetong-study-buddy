import { Course } from '../../types';

export const calculusCourse: Course = {
  id: 'buct-calculus-1',
  title: '高等数学（上）',
  subtitle: '微分中值定理、洛必达法则与泰勒公式',
  code: 'MATH101 · 期末高频冲刺',
  accent: 'sky',
  emoji: '📐',
  group: '示例课程',
  examHint: '中值定理证明大题 + 洛必达/泰勒求极限占期末卷面约 28% 分值',
  isPreset: true,
  createdAt: Date.now() - 86400000 * 3,
  sections: [
    {
      id: 'calc-sec-1',
      order: 1,
      title: '罗尔定理与拉格朗日中值定理',
      tag: '第 1 讲 · 证明题发动机',
      summary: '中值定理的本质是“用区间整体的变化趋势，锁死内部至少一个点的导数行为”。',
      userNotes: ['构造辅助函数常用套路：把结论里的 ξ 换成 x，再积分找原函数！'],
      blocks: [
        {
          id: 'calc-b1',
          type: 'text',
          title: '罗尔定理（Rolle）三大前提缺一不可',
          relatedConceptId: 'calc-c-lagrange',
          content:
            '若函数 $f(x)$ 满足：① 在闭区间 $[a,b]$ 上连续；② 在开区间 $(a,b)$ 内可导；③ 端点值相等 $f(a)=f(b)$，则至少存在一点 $\\xi \\in (a,b)$，使得 $f\'(\\xi)=0$。',
        },
        {
          id: 'calc-b2',
          type: 'formula',
          title: '拉格朗日中值定理核心式',
          relatedConceptId: 'calc-c-lagrange',
          content:
            '$$f(b) - f(a) = f\'(\\xi)(b - a), \\quad \\xi \\in (a, b)$$',
        },
        {
          id: 'calc-b3',
          type: 'tip',
          title: '几何直觉与证明大题套路',
          relatedConceptId: 'calc-c-lagrange',
          content:
            '拉格朗日其实是“歪着放的罗尔定理”：两端点连线的斜率是 $\\frac{f(b)-f(a)}{b-a}$，曲线内部一定能找到一点的切线和这条弦**完全平行**。遇到证明 $f(b)-f(a)$ 与导数关系的不等式，第一时间想到它！',
        },
      ],
    },
    {
      id: 'calc-sec-2',
      order: 2,
      title: '洛必达法则与七种未定式避坑',
      tag: '第 2 讲 · 计算题必拿分',
      summary: '分子分母同时求导虽爽，但满足条件才有效，否则会掉进“越导越乱”或“极限存在却导不出”的陷阱。',
      userNotes: [],
      blocks: [
        {
          id: 'calc-b4',
          type: 'formula',
          title: '基本适用类型',
          relatedConceptId: 'calc-c-lhopital',
          content:
            '仅直接适用于 $\\frac{0}{0}$ 和 $\\frac{\\infty}{\\infty}$ 型：$$\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f\'(x)}{g\'(x)}$$',
        },
        {
          id: 'calc-b5',
          type: 'text',
          title: '其余五种未定式的“转化密码”',
          relatedConceptId: 'calc-c-lhopital',
          content:
            '遇到 $0 \\cdot \\infty$ 把简单因子放分母变商；遇到 $\\infty - \\infty$ 先通分或提公因式；遇到幂指型 $1^{\\infty}, 0^0, \\infty^0$ 统一使用**指数对数化**：$u^v = e^{v \\ln u}$，把极限转移到指数上！',
        },
        {
          id: 'calc-b6',
          type: 'example',
          title: '期末经典反例（千万别无脑洛！）',
          relatedConceptId: 'calc-c-lhopital',
          content:
            '求 $\\lim_{x \\to \\infty} \\frac{x + \\sin x}{x}$。直接拆项易得极限为 $1$；若强行用洛必达，分子分母求导变成 $\\lim_{x \\to \\infty}(1 + \\cos x)$，震荡不存在！**结论：求导后极限不存在，不能说明原极限不存在。**',
        },
      ],
    },
    {
      id: 'calc-sec-3',
      order: 3,
      title: '泰勒公式与麦克劳林展开',
      tag: '第 3 讲 · 压轴终极大招',
      summary: '任何光滑曲线在局部都可以用多项式无限逼近——它是求复杂 0/0 极限与高阶导数证明的核武器。',
      userNotes: ['记住口诀：加减拆泰勒，乘除用等价，展开到上下同阶为止！'],
      blocks: [
        {
          id: 'calc-b7',
          type: 'formula',
          title: '带佩亚诺余项的麦克劳林公式',
          relatedConceptId: 'calc-c-taylor',
          content:
            '$$f(x) = f(0) + f\'(0)x + \\frac{f\'\'(0)}{2!}x^2 + \\cdots + \\frac{f^{(n)}(0)}{n!}x^n + o(x^n)$$',
        },
        {
          id: 'calc-b8',
          type: 'text',
          title: '考前必须背滚瓜烂熟的 5 个展开式（x→0）',
          relatedConceptId: 'calc-c-taylor',
          content:
            '① $e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + o(x^3)$；② $\\sin x = x - \\frac{x^3}{6} + o(x^3)$；③ $\\cos x = 1 - \\frac{x^2}{2} + \\frac{x^4}{24} + o(x^4)$；④ $\\ln(1+x) = x - \\frac{x^2}{2} + \\frac{x^3}{3} + o(x^3)$；⑤ $(1+x)^\\alpha = 1 + \\alpha x + \\frac{\\alpha(\\alpha-1)}{2}x^2 + o(x^2)$。',
        },
        {
          id: 'calc-b9',
          type: 'tip',
          title: '佩亚诺余项 vs 拉格朗日余项怎么选？',
          relatedConceptId: 'calc-c-taylor',
          content:
            '求**局部极限**用**佩亚诺余项 $o(x^n)$**（只关心阶数）；做**不等式证明或求某点高阶导数存在性**必须用**拉格朗日余项 $\\frac{f^{(n+1)}(\\xi)}{(n+1)!}(x-x_0)^{n+1}$**！',
        },
      ],
    },
    {
      id: 'calc-sec-4',
      order: 4,
      title: '单调性、极值与凹凸拐点判别',
      tag: '第 4 讲 · 综合画图与不等式',
      summary: '一阶导看升降与极值，二阶导看弯曲与拐点——警惕“导数为 0 不一定是极值/拐点”。',
      userNotes: [],
      blocks: [
        {
          id: 'calc-b10',
          type: 'text',
          title: '极值点与拐点的双保险检验',
          relatedConceptId: 'calc-c-extremum',
          content:
            '极值只可能出现在**驻点（$f\'(x)=0$）**或**不可导点**；真正要成为极值，两侧 $f\'(x)$ 必须**异号**（或二阶导 $f\'\'(x_0) \\neq 0$）。同理，拐点要求两侧 $f\'\'(x)$ **变号**，且拐点必须写成**坐标 $(x_0, f(x_0))$**！',
        },
        {
          id: 'calc-b11',
          type: 'formula',
          title: '二阶导判别法',
          relatedConceptId: 'calc-c-extremum',
          content:
            '若 $f\'(x_0)=0$ 且 $f\'\'(x_0)>0$，则 $x_0$ 为**极小值点**（笑脸凹口向上）；若 $f\'\'(x_0)<0$，则为**极大值点**。',
        },
      ],
    },
  ],
  concepts: [
    {
      id: 'calc-c-lagrange',
      sectionId: 'calc-sec-1',
      title: '拉格朗日中值定理与辅助函数构造',
      importance: '必考压轴',
      summary: '把区间两端的平均变化率，精准对应到区间内某一点的瞬时导数，是高数证明题最核心的桥梁。',
      formula: 'f(b) - f(a) = f\'(\\xi)(b - a), \\quad \\xi \\in (a, b)',
      formulaBreakdown: [
        { symbol: 'f(b)-f(a)', meaning: '函数在区间上的总增量（终点高度减去起点高度）' },
        { symbol: 'b-a', meaning: '区间长度（水平跨度）' },
        { symbol: 'f\'(\\xi)', meaning: '内部至少存在某个点 ξ 的瞬时切线斜率' },
      ],
      intuition:
        '就像高速路“区间测速”：你花 1 小时开了 120 公里（平均车速 120 km/h），哪怕中途忽快忽慢，路上也一定至少有某一瞬间，车速表指针精准指在 120！',
      examTrap: '必须先明确写出“在闭区间连续、开区间可导”两句话，期末改卷这里有独立步骤分！',
      mastery: 'weak',
      prerequisites: [
        {
          id: 'calc-p-rolle',
          title: '罗尔定理（Rolle）',
          level: 1,
          analogy: '你从山脚出发爬山，最后又回到同一海拔的高度，途中一定在山顶或谷底至少“平着走”了一瞬间（斜率为 0）。',
          explanation:
            '当拉格朗日定理中两端点高度相等 $f(a)=f(b)$ 时，弦斜率为 $0$，于是退化为 $f\'(\\xi)=0$。几乎所有复杂的微分等式证明，都是把目标改写成 $F(a)=F(b)$ 后套罗尔定理。',
          formula: 'f(a)=f(b) \\implies \\exists \\xi \\in (a,b),\\; f\'(\\xi)=0',
          symbolGuide: [
            { symbol: '\\exists', meaning: '“存在至少一个”，不保证唯一' },
            { symbol: 'f\'(\\xi)=0', meaning: '在该点切线水平，斜率为零' },
          ],
          bridgeToParent: '拉格朗日定理正是通过减去两端连线方程 $L(x)$，构造出满足 $F(a)=F(b)=0$ 的新函数，再套罗尔定理证出来的！',
          prerequisites: [
            {
              id: 'calc-p-cont-diff',
              title: '闭区间连续 vs 开区间可导',
              level: 2,
              analogy: '连续代表“笔不离纸、路线不断”，可导代表“转弯丝滑、没有尖刺折角”。',
              explanation:
                '如果图像中途断开（不连续），或者像 $y=|x|$ 在原点有个尖角（不可导），就可能跳过斜率为 $0$ 的瞬间直接掉头！端点只要求连续不要求可导，因为切线只需在区间内部找。',
              formula: '\\lim_{x \\to x_0} f(x) = f(x_0) \\quad \\text{vs} \\quad f\'_-(x_0)=f\'_+(x_0)',
              bridgeToParent: '不懂这两个条件为什么缺一不可，就无法判断反例，也容易在证明大题漏写条件扣分。',
            },
          ],
        },
        {
          id: 'calc-p-aux',
          title: '构造辅助函数（微分方程还原法）',
          level: 1,
          analogy: '把题目要证明的“导数谜面”当成求导后的结果，倒推回去找“谁求导能长这样”。',
          explanation:
            '想证 $f\'(\\xi)+g\'(\\xi)f(\\xi)=0$？先把 $\\xi$ 换成 $x$，观察乘积求导法则 $[e^{g(x)}f(x)]\' = e^{g(x)}(f\'+g\'f)$，瞬间锁定辅助函数 $F(x)=e^{g(x)}f(x)$！',
          formula: '[f(x)e^{kx}]\' = e^{kx}[f\'(x) + kf(x)]',
          bridgeToParent: '中值定理大题 80% 卡壳不是不会用定理，而是找不到辅助函数 $F(x)$。',
          prerequisites: [
            {
              id: 'calc-p-product-rule',
              title: '乘积与商的求导逆向识别',
              level: 2,
              analogy: '看到 $u\'v + uv\'$ 要像看到熟人一样条件反射喊出 $(uv)\'$。',
              explanation:
                '记住三大高频结构：① $f\'+f \\to e^x f$；② $xf\'+f \\to xf$；③ $xf\'-f \\to \\frac{f}{x}$。',
              formula: '(uv)\' = u\'v + uv\', \\quad \\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}',
              bridgeToParent: '熟练逆向识别后，90% 的本科期末辅助函数都能 10 秒看穿。',
            },
          ],
        },
      ],
    },
    {
      id: 'calc-c-lhopital',
      sectionId: 'calc-sec-2',
      title: '洛必达法则与失效边界',
      importance: '高频核心',
      summary: '通过比较分子分母的变化速率（导数比值）来破解 0/0 与 ∞/∞ 型的极限僵局。',
      formula: '\\lim_{x \\to a}\\frac{f(x)}{g(x)} = \\lim_{x \\to a}\\frac{f\'(x)}{g\'(x)}',
      formulaBreakdown: [
        { symbol: '0/0,\\; \\infty/\\infty', meaning: '分子分母势均力敌，需比拼冲向 0 或 ∞ 的速度' },
        { symbol: 'f\'(x)/g\'(x)', meaning: '注意是分子分母分别求导，千万别当成商的求导公式！' },
      ],
      intuition:
        '两个人同时从起点往终点跑，如果同时到达（0/0），谁在最后冲刺瞬间跑得更快（导数更大），就决定了比值的大小。',
      examTrap: '① 每次求导前必须先检验是否还是 0/0 或 ∞/∞！② 若求导后极限震荡不存在，不代表原极限不存在，应改用拆项或夹逼。',
      mastery: 'learning',
      prerequisites: [
        {
          id: 'calc-p-cauchy',
          title: '柯西中值定理（洛必达的真正靠山）',
          level: 1,
          analogy: '两个人在参数时间 $t$ 下同时赛跑，某瞬间的速度之比等于总路程之比。',
          explanation:
            '因为 $\\frac{f(x)-f(a)}{g(x)-g(a)} = \\frac{f\'(\\xi)}{g\'(\\xi)}$，当 $f(a)=g(a)=0$ 且 $x \\to a$ 时，$\\xi$ 被夹逼也趋于 $a$，洛必达法则由此严格成立。',
          formula: '\\frac{f(b)-f(a)}{g(b)-g(a)} = \\frac{f\'(\\xi)}{g\'(\\xi)}',
          bridgeToParent: '理解了它，就能秒懂为什么洛必达法则要求分母导数在去心邻域内不为 0，且极限必须存在（或为无穷）。',
        },
        {
          id: 'calc-p-exp-log',
          title: '幂指函数指数化（1^∞ 破局技巧）',
          level: 1,
          analogy: '底数和指数都在动像“双头怪”，套上 $e^{\\ln(\\cdot)}$ 就能把指数拉下来变成普通乘法。',
          explanation:
            '任何 $u(x)^{v(x)}$ 都可以改写为 $e^{v(x)\\ln u(x)}$；对于 $1^\\infty$ 型甚至有考场秒杀公式：若 $u \\to 1, v \\to \\infty$，则 $\\lim u^v = e^{\\lim v(u-1)}$！',
          formula: 'u(x)^{v(x)} = e^{v(x)\\ln u(x)}',
          bridgeToParent: '高数期末每年必考一道 $1^\\infty$ 型求极限，不会指数化连洛必达的门都进不去。',
        },
      ],
    },
    {
      id: 'calc-c-taylor',
      sectionId: 'calc-sec-3',
      title: '泰勒公式与高阶局部逼近',
      importance: '必考压轴',
      summary: '用简单好算的多项式来“高仿”复杂超越函数，彻底解决加减法里等价无穷小失效的问题。',
      formula: 'f(x) = \\sum_{k=0}^{n}\\frac{f^{(k)}(x_0)}{k!}(x-x_0)^k + R_n(x)',
      formulaBreakdown: [
        { symbol: '\\frac{f^{(k)}(x_0)}{k!}', meaning: '第 k 阶匹配系数：保证逼近多项式的 0~n 阶导数和原函数一模一样' },
        { symbol: 'R_n(x)', meaning: '余项（误差项）：求极限用佩亚诺 o(x^n)，证明不等式用拉格朗日余项' },
      ],
      intuition:
        '切线是用一条直线去模仿曲线（1 阶泰勒）；如果想模仿得更像，就让弯曲度（2 阶导）、弯曲变化率（3 阶导）也全部对齐，多项式就会死死贴住原曲线！',
      examTrap: '加减运算中严禁直接用一阶等价无穷小导致“前项抵消归零”！比如 $\\frac{\\sin x - x}{x^3}$ 必须展开到 $x^3$ 项，不能把 $\\sin x$ 换成 $x$ 得 0！',
      mastery: 'weak',
      prerequisites: [
        {
          id: 'calc-p-little-o',
          title: '高阶无穷小 o(xⁿ) 的吞噬法则',
          level: 1,
          analogy: '当 $x$ 只有 0.001 时，$x^4$ 比 $x^2$ 小一百万倍，加在一起时“小弟”直接被老大吞并忽略。',
          explanation:
            '$o(x^n)$ 表示比 $x^n$ 更快趋近于 0 的任意函数集合。记住核心运算律：$o(x^n)+o(x^m)=o(x^{\\min(n,m)})$，且 $x^k \\cdot o(x^n) = o(x^{n+k})$。',
          formula: '\\lim_{x \\to 0} \\frac{o(x^n)}{x^n} = 0',
          bridgeToParent: '懂了吞噬法则，你才知道泰勒展开到底该“展到第几阶停手”（上下同阶原则）。',
          prerequisites: [
            {
              id: 'calc-p-equiv-inf',
              title: '等价无穷小替换的加减禁区',
              level: 2,
              analogy: '两个几乎一样大的数相减（如 1.0001 - 1.0000），如果粗略四舍五入都当成 1，差值就被抹没了！',
              explanation:
                '在乘除因子中可以用 $\\sin x \\sim x$ 替换，但在加减法中若相减后最低阶项抵消（系数和为 0），则必须保留更高阶项，此时等价无穷小不够用，必须上泰勒展开！',
              formula: '\\sin x - x = \\left(x - \\frac{x^3}{6} + o(x^3)\\right) - x = -\\frac{x^3}{6} + o(x^3)',
              bridgeToParent: '这正是期末求极限最常见的“掉分坑”，也是学习泰勒展开最直接的动机。',
            },
          ],
        },
        {
          id: 'calc-p-high-deriv',
          title: '为什么系数要除以 n! ？',
          level: 1,
          analogy: '因为 $x^n$ 连续求 $n$ 次导会掉下来一个 $n!$，提前除掉它才能让结果刚好等于 $f^{(n)}(0)$。',
          explanation:
            '对多项式 $a_n x^n$ 连续求 $n$ 次导会得到 $a_n \\cdot n!$。为了使它等于 $f^{(n)}(0)$，系数 $a_n$ 必然唯一确定为 $\\frac{f^{(n)}(0)}{n!}$。',
          formula: '(x^n)^{(n)} = n! \\implies a_n = \\frac{f^{(n)}(0)}{n!}',
          bridgeToParent: '彻底搞懂 $n!$ 的来源后，再也不用死记硬背泰勒系数！',
        },
      ],
    },
    {
      id: 'calc-c-extremum',
      sectionId: 'calc-sec-4',
      title: '极值点、驻点与拐点的区分',
      importance: '易错细节',
      summary: '选择题高频送分/挖坑点：精准辨析“导数为零”“极值点”“拐点”三者之间的充分与必要关系。',
      formula: 'f\'(x_0)=0 \\text{ 且 } f\'\'(x_0)>0 \\implies \\text{极小值点}',
      formulaBreakdown: [
        { symbol: 'f\'(x_0)=0', meaning: '驻点（仅代表切线水平，未必是极值，如 y=x³）' },
        { symbol: 'f\'\'(x_0) \\text{ 变号}', meaning: '凹凸性发生翻转，对应的点坐标 (x₀, f(x₀)) 才是拐点' },
      ],
      intuition:
        '极值是路线的“最高峰/最低谷”（方向盘看上坡变下坡）；拐点是盘山路的“左拐弯切右拐弯”（方向盘从左打切向右打）。',
      examTrap: '① 不可导点也可能是极值点或拐点（如 $y=|x|$ 在 $x=0$ 是极小值点）；② 极值点填横坐标 $x_0$，拐点必须填二维坐标 $(x_0, y_0)$！',
      mastery: 'mastered',
      prerequisites: [
        {
          id: 'calc-p-sign-change',
          title: '导数正负号与函数形态对应表',
          level: 1,
          analogy: '一阶导是速度（正前进、负倒退），二阶导是加速度/方向盘弯曲方向。',
          explanation:
            '$f\'>0$ 单调增，$f\'<0$ 单调减；$f\'\'>0$ 图像凹（向上开口如 U），$f\'\'<0$ 图像凸（向下开口如 ∩）。',
          bridgeToParent: '只有真正看懂正负号切换，才不会被 $y=x^3$ 或 $y=x^4$ 这类经典反例绕晕。',
        },
      ],
    },
  ],
  flashcards: [
    {
      id: 'calc-fc-1',
      conceptId: 'calc-c-lagrange',
      sectionId: 'calc-sec-1',
      tag: '定理条件',
      front: '使用拉格朗日中值定理前，试卷上必须先写出哪两个前提条件？',
      back: '① 函数 $f(x)$ 在**闭区间 $[a,b]$ 上连续**；\n② 在**开区间 $(a,b)$ 内可导**。\n结论：存在 $\\xi \\in (a,b)$ 使 $f(b)-f(a)=f\'(\\xi)(b-a)$。',
      mnemonic: '闭连开导，弦切平行！',
      pitfall: '漏写闭/开区间细节，证明大题通常会直接扣 1–2 分步骤分。',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'calc-fc-2',
      conceptId: 'calc-c-lagrange',
      sectionId: 'calc-sec-1',
      tag: '解题套路',
      front: '证明题结论出现 $f\'(\\xi) + k f(\\xi) = 0$，该构造什么辅助函数 $F(x)$？',
      back: '构造 $F(x) = e^{kx} f(x)$。\n因为 $F\'(x) = e^{kx}[f\'(x) + k f(x)]$，又 $e^{kx} > 0$，用罗尔定理得 $F\'(\\xi)=0$ 即可秒证！',
      mnemonic: '导加常倍原，指数乘在前！',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'calc-fc-3',
      conceptId: 'calc-c-lhopital',
      sectionId: 'calc-sec-2',
      tag: '易错避坑',
      front: '用洛必达法则求导后发现 $\\lim \\frac{f\'(x)}{g\'(x)}$ 震荡不存在，能断定原极限不存在吗？',
      back: '**绝对不能！** 洛必达法则是充分条件而非必要条件。\n经典反例：$\\lim_{x \\to \\infty} \\frac{x+\\sin x}{x} = 1$，但求导后 $1+\\cos x$ 震荡不存在。',
      mnemonic: '洛不出别判死刑，换拆项或夹逼！',
      pitfall: '高数期末判断题与选择题超级高频陷阱。',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'calc-fc-4',
      conceptId: 'calc-c-lhopital',
      sectionId: 'calc-sec-2',
      tag: '秒杀公式',
      front: '遇到 $1^\\infty$ 型未定式 $\\lim u(x)^{v(x)}$（其中 $u \\to 1, v \\to \\infty$），最快的三步秒杀公式是什么？',
      back: '直接套用：$$\\lim u(x)^{v(x)} = e^{\\lim v(x)[u(x)-1]}$$\n原理：$u^v = e^{v\\ln u}$，且当 $u \\to 1$ 时 $\\ln u = \\ln(1+(u-1)) \\sim u-1$。',
      mnemonic: '一的无穷次，指数乘底减一！',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'calc-fc-5',
      conceptId: 'calc-c-taylor',
      sectionId: 'calc-sec-3',
      tag: '必背公式',
      front: '请默写 $x \\to 0$ 时 $\\sin x$、$\\cos x$ 和 $\\ln(1+x)$ 的前 3 阶麦克劳林展开式。',
      back: '• $\\sin x = x - \\frac{x^3}{6} + o(x^3)$\n• $\\cos x = 1 - \\frac{x^2}{2} + \\frac{x^4}{24} + o(x^4)$\n• $\\ln(1+x) = x - \\frac{x^2}{2} + \\frac{x^3}{3} + o(x^3)$',
      mnemonic: '正弦奇次交错除阶乘，余弦偶次交错除阶乘，对数全次交错不除阶乘！',
      pitfall: '最容易把 $\\ln(1+x)$ 的分母误写成 $3!$（应是 $3$，没有阶乘！）',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'calc-fc-6',
      conceptId: 'calc-c-extremum',
      sectionId: 'calc-sec-4',
      tag: '概念辨析',
      front: '对 $f(x)=x^3$ 与 $f(x)=|x|$ 在 $x=0$ 处，分别是极值点还是拐点？',
      back: '• $f(x)=x^3$：在 $x=0$ 处 $f\'(0)=0$ 但**不是极值点**（单调递增），$(0,0)$ 是**拐点**；\n• $f(x)=|x|$：在 $x=0$ 处**不可导**，但它是**极小值点**！',
      mnemonic: '极值未必可导，驻点未必极值！',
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
      id: 'calc-q-1',
      conceptId: 'calc-c-taylor',
      sectionId: 'calc-sec-3',
      type: 'single',
      difficulty: '期末真题',
      question: '求极限 $\\lim_{x \\to 0} \\frac{\\sin x - x}{x^3}$ 的值为（ ）。',
      options: ['$0$', '$-\\frac{1}{6}$', '$\\frac{1}{6}$', '$-\\frac{1}{3}$'],
      correctIndex: 1,
      explanation:
        '分子是减法且 $\\sin x \\sim x$ 会抵消为 $0$，必须展开泰勒公式到 $x^3$ 阶：$\\sin x = x - \\frac{x^3}{6} + o(x^3)$，因此原式 $= \\lim_{x \\to 0} \\frac{-x^3/6 + o(x^3)}{x^3} = -\\frac{1}{6}$。',
      trapNote: '千万不要直接把 $\\sin x$ 替换成 $x$ 得出 $0$！加减法中抵消项必须用泰勒展开保留高阶项。',
    },
    {
      id: 'calc-q-2',
      conceptId: 'calc-c-lhopital',
      sectionId: 'calc-sec-2',
      type: 'boolean',
      difficulty: '进阶',
      question: '判断：若函数满足 $0/0$ 型未定式，但分子分母分别求导后 $\\lim \\frac{f\'(x)}{g\'(x)}$ 不存在，则原极限 $\\lim \\frac{f(x)}{g(x)}$ 也一定不存在。',
      options: ['正确', '错误'],
      correctIndex: 1,
      explanation:
        '错误！洛必达法则只是充分条件。例如 $\\lim_{x \\to 0} \\frac{x^2 \\sin(1/x)}{x} = 0$，但分子分母求导后极限震荡不存在。',
      trapNote: '“洛必达失效 ≠ 原极限不存在”，高数期末选择题最爱考的逻辑陷阱！',
    },
    {
      id: 'calc-q-3',
      conceptId: 'calc-c-lagrange',
      sectionId: 'calc-sec-1',
      type: 'single',
      difficulty: '期末真题',
      question: '要证明存在 $\\xi \\in (a,b)$ 使得 $f\'(\\xi) + 2f(\\xi) = 0$，最合适的罗尔定理辅助函数 $F(x)$ 是（ ）。',
      options: ['$F(x) = x^2 f(x)$', '$F(x) = e^{2x} f(x)$', '$F(x) = e^{-2x} f(x)$', '$F(x) = 2x + f(x)$'],
      correctIndex: 1,
      explanation:
        '对 $F(x) = e^{2x}f(x)$ 求导得 $F\'(x) = e^{2x}[f\'(x) + 2f(x)]$。因为 $e^{2x} > 0$，故 $F\'(\\xi)=0$ 等价于 $f\'(\\xi)+2f(\\xi)=0$。',
      trapNote: '符号看清楚：中间是加号 $+2f$ 对应正指数 $e^{2x}$，减号 $-2f$ 才对应 $e^{-2x}$！',
    },
    {
      id: 'calc-q-4',
      conceptId: 'calc-c-lhopital',
      sectionId: 'calc-sec-2',
      type: 'single',
      difficulty: '基础',
      question: '求极限 $\\lim_{x \\to 0} (1 + 2x)^{\\frac{3}{x}}$ 的结果为（ ）。',
      options: ['$e^2$', '$e^3$', '$e^6$', '$1$'],
      correctIndex: 2,
      explanation:
        '这是典型的 $1^\\infty$ 型未定式。套用秒杀公式 $e^{\\lim v(u-1)} = e^{\\lim_{x \\to 0} \\frac{3}{x} \\cdot 2x} = e^6$。',
      trapNote: '切记别把 $1^\\infty$ 直接当成 $1$！底数只是“趋近于 1”，并非恒等于 1。',
    },
    {
      id: 'calc-q-5',
      conceptId: 'calc-c-extremum',
      sectionId: 'calc-sec-4',
      type: 'single',
      difficulty: '基础',
      question: '对于函数 $f(x) = x^4$，在 $x = 0$ 处（ ）。',
      options: ['是极小值点，且 $(0,0)$ 是拐点', '是极小值点，但 $(0,0)$ 不是拐点', '不是极值点，但是拐点', '既不是极值点，也不是拐点'],
      correctIndex: 1,
      explanation:
        '$f\'(x)=4x^3$ 在 $x=0$ 左负右正，故 $x=0$ 为极小值点；但 $f\'\'(x)=12x^2 \\ge 0$ 在两侧均为正、没有变号，故 $(0,0)$ 不是拐点！',
      trapNote: '不能只看 $f\'\'(0)=0$ 就断定是拐点，必须检查二阶导在两侧是否真正变号！',
    },
  ],
  presetQA: [
    {
      keywords: ['拉格朗日', '不等式'],
      sectionId: 'calc-sec-1',
      conceptId: 'calc-c-lagrange',
      directAnswer:
        '**拉格朗日中值定理证不等式 3 步秒杀套路：**\n1. **看出结构**：只要不等式里出现同一函数在两点的差 $f(b)-f(a)$（例如 $\\ln b - \\ln a$、$\\arctan b - \\arctan a$、$e^b - e^a$），立刻对 $f(x)$ 在 $[a,b]$ 上用拉格朗日：$f(b)-f(a)=f\'(\\xi)(b-a)$，其中 $a < \\xi < b$；\n2. **放缩导数 $f\'(\\xi)$**：利用 $a < \\xi < b$ 与导数的单调性，直接夹出 $f\'(\\xi)$ 的上下界；\n3. **典型例题**：证 $\\frac{b-a}{b} < \\ln\\frac{b}{a} < \\frac{b-a}{a}$ ($0<a<b$)。令 $f(x)=\\ln x$，则 $\\ln b - \\ln a = \\frac{1}{\\xi}(b-a)$，由 $a < \\xi < b$ 得 $\\frac{1}{b} < \\frac{1}{\\xi} < \\frac{1}{a}$，两边同乘 $(b-a)$ 一行得证！',
      socraticAnswer:
        '咱们拿期末超高频原题来试一下：已知 $0 < a < b$，证明 $\\frac{b-a}{b} < \\ln\\frac{b}{a} < \\frac{b-a}{a}$。\n\n第一步：把中间的 $\\ln\\frac{b}{a}$ 写成两数之差，是不是 $\\ln b - \\ln a$？对 $f(x)=\\ln x$ 在 $[a,b]$ 上套拉格朗日，能把它化成 $f\'(\\xi)(b-a)$ 吗？\n\n第二步：既然 $\\xi$ 夹在 $a$ 和 $b$ 之间，那 $\\frac{1}{\\xi}$ 夹在谁和谁之间？乘上 $(b-a)$ 看看发生了什么！',
      followUps: ['闭区间连续条件为什么不能少？', '再给我举个柯西中值定理的例题'],
    },
    {
      keywords: ['柯西', '中值定理'],
      sectionId: 'calc-sec-2',
      conceptId: 'calc-c-lhopital',
      directAnswer:
        '**柯西中值定理高频例题与识别口诀：**\n• **公式**：$\\frac{f(b)-f(a)}{g(b)-g(a)} = \\frac{f\'(\\xi)}{g\'(\\xi)}$（当 $g(x)=x$ 时退化为拉格朗日）。\n• **什么时候必用柯西？** 题干出现**两个函数导数的比值**，或出现含 $e^x, \\ln x, x^2$ 等双函数结构时！\n• **经典真题**：证存在 $\\xi \\in (a,b)$ 使 $\\frac{f(b)-f(a)}{b^2-a^2}=\\frac{f\'(\\xi)}{2\\xi}$。直接令 $g(x)=x^2$，在 $[a,b]$ 上对 $f(x)$ 与 $g(x)$ 套柯西，分母导数正好是 $2\\xi$，两行秒杀！',
      socraticAnswer:
        '遇到要证 $\\frac{f(b)-f(a)}{e^b - e^a} = \\frac{f\'(\\xi)}{e^\\xi}$ 这种题，如果只用拉格朗日，上下分别套出来的 $\\xi_1, \\xi_2$ 不一定相等。\n\n那把分子当成 $f(x)$、分母看成 $g(x)=e^x$，用**柯西中值定理**把它们绑在同一个 $\\xi$ 上，分母求导后是不是刚好变成 $e^\\xi$？',
      followUps: ['拉格朗日怎么用来证明不等式？', '洛必达法则什么时候会失效？'],
    },
    {
      keywords: ['闭区间', '连续', '开区间', '可导', '条件'],
      sectionId: 'calc-sec-1',
      conceptId: 'calc-c-lagrange',
      directAnswer:
        '**为什么中值定理必须是「闭区间连续 + 开区间可导」？**\n1. **少「闭区间连续」的反例**：分段函数在端点跳变（如 $f(x)=x$ 在 $[0,1)$，但 $f(1)=0$），虽满足 $f(0)=f(1)=0$ 且 $(0,1)$ 内导数恒为 $1$，但找不到 $f\'(\\xi)=0$！\n2. **少「开区间可导」的反例**：$f(x)=|x|$ 在 $[-1,1]$ 上连续且 $f(-1)=f(1)=1$，但原点有个尖角不可导，左右导数分别为 $-1$ 和 $+1$，永远不会等于 $0$！\n3. **为什么端点不用可导？** 因为要找的 $\\xi$ 在开区间 $(a,b)$ 内部，端点只需保证“不断裂”即可。',
      socraticAnswer:
        '你可以想象画一条山路：从海拔 0 米走到海拔 0 米。\n\n如果允许你在山顶突然折出一个像 $y=|x|$ 那样的“尖角”（不可导），或者在终点瞬间瞬移跳回地面（不连续），你还会被迫经过一个斜率为 0 的平坡吗？这就是两大前提缺一不可的几何真相！',
      followUps: ['拉格朗日怎么用来证明不等式？', '辅助函数怎么快速构造？'],
    },
    {
      keywords: ['拉格朗日', '辅助函数', '罗尔', '证明', '中值'],
      sectionId: 'calc-sec-1',
      conceptId: 'calc-c-lagrange',
      directAnswer:
        '**考前救急直给 · 辅助函数 3 步秒杀法：**\n1. 先把要证结论里的 $\\xi$ 全部换成 $x$，把等式右边化成 $0$；\n2. 识别常见求导结构：\n   • $f\'(x) + kf(x) \\Rightarrow F(x)=e^{kx}f(x)$\n   • $xf\'(x) + f(x) \\Rightarrow F(x)=xf(x)$\n   • $xf\'(x) - f(x) \\Rightarrow F(x)=\\frac{f(x)}{x}$\n3. 写齐标准模板话术：“$F(x)$ 在 $[a,b]$ 连续，$(a,b)$ 可导，且 $F(a)=F(b)$，由罗尔定理得证！”\n\n⚠️ **避坑**：考试大题千万别省“闭区间连续、开区间可导”，这句值 2 分！',
      socraticAnswer:
        '别急着背公式，咱们一起把辅助函数“反推”出来 👇\n\n假设题目让你证 $f\'(\\xi) + 2f(\\xi) = 0$。如果我把 $\\xi$ 写成 $x$，你会想到**哪个乘积函数的求导结果**里同时出现 $f\'(x)$ 和 $2f(x)$？\n\n💡 小提示：谁求导以后还会“留下自己并多吐出一个系数 $2$”？（想一想指数函数 $e^{2x}$！）你可以试着对 $e^{2x}f(x)$ 求一下导，看看会发生什么？',
      followUps: ['拉格朗日怎么用来证明不等式？', '闭区间连续条件为什么不能少？'],
    },
    {
      keywords: ['佩亚诺', '拉格朗日余项', '余项'],
      sectionId: 'calc-sec-3',
      conceptId: 'calc-c-taylor',
      directAnswer:
        '**佩亚诺余项 vs 拉格朗日余项 10 秒选型法：**\n• **佩亚诺余项 $o((x-x_0)^n)$**：只说明误差比 $(x-x_0)^n$ 更高阶，**专门用于求局部极限**（如 $x \\to 0$ 的 $\\frac{0}{0}$ 极限）；\n• **拉格朗日余项 $\\frac{f^{(n+1)}(\\xi)}{(n+1)!}(x-x_0)^{n+1}$**：给出了误差的**精确表达式与中值点 $\\xi$**，**专门用于证明不等式、估计近似误差、证明某点高阶导数存在性**！\n• **口诀**：求极限用佩亚诺，证不等式/高阶导必用拉格朗日！',
      socraticAnswer:
        '做题前先问自己一个问题：这道题需要知道误差的“具体数值范围”，还是只需要知道误差在 $x \\to 0$ 时“比 $x^n$ 小得多可以忽略”？想清这点，选佩亚诺还是拉格朗日就再也不会混了！',
      followUps: ['为什么泰勒系数要除以 n! ？', '泰勒展开要展到第几阶？'],
    },
    {
      keywords: ['阶乘', 'n!', '泰勒系数', '除以'],
      sectionId: 'calc-sec-3',
      conceptId: 'calc-c-taylor',
      directAnswer:
        '**为什么泰勒公式的系数必须除以 $n!$ ？**\n假设用多项式 $P(x)=a_0 + a_1 x + a_2 x^2 + \\cdots + a_n x^n$ 去高仿 $f(x)$，我们要求它在 $x=0$ 处的各阶导数与 $f(x)$ 完全一致。\n对 $a_n x^n$ 连续求 $n$ 次导：第 1 次掉下 $n$，第 2 次掉下 $(n-1)$……求满 $n$ 次会掉出 $n! \\cdot a_n$。\n令 $n! \\cdot a_n = f^{(n)}(0)$，自然唯一解出 $a_n = \\frac{f^{(n)}(0)}{n!}$！提前除以 $n!$ 正是为了抵消连续求导掉下来的阶乘！',
      socraticAnswer:
        '动手试一下：$x^3$ 求 1 次导是 $3x^2$，求 2 次导是 $3 \\times 2 x$，求 3 次导变成 $3 \\times 2 \\times 1 = 3! = 6$。\n\n如果想让 $a_3 x^3$ 求 3 次导后恰好等于 $f\'\'\'(0)$，那系数 $a_3$ 必须提前除以谁？',
      followUps: ['佩亚诺余项和拉格朗日余项有什么区别？', '泰勒展开要展到第几阶？'],
    },
    {
      keywords: ['泰勒', '展开', '等价无穷小', '阶', '麦克劳林'],
      sectionId: 'calc-sec-3',
      conceptId: 'calc-c-taylor',
      directAnswer:
        '**泰勒求极限实战口诀：「加减拆泰勒，上下对齐阶」**\n1. **看分母（或分子）的最低次数**：比如分母是 $x^3$，那分子里每个超越函数都展开到 $x^3$ 阶即可，后面全写 $+o(x^3)$；\n2. **什么时候必须用泰勒而不能用等价无穷小？** 当加减运算中一阶项互相抵消为 $0$ 时（例如 $\\sin x - x$、$e^x - 1 - x$），等价无穷小直接失效，必须上泰勒！\n3. **高频易错**：$\\ln(1+x) = x - \\frac{x^2}{2} + \\frac{x^3}{3} + o(x^3)$，分母是 $2, 3$ 而**不是**阶乘！',
      socraticAnswer:
        '我们来看一道经典翻车题：$\\lim_{x \\to 0} \\frac{\\sin x - x}{x^3}$。\n\n如果你图省事，直接把分子里的 $\\sin x$ 等价替换成 $x$，分子会变成什么？为什么这个答案是错的？\n\n再想想：如果把 $\\sin x$ 多保留一项写成 $x - \\frac{x^3}{6} + o(x^3)$，减掉 $x$ 后真正留下来与分母 $x^3$ 抗衡的“主角”是谁？',
      followUps: ['佩亚诺余项和拉格朗日余项有什么区别？', '为什么泰勒系数要除以 n! ？'],
    },
    {
      keywords: ['0·∞', '∞-∞', '未定式', '分式', '指数化', '幂指'],
      sectionId: 'calc-sec-2',
      conceptId: 'calc-c-lhopital',
      directAnswer:
        '**其余五种未定式 10 秒转化为 $\\frac{0}{0}$ 或 $\\frac{\\infty}{\\infty}$：**\n1. **$0 \\cdot \\infty$ 型**：把求导后更简单的那一项翻到分母变倒数（比如 $x \\ln x = \\frac{\\ln x}{1/x}$，别把 $\\ln x$ 翻下去！）；\n2. **$\\infty - \\infty$ 型**：有分式先通分，有根式先分子有理化，或者提公因式化乘积；\n3. **$1^\\infty, 0^0, \\infty^0$ 幂指型**：统一用 $u^v = e^{v \\ln u}$，其中 $1^\\infty$ 直接背秒杀公式 $e^{\\lim v(u-1)}$！',
      socraticAnswer:
        '比如算 $\\lim_{x \\to 0^+} x \\ln x$（$0 \\cdot \\infty$ 型），你有两种翻分母方式：写成 $\\frac{\\ln x}{1/x}$ 还是 $\\frac{x}{1/\\ln x}$？对比一下哪种求导后更清爽？',
      followUps: ['洛必达法则什么时候会失效？', '什么时候用泰勒比洛必达更快？'],
    },
    {
      keywords: ['洛必达', '1的无穷', '失效', '极限'],
      sectionId: 'calc-sec-2',
      conceptId: 'calc-c-lhopital',
      directAnswer:
        '**洛必达法则期末急救清单：**\n1. **先验类型**：只认 $\\frac{0}{0}$ 和 $\\frac{\\infty}{\\infty}$！连续用第二次洛必达之前，也必须再代入检查是不是未定式；\n2. **幂指型 $1^\\infty$ 直接秒杀**：$\\lim u^v = e^{\\lim v(u-1)}$，考场省 3 分钟；\n3. **遇到震荡函数（如 $x+\\sin x$）立即停手**：求导后极限不存在不说明原极限不存在，改用“上下同除最高次幂”或夹逼定理！',
      socraticAnswer:
        '考考你一个期末最常掉坑的判断：如果遇到 $\\lim_{x \\to 0} \\frac{x^2 + \\sin x}{x + 1}$，有人随手分子分母同时求导算出了结果，你觉得他错在哪里？\n\n💡 提示：先别急着求导，把 $x=0$ 直接代进分母看看，它到底是不是“未定式”？',
      followUps: ['0·∞ 型和 ∞-∞ 型怎么化成分式？', '泰勒展开要展到第几阶？'],
    },
    {
      keywords: ['极值', '拐点', '驻点', '二阶导', '凹凸'],
      sectionId: 'calc-sec-4',
      conceptId: 'calc-c-extremum',
      directAnswer:
        '**极值 vs 拐点一句话分清：**\n• **极值看一阶导变号**（由升转降或由降转升），候选人是驻点（$f\'=0$）和不可导点；\n• **拐点看二阶导变号**（由凹转凸或由凸转凹），写答案务必写成坐标 **$(x_0, f(x_0))$**！\n• **二阶导判别失效怎么办？** 若 $f\'(x_0)=0$ 且 $f\'\'(x_0)=0$（如 $y=x^3, y=x^4$），二阶导判别法失效，立刻退回看 $f\'(x)$ 在 $x_0$ 左右两侧是否变号！',
      socraticAnswer:
        '想象你在开车走盘山路 🚗：如果“极值点”是路的海拔最高点/最低点，那“拐点”对应着你手中方向盘的什么动作？\n\n带着这个画面感再看 $y=x^4$：它在 $x=0$ 左右两边都是“笑脸向上凹”的，你觉得在原点处方向盘有没有从左打切换成右打？',
      followUps: ['闭区间连续条件为什么不能少？', '拉格朗日怎么用来证明不等式？'],
    },
  ],
};
