const DIMENSIONS = [
  { key: "O", name: "控秩", fullName: "Order", desc: "规则、计划、整洁与控制感", color: "#EF2B35" },
  { key: "I", name: "智识", fullName: "Intellect", desc: "逻辑、理论、科学与思辨", color: "#2C7BD0" },
  { key: "A", name: "务实", fullName: "Ambition", desc: "成果、野心、资源与胜负欲", color: "#F6A43A" },
  { key: "E", name: "感性", fullName: "Emotion", desc: "共情、关系、忠诚与情绪浓度", color: "#E9546B" },
  { key: "H", name: "谐趣", fullName: "Humor", desc: "幽默、化解尴尬与社交弹性", color: "#35A6A0" },
  { key: "Q", name: "不羁", fullName: "Quirky", desc: "反常规、自由、怪趣味与独特性", color: "#8BC34A" },
];

/**
 * 题库：从文档 100 题中精选 20 题
 * 选题原则：
 *   - 每个维度作为主得分项（+2 或 +3）至少出现 6 次
 *   - 覆盖社交/工作/生活/价值观/压力 5 大情景类别
 *   - 每题 4 选项，得分直接写在选项上
 *   - 保留 category / weight 字段兼容 dbService.pickQuestionsFromPool
 */
var QUESTIONS = [
  // ─── 社交与关系 ───
  {
    id: "q01",
    category: "social",
    weight: 1,
    title: "一个团队项目启动，你的角色通常是？",
    options: [
      { id: "A", text: "制定详细的时间线、分工表。", scores: { O: 2, A: 1 } },
      { id: "B", text: "提出项目的核心理论框架。", scores: { I: 2, O: 1 } },
      { id: "C", text: "负责活跃气氛，确保团队士气高涨。", scores: { E: 2, H: 1 } },
      { id: "D", text: "挑战传统做法，提出一个疯狂的点子。", scores: { Q: 2, I: 1 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q02",
    category: "social",
    weight: 1,
    title: "面对朋友的感情烦恼，你会？",
    options: [
      { id: "A", text: "\u201c我们来分析一下情况\u201d，帮他梳理利弊。", scores: { O: 1, I: 1 } },
      { id: "B", text: "给他一个大大的拥抱，说\u201c我永远都在\u201d。", scores: { E: 2 } },
      { id: "C", text: "讲个不合时宜的笑话来缓解气氛。", scores: { H: 2, E: 1 } },
      { id: "D", text: "告诉他一个关于宇宙能量的故事，让他看开。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q03",
    category: "social",
    weight: 1,
    title: "在朋友聚会上，你更可能是？",
    options: [
      { id: "A", text: "确保每个人的杯子都是满的，并且在默默收拾。", scores: { O: 2, E: 1 } },
      { id: "B", text: "和一小群人讨论一个深度话题。", scores: { I: 2 } },
      { id: "C", text: "成为派对的中心，讲笑话，逗乐大家。", scores: { H: 2, E: 1 } },
      { id: "D", text: "带着吉他，唱一首自己写的奇怪歌曲。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q05",
    category: "social",
    weight: 1,
    title: "有人在社交媒体上攻击你的朋友，你会？",
    options: [
      { id: "A", text: "收集证据，写一篇逻辑清晰的长文反击。", scores: { O: 1, I: 2 } },
      { id: "B", text: "私信朋友安慰他，告诉他你支持他。", scores: { E: 2 } },
      { id: "C", text: "用一个极其讽刺的评论回复那个攻击者。", scores: { H: 2, A: 1 } },
      { id: "D", text: "在攻击者的主页下面留下一段不知所云的诅咒。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  // ─── 工作与成就 ───
  {
    id: "q21",
    category: "work",
    weight: 1,
    title: "你的工作桌面是什么样的？",
    options: [
      { id: "A", text: "一尘不染，所有东西都有固定位置。", scores: { O: 3 } },
      { id: "B", text: "堆满了书和资料，但我知道每样东西在哪。", scores: { I: 2 } },
      { id: "C", text: "有很多照片和纪念品，充满个人色彩。", scores: { E: 2, H: 1 } },
      { id: "D", text: "混乱不堪，但我觉得这是\u201c创意的温床\u201d。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q27",
    category: "work",
    weight: 1,
    title: "面对一次公开的失败，你会？",
    options: [
      { id: "A", text: "承认错误，然后加倍努力。", scores: { O: 2, A: 1 } },
      { id: "B", text: "分析失败的原因，将其转化为数据和经验。", scores: { I: 2 } },
      { id: "C", text: "用自嘲来化解，但内心会记住这种感觉。", scores: { H: 2, E: 1 } },
      { id: "D", text: "失败就是失败，赶紧忘掉它，做下一件事。", scores: { Q: 1, A: 1 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q29",
    category: "work",
    weight: 1,
    title: "在一场谈判中，你的王牌是？",
    options: [
      { id: "A", text: "充足的准备和无法辩驳的数据。", scores: { O: 2, I: 1 } },
      { id: "B", text: "强大的气场和心理战术。", scores: { A: 3 } },
      { id: "C", text: "和对方建立私人关系，让他们喜欢你。", scores: { E: 2, H: 1 } },
      { id: "D", text: "不按常理出牌，让对方无法预测。", scores: { Q: 2, A: 1 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q31",
    category: "work",
    weight: 1,
    title: "开会时，如果大家都沉默，你会？",
    options: [
      { id: "A", text: "打破沉默，重述会议议程，推进讨论。", scores: { O: 2, A: 1 } },
      { id: "B", text: "提出一个深刻的问题，引导大家思考。", scores: { I: 2 } },
      { id: "C", text: "开个玩笑：\u201c怎么了，大家都掉线了吗？\u201d", scores: { H: 2 } },
      { id: "D", text: "开始在笔记本上画画。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  // ─── 生活方式 ───
  {
    id: "q41",
    category: "lifestyle",
    weight: 1,
    title: "你的理想周末是？",
    options: [
      { id: "A", text: "按照计划完成家务、健身和阅读。", scores: { O: 2 } },
      { id: "B", text: "沉浸在一个复杂的拼图或策略游戏中。", scores: { I: 2 } },
      { id: "C", text: "和朋友们一起吃饭、聊天、看电影。", scores: { E: 2, H: 1 } },
      { id: "D", text: "没有计划，看心情决定做什么。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q43",
    category: "lifestyle",
    weight: 1,
    title: "你如何选择一家餐厅？",
    options: [
      { id: "A", text: "查看评分、评论和菜单，做好充分调研。", scores: { O: 2, I: 1 } },
      { id: "B", text: "选那家最贵的或最有名的。", scores: { A: 3 } },
      { id: "C", text: "朋友推荐的，或者大家都想去的。", scores: { E: 2 } },
      { id: "D", text: "随便走进一家看起来有趣的小店。", scores: { Q: 2, H: 1 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q46",
    category: "lifestyle",
    weight: 1,
    title: "你的穿衣风格是？",
    options: [
      { id: "A", text: "经典、得体，注重搭配的协调性。", scores: { O: 2 } },
      { id: "B", text: "注重品质和品牌，体现我的品味和地位。", scores: { A: 2 } },
      { id: "C", text: "舒适就好，最好有趣味性的图案或标语。", scores: { H: 3 } },
      { id: "D", text: "混搭、大胆、独一无二，不在乎别人的眼光。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q48",
    category: "lifestyle",
    weight: 1,
    title: "你如何看待\u201c规则\u201d？",
    options: [
      { id: "A", text: "规则是社会运转的基石，必须遵守。", scores: { O: 3 } },
      { id: "B", text: "规则是有用的工具，但需要根据逻辑来判断。", scores: { I: 2 } },
      { id: "C", text: "规则嘛，看情况，别伤害到人就好。", scores: { E: 2 } },
      { id: "D", text: "规则就是用来打破的。", scores: { Q: 3 } },
    ],
    status: "active",
    version: "v1",
  },
  // ─── 价值观与内心 ───
  {
    id: "q71",
    category: "values",
    weight: 1,
    title: "如果你能永生，你会？",
    options: [
      { id: "A", text: "学习完人类所有的知识。", scores: { I: 3 } },
      { id: "B", text: "建立一个永恒的帝国。", scores: { A: 3 } },
      { id: "C", text: "太可怕了，看着所爱的人一个个离去。", scores: { E: 3 } },
      { id: "D", text: "感觉会很无聊，除非我能定期重置记忆。", scores: { Q: 2, H: 1 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q72",
    category: "values",
    weight: 1,
    title: "哪种情况更让你烦躁？",
    options: [
      { id: "A", text: "书架上的书没有按大小排列。", scores: { O: 3 } },
      { id: "B", text: "有人一直在重复一个已经被证伪的观点。", scores: { I: 3 } },
      { id: "C", text: "朋友聚会被一个不速之客搞砸了。", scores: { E: 2 } },
      { id: "D", text: "所有人都穿着一样的衣服。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q76",
    category: "values",
    weight: 1,
    title: "你对\u201c传统\u201d的态度是？",
    options: [
      { id: "A", text: "值得尊重，它提供了稳定性和身份认同。", scores: { O: 2 } },
      { id: "B", text: "需要被审视和质疑，很多已经过时了。", scores: { I: 2 } },
      { id: "C", text: "只要能让家人团聚开心，我都喜欢。", scores: { E: 2 } },
      { id: "D", text: "就是用来打破的。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q78",
    category: "values",
    weight: 1,
    title: "你童年时是什么样的孩子？",
    options: [
      { id: "A", text: "总是把玩具收拾得整整齐齐的\u201c乖孩子\u201d。", scores: { O: 2 } },
      { id: "B", text: "总在问\u201c为什么\u201d的\u201c问题小孩\u201d。", scores: { I: 2 } },
      { id: "C", text: "喜欢表演、讲笑话的\u201c开心果\u201d。", scores: { H: 2, E: 1 } },
      { id: "D", text: "总有一些奇怪想法和秘密基地的\u201c小怪人\u201d。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  // ─── 压力与决策 ───
  {
    id: "q51",
    category: "pressure",
    weight: 1,
    title: "面对一个重大的人生决定，你会？",
    options: [
      { id: "A", text: "列出所有利弊，做一个详细的对比分析。", scores: { O: 2, I: 1 } },
      { id: "B", text: "咨询我信任的人的意见。", scores: { E: 2 } },
      { id: "C", text: "选择那个能带来最大回报的选项。", scores: { A: 3 } },
      { id: "D", text: "跟着直觉走，感觉对了就行。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q77",
    category: "pressure",
    weight: 1,
    title: "你如何处理压力？",
    options: [
      { id: "A", text: "通过清洁和整理来获得掌控感。", scores: { O: 2 } },
      { id: "B", text: "通过深入研究某个问题来转移注意力。", scores: { I: 2 } },
      { id: "C", text: "和朋友倾诉，或者大哭一场。", scores: { E: 2 } },
      { id: "D", text: "做一些出格的事情，比如突然去纹身。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q55",
    category: "pressure",
    weight: 1,
    title: "你最害怕的是？",
    options: [
      { id: "A", text: "失去控制，一切陷入混乱。", scores: { O: 3 } },
      { id: "B", text: "被认为是愚蠢的或无知的。", scores: { I: 2, A: 1 } },
      { id: "C", text: "被所爱的人抛弃或遗忘。", scores: { E: 3 } },
      { id: "D", text: "过一种平庸的、千篇一律的生活。", scores: { Q: 2, A: 1 } },
    ],
    status: "active",
    version: "v1",
  },
  {
    id: "q56",
    category: "pressure",
    weight: 1,
    title: "当你感到不安全时，你会？",
    options: [
      { id: "A", text: "加倍努力工作，用成就来证明自己。", scores: { A: 3 } },
      { id: "B", text: "退缩到自己的世界里，用知识武装自己。", scores: { I: 2 } },
      { id: "C", text: "用幽默来掩饰，不让别人看到我的脆弱。", scores: { H: 3 } },
      { id: "D", text: "做一些反叛的事情来宣示自己的存在。", scores: { Q: 2 } },
    ],
    status: "active",
    version: "v1",
  },
];

module.exports = {
  DIMENSIONS,
  QUESTIONS,
};
