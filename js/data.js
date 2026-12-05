/* =========================================================
   AGENT PROTOCOL — 数据层
   6 个战术人格维度 / 30 位特工 / 18 道必做 + 3 道选做瘤子题
   ========================================================= */

const AXES = [
  {
    key: 'edge',
    name: '锋度',
    en: 'EDGE',
    pos: { label: '突前', en: 'ADVANCE' },
    neg: { label: '布防', en: 'FORTIFY' },
    desc: '你习惯把自己放在战场最前面，还是先把位置站住？'
  },
  {
    key: 'insight',
    name: '洞察',
    en: 'INSIGHT',
    pos: { label: '直觉', en: 'INTUITION' },
    neg: { label: '实感', en: 'SENSING' },
    desc: '你靠直觉读局，还是靠可见的细节读局？'
  },
  {
    key: 'judgment',
    name: '决断',
    en: 'JUDGMENT',
    pos: { label: '理性', en: 'LOGIC' },
    neg: { label: '共情', en: 'EMPATHY' },
    desc: '你按收益做决定，还是把人的状态算进去？'
  },
  {
    key: 'tempo',
    name: '节奏',
    en: 'TEMPO',
    pos: { label: '结构', en: 'STRUCTURE' },
    neg: { label: '即兴', en: 'IMPROV' },
    desc: '你喜欢执行计划，还是享受临场改主意？'
  },
  {
    key: 'guts',
    name: '胆量',
    en: 'GUTS',
    pos: { label: '冒险', en: 'RISK' },
    neg: { label: '稳健', en: 'STEADY' },
    desc: '你愿意用风险换节奏，还是先算最坏结果？'
  },
  {
    key: 'rally',
    name: '号召',
    en: 'RALLY',
    pos: { label: '主导', en: 'LEAD' },
    neg: { label: '协作', en: 'SUPPORT' },
    desc: '你习惯接过指挥权，还是做好自己那一环？'
  }
];

const AXIS_MAP = AXES.reduce(function (acc, ax) {
  acc[ax.key] = ax;
  return acc;
}, {});

const ROLES = {
  duelist: { name: '决斗者', en: 'DUELIST', color: '#ff4655', desc: '主动创造交火，把不可能的角度变成击杀' },
  initiator: { name: '先锋', en: 'INITIATOR', color: '#f0c46a', desc: '用信息与硬控替队伍打开缺口' },
  controller: { name: '控场者', en: 'CONTROLLER', color: '#7d8cff', desc: '切割战场，决定哪些位置可以存在' },
  sentinel: { name: '哨卫', en: 'SENTINEL', color: '#00d9b8', desc: '封锁区域，让对手为每一次冒进付费' }
};

