/*
 * GX plain reading: a deterministic, local entertainment persona layer.
 * It translates the existing overview snapshot; it never recalculates a chart.
 * No DOM, network, storage, random numbers, psychometric scores or event forecasts.
 *
 * build(snapshot) returns:
 *   archetype { title, subtitle, lead }, traits [{ label, detail }],
 *   strength/friction { title, text }, scenes [{ id, title, headline, text }],
 *   action { title, text }, evidence [{ id, label, value, detail }],
 *   signals { primary, secondary, tiedTop, tieNote, classification },
 *   palette { label, colors [{ name, hex }], note }, boundary, version,
 *   optional combination { id, primary, secondary, share },
 *   optional imagery { element, text } for an authored combination.
 * All returned objects are newly allocated. A missing snapshot produces an
 * explicit neutral reading, not a fabricated leading ten-god signal.
 */
(function (root) {
  'use strict';

  const VERSION = 'GX-plain-2026.10.16';
  const GODS = ['比肩', '劫财', '食神', '伤官', '偏财', '正财', '七杀', '正官', '偏印', '正印'];
  const BOUNDARY = '把命盘写成一个好懂的角色画像，供传统文化娱乐与自我探索；不是性格测评，也不是人生预言。';
  const PERSONAS = {
    '比肩': {
      title: '自己掌舵派',
      lead: '主意很正，喜欢自己掌舵。比起等别人安排，你更想亲自试一遍，走出一条认得出的路。',
      traits: [['自主掌舵', '重要的决定，想先听听自己的声音。'], ['行动直接', '认定方向后，更喜欢动手而不是空谈。'], ['并肩同行', '喜欢平等相处，不喜欢谁依附谁。']],
      strength: ['敢替自己拍板', '没有现成答案时，你愿意先迈一步。没人替你拿主意时，这份独立尤其管用。'],
      friction: ['别把建议听成指挥', '你想守住主见，别人却可能只是想帮忙。太快说“不”，也会错过一个好办法。'],
      work: ['给你空间，你就有主意', '你更享受能自己负责一块事情的合作。把目标说清楚，再让你决定怎么做，比事事盯着更合拍。'],
      relationships: ['靠近，但不互相绑住', '你喜欢有各自生活的关系。想念可以直说，不必把“我能自己来”当成唯一的表达。'],
      resources: ['先留一块自己能做主的空间', '时间、精力或小物件的安排，你喜欢心里有数。共同使用的部分先约好，自主就不用靠争。'],
      action: '挑一件你和别人意见不同的小事，先问“你最在意哪一点”，再说自己的方案。',
      secondary: '还有一股不想失去自主权的劲儿',
      extra: '给彼此一点决定空间',
      blend: '自主性'
    },
    '劫财': {
      title: '热场搭档派',
      lead: '一个人能开局，一群人更来劲。你容易被有火花的人和事点燃，也愿意把身边的人拉进来一起试。',
      traits: [['人来劲起', '一起参与，常比独自完成更有趣。'], ['敢于争取', '不想只在一旁看热闹。'], ['重视同伴', '在意一起经历过事情的交情。']],
      strength: ['能把人带进状态', '气氛冷下来的时候，你愿意先接一句、先做一步。你带来的不只是点子，还有参与感。'],
      friction: ['热情别替别人做主', '你可能觉得“大家一起更好”，对方却还想考虑。关系再熟，分工和边界也值得先说清。'],
      work: ['一起冲，也要知道谁接球', '你更享受有讨论、有反馈的搭档模式。把各自负责的部分写明白，热闹才不会变成互相等。'],
      relationships: ['你把喜欢写在“一起”里', '约人吃饭、拉人出门，是你的靠近方式。也给安静一点的人留个退路，不参加不一定是不亲近。'],
      resources: ['别让好意思变成不好意思', '一起出行、合用东西时，你容易先顾气氛。提前讲清怎么分担，反而能让之后的相处更轻松。'],
      action: '下一次约人一起做事，开头就约好一条：各自做什么，不方便时怎么说。',
      secondary: '也有一面很看重同伴的回应',
      extra: '把共同安排提前说清',
      blend: '搭档感'
    },
    '食神': {
      title: '生活创作派',
      lead: '你想做的不只是完成，而是把日子过得有滋味。一个顺手的办法、一点细腻的表达，都能让普通事情变得耐看。',
      traits: [['细水长流', '喜欢把一个小爱好慢慢养大。'], ['讲究感受', '不只问能不能做，还问舒不舒服。'], ['自在表达', '更愿意在放松的气氛里分享。']],
      strength: ['把普通做出味道', '你愿意照顾细节、打磨手感。那些不急着炫耀，却让人用着舒服的东西，很像你的表达。'],
      friction: ['舒服，也别一直等舒服', '你有自己的节奏，但有时会等状态、等气氛。先做一点点，往往比继续等灵感更容易进入状态。'],
      work: ['让作品替你说话', '你更享受可以持续打磨的事，而不是一直赶着表态。给自己一个交付节点，好手感也能被看见。'],
      relationships: ['喜欢藏在细节里', '记得对方爱吃什么、一起消磨一个下午，都很有你的风格。别只照顾气氛，也说说你需要什么。'],
      resources: ['给喜欢的事留一小格', '你的安排里值得有一点不赶进度的空间。小而持续的投入，比一次把日程填满更贴近你的节奏。'],
      action: '把一个喜欢但总没空做的小事，安排成今天十分钟的具体片段。',
      secondary: '也会把质感和舒服放在心上',
      extra: '给过程留一点舒服的余地',
      blend: '生活质感'
    },
    '伤官': {
      title: '破题表达派',
      lead: '看到“不一定非得这样”，你就想试试另一条路。你不太满足于照单全收，更想把自己的想法说出来、做出来。',
      traits: [['不照旧稿', '对“以前都这样”总想再问一句。'], ['表达鲜明', '希望自己的观点被真正听见。'], ['改进欲强', '看见不顺手的地方，容易冒出新办法。']],
      strength: ['你能看见另一种解法', '别人已经习惯的流程，你还能发现可以改的地方。你的锋芒，最适合用来把事情做得更好。'],
      friction: ['想法要锋利，话不必扎人', '你想指出问题，对方可能先听见否定。把“这不行”换成“我想试这个”，更容易让好主意往前走。'],
      work: ['给你一个难题，别只给模板', '你更享受能提出新解法的任务。先做出一个小样，比一口气说服所有人更能展示你的价值。'],
      relationships: ['你想被理解，不只是被附和', '有来有往的聊天让你更投入。表达不满之前，先让对方知道：你是在认真相处，不是在比赛谁更有理。'],
      resources: ['给新点子设一个试验区', '你可能同时冒出几个想做的东西。每次只给一个点子分一小块时间，先看看它能不能长出来。'],
      action: '选一个你常吐槽的问题，做出一个能让别人看懂的小改法，而不只指出它。',
      secondary: '也藏着一股想打破旧做法的锐气',
      extra: '先把想法说成可以试的小方案',
      blend: '破题锋芒'
    },
    '偏财': {
      title: '机会连接派',
      lead: '你对“这两件事能不能接起来”很有兴趣。陌生的人、新鲜的场景、没试过的路径，都容易让你打开思路。',
      traits: [['连接点子', '喜欢把不同领域的东西放在一起看。'], ['乐于接触', '愿意先聊聊，再判断合不合适。'], ['转身灵活', '计划变动时，也能尝试换个走法。']],
      strength: ['能把零散的东西接起来', '你愿意看见人和资源之间的可能性。你常能从一次聊天里，发现可以一起试试的事。'],
      friction: ['别让新鲜感抢走收尾', '你看得见很多可能，也容易同时打开太多窗口。说了想试的事情，留一个明确的结束点。'],
      work: ['你喜欢有变化的棋局', '跨人、跨事的协调更能调动你的兴致。每次聊出一个想法后，顺手定下谁接着做，连接才不会停在聊天。'],
      relationships: ['你带来新鲜，也需要在场', '你愿意带对方见新的人、看新的东西。别忘了，安安静静听完一段心事，也是一种很有分量的陪伴。'],
      resources: ['可能性很多，承诺别同时太多', '想体验的活动、想参与的计划都很诱人。先确认本周装得下什么，再决定答应哪一个。'],
      action: '从最近聊过的三个新想法里，只选一个，发出一条带下一步安排的消息。',
      secondary: '也会被新鲜的可能性吸引',
      extra: '为新点子约定一个小的下一步',
      blend: '连接嗅觉'
    },
    '正财': {
      title: '稳稳经营派',
      lead: '你更信“把眼前这一件做好”。东西放在哪里、事情做到哪一步、承诺什么时候兑现，清清楚楚会让你很踏实。',
      traits: [['落在实处', '比起漂亮说法，更想看见实际进展。'], ['耐心积累', '愿意为长期喜欢的事一点点投入。'], ['有始有终', '答应了，就想把它完整交出去。']],
      strength: ['你让人觉得事情靠得住', '你愿意照看过程，也愿意收尾。那些别人容易略过的小环节，往往有你稳稳接着。'],
      friction: ['不必每一格都刚刚好', '你重视稳妥，也可能为小差错反复检查。分清“必须做好”和“已经够用”，会给自己松一口气。'],
      work: ['做出成果，比画大饼更有劲', '你更享受目标和责任明确的事。把一大件事拆成看得见的几步，你的持续性就有了发挥的地方。'],
      relationships: ['你把在乎做成日常', '记得约定、按时出现，是你的认真。除了把事情做好，也试着把“我在意你”直接说出口。'],
      resources: ['看得见的安排最安心', '你喜欢知道东西够不够、时间花到哪。留一点可以临时改变的小空白，不必把每一次放松都算成浪费。'],
      action: '把一项一直挂在心里的小收尾完成，再给今天留一段不安排任务的时间。',
      secondary: '做决定时又会多看一眼能不能落地',
      extra: '把约定落到具体时间与分工',
      blend: '经营耐心'
    },
    '七杀': {
      title: '迎难闯关派',
      lead: '越有难度，越想拿下。你容易被明确的挑战唤起劲头，比起漫无边际地等，更想知道这一关要怎么过。',
      traits: [['挑战点火', '有一个要攻下的难点，反而更容易投入。'], ['行动果断', '紧要的时候，想先让事情往前走。'], ['不轻易退', '对认定的任务，有一股较真的劲儿。']],
      strength: ['关键时刻敢往前站', '当事情需要有人接住，你愿意先试。难点摆在面前，你往往先想“从哪里下手”，再想要不要绕开。'],
      friction: ['别把每一天都过成闯关', '习惯迎着压力走，也可能忘了分辨什么值得扛。不是每次证明自己，都要靠把自己逼到最满。'],
      work: ['给难题一个清楚的边界', '你更容易在目标明确的任务里发力。先问清什么算完成、哪里可以求助，再冲会更有章法。'],
      relationships: ['果断之外，也给柔软一点位置', '你可能习惯直接解决问题。对方有时需要的却不是方案，而是你先说一句“我听着”。'],
      resources: ['冲刺之外，要留后手', '你有时会把可用的精力一下压上去。重要安排前留一小段空档，不是退缩，而是让后半程也有余地。'],
      action: '把眼下最难的事写成一个具体关卡，同时写上“到这里就可以停”和“可以找谁帮忙”。',
      secondary: '同时带着遇强更想试的行动劲儿',
      extra: '把目标和停止点一起约定好',
      blend: '闯关劲头'
    },
    '正官': {
      title: '可靠定盘派',
      lead: '你在意把事情做得像样，也在意让人放心。比起临时凑合，一个讲清楚的规则、一个兑现的承诺，更合你的心意。',
      traits: [['承诺有分量', '不想让答应的话轻轻落空。'], ['边界清楚', '希望彼此知道什么该做、什么不必。'], ['讲究体面', '在意做法，也在意别人被怎样对待。']],
      strength: ['你能让一团乱慢慢有序', '你愿意确认标准、照顾流程。大家不知道如何配合时，你有把事情摆回清楚位置的耐心。'],
      friction: ['对自己也可以宽一点', '你不想让人失望，却可能连还没发生的评价都先扛起来。认真不等于必须一次就做对。'],
      work: ['职责明确，你做得更踏实', '你更享受有清楚标准的协作。遇到规则不适用时，也可以主动提问，不必只在原框架里硬撑。'],
      relationships: ['认真相处，也允许一点不完美', '你重视约定和彼此尊重。把真实感受说出来，比一直维持“我没问题”的样子更容易靠近。'],
      resources: ['先把该照顾的安排好', '你可能先想责任，再想自己的愿望。为喜欢的事留一个位置，不会让你的可靠少一分。'],
      action: '今天选一件小事，不问“别人会不会满意”，先问“怎样也能照顾到我”。',
      secondary: '又很看重承诺和做事的分寸',
      extra: '先确认彼此的期待与边界',
      blend: '可靠分寸'
    },
    '偏印': {
      title: '灵感研究派',
      lead: '你会被别人一带而过的细节勾住。小众问题、陌生知识、一个还没解释通的现象，都可能让你独自琢磨很久。',
      traits: [['独特视角', '喜欢从不太常见的角度看事情。'], ['深挖兴趣', '一旦好奇，就想找到背后的门道。'], ['需要留白', '独处常是整理想法的空间。']],
      strength: ['你能发现被忽略的角落', '你愿意顺着一个问题往深处走。别人觉得绕远了，你可能正好在那里找到新联系。'],
      friction: ['脑内很完整，别人未必跟得上', '你可能已经想过好几层，却只说了最后一句。多讲一步来龙去脉，独特的想法才容易被接住。'],
      work: ['留一点深挖的空间', '你更享受需要独立研究、寻找不同解法的事。给探索定一个展示节点，让脑海里的发现有机会变成实物。'],
      relationships: ['你想靠近，也需要自己的小世界', '安静不一定是冷淡。提前告诉对方你需要一点整理时间，再主动回来回应，会比突然消失更让人安心。'],
      resources: ['兴趣可以深，入口别太散', '收藏的新知识很多，真正想继续挖的却不必很多。留住一个最想弄明白的问题，比再加一排书签更有趣。'],
      action: '把最近一个只有你自己懂的发现，用三句话讲给不熟悉这个领域的人听。',
      secondary: '也保留着一个爱独自钻研的小世界',
      extra: '给独处和回应各留一个位置',
      blend: '独特视角'
    },
    '正印': {
      title: '温暖蓄能派',
      lead: '你更愿意先理解，再慢慢展开。被认真对待、把一件事弄明白、找到可以安心相处的人，会让你的状态一点点亮起来。',
      traits: [['先懂再做', '想弄明白来龙去脉，再决定怎么开始。'], ['温和接住', '愿意听别人把话说完。'], ['慢慢蓄能', '有安全感时，更容易拿出自己的想法。']],
      strength: ['你让人愿意把话说完', '你有耐心理解，也愿意把学到的东西整理给别人。有人卡住时，你常能陪他理清楚到底卡在哪。'],
      friction: ['不必准备到万无一失', '多学一点会安心，却也可能一直停在准备。留一点不知道，边做边问，同样是一种认真。'],
      work: ['理解透了，才做得顺', '你更享受有学习空间、可以逐渐熟悉的任务。与其等自己完全准备好，不如先从一个能获得反馈的小版本开始。'],
      relationships: ['你很会体谅，也要被体谅', '你可能先替对方找理由，再把自己的感受放后面。把一个小需求说清楚，不会破坏温柔。'],
      resources: ['安全感不只来自多准备一点', '你喜欢有储备、有熟悉的安排。也给新体验留一个小入口，安心和新鲜不必二选一。'],
      action: '把一件“再准备一下就开始”的小事，缩成今天就能完成的第一步。',
      secondary: '也有先理解、再安心投入的一面',
      extra: '把支持与自己的需要一起说出来',
      blend: '温暖耐心'
    }
  };

  const ELEMENTS = {
    木: { image: '像树木往上舒展，喜欢看见一点点成长', colors: [{ name: '松绿', hex: '#668879' }, { name: '暖米', hex: '#E8DDC8' }] },
    火: { image: '像一束火光，喜欢让想法有温度、有回应', colors: [{ name: '朱砂', hex: '#C57966' }, { name: '暖金', hex: '#D8B77E' }] },
    土: { image: '像一块稳稳的土地，愿意把事情接住、放稳', colors: [{ name: '砂岩', hex: '#B29776' }, { name: '陶褐', hex: '#8C6C58' }] },
    金: { image: '像打磨过的金石，喜欢清楚的质地和分寸', colors: [{ name: '月白', hex: '#E5E4DD' }, { name: '古铜', hex: '#A68B63' }] },
    水: { image: '像缓缓流动的水，愿意换个角度寻找出口', colors: [{ name: '雾蓝', hex: '#6E91A5' }, { name: '墨青', hex: '#4F6A70' }] }
  };
  const PATTERN_ALIASES = { 比肩: ['比肩格', '建禄格'], 劫财: ['月劫格', '阳刃格'], 食神: ['食神格'], 伤官: ['伤官格'], 偏财: ['偏财格'], 正财: ['正财格'], 七杀: ['七杀格'], 正官: ['正官格'], 偏印: ['偏印格'], 正印: ['正印格'] };
  const SPECIAL = {
    曲直格: { label: '认准就深耕', text: '曲直格给这张角色画像添了一条更集中的主线：认准方向，再耐心往深处长。' },
    炎上格: { label: '热爱有声量', text: '炎上格给这张角色画像添了一条更集中的主线：热情有了出口，就想把喜欢的事做得鲜明。' },
    从革格: { label: '打磨有标准', text: '从革格给这张角色画像添了一条更集中的主线：看重质地，愿意把认定的东西反复打磨。' },
    润下格: { label: '转弯有思路', text: '润下格给这张角色画像添了一条更集中的主线：不急着硬碰，先寻找可以流动的路径。' },
    稼穑格: { label: '慢慢养成事', text: '稼穑格给这张角色画像添了一条更集中的主线：愿意铺好基础，看一件事慢慢长成。' }
  };
  const STRENGTH_TONE = {
    偏弱: '这张画像更适合“借一点力再展开”的节奏：不必凡事一个人接住，有回应时也能更放得开。',
    偏旺: '这张画像的行动感更足：把劲头用在一个清楚的方向上，比每一件事都亲自包揽更自在。',
    中和: '这张画像偏向收放之间：既能推进，也可以根据场合换一种节奏。',
    平衡: '这张画像偏向收放之间：既能推进，也可以根据场合换一种节奏。'
  };
  const RELATION_NEEDS = {
    比肩: '亲近时仍能自己做主', 劫财: '彼此愿意一起参与',
    食神: '相处舒服，有一点生活情趣', 伤官: '自己的想法被认真听见',
    偏财: '一起遇见新的事物', 正财: '约定能落实，日常有回应',
    七杀: '遇到难题时可以并肩站着', 正官: '承诺和边界被认真对待',
    偏印: '安静独处也能被理解', 正印: '自己的需要也能被温柔接住'
  };

  function text(value) { return typeof value === 'string' ? value.trim() : ''; }
  function finite(value) { return typeof value === 'number' && Number.isFinite(value); }
  // The editorial workbook is data, never executable rules. Only the known
  // visible-copy slots may replace defaults; notes and evidence claims are not
  // imported into the chart model. Empty cells retain the existing fallback.
  const COPY = root.GuanxiangPlainCopy && typeof root.GuanxiangPlainCopy === 'object' ? root.GuanxiangPlainCopy : {};
  for (const name of GODS) {
    const source = COPY.personas && COPY.personas[name], target = PERSONAS[name];
    if (source && typeof source === 'object') {
      for (const key of ['title', 'lead', 'action', 'secondary', 'blend']) target[key] = text(source[key]) || target[key];
      for (const key of ['strength', 'friction', 'work', 'relationships', 'resources']) {
        if (Array.isArray(source[key])) target[key] = target[key].map((fallback, i) => text(source[key][i]) || fallback);
      }
      if (Array.isArray(source.traits)) target.traits = target.traits.map((pair, i) => pair.map((fallback, j) => text(Array.isArray(source.traits[i]) && source.traits[i][j]) || fallback));
    }
    RELATION_NEEDS[name] = text(COPY.relationNeeds && COPY.relationNeeds[name]) || RELATION_NEEDS[name];
  }
  for (const name of Object.keys(ELEMENTS)) ELEMENTS[name].image = text(COPY.elements && COPY.elements[name] && COPY.elements[name].image) || ELEMENTS[name].image;
  for (const name of Object.keys(SPECIAL)) {
    const source = COPY.special && COPY.special[name];
    if (source && typeof source === 'object') for (const key of ['label', 'text']) SPECIAL[name][key] = text(source[key]) || SPECIAL[name][key];
  }
  function authoredPair(primary, secondary) {
    if (!secondary) return null;
    const pair = COPY.pairs && COPY.pairs[primary + '|' + secondary];
    if (!pair || typeof pair !== 'object' || pair.primary !== primary || pair.secondary !== secondary) return null;
    return ['title', 'lead', 'strength', 'friction', 'scene', 'share'].some(key => text(pair[key])) ? pair : null;
  }
  function normalise(snapshot) {
    const s = snapshot && typeof snapshot === 'object' ? snapshot : {};
    const dayMaster = text(s.dayMaster), pattern = text(s.pattern);
    const original = Array.isArray(s.godShares) ? s.godShares : [];
    const shares = GODS.map((name, order) => {
      const hits = original.filter(g => g && g.name === name);
      const total = hits.reduce((sum, g) => sum + (finite(g.weight) && g.weight > 0 ? g.weight : 0), 0);
      const weight = Number.isFinite(total) ? total : 0;
      const percent = hits.length === 1 && finite(hits[0].percent) && hits[0].percent >= 0 && hits[0].percent <= 100 ? hits[0].percent : null;
      const locations = [...new Set(hits.flatMap(g => Array.isArray(g.locations) ? g.locations.map(text).filter(Boolean) : []))];
      return { name, weight, percent, locations, order };
    });
    const preferred = GODS.find(name => PATTERN_ALIASES[name].some(alias => pattern === alias));
    const sorted = shares.filter(g => g.weight > 0).sort((a, b) => Math.abs(b.weight - a.weight) > 1e-9 ? b.weight - a.weight : Number(b.name === preferred) - Number(a.name === preferred) || a.order - b.order);
    const top = sorted[0] || null;
    const tiedTop = top ? sorted.filter(g => Math.abs(g.weight - top.weight) < 1e-9).map(g => g.name) : [];
    const element = [...dayMaster].reverse().find(e => Object.hasOwn(ELEMENTS, e)) || '';
    return { dayMaster, pattern, formation: text(s.formation), formationSummary: text(s.formationSummary), strength: text(s.strength), special: s.special === true, preferred, sorted, tiedTop, element };
  }
  function signal(g) { return g ? { name: g.name, weight: g.weight, percent: g.percent, locations: [...g.locations] } : null; }
  function evidenceSignal(g, id, label) {
    return {
      id, label, value: g.name + (g.percent === null ? '' : ' · ' + g.percent + '%'),
      detail: '原快照十神阅读权重 ' + g.weight + (g.locations.length ? '；位置：' + g.locations.join('、') : '') + '。占比只安排这份画像的叙述侧重，不是能力或好运分数。'
    };
  }
  function makePalette(element) {
    const colors = element ? ELEMENTS[element].colors : [{ name: '暖米', hex: '#E8DDC8' }, { name: '墨青', hex: '#4F6A70' }];
    return { label: '风格灵感', colors: colors.map(c => ({ ...c })), note: element ? '取自' + element + '的传统视觉意象，仅是配色灵感；不是幸运色，也不表示需要补这个五行。' : '暖米与墨青的视觉搭配，仅是风格灵感，不是幸运色。' };
  }

  function neutral(s) {
    return {
      version: VERSION, boundary: BOUNDARY,
      archetype: { title: '多面探索派', subtitle: s.dayMaster ? s.dayMaster + '日主' : '先认识自己，再慢慢展开', lead: '你不必急着被一个标签概括。先从做事、相处和安排日常的方式里，看看哪些描述最像你。' },
      traits: [{ label: '不急着定型', detail: '一个人的样子，本来就不止一面。' }, { label: '从日常发现', detail: '留意自己自然投入的时刻。' }, { label: '允许不一样', detail: '不像你的部分，可以直接放下。' }],
      strength: { title: '把答案留给自己的体验', text: '最值得保留的，不是一个好听的标签，而是你认得出的那部分自己。' },
      friction: { title: '不必为了标签改变自己', text: '当前资料没有提供可用的十神侧重，这里不替你编出一个确定的角色。' },
      scenes: [
        { id: 'work', title: '做事风格', headline: '先找一件让你愿意投入的事', text: '回想最近一次做得忘记时间的事情：你喜欢的是独立完成，还是一起讨论？' },
        { id: 'relationships', title: '关系相处', headline: '舒服的相处，有你自己的答案', text: '不用猜自己该是什么样。想一想，怎样的陪伴会让你更放松、更愿意说话？' },
        { id: 'resources', title: '日常安排', headline: '给真正喜欢的事留一点空间', text: '从一小段时间开始，看看什么值得你继续投入。' }
      ],
      action: { title: '给自己一个小发现', text: '记下一件今天让你觉得“这很像我”的小事，不急着评判好坏。' },
      evidence: [{ id: 'availability', label: '画像来源', value: '未提供可用的十神侧重', detail: '没有正权重时，不用固定排序假装选出首位十神，也不随机分配角色。' }, { id: 'classification', label: '原有分类', value: s.pattern || '尚无分类', detail: s.formationSummary || s.formation || '当前快照没有提供分类详情。' }],
      signals: { primary: null, secondary: null, tiedTop: [], tieNote: '', classification: { pattern: s.pattern, formation: s.formation, special: s.special } },
      palette: makePalette(s.element)
    };
  }

  function build(snapshot) {
    const s = normalise(snapshot);
    if (!s.sorted.length) return neutral(s);
    const first = s.sorted[0], second = s.sorted[1] || null, p = PERSONAS[first.name], q = second ? PERSONAS[second.name] : null;
    const pair = authoredPair(first.name, second && second.name);
    const tied = s.tiedTop.length > 1;
    const tieNote = !tied ? '' : '首位并列：' + s.tiedTop.join('、') + '。' + (s.tiedTop.includes(s.preferred) ? '以原有主格对应十神优先展开；' : '没有主格对应项，采用公开固定目录顺序展开；') + '这个先后仅是叙述顺序，不表示两者实际有高低。';
    const special = s.special && SPECIAL[s.pattern] ? SPECIAL[s.pattern] : null;
    const traits = p.traits.map(([label, detail]) => ({ label, detail }));
    if (q) traits[2] = { label: q.blend, detail: q.traits[0][1] };
    if (special) traits[2] = { label: special.label, detail: special.text };
    const lead = text(pair && pair.lead) || p.lead + (q ? '但你不只有这一面，' + q.secondary + '。' : '这一次，画像先从这股最鲜明的侧重展开。');
    const subtitle = [s.dayMaster ? s.dayMaster + '日主' : '', first.name + (second ? ' × ' + second.name : ''), tied ? '并列侧重' : '角色画像'].filter(Boolean).join(' · ');
    const dayText = s.element ? ELEMENTS[s.element].image.replace(/[。！？!?]+$/, '') + '。' : '';
    const strengthText = pair ? text(pair.strength) || p.strength[1] : p.strength[1] + (dayText ? '它的底色' + dayText : '');
    // Narrative must stay identical before/after the optional climate request.
    // Existing strength/support values are evidence only, never persona inputs.
    const frictionText = text(pair && pair.friction) || p.friction[1];
    const originalScenes = [
      { id: 'work', title: '做事风格', headline: p.work[0], text: p.work[1] },
      { id: 'relationships', title: '关系相处', headline: p.relationships[0], text: p.relationships[1] + (q ? '另一面的你，也希望' + RELATION_NEEDS[second.name] + '。' : '') },
      { id: 'resources', title: '日常安排', headline: p.resources[0], text: p.resources[1] }
    ];
    const scenes = pair ? [
      { id: 'combined', title: '做事与相处', headline: '', text: text(pair.scene) || originalScenes.slice(0, 2).map(scene => scene.text).join('') },
      originalScenes[2]
    ] : originalScenes;
    const evidence = [evidenceSignal(first, 'primary', tied ? '首位并列之一' : '主要侧重')];
    if (second) evidence.push(evidenceSignal(second, 'secondary', '另一面从哪里来'));
    evidence.push({ id: 'classification', label: '命盘原有分类', value: [s.dayMaster ? s.dayMaster + '日主' : '', s.pattern].filter(Boolean).join(' · ') || '未提供', detail: [s.formation, s.formationSummary].filter(Boolean).join('。') || '这份画像不替代原有的格局条件判断。' });
    if (s.strength) evidence.push({ id: 'strength', label: '表达节奏参考', value: s.strength, detail: STRENGTH_TONE[s.strength] || '沿用原有五行模型的分类；这里不把它改写成体力、能力或现实成就。' });
    if (s.element) evidence.push({ id: 'imagery', label: '角色底色', value: s.dayMaster, detail: '采用' + s.element + '的传统意象作文学比喻，不把日主五行当作实测性格。' });
    if (special) evidence.push({ id: 'special', label: '特殊结构的叙述底色', value: s.pattern, detail: special.text + '这里只沿用快照 special=true 的判断，不自行升级或另判特殊格。' });
    if (tieNote) evidence.push({ id: 'tie', label: '并列如何处理', value: s.tiedTop.join('、'), detail: tieNote });
    evidence.push({ id: 'method', label: '画像是怎样写成的', value: '既有命盘 → 十神侧重 → 白话角色', detail: '按原页面十神阅读权重的前两项确定主要一面与另一面，依此顺序读取作者撰写的组合画像；没有对应组合时，沿用单项文案。日主意象与已通过的特殊结构分别沿用原有判断。这是文学化娱乐表达，不是人格测量或心理学验证；不生成稀有度，第二项不另生成分数，未提供的信号不会补造。' });
    return {
      version: VERSION, boundary: BOUNDARY,
      archetype: { title: text(pair && pair.title) || p.title, subtitle, lead }, traits,
      strength: { title: pair ? '' : p.strength[0], text: strengthText },
      friction: { title: pair ? '' : p.friction[0], text: frictionText },
      scenes, action: { title: '今天试一件小事', text: p.action }, evidence,
      signals: { primary: signal(first), secondary: signal(second), tiedTop: [...s.tiedTop], tieNote, classification: { pattern: s.pattern, formation: s.formation, special: s.special } },
      palette: makePalette(s.element),
      ...(pair ? { combination: { id: text(pair.id) || first.name + '|' + second.name, primary: first.name, secondary: second.name, share: text(pair.share) || lead }, imagery: { element: s.element, text: dayText } } : {})
    };
  }

  root.GuanxiangPlainModel = Object.freeze({ version: VERSION, build });
})(typeof window !== 'undefined' ? window : globalThis);
