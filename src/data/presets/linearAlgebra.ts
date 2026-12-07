import { Course } from '../../types';

export const linearAlgebraCourse: Course = {
  id: 'buct-linalg-1',
  title: '线性代数',
  subtitle: '特征值、特征向量与矩阵相似对角化',
  code: 'MATH102 · 期末决胜模块',
  accent: 'teal',
  emoji: '🧊',
  group: '示例课程',
  examHint: '相似对角化与实对称矩阵正交化占期末大题 30%+，几乎年年压轴',
  isPreset: true,
  createdAt: Date.now() - 86400000 * 2,
  sections: [
    {
      id: 'la-sec-1',
      order: 1,
      title: '特征值与特征向量的本质与求法',
      tag: '第 1 讲 · 核心定义',
      summary: '矩阵乘向量一般会让向量既旋转又拉伸，而“特征向量”是那些方向纹丝不动、只被拉伸了 λ 倍的特殊方向！',
      userNotes: ['算完特征值一定要马上核对：特征值之和 = 主对角线之和（迹）！'],
      blocks: [
        {
          id: 'la-b1',
          type: 'formula',
          title: '特征方程与定义式',
          relatedConceptId: 'la-c-eigen',
          content:
            '$$A\\alpha = \\lambda \\alpha \\;(\\alpha \\neq \\mathbf{0}) \\iff |\\lambda E - A| = 0$$',
        },
        {
          id: 'la-b2',
          type: 'text',
          title: '标准求解两步走',
          relatedConceptId: 'la-c-eigen',
          content:
            '① 解特征方程 $|\\lambda E - A| = 0$，求出全部特征值 $\\lambda_i$；\n② 将每个 $\\lambda_i$ 代回齐次方程组 $(\\lambda_i E - A)x = \\mathbf{0}$，求其**基础解系**，基础解系的非零线性组合即为对应特征向量。',
        },
        {
          id: 'la-b3',
          type: 'tip',
          title: '考场验算两大黄金性质（救命防算错！）',
          relatedConceptId: 'la-c-eigen',
          content:
            '① 特征值之和等于矩阵的**迹**：$\\sum \\lambda_i = \\operatorname{tr}(A) = a_{11}+a_{22}+\\cdots+a_{nn}$；\n② 特征值之积等于**行列式**：$\\prod \\lambda_i = |A|$。只要算完特征值一加发现不对，立刻止损重算！',
        },
      ],
    },
    {
      id: 'la-sec-2',
      order: 2,
      title: '矩阵相似与可对角化充要条件',
      tag: '第 2 讲 · 核心判别',
      summary: '把复杂矩阵 $A$ 变成只有对角线有数的 $\\Lambda$，求 $A^{100}$ 瞬间变成算数字的 100 次方！',
      userNotes: [],
      blocks: [
        {
          id: 'la-b4',
          type: 'formula',
          title: '相似对角化核心表达式',
          relatedConceptId: 'la-c-diag',
          content:
            '$$P^{-1}AP = \\Lambda = \\operatorname{diag}(\\lambda_1, \\lambda_2, \\dots, \\lambda_n)$$',
        },
        {
          id: 'la-b5',
          type: 'text',
          title: '什么时候 $n$ 阶矩阵 $A$ 能相似对角化？',
          relatedConceptId: 'la-c-diag',
          content:
            '**充要条件**：$A$ 有 $n$ 个**线性无关**的特征向量。\n实操判别：对每一个 $k$ 重特征值 $\\lambda_i$，都必须满足基础解系向量个数 $n - r(\\lambda_i E - A) = k$（即**几何重数 = 代数重数**）。',
        },
        {
          id: 'la-b6',
          type: 'tip',
          title: '排布顺序千万别错！',
          relatedConceptId: 'la-c-diag',
          content:
            '$P = (\\alpha_1, \\alpha_2, \\dots, \\alpha_n)$ 里特征向量的**列顺序**，必须与对角阵 $\\Lambda$ 里特征值 $\\lambda_1, \\lambda_2, \\dots, \\lambda_n$ 的位置**一一对应**！',
        },
      ],
    },
    {
      id: 'la-sec-3',
      order: 3,
      title: '实对称矩阵的正交对角化',
      tag: '第 3 讲 · 期末必考压轴大题',
      summary: '实对称矩阵（$A^T = A$）是线代里“脾气最好”的矩阵：必有实特征值、必可正交对角化！',
      userNotes: ['不同特征值的特征向量已经自动正交，只需要对重根对应的向量做施密特正交化！'],
      blocks: [
        {
          id: 'la-b7',
          type: 'formula',
          title: '正交变换对角化（逆矩阵就是转置！）',
          relatedConceptId: 'la-c-symmetric',
          content:
            '$$Q^T A Q = Q^{-1} A Q = \\Lambda, \\quad Q^T Q = E$$',
        },
        {
          id: 'la-b8',
          type: 'text',
          title: '正交矩阵 $Q$ 构造四步曲',
          relatedConceptId: 'la-c-symmetric',
          content:
            '① 求全部特征值 $\\lambda_i$；② 求对应基础解系；③ **仅对重特征值**的基础解系做施密特正交化（不同特征值的已天然正交）；④ 所有向量**单位化**（除以自身模长）并按列拼成 $Q$！',
        },
        {
          id: 'la-b9',
          type: 'example',
          title: '正交化避坑技巧',
          relatedConceptId: 'la-c-symmetric',
          content:
            '求重特征值的两个线性无关解 $\\alpha_1, \\alpha_2$ 时，如果自由变量选得好，有时可以直接凑出 $\\alpha_1^T \\alpha_2 = 0$，连施密特公式都省了！但最后**千万别忘记单位化**！',
        },
      ],
    },
  ],
  concepts: [
    {
      id: 'la-c-eigen',
      sectionId: 'la-sec-1',
      title: '特征值与特征向量的几何意义与求法',
      importance: '高频核心',
      summary: '找到线性变换 $A$ 作用下的“不变轴线”与伸缩倍数，并用迹与行列式快速防错。',
      formula: 'A\\alpha = \\lambda\\alpha \\iff (\\lambda E - A)\\alpha = \\mathbf{0}',
      formulaBreakdown: [
        { symbol: 'A', meaning: '线性变换矩阵（把空间里的向量做旋转/拉伸/剪切）' },
        { symbol: '\\alpha \\neq \\mathbf{0}', meaning: '特征向量（必须是**非零向量**！零向量绝不是特征向量）' },
        { symbol: '\\lambda', meaning: '特征值（在该方向上的缩放倍数，负号表示反向拉伸）' },
      ],
      intuition:
        '把地球自转想象成一个三维矩阵变换：赤道上所有点都在打转，但**地轴方向**的向量根本不歪斜——地轴就是这个旋转变换的“特征向量”！',
      examTrap: '特征值可以是 0（此时矩阵不可逆，$|A|=0$），但**特征向量绝对不能是零向量**！',
      mastery: 'learning',
      prerequisites: [
        {
          id: 'la-p-homog',
          title: '齐次线性方程组有非零解的充要条件',
          level: 1,
          analogy: '如果把方程组当成“防盗锁”，只有当行列式为 0（锁有冗余约束）时，才存在非零解偷溜出来。',
          explanation:
            '$A\\alpha = \\lambda\\alpha$ 移项成 $(\\lambda E - A)\\alpha = \\mathbf{0}$。因为我们要求 $\\alpha \\neq \\mathbf{0}$，所以系数行列式**必须等于 0**，这就是 $|\\lambda E - A| = 0$ 的由来！',
          formula: 'Bx = \\mathbf{0} \\text{ 有非零解} \\iff |B| = 0 \\iff r(B) < n',
          bridgeToParent: '不懂这一步，就永远是在死背 $|\\lambda E - A|=0$ 而不知道它为什么长这样。',
          prerequisites: [
            {
              id: 'la-p-det-rank',
              title: '行列式为 0 与矩阵降秩的关系',
              level: 2,
              analogy: '行列式代表线性变换后体积的缩放倍数；行列式为 0 就是把立体拍扁成了平面或直线。',
              explanation:
                '当 $n$ 阶方阵被“拍扁”时，说明它的列向量之间有冗余（线性相关），秩 $r(B)<n$，于是必有非零向量被拍进了原点（即 $Bx=\\mathbf{0}$ 的非零解）。',
              formula: '|B| = 0 \\iff r(B) < n \\iff B \\text{ 不可逆}',
              bridgeToParent: '打通行列式、秩、可逆性、非零解四者等价关系，线代整本书瞬间贯通！',
            },
          ],
        },
      ],
    },
    {
      id: 'la-c-diag',
      sectionId: 'la-sec-2',
      title: '矩阵相似对角化的充要条件',
      importance: '必考压轴',
      summary: '判断一个方阵能否化为对角阵的核心标准：每个重特征值必须贡献出足够多的线性无关特征向量。',
      formula: 'P^{-1}AP = \\Lambda \\iff \\text{对每个 } k \\text{ 重根 } \\lambda_i,\\; n - r(\\lambda_i E - A) = k',
      formulaBreakdown: [
        { symbol: 'k', meaning: '代数重数：特征方程中根 λᵢ 重复出现的次数' },
        { symbol: 'n - r(\\lambda_i E - A)', meaning: '几何重数：该特征值对应的基础解系所含向量个数' },
        { symbol: 'P', meaning: '由 n 个线性无关特征向量按列拼成的可逆过渡矩阵' },
      ],
      intuition:
        '对角化就像给复杂物体换一套“最顺手的坐标系”（特征向量作坐标轴）。只要你能找齐 $n$ 根不共面/线性无关的“特征坐标轴”，矩阵在新视角下就只剩对角线伸缩了！',
      examTrap: '单重特征值一定贡献 1 个特征向量，不用验；**重点只验重特征值**！若几何重数 < 代数重数，立刻下结论“不能相似对角化”！',
      mastery: 'weak',
      prerequisites: [
        {
          id: 'la-p-nullity',
          title: '基础解系所含向量个数公式 n - r(B)',
          level: 1,
          analogy: '$n$ 个未知数受 $r$ 个有效方程束缚，剩下 $n-r$ 个就是完全自由、可以随便赋值的“自由变量”。',
          explanation:
            '对系数矩阵 $(\\lambda_i E - A)$ 做初等行变换化为行阶梯形，数出非零行数即秩 $r$，则线性无关的特征向量个数必为 $n - r$。',
          formula: '\\text{基础解系维度} = n - r(\\lambda_i E - A)',
          bridgeToParent: '“含参数矩阵能否相似对角化”是北化线代期末高频填空/大题，本质就是列方程 $n - r(\\lambda E - A) = k$ 反解参数！',
          prerequisites: [
            {
              id: 'la-p-lin-indep',
              title: '向量组线性无关的直觉含义',
              level: 2,
              analogy: '每个向量都提供了“不可替代的新方向”，谁也不能由别人加减缩放凑出来。',
              explanation:
                '因为 $P$ 必须可逆（才能写出 $P^{-1}AP$），而方阵可逆等价于它的 $n$ 个列向量线性无关，这就强迫我们必须凑齐 $n$ 个线性无关的特征向量！',
              formula: 'P \\text{ 可逆} \\iff r(P)=n \\iff \\alpha_1,\\dots,\\alpha_n \\text{ 线性无关}',
              bridgeToParent: '明白了“为什么要求 $P$ 可逆”，你就彻底理解了相似对角化充要条件的底层逻辑。',
            },
          ],
        },
      ],
    },
    {
      id: 'la-c-symmetric',
      sectionId: 'la-sec-3',
      title: '实对称矩阵与施密特正交化',
      importance: '必考压轴',
      summary: '实对称矩阵一定能用正交矩阵对角化，把 $P^{-1}$ 简化成只需转置的 $Q^T$，直接衔接二次型化标准形！',
      formula: '\\beta_2 = \\alpha_2 - \\frac{(\\alpha_2, \\beta_1)}{(\\beta_1, \\beta_1)}\\beta_1, \\quad e_i = \\frac{\\beta_i}{\\|\\beta_i\\|}',
      formulaBreakdown: [
        { symbol: '(\\alpha_2, \\beta_1)', meaning: '向量内积（对应分量相乘再相加）' },
        { symbol: '\\frac{(\\alpha_2,\\beta_1)}{(\\beta_1,\\beta_1)}\\beta_1', meaning: 'α₂ 在 β₁ 方向上的投影分量——减掉它，剩下的就和 β₁ 垂直了！' },
        { symbol: '\\|\\beta_i\\|', meaning: '向量长度（模长），除以它完成“单位化”' },
      ],
      intuition:
        '施密特正交化就像做木工“修直角”：把斜着的木棍 $\\alpha_2$ 沿着 $\\beta_1$ 方向的影子（投影）锯掉，剩下的那段就严丝合缝地与 $\\beta_1$ 呈 90° 垂直！',
      examTrap: '最常见失分惨案：① 做了正交化却忘了**单位化**（导致 $Q$ 不是正交阵）；② 误把非重根向量也去算施密特，白白浪费 10 分钟还容易算错！',
      mastery: 'weak',
      prerequisites: [
        {
          id: 'la-p-dot-ortho',
          title: '向量内积、垂直与正交矩阵定义',
          level: 1,
          analogy: '内积为 0 就是两条方向成 90° 直角；正交矩阵就是由一组“两两垂直且长度都为 1”的完美标准坐标轴拼成的方阵。',
          explanation:
            '若 $Q$ 的各列两两正交且为单位向量，则 $Q^TQ = E$，直接得出 $Q^{-1} = Q^T$，彻底免去求逆矩阵的繁琐计算！',
          formula: '(\\alpha, \\beta) = \\alpha^T\\beta = 0 \\iff \\alpha \\perp \\beta',
          bridgeToParent: '正交矩阵的魔力就在于“求逆变转置”，这是它成为线代压轴主角的根本原因。',
        },
      ],
    },
  ],
  flashcards: [
    {
      id: 'la-fc-1',
      conceptId: 'la-c-eigen',
      sectionId: 'la-sec-1',
      tag: '验算神器',
      front: '算完矩阵 $A$ 的全部特征值后，用哪两个性质 5 秒验算是否算错？',
      back: '① 特征值之和 = 主对角线元素之和（迹 $\\operatorname{tr}(A)$）；\n② 特征值之积 = 矩阵行列式 $|A|$。',
      mnemonic: '和等于迹，积等于行！',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'la-fc-2',
      conceptId: 'la-c-diag',
      sectionId: 'la-sec-2',
      tag: '核心判别',
      front: '已知 3 阶矩阵 $A$ 有二重特征值 $\\lambda = 2$，要使 $A$ 可相似对角化，$r(2E-A)$ 必须等于多少？',
      back: '必须满足 $r(2E - A) = 1$！\n因为基础解系维度 $n - r(2E-A) = 3 - r$ 必须等于代数重数 $2$，所以 $r = 3 - 2 = 1$。',
      mnemonic: '重根有几个，自由变量就得有几个！',
      pitfall: '若 $r(2E-A) = 2$，只能解出 1 个特征向量，缺了 1 个，不可对角化！',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'la-fc-3',
      conceptId: 'la-c-symmetric',
      sectionId: 'la-sec-3',
      tag: '压轴公式',
      front: '请写出将两个线性无关向量 $\\alpha_1, \\alpha_2$ 做施密特正交化的核心公式。',
      back: '令 $\\beta_1 = \\alpha_1$，则：$$\\beta_2 = \\alpha_2 - \\frac{(\\alpha_2, \\beta_1)}{(\\beta_1, \\beta_1)}\\beta_1$$\n最后务必对 $\\beta_1, \\beta_2$ 分别除以模长完成**单位化**！',
      mnemonic: '减去它在旧轴上的影子，剩下就是垂直身！',
      pitfall: '分母是 $(\\beta_1, \\beta_1)$（即模长平方），千万别忘了平方或错写成分母开根号！',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'la-fc-4',
      conceptId: 'la-c-eigen',
      sectionId: 'la-sec-1',
      tag: '关联结论',
      front: '若 $A$ 的特征值为 $\\lambda$，那么 $A^2 + 3A + 2E$ 和 $A^{-1}$（可逆时）的特征值分别是什么？',
      back: '• 多项式 $f(A) = A^2 + 3A + 2E$ 的特征值是 $\\lambda^2 + 3\\lambda + 2$；\n• $A^{-1}$ 的特征值是 $\\frac{1}{\\lambda}$；\n• 伴随矩阵 $A^*$ 的特征值是 $\\frac{|A|}{\\lambda}$。',
      mnemonic: '矩阵做啥多项式运算，特征值同步照做！',
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: Date.now(),
      source: 'preset',
    },
    {
      id: 'la-fc-5',
      conceptId: 'la-c-symmetric',
      sectionId: 'la-sec-3',
      tag: '实对称特权',
      front: '实对称矩阵（$A^T = A$）有哪些“VIP 特权性质”？',
      back: '① 特征值全为实数；\n② **不同特征值对应的特征向量天然正交**；\n③ 一定可相似对角化，且存在正交矩阵 $Q$ 使 $Q^TAQ=\\Lambda$。',
      mnemonic: '实根、异值正交、必可正交对角！',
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
      id: 'la-q-1',
      conceptId: 'la-c-eigen',
      sectionId: 'la-sec-1',
      type: 'single',
      difficulty: '基础',
      question: '已知 3 阶矩阵 $A$ 的主对角线元素为 $1, 2, 5$，且已知其两个特征值为 $1$ 和 $3$，则第三个特征值是（ ）。',
      options: ['$2$', '$4$', '$5$', '$8$'],
      correctIndex: 1,
      explanation:
        '特征值之和等于矩阵的迹：$\\lambda_1 + \\lambda_2 + \\lambda_3 = 1 + 2 + 5 = 8$，故 $\\lambda_3 = 8 - 1 - 3 = 4$。',
      trapNote: '不要看到主对角线数字就误以为特征值就是 $1, 2, 5$（只有上下三角矩阵才可以直接读对角线）！',
    },
    {
      id: 'la-q-2',
      conceptId: 'la-c-diag',
      sectionId: 'la-sec-2',
      type: 'single',
      difficulty: '期末真题',
      question: '已知 3 阶矩阵 $A$ 的特征值为 $1, 2, 2$，则 $A$ 能相似于对角阵的充要条件是（ ）。',
      options: ['$r(2E-A) = 2$', '$r(2E-A) = 1$', '$r(E-A) = 1$', '$|A| \\neq 0$'],
      correctIndex: 1,
      explanation:
        '单根 $\\lambda=1$ 必然贡献 1 个特征向量；二重根 $\\lambda=2$ 必须贡献 2 个线性无关的特征向量，即 $3 - r(2E-A) = 2 \\implies r(2E-A) = 1$。',
      trapNote: '注意公式是 $n - r = k$，不是 $r = k$！很多同学紧张时把秩和重数直接划等号导致选反。',
    },
    {
      id: 'la-q-3',
      conceptId: 'la-c-symmetric',
      sectionId: 'la-sec-3',
      type: 'boolean',
      difficulty: '进阶',
      question: '判断：任意实对称矩阵 $A$ 对应于**同一二重特征值**的两个线性无关特征向量，也一定自动相互正交，无需再做施密特正交化。',
      options: ['正确', '错误'],
      correctIndex: 1,
      explanation:
        '错误！只有**不同特征值**对应的特征向量必然正交；同一重特征值解出的两个基础解系向量只是线性无关，不一定垂直，必须检查内积并在不为 0 时做施密特正交化！',
      trapNote: '这是实对称矩阵压轴大题里最容易白丢 4 分的地方！',
    },
    {
      id: 'la-q-4',
      conceptId: 'la-c-eigen',
      sectionId: 'la-sec-1',
      type: 'single',
      difficulty: '期末真题',
      question: '已知 3 阶可逆矩阵 $A$ 的特征值为 $1, -2, 3$，则矩阵 $A^{-1} + 2E$ 的行列式值为（ ）。',
      options: ['$3$', '$\\frac{21}{2}$', '$\\frac{27}{2}$', '$15$'],
      correctIndex: 1,
      explanation:
        '$A^{-1}$ 的特征值为 $1, -\\frac{1}{2}, \\frac{1}{3}$，故 $A^{-1}+2E$ 的特征值为 $3, \\frac{3}{2}, \\frac{7}{3}$，行列式等于特征值之积：$3 \\times \\frac{3}{2} \\times \\frac{7}{3} = \\frac{21}{2}$。',
      trapNote: '千万别把 $|A^{-1}+2E|$ 错拆成 $|A^{-1}| + |2E|$！行列式不能直接拆分加法，必须转成特征值之积来算！',
    },
  ],
  presetQA: [
    {
      keywords: ['参数', '对角化', '反解'],
      sectionId: 'la-sec-2',
      conceptId: 'la-c-diag',
      directAnswer:
        '**含参数矩阵「能相似对角化」反解参数 3 步法：**\n1. 先求特征值 $\\lambda_i$，找出其中的 **$k$ 重特征值 $\\lambda_0$**（单重根必然满足条件，不用管）；\n2. 写出矩阵 $\\lambda_0 E - A$ 并做初等行变换化为行阶梯形；\n3. 强制令 $r(\\lambda_0 E - A) = n - k$（使自由变量个数恰为 $k$），令多余行全为 $0$ 即可一眼解出参数！',
      socraticAnswer:
        '假设一个 3 阶矩阵有二重特征值 $\\lambda=2$，且 $(2E-A)$ 行变换后最后一行剩下 $(0, 0, a-3)$。\n\n为了保证 $r(2E-A) = 3 - 2 = 1$，最后一行必须变成全零，那么 $a$ 应该等于多少？',
      followUps: ['矩阵相似有哪些必背的不变量？', '实对称矩阵正交化步骤怎么不踩坑？'],
    },
    {
      keywords: ['不变量', '相似'],
      sectionId: 'la-sec-2',
      conceptId: 'la-c-diag',
      directAnswer:
        '**若 $A \\sim B$（矩阵相似），五大必背不变量（选择题送分神器）：**\n1. **特征多项式相同** $\\implies$ 全部**特征值相同**；\n2. **迹相同**：$\\operatorname{tr}(A) = \\operatorname{tr}(B)$；\n3. **行列式相同**：$|A| = |B|$；\n4. **秩相同**：$r(A) = r(B)$（并且 $r(\\lambda E - A) = r(\\lambda E - B)$）；\n5. **实战用法**：已知 $A \\sim B$ 求未知元素时，第一时间列「迹相等」和「行列式相等」两个方程！',
      socraticAnswer:
        '已知矩阵 $A$ 和对角阵 $\\Lambda=\\operatorname{diag}(1,2,3)$ 相似，不用算 $P^{-1}AP$，你能 3 秒说出 $A$ 的主对角线元素之和与 $|A|$ 分别是多少吗？',
      followUps: ['含参数的矩阵能对角化怎么反解参数？', '实对称矩阵正交化步骤怎么不踩坑？'],
    },
    {
      keywords: ['对角化', '重数', '充要条件', '秩'],
      sectionId: 'la-sec-2',
      conceptId: 'la-c-diag',
      directAnswer:
        '**相似对角化考场 10 秒判定流程：**\n1. 先看 $A$ 是不是**实对称矩阵**（$A^T=A$）→ 是的话直接“必可对角化”！\n2. 再看 $n$ 个特征值是否**互不相等** → 是的话也直接“必可对角化”！\n3. 如果有 $k$ 重特征值 $\\lambda_0$ → 算出 $r(\\lambda_0 E - A)$，只要满足 **$n - r(\\lambda_0 E - A) = k$** 就能对角化，否则不能！',
      socraticAnswer:
        '我们反过来想：写 $P^{-1}AP = \\Lambda$ 时，最关键的要求是矩阵 $P$ 必须**可逆**。既然 $P$ 是把特征向量按列拼起来的，那要让 $n$ 阶方阵 $P$ 可逆，这些特征向量必须凑够几个、满足什么关系？\n\n如果一个二重特征值只解出 1 个基础解系向量，你凑得齐 $n$ 列吗？',
      followUps: ['含参数的矩阵能对角化怎么反解参数？', '矩阵相似有哪些必背的不变量？'],
    },
    {
      keywords: ['正交', '实对称', '施密特', '单位化', '二次型', 'Q'],
      sectionId: 'la-sec-3',
      conceptId: 'la-c-symmetric',
      directAnswer:
        '**实对称矩阵求正交矩阵 $Q$ 防翻车四步（直接通杀二次型化标准形）：**\n1. 算特征值（立刻用“和=迹”验算！）；\n2. 求基础解系（不同特征值的向量**已经垂直**，别多此一举正交化）；\n3. 对重特征值的向量算内积，不为 0 才用施密特公式 $\\beta_2 = \\alpha_2 - \\frac{(\\alpha_2,\\beta_1)}{(\\beta_1,\\beta_1)}\\beta_1$；\n4. **所有向量除以自身模长完成单位化**，按与 $\\Lambda$ 相同顺序拼成 $Q$，即得正交变换 $x=Qy$ 把二次型化为 $\\lambda_1 y_1^2 + \\cdots + \\lambda_n y_n^2$！',
      socraticAnswer:
        '给你一个记忆施密特公式绝不背混的小问题：如果 $\\beta_1$ 是地面方向，$\\alpha_2$ 是一根斜插的木棍，你想把木棍修成垂直地面的电线杆，你应该从 $\\alpha_2$ 里减掉它在地面上的什么部分？\n\n这就是 $\\frac{(\\alpha_2,\\beta_1)}{(\\beta_1,\\beta_1)}\\beta_1$ 的几何身份！',
      followUps: ['含参数的矩阵能对角化怎么反解参数？', '算完特征值怎么 5 秒验算？'],
    },
    {
      keywords: ['特征值', '特征向量', '迹', '行列式', '验算', '零向量'],
      sectionId: 'la-sec-1',
      conceptId: 'la-c-eigen',
      directAnswer:
        '**特征值与特征向量两大铁律：**\n• **5 秒验算**：永远先检查 **$\\sum \\lambda_i = \\operatorname{tr}(A)$** 和 **$\\prod \\lambda_i = |A|$**，能拦截 90% 的计算失误；\n• **概念雷区**：特征值可以是 $0$（此时 $|A|=0$ 矩阵不可逆），但**特征向量绝不能是零向量 $\\mathbf{0}$**（否则任意 $\\lambda$ 都满足 $A\\mathbf{0}=\\lambda\\mathbf{0}$，失去唯一意义）；\n• **多项式速算**：求 $|A^2+2A+3E|$ 时直接把每个特征值代入多项式再相乘！',
      socraticAnswer:
        '想想看，如果矩阵 $A$ 有一行全是 $0$（也就是不可逆，$|A|=0$），根据“特征值之积等于行列式”，它必然藏着一个什么数值的特征值？',
      followUps: ['含参数的矩阵能对角化怎么反解参数？', '实对称矩阵正交化步骤怎么不踩坑？'],
    },
  ],
};