const AGENTS = [
  {
    id: 'jett', name: 'JETT', title: '风之刺客', role: 'duelist',
    quote: '跟上节奏，别让我等。',
    summary: '依赖速度与直觉制造机会，讨厌被计划束缚。习惯一个人处理最高难度的局面，也很清楚自己值不值得被跟。',
    tags: ['极限机动', '先手开团', '个人主义'],
    p: { edge: 0.95, insight: 0.45, judgment: 0.15, tempo: -0.80, guts: 0.90, rally: -0.65 }
  },
  {
    id: 'phoenix', name: 'PHOENIX', title: '不死火鸟', role: 'duelist',
    quote: '看好了，这才叫登场。',
    summary: '热血、直接、爱表现，永远冲在最前面。愿意用自己的命去换队友的一波节奏，输了也要输得漂亮。',
    tags: ['正面突破', '情绪外放', '自我复活'],
    p: { edge: 0.85, insight: -0.30, judgment: -0.35, tempo: -0.45, guts: 0.85, rally: -0.15 }
  },
  {
    id: 'reyna', name: 'REYNA', title: '血之猎手', role: 'duelist',
    quote: '他们只是养料。',
    summary: '极度自我、目标明确，靠个人能力滚雪球。不在乎过程是否好看，只在乎这波交换是否值得。',
    tags: ['单挑压制', '滚雪球', '结果导向'],
    p: { edge: 0.70, insight: 0.20, judgment: 0.85, tempo: -0.25, guts: 0.70, rally: -0.70 }
  },
  {
    id: 'raze', name: 'RAZE', title: '爆破艺术家', role: 'duelist',
    quote: '别担心，我有计划——炸。',
    summary: '玩心很重、情绪外放，用最直接也最吵的方式解决问题。混乱对别人是灾难，对她是主场。',
    tags: ['范围破坏', '混乱制造', '快乐至上'],
    p: { edge: 0.90, insight: -0.65, judgment: -0.75, tempo: -0.85, guts: 0.90, rally: 0.00 }
  },
  {
    id: 'yoru', name: 'YORU', title: '裂隙行者', role: 'duelist',
    quote: '你们看到的，未必是真的。',
    summary: '傲慢、狡黠，享受欺骗与信息差。永远给自己留一条别人不知道的退路，也永远比对手多一个选项。',
    tags: ['假动作', '绕后', '不可预测'],
    p: { edge: 0.70, insight: 0.60, judgment: 0.60, tempo: -0.55, guts: 0.75, rally: -0.85 }
  },
  {
    id: 'neon', name: 'NEON', title: '电光', role: 'duelist',
    quote: '太快了？那是你的问题。',
    summary: '精力过剩、行动先于思考，用速度打乱对手的瞄准节奏。情绪来得快去得也快，从不记仇。',
    tags: ['超高速', '节奏强压', '冲动派'],
    p: { edge: 0.80, insight: -0.40, judgment: -0.45, tempo: -0.90, guts: 0.80, rally: -0.20 }
  },
  {
    id: 'iso', name: 'ISO', title: '契约杀手', role: 'duelist',
    quote: '一枪，一个，结束。',
    summary: '沉着、冷静、单线程执行，把复杂局面简化成一次对枪。不喜欢多余交流，也不喜欢多余动作。',
    tags: ['单点清除', '心理素质', '沉默执行'],
    p: { edge: 0.80, insight: 0.15, judgment: 0.50, tempo: -0.15, guts: 0.80, rally: -0.60 }
  },
  {
    id: 'waylay', name: 'WAYLAY', title: '光棱', role: 'duelist',
    quote: '光会记住我的路线。',
    summary: '灵动、张扬，喜欢用不可思议的位移制造惊喜。讨厌重复和套路，宁可失败也要打得新鲜。',
    tags: ['多维位移', '出其不意', '表现欲'],
    p: { edge: 0.85, insight: 0.25, judgment: 0.10, tempo: -0.75, guts: 0.85, rally: -0.50 }
  },
  {
    id: 'hush', name: 'HUSH', title: '静默', role: 'duelist',
    quote: '安静一点，我在听你的呼吸。',
    summary: '冷静、精确，用念力把对手从掩体里拎出来再处理。不靠蛮力进点，靠的是让对面先失去平衡。',
    tags: ['念力位移', '精准切入', '冷静'],
    p: { edge: 0.55, insight: 0.35, judgment: 0.45, tempo: 0.15, guts: 0.50, rally: -0.55 }
  },

  {
    id: 'sova', name: 'SOVA', title: '猎枭', role: 'initiator',
    quote: '信息，就是猎物留下的脚印。',
    summary: '耐心、精确，用侦察把战场变成一张已知地图。讨厌没有依据的冒险，也讨厌没有价值的牺牲。',
    tags: ['情报先行', '线路规划', '冷静'],
    p: { edge: -0.05, insight: 0.85, judgment: 0.60, tempo: 0.70, guts: -0.05, rally: 0.10 }
  },
  {
    id: 'breach', name: 'BREACH', title: '铁臂', role: 'initiator',
    quote: '让开，我来开路。',
    summary: '直来直去、气势压人，靠强硬的控制打开局面。是队伍里最响的那把锤子，也是最愿意第一个挨枪的人。',
    tags: ['硬控开路', '强势', '带头'],
    p: { edge: 0.60, insight: -0.20, judgment: -0.15, tempo: -0.10, guts: 0.70, rally: 0.45 }
  },
  {
    id: 'skye', name: 'SKYE', title: '自然之灵', role: 'initiator',
    quote: '我带着森林一起来。',
    summary: '温柔而坚定，习惯照顾每一个人。用侦察和回复让队伍活得更久，也愿意为别人挡下最难的那一枪。',
    tags: ['治疗支援', '侦察', '照顾型'],
    p: { edge: 0.30, insight: 0.25, judgment: -0.85, tempo: 0.05, guts: 0.20, rally: 0.20 }
  },
  {
    id: 'kayo', name: 'KAY/O', title: '战争机器', role: 'initiator',
    quote: '目标优先于一切。',
    summary: '极端理性、任务导向，把自己当成可消耗的零件。用压制与闪光替队友撕开缺口，从不抢指挥权，复盘时只谈坐标和时机。',
    tags: ['压制辅助', '帮队友进点', '零情绪'],
    p: { edge: 0.45, insight: 0.65, judgment: 0.90, tempo: 0.55, guts: 0.45, rally: -0.12 }
  },
  {
    id: 'fade', name: 'FADE', title: '梦魇', role: 'initiator',
    quote: '你的恐惧，我看得一清二楚。',
    summary: '阴郁、敏锐，擅长从对手的犹豫里读出答案。与人保持距离，却牢牢掌控着全场的心理节奏。',
    tags: ['恐惧侦测', '心理压制', '疏离'],
    p: { edge: 0.40, insight: 0.75, judgment: 0.35, tempo: 0.10, guts: 0.40, rally: 0.10 }
  },
  {
    id: 'gekko', name: 'GEKKO', title: '街头少年', role: 'initiator',
    quote: '兄弟们，上！',
    summary: '乐观、亲和，把队友和宠物都当家人。用最接地气的方式把五个人拧成一股绳，输了也笑得很响。',
    tags: ['宠物协同', '高亲和', '乐观'],
    p: { edge: 0.60, insight: -0.35, judgment: -0.80, tempo: -0.40, guts: 0.50, rally: 0.30 }
  },
  {
    id: 'tejo', name: 'TEJO', title: '战术老手', role: 'initiator',
    quote: '坐标给我，剩下的交给我。',
    summary: '老练、克制，用精确的远程打击替队伍开路。相信流程胜过临场灵光，也相信经验胜过天赋。',
    tags: ['精确打击', '流程化', '老练'],
    p: { edge: 0.10, insight: 0.70, judgment: 0.60, tempo: 0.75, guts: 0.00, rally: 0.50 }
  },

  {
    id: 'brimstone', name: 'BRIMSTONE', title: '战地指挥官', role: 'controller',
    quote: '跟着我的烟走。',
    summary: '沉稳、护短，天生的指挥者。用秩序和烟火把五个人变成一支队伍，习惯把压力全揽在自己身上。',
    tags: ['全局指挥', '烟幕调度', '父亲型'],
    p: { edge: -0.30, insight: 0.35, judgment: -0.05, tempo: 0.90, guts: -0.20, rally: 0.95 }
  },
  {
    id: 'viper', name: 'VIPER', title: '毒蛇', role: 'controller',
    quote: '别碰我的实验室。',
    summary: '冷静、控制欲强，用毒素精确切割战场。不允许任何人打乱她的计算，也不解释自己的计算。',
    tags: ['区域封锁', '精算', '控制欲'],
    p: { edge: -0.40, insight: 0.60, judgment: 0.85, tempo: 0.60, guts: -0.25, rally: 0.30 }
  },
  {
    id: 'omen', name: 'OMEN', title: '幽影', role: 'controller',
    quote: '我见过你的结局。',
    summary: '神秘、难以预测，享受在暗处移动和恐吓。对规则和身份都不太在意，只在意接下来出现在哪儿。',
    tags: ['暗影位移', '心理恐惧', '游离'],
    p: { edge: 0.10, insight: 0.50, judgment: 0.20, tempo: -0.30, guts: 0.30, rally: 0.00 }
  },
  {
    id: 'astra', name: 'ASTRA', title: '星界', role: 'controller',
    quote: '星辰早已写好这一步。',
    summary: '超然、全局视角，提前把战场摆成自己想要的样子。讨厌被打断节奏，更讨厌别人不按星图走。',
    tags: ['全局布星', '提前布局', '超然'],
    p: { edge: -0.50, insight: 0.90, judgment: 0.40, tempo: 0.80, guts: -0.40, rally: 0.70 }
  },
  {
    id: 'harbor', name: 'HARBOR', title: '海潮', role: 'controller',
    quote: '潮水会替我说话。',
    summary: '沉稳、可靠，用最厚的墙替队友挡住火力。习惯做那个不出声的后盾，也习惯把功劳让出去。',
    tags: ['水墙防护', '后盾', '低调'],
    p: { edge: -0.50, insight: 0.05, judgment: -0.20, tempo: 0.50, guts: -0.40, rally: 0.30 }
  },
  {
    id: 'clove', name: 'CLOVE', title: '不羁之魂', role: 'controller',
    quote: '死一次而已，又不是没试过。',
    summary: '俏皮、不羁，对生死和规则都抱着玩笑态度。敢做别人不敢做的冒险，也敢在死后再站起来一次。',
    tags: ['烟幕即兴', '死后复起', '反叛'],
    p: { edge: 0.30, insight: 0.00, judgment: -0.40, tempo: -0.60, guts: 0.60, rally: 0.10 }
  },
  {
    id: 'miks', name: 'MIKS', title: '音浪', role: 'controller',
    quote: '把节奏交给我，你们只管往前走。',
    summary: '热情、外放，用声音把五个人拧成一个节拍。喜欢带着队伍一起动，讨厌各打各的。',
    tags: ['声音控场', '团队节奏', '感染力'],
    p: { edge: 0.05, insight: 0.20, judgment: -0.25, tempo: 0.80, guts: 0.20, rally: 0.85 }
  },

  {
    id: 'sage', name: 'SAGE', title: '贤者', role: 'sentinel',
    quote: '活着，才有下一回合。',
    summary: '慈悲而坚定，把队友的命放在第一位。用治疗球和减速球救人、拦住对面的推进，再用屏障墙把包点封死，是那种会最后一个离开的人。',
    tags: ['治疗复活', '减速拦截', '防线核心'],
    p: { edge: -0.70, insight: -0.05, judgment: -0.90, tempo: 0.60, guts: -0.55, rally: 0.10 }
  },
  {
    id: 'cypher', name: 'CYPHER', title: '情报贩子', role: 'sentinel',
    quote: '我知道你在哪，一直都知道。',
    summary: '谨慎、多疑，靠信息垄断获得安全感。永远先观察再行动，永远假设对手还藏了一手。',
    tags: ['监控网络', '信息垄断', '多疑'],
    p: { edge: -0.70, insight: 0.90, judgment: 0.70, tempo: 0.70, guts: -0.60, rally: 0.10 }
  },
  {
    id: 'killjoy', name: 'KILLJOY', title: '机械天才', role: 'sentinel',
    quote: '我的机器人比你的队友靠谱。',
    summary: '聪明、雀跃，喜欢用精密装置把不确定变成确定。对「手工感」有执念，也乐于解释每一个机关的原理。',
    tags: ['机关布防', '技术宅', '精确'],
    p: { edge: -0.40, insight: 0.55, judgment: 0.50, tempo: 0.80, guts: -0.45, rally: 0.10 }
  },
  {
    id: 'deadlock', name: 'DEADLOCK', title: '铁幕', role: 'sentinel',
    quote: '越界者，止步。',
    summary: '冷峻、守序，用最硬的封锁把区域变成禁区。情绪很少外露，但每一次布防都精确到秒。',
    tags: ['区域封锁', '守序', '冷峻'],
    p: { edge: -0.50, insight: 0.25, judgment: 0.55, tempo: 0.80, guts: -0.40, rally: 0.15 }
  },
  {
    id: 'vyse', name: 'VYSE', title: '荆棘', role: 'sentinel',
    quote: '再靠近一点试试。',
    summary: '冷静、掌控欲强，喜欢让对手为自己的冒进付出代价。看上去被动，实际上每一步都在等她想要的主动。',
    tags: ['陷阱反制', '被动主动', '冷冽'],
    p: { edge: -0.40, insight: 0.50, judgment: 0.70, tempo: 0.60, guts: -0.40, rally: 0.05 }
  },
  {
    id: 'chamber', name: 'CHAMBER', title: '优雅绅士', role: 'sentinel',
    quote: '我为最好的位置付了钱。',
    summary: '讲究、自负，把战斗当成一场昂贵的交易。永远先给自己留好撤离路线，也永远只做胜率最高的那一枪。',
    tags: ['狙击点位', '优雅', '留后路'],
    p: { edge: 0.30, insight: 0.60, judgment: 0.80, tempo: 0.25, guts: 0.40, rally: -0.45 }
  },
  {
    id: 'veto', name: 'VETO', title: '否决者', role: 'sentinel',
    quote: '没有技能，就只剩枪法。',
    summary: '强硬、守序，专门让对手的技能失效，再把战斗拉回最原始的枪法对决。守点时极有纪律，也极不让步。',
    tags: ['技能压制', '反道具', '纪律'],
    p: { edge: -0.30, insight: 0.40, judgment: 0.75, tempo: 0.60, guts: -0.20, rally: 0.10 }
  }
];

/* 18 道必做情境题（六维匹配，每维 3 题）+ 3 道选做瘤子题（只计算瘤子程度）
   每题四档，落在同一根轴上：强 A = -1 / 偏 A = -0.5 / 偏 B = +0.5 / 强 B = +1 */
const QUESTIONS = [
  { axis: 'edge', scene: '防守回合开局，你手上只有 800 块的经济。', options: [
    { v: -1, t: '先退到包点后方，把第一条信息交给队友。' },
    { v: -0.5, t: '先留在默认位，把前压交给队友。' },
    { v: 0.5, t: '往前挪半步，试着先拿一个身位。' },
    { v: 1, t: '前压到一个非常规角，抢第一枪。' }
  ] },
  { axis: 'insight', scene: '你判断对面这回合要打 A。', options: [
    { v: -1, t: '因为 A 的道具、脚步和人数都对得上。' },
    { v: -0.5, t: '大概是 A，A 那边给的压力更明显。' },
    { v: 0.5, t: '直觉偏向 A，但具体证据还没凑齐。' },
    { v: 1, t: '说不上来，就是感觉节奏不对。' }
  ] },
  { axis: 'judgment', scene: '队友连续两次白给。', options: [
    { v: -1, t: '先算这局还剩多少资源，怎么才能赢。' },
    { v: -0.5, t: '先提醒他注意站位，别继续送。' },
    { v: 0.5, t: '说句没事，先把气氛稳住。' },
    { v: 1, t: '先安抚他，别让他心态崩掉。' }
  ] },
  { axis: 'tempo', scene: '进攻回合刚开始。', options: [
    { v: -1, t: '按赛前说好的默认打法走。' },
    { v: -0.5, t: '先按默认走，遇到变化再调。' },
    { v: 0.5, t: '有个大概方向，细节临场再定。' },
    { v: 1, t: '看临场信息，边打边改。' }
  ] },
  { axis: 'guts', scene: '经济局，你们只买得起半甲。', options: [
    { v: -1, t: '存钱，等下一回合完整起枪。' },
    { v: -0.5, t: '少买一点，留钱给下一回合。' },
    { v: 0.5, t: '半甲也买，但不主动找架打。' },
    { v: 1, t: '半甲也上，搏一个翻盘。' }
  ] },
  { axis: 'rally', scene: '语音里没人说话。', options: [
    { v: -1, t: '没关系，我自己打自己的。' },
    { v: -0.5, t: '没人说就先不说，各打各的。' },
    { v: 0.5, t: '我会说两句，但不会接管指挥。' },
    { v: 1, t: '我会主动开口，把节奏接过来。' }
  ] },

  { axis: 'judgment', scene: '队友倒在包点里一个很危险的位置。', options: [
    { v: -1, t: '能救就救，救不了就放，不赌。' },
    { v: -0.5, t: '先判断值不值，不值得就不去。' },
    { v: 0.5, t: '大概率会去，但会先看一眼小地图。' },
    { v: 1, t: '只要还有一点机会，我都会去。' }
  ] },
  { axis: 'tempo', scene: '队友突然说「转点」。', options: [
    { v: -1, t: '先确认信息、算好时间再决定。' },
    { v: -0.5, t: '先问一句为什么转，再动。' },
    { v: 0.5, t: '先跟着动，路上再问原因。' },
    { v: 1, t: '立刻跟着走，机会不等人。' }
  ] },
  { axis: 'guts', scene: '比分 11:12，对手赛点。', options: [
    { v: -1, t: '打最稳、最熟的那一套。' },
    { v: -0.5, t: '优先打熟的，只改一两个细节。' },
    { v: 0.5, t: '想加点变化，但不会完全推翻原计划。' },
    { v: 1, t: '打对面最想不到的那一套。' }
  ] },
  { axis: 'edge', scene: '进攻回合，队伍准备进 A 大。', options: [
    { v: -1, t: '让决斗者先踏进去，我在后面补枪和给道具。' },
    { v: -0.5, t: '跟在第二个，随时准备补位。' },
    { v: 0.5, t: '有机会就先进，但不会硬抢第一。' },
    { v: 1, t: '我要做第一个踏进包点的人。' }
  ] },
  { axis: 'rally', scene: '队伍连丢三分。', options: [
    { v: -1, t: '专注做好自己那一份。' },
    { v: -0.5, t: '先把自己的位置和枪法稳住。' },
    { v: 0.5, t: '会提一两句建议，但不强推。' },
    { v: 1, t: '主动开口，和大家一起调整战术。' }
  ] },
  { axis: 'insight', scene: '复盘一个输掉的回合。', options: [
    { v: -1, t: '逐帧看谁先死、技能怎么交的。' },
    { v: -0.5, t: '看几个关键交火点，不逐帧。' },
    { v: 0.5, t: '先回想整体节奏，再补细节。' },
    { v: 1, t: '只抓那个「本来能赢却没赢」的关键节点。' }
  ] },

  { axis: 'tempo', scene: '你最喜欢什么样的回合？', options: [
    { v: -1, t: '五个人像齿轮一样咬合的执行。' },
    { v: -0.5, t: '有配合，但允许一点自由发挥。' },
    { v: 0.5, t: '有变化，但不至于完全乱掉。' },
    { v: 1, t: '打崩对面计划的混乱局面。' }
  ] },
  { axis: 'guts', scene: '你更讨厌哪种输法？', options: [
    { v: -1, t: '因为浪而输掉比赛。' },
    { v: -0.5, t: '因为一两次冒进而输掉。' },
    { v: 0.5, t: '因为太保守错过机会。' },
    { v: 1, t: '因为不敢打而输掉比赛。' }
  ] },
  { axis: 'rally', scene: '队友对下一步意见不一致。', options: [
    { v: -1, t: '听完，按大家商量的来。' },
    { v: -0.5, t: '尽量让意见统一，再一起动。' },
    { v: 0.5, t: '我会给个方向，但留给大家讨论。' },
    { v: 1, t: '我来拍板，先打起来。' }
  ] },
  { axis: 'edge', scene: '残局 1v1，你知道对手大概在哪。', options: [
    { v: -1, t: '卡住时间，等他自己走进来。' },
    { v: -0.5, t: '先卡住，等他露出破绽。' },
    { v: 0.5, t: '会找机会拉，但不盲目冲。' },
    { v: 1, t: '主动拉出去，先开枪。' }
  ] },
  { axis: 'insight', scene: '关键时刻，你更相信什么？', options: [
    { v: -1, t: '数据、录像、能复现的东西。' },
    { v: -0.5, t: '更相信可验证的信息，偶尔也看感觉。' },
    { v: 0.5, t: '更相信感觉，但会用信息校验。' },
    { v: 1, t: '直觉、临场感、说不清的东西。' }
  ] },
  { axis: 'judgment', scene: '赛后复盘。', options: [
    { v: -1, t: '直接指出问题，哪怕话说得难听。' },
    { v: -0.5, t: '问题会说，但会挑场合和措辞。' },
    { v: 0.5, t: '先给肯定，问题点到为止。' },
    { v: 1, t: '先肯定打得好的地方，再谈问题。' }
  ] },

  /* 以下 3 题选做，只用于计算「瘤子程度」，hy 为 0–3 的毒度权重，不参与英雄匹配 */
  { axis: 'haoyi', scene: '队友刚送掉一个人头，你会？', options: [
    { v: -1, hy: 0, label: '鼓励', t: '鼓励他，先把心态稳住。' },
    { v: -0.5, hy: 1, label: '调整', t: '调整，换个打法补上他的位置。' },
    { v: 0.5, hy: 2, label: '不管', t: '不管，自己打自己的。' },
    { v: 1, hy: 3, label: '压力', t: '压力他，问他到底在干什么。' }
  ] },
  { axis: 'haoyi', scene: '没有思路的时候，你会？', options: [
    { v: -1, hy: 0, label: '跟团', t: '跟团，跟着大部队走。' },
    { v: -0.5, hy: 1, label: '冲锋', t: '冲锋，先打一个再说。' },
    { v: 0.5, hy: 2, label: '挂机', t: '挂机，等队友给信息。' },
    { v: 1, hy: 3, label: '单摸', t: '单摸，自己找机会。' }
  ] },
  { axis: 'haoyi', scene: '决斗不进包点，你会？', options: [
    { v: -1, hy: 0, label: '自己当皮蛋', t: '自己当皮蛋，先进去拉枪线。' },
    { v: -0.5, hy: 1, label: '等机会', t: '在包点外等机会。' },
    { v: 0.5, hy: 2, label: '指责决斗', t: '指责决斗，问他为什么不进。' },
    { v: 1, hy: 3, label: '让队友当皮蛋', t: '让队友当皮蛋，自己补枪。' }
  ] }
];

const REASON_TEXT = {
  edge: {
    pos: '你天生想第一个踩进包点，和 {A} 的进攻本能完全对上。',
    neg: '你更相信「先站稳再出手」，这正是 {A} 的布防逻辑。'
  },
  insight: {
    pos: '你靠感受和预判读局，{A} 也是用直觉而不是数据在打。',
    neg: '你要看得见摸得着的细节，{A} 同样只相信确认过的信息。'
  },
  judgment: {
    pos: '你做决定先算收益，{A} 也不会让情绪干扰判断。',
    neg: '你会把队友的状态算进决策，{A} 同样习惯为人留一步。'
  },
  tempo: {
    pos: '你喜欢把回合拆成计划一步步执行，{A} 的节奏也是这样咬合的。',
    neg: '你讨厌死板流程，{A} 也靠临场改主意赢下回合。'
  },
  guts: {
    pos: '你愿意用风险换节奏，{A} 同样敢在赛点赌一把。',
    neg: '你先算最坏结果，{A} 也是稳健到近乎保守的类型。'
  },
  rally: {
    pos: '语音里你习惯接过指挥权，{A} 也是把队伍扛在肩上的人。',
    neg: '你更愿意做好自己那一环，{A} 也习惯用执行而不是喊话来贡献。'
  }
};

const FRICTION_TEXT = {
  edge: {
    pos: '需要注意：你偏突前，而 {A} 更偏布防，跟它配合时要提前说好谁先动。',
    neg: '需要注意：你偏布防，而 {A} 更偏突前，别把它的节奏拖慢。'
  },
  insight: {
    pos: '需要注意：你靠直觉，而 {A} 更依赖实证，你们对同一个信息的解读可能不同。',
    neg: '需要注意：你依赖实证，而 {A} 更靠直觉，多给它一点试错空间。'
  },
  judgment: {
    pos: '需要注意：你更理性，而 {A} 更在意人的感受，别把话说得太硬。',
    neg: '需要注意：你更共情，而 {A} 更看结果，必要时帮它把人情因素补上。'
  },
  tempo: {
    pos: '需要注意：你要结构，而 {A} 更爱即兴，提前约定好「什么时候可以改」。',
    neg: '需要注意：你爱即兴，而 {A} 需要流程，临时变阵要提前打招呼。'
  },
  guts: {
    pos: '需要注意：你更敢赌，而 {A} 更稳健，别让它为你的冒险买单。',
    neg: '需要注意：你更稳健，而 {A} 更敢赌，关键时刻别拦它。'
  },
  rally: {
    pos: '需要注意：你习惯主导，而 {A} 更偏协作，多给它一点决策空间。',
    neg: '需要注意：你偏协作，而 {A} 习惯主导，有想法要主动说出来。'
  }
};
