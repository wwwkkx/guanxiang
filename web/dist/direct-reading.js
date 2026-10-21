/* Editorial layer: concrete scenarios, with calculated evidence kept separate. */
const directReadings={
 "比肩": {
  "title": "主意更强，最怕把协作变成争输赢",
  "scene": "你更想自己拿主意，不愿只做别人方案里的执行者。遇到分歧，第一反应往往是“我来做给你看”。这种劲头能推进独立任务，真正要防的是把讨论方案变成捍卫面子：明明只差一次沟通，却宁可自己重做一遍。",
  "good": "把决定权分清，你的主动性才会变成进度。自己负责的部分独立交付，需要配合的部分提前给出接口和截止日期，别等做完才通知别人。",
  "hard": "最容易卡在两个人都要拍板。先约定谁对结果负责，再让这个人定最后一版；否则你会把本来该用来完成事情的精力，花在证明自己没有错上。",
  "family": "关系里最要留意的是“我自己能处理”变成拒绝商量。你要的可以是自主，但对方要的也许只是提前知情；把这两件事分开说。"
 },
 "劫财": {
  "title": "人一多，资源和边界就成了关键",
  "scene": "合作、比较和共同投入是这一主题的焦点。你容易被团队的热情带动，答应帮忙、临时补位，甚至把别人的急事也接过来。问题不在你够不够讲义气，而在你有没有算清这份承诺会占掉多少时间、钱和决定权。",
  "good": "合作真正有用的样子是彼此补位，而不是大家重复用力。开始前写清各自交什么、投入多少、怎样退出，关系反而不必靠不断让步来维持。",
  "hard": "最大的陷阱是口头说“一起”，实际却由你兜底。临时加任务、追加投入时，先停下来重新确认分配，不要因为前面已经答应，就把后面的所有条件也默认接受。",
  "family": "亲友之间尤其要分清帮一次忙和长期承担。把能帮到哪一步说明白，比先全答应、最后积累一肚子不满更稳。"
 },
 "食神": {
  "title": "把会的东西做出来，别只停在舒服的准备里",
  "scene": "你的优势落在把经验变成别人能用的成果：讲明白一件事、做出一份作品，或者把重复工作整理成方法。最值得抓的不是再找一个新方向，而是把已经掌握的东西做完，让别人实际用一次。",
  "good": "有稳定练习时间和明确反馈时，你能靠连续交付建立口碑。作品不必每次惊艳，但每次都解决一个真实问题，积累才不会散。",
  "hard": "容易走偏的是追求舒服的节奏，却不断推迟检验。今天再润色一点，明天再补一项，最后一直没有交出去。先给这版设截止时间，下一版再解决新问题。",
  "family": "你表达关心更适合落在陪伴和具体帮助上。不过别把“我觉得这样舒服”直接当成别人也需要；先问一句，通常能少做很多无效付出。"
 },
 "伤官": {
  "title": "你会更想改规则，但不能只把问题挑出来",
  "scene": "看到低效和不合理时，你不容易装作没看见。脑子里很快会冒出另一种做法，也更愿意直接指出漏洞。真正的分水岭在于：你能不能让对方看到改完之后谁受益、谁执行，而不是只听见你在否定原来的安排。",
  "good": "把质疑做成演示、对照数据或小范围试行，新想法才有落地机会。先用一个能验证的改善争取空间，不必一开口就要求推翻整套流程。",
  "hard": "最容易出问题的是语气比方案先到。话说得痛快，对方却只记住被挑战。先讲共同目标，再指出最影响结果的一个问题，最后给出可执行的替代办法。",
  "family": "对亲近的人，别把每次聊天都变成纠错。对方说累了，你立刻分析哪里做得不对，容易让好意变成压力；先确认对方要安慰还是要方案。"
 },
 "正财": {
  "title": "事情要落到账和结果上，忙碌本身不算进展",
  "scene": "你更容易把注意力放在稳定交付、日常开支和必须履行的承诺上。什么完成了、什么还欠着，会比好听的计划更有分量。风险是责任越接越细，最后一天都在填零碎的坑，却没有推进真正重要的事。",
  "good": "把任务、时间和支出记清楚，你就能看见哪些投入确实有效。稳定不等于一切照旧，而是知道哪部分必须守住、哪部分已经可以简化。",
  "hard": "容易陷入“每件事都不能出错，所以都得我盯”的循环。先区分关键交付和一般细节，能交接的就交接；否则越认真，反而越没有调整的余地。",
  "family": "关系里的照顾不能只有办事和付钱。事情都安排好了，对方却仍觉得没被听见，往往不是你做得不够多，而是你们在解决不同的问题。"
 },
 "偏财": {
  "title": "新机会会分散注意力，关键是敢不敢舍掉几个",
  "scene": "你更容易看见可连接的人和事，也容易被新项目、新想法吸引。最值得警惕的不是没有选择，而是每一个方向看起来都值得试，结果手里同时开了好几条线，没有一条真正收尾。",
  "good": "先确定一条主线，再把其他资源接到它上面。新的合作先小范围验证能否互相补足，做出结果再扩大，灵活才不会变成摇摆。",
  "hard": "最大的消耗来自不断切换：刚摸清一个问题，又被另一个机会带走。给每个新想法设进入门槛——它要替换掉哪件旧任务？如果说不出来，就先放候选清单。",
  "family": "大方和热心不等于你必须包办所有安排。别用不断付出来换关系里的确定感，让别人也承担具体的一部分。"
 },
 "正官": {
  "title": "要求会更清楚，你需要交出能被验收的结果",
  "scene": "这一主题把注意力拉向职责、考核和正式规则。你做了多少不再是唯一重点，是否符合标准、能否准时交付同样重要。最容易吃亏的地方是你以为做完了，对方却一直追加新的要求。",
  "good": "先确认验收标准、责任范围和截止日期，再推进任务。把关键节点留下记录，别人才能看见你的可靠，而不是只看见你一直在忙。",
  "hard": "如果你总在猜上级、老师或合作方想要什么，就会不断返工。别用加班弥补标准不清，直接把几种理解摆出来让对方确认。",
  "family": "承担责任时容易把自己的标准也压到家人身上。分清共同约定和个人偏好，后者不必要求所有人照做。"
 },
 "七杀": {
  "title": "压力会催你行动，硬扛却不一定解决问题",
  "scene": "这条主线最值得盯住的是急任务、强要求和竞争带来的压迫感。你容易进入“先撑住再说”的状态，反应快、执行猛，却也容易把所有问题都当成必须马上处理的危机。真正的风险是一直救火，始终没有建立一套不必靠自己硬扛的办法。",
  "good": "把高要求拆成清楚的步骤，找得到有经验的人校验，有压力才有机会练出判断力。最有效的不是逞强，而是知道哪些你能处理，哪些必须借助支持。",
  "hard": "要求已经超过时间和能力边界时，继续加码只会挤掉复盘和恢复。先保住最重要的交付，把其他事情排队、交接或重新协商，不要让“不能示弱”替你作决定。",
  "family": "你越担心结果，越容易替家人决定一切。对方有自己的节奏时，这种保护会变成控制；把底线说清，其他部分留出选择空间。"
 },
 "正印": {
  "title": "学得进去，也容易把有人带当成不必自己走",
  "scene": "印星讲的是输入、学习和吸收支持。你更重视可靠的资料、成熟的方法和有经验的人，适合补基础、理清体系。但真正的考验发生在学完以后：离开教程、没有人确认，你能不能自己完成一次？",
  "good": "指导和练习能接上时，外部方法会沉淀为你自己的判断。每学完一段，就拿一道没见过的问题检验，比反复复习已经会的部分更有用。",
  "hard": "最容易陷入的不是不努力，而是一直输入却没有输出。资料收藏越来越多，课程越买越全，完成感却越来越少。把“再学一点”改成“先独立做一版”，暴露的问题才是下一轮该学的内容。",
  "family": "关心别人时，先别急着给完整答案。让对方先试、再提供帮助，才能避免你越照顾，对方越离不开你。"
 },
 "偏印": {
  "title": "钻研欲上来，最怕把准备当成进展",
  "scene": "你会更想把问题研究透，连别人觉得可以略过的细节，也想一路追到根上。这里最大的风险是钻进无休止的计划、资料和分支问题：知道得越来越多，真正能拿出来的成果却没有增加。要重点判断的不是你有没有想法，而是思考有没有接受外界检验。",
  "good": "问题够具体、反馈来得及时，深挖细节就能凝结成独创方法。把阶段性想法讲给一个真正会用它的人听，让对方指出哪里有用、哪里只是你自己觉得精彩，研究才有收口。",
  "hard": "最大的陷阱是“还没准备好”。每解决一个问题又扩出三个问题，用精益求精掩盖迟迟不交付。单次循环只锁定一个小问题，交出一版可以试用的粗糙成果，再根据真实反馈修改。",
  "family": "沉浸研究时容易忘了回应别人，让对方觉得你冷淡。直接说清你在忙什么、什么时候能交流，比事后解释“我不是故意不理你”更有效。"
 }
};
for(const [g,t] of Object.entries(directReadings)){Object.assign(specificGods[g],t);topicText[g]=[t.title,t.scene+' '+t.hard];}
for(const [theme,g] of Object.entries({peer:'比肩',output:'食神',resource:'正财',duty:'七杀',learning:'偏印'})){const t=directReadings[g];Object.assign(lifeThemes[theme],{work:t.scene,family:t.family,support:t.good,pressure:t.hard});}
const directOldInteraction=guideInteraction;
guideInteraction=function(ch,first,second){
 if(!second)return '这一篇先抓'+first+'这条最直接的线索，不把没有出现的组合硬塞进来。'+directReadings[first].hard;
 if(first===second)return first+'在这里重复出现，解读重点更集中在“'+directReadings[first].title+'”。重复不是两个独立事件，也不是强度翻倍；更值得观察的是同一种做法是否反复帮到你，或反复让你卡住。';
 const pair=[first,second];
 if(pair.includes('偏印')&&pair.includes('正印'))return '偏印偏向不按现成答案走的钻研，正印偏向成熟体系和既有支持。两者同时出现，最鲜明的矛盾就是：你想研究得更深，现实又要求按标准把东西交出来。我的阅读重点是“输入压过输出”：不是没有进步，而是进步迟迟没有变成外界能检验的成果。常规部分沿用成熟流程，真正未知的部分再留给探索，不要每一个环节都从原理重新造一遍。';
 const a=themeFor(first),b=themeFor(second);
 if([a,b].includes('duty')&&[a,b].includes('learning'))return '要求和学习同时上来，核心不是多学一门东西，而是眼前的任务逼着你补能力。能找到方法、资料或有经验的人，压力就有处理路径；只加责任、不给训练和时间，最容易变成一边被催一边返工。先把最急的难题带到沟通里，别默默囤资料，指望全学会以后再开始。';
 if([a,b].includes('output')&&[a,b].includes('duty'))return '一边想按自己的办法做，一边又要面对验收和规则。摩擦最容易发生在“你觉得更好”和“对方愿不愿意接受”之间。先做出能对照的新版本，再争取改变流程；只有批评没有结果，容易把技术问题拖成态度问题。';
 if([a,b].includes('resource')&&[a,b].includes('peer'))return '资源与合作绑在一起，最该提前谈的就是谁出力、谁作主、成果怎么分。项目开始时的热情不能代替约定；如果总是临时让你多承担一点，积累起来就会挤掉自己的主线。把新增任务当作一次新协商，而不是默认延续旧承诺。';
 if([a,b].includes('learning')&&[a,b].includes('output'))return '学习和交付在争夺同一份时间。你越想弄懂所有细节，就越难接受先交一版不完美的成果；但没有交付，学习又缺少真实方向。把循环改成先做、再暴露问题、再针对性补课，别等全部准备好才动手。';
 return first+'让你更在意“'+directReadings[first].title+'”；'+second+'又把“'+directReadings[second].title+'”带进来。两条主线不能各说各话：'+directReadings[second].hard;
};
function directContext(ch,g,cycleGz){
 const loc=godLocations(ch),out=[];
 const origin=(loc[g]||[]);out.push(origin.length?g+'在原局已见于'+origin.join('、')+'，这次属于原有主题再被触及，重点看旧习惯会不会又把你带回同一个卡点。':g+'在原局未检出，这次属于阶段新增主题；先看现实中是否真的出现相应任务，不把陌生标签硬解释成你的固定性格。');
 if(['正印','偏印'].includes(g)&&loc['七杀'])out.push('原局七杀见于'+loc['七杀'].join('、')+'，所以这里的学习不只是兴趣，更要读成“用方法承接强要求”。拿当前最难的任务检验所学，比单纯增加阅读量更重要。这里只确认杀、印同见，不把它自动升级为已成立的杀印相生格。');
 if(cycleGz){const cg=god(ch.p[2][0],GI[cycleGz[0]]);out.push('所在大运'+cycleGz+'，天干为'+cg+'。'+guideInteraction(ch,g,cg));}
 return out.join(' ');
}
periodReading=function(gz,ch,kind,cycleGz){
 if(!gz)return '<p>这一段还没进入第一步大运，先看童限与实际成长环境，下方各流年仍可单独查看。</p>';
 const stem=GI[gz[0]],branch=Z.indexOf(gz[1]),g=god(ch.p[2][0],stem),bg=god(ch.p[2][0],GI[H[branch][0]]),t=directReadings[g];
 const span={大运:'这十年的主线',流年:'这一年的重点',流月:'这个月的重点',流日:'这一天的观察重点',流时:'这个时段的观察重点'}[kind]||'这一阶段的重点';
 const links=branchLinks(branch,ch.p.map((p,i)=>({branch:p[1],label: '原局'+pillarNames[i]})));
 const scale=['流日','流时'].includes(kind)?'短时段只用来观察当天的做事节奏，不能把年度级别的升迁、婚恋或家庭事件压缩到某一天。':'';
 return '<section class="guide-paragraph direct-reading"><h4>'+gz+kind+'：'+t.title+'</h4><p class="direct-lead"><b>'+span+'：</b>'+t.scene+'</p><h4>为什么这样判断</h4><p>以'+G[ch.p[2][0]]+'日主为参照，'+gz[0]+'为'+g+'，'+gz[1]+'中本气'+H[branch][0]+'为'+bg+'。'+guideInteraction(ch,g,bg)+'</p><h4>放回你的原局和大运</h4><p>'+directContext(ch,g,cycleGz)+'</p><h4>能走顺的关键</h4><p>'+t.good+'</p><h4>最容易掉进去的坑</h4><p>'+t.hard+'</p>'+(scale?'<p class="guide-meta">'+scale+'</p>':'')+'</section><details class="guide-proof"><summary>核对干支与组合依据</summary><p>'+ (links.length?links.join('；'):'本项未检出同支、六冲、六合')+'。这些是计算出的组合关系，具体发生了什么需要现实信息核对；占比和同见本身不能验证事件。</p></details>';
};
detailedGod=function(ch,g,label){
 const t=directReadings[g],loc=godLocations(ch),position=label.startsWith('时')?'落在时柱，重点看你怎样安排长期项目、后续责任和对晚辈的投入。最值得问的是：现在这套做法能不能长期维持，而不只是眼前撑过去。':label.startsWith('日')?'落在日柱，重点放在日常相处和亲密关系：你处理压力、表达需求的方式，会不会让身边的人只能猜。':label.startsWith('月')?'落在月柱，优先落到日常工作、学习环境和别人对你的要求上。这里不是偶尔的一次表现，而是值得反复核对的做事习惯。':label.startsWith('年')?'落在年柱，先回看早期学会的应对方式：遇到陌生环境时，你会先争取主动、寻找支持，还是先观察规则？具体家庭条件不能由这一柱补写出来。':'这是全盘视角，先看下面列出的实际位置，再把同一种表现放到不同生活场景中核对。';
 return '<h3>'+guideEscape(label)+' · '+g+'</h3><p class="guide-deck">'+t.title+'</p><section class="guide-paragraph"><h4>先说最突出的表现</h4><p>'+t.scene+'</p><h4>落在这里，具体看什么</h4><p>'+position+'</p><p>'+t.family+'</p><h4>这股劲用对了，会怎样</h4><p>'+t.good+'</p><h4>用偏了，问题会出在哪里</h4><p>'+t.hard+'</p><h4>结合本盘再多看一步</h4><p>'+directContext(ch,g)+'</p></section><details class="guide-proof"><summary>十神定义与本盘位置</summary><p>'+godNotes[g]+'</p><p>'+((loc[g]||[]).join('、')||'原局未见')+'</p></details>';
};
guideArticle=function(d,ch,w,temp,topic){
 const evidence=topicEvidence(ch,topic);if(!evidence.length)return specificOldArticle(d,ch,w,temp,topic);
 const first=evidence[0].god,second=evidence[1]?.god,t=directReadings[first];
 return '<h3>'+topic.title+'：'+t.title+'</h3><section class="guide-paragraph"><h4>先抓最重要的一件事</h4><p>'+(topic.id==='relationship'?t.family:t.scene)+'</p><h4>为什么你的盘要重点看这里</h4><p>'+first+'见于'+evidence[0].signals.map(s=>s.label).join('、')+'。'+(second?second+'见于'+evidence[1].signals.map(s=>s.label).join('、')+'。':'')+guideInteraction(ch,first,second)+'</p><h4>具体会卡在哪里</h4><p>'+t.hard+'</p><h4>怎样把优势变成结果</h4><p>'+t.good+'</p>'+(second?'<h4>另一个不能忽略的矛盾</h4><p>'+directReadings[second].scene+'</p><p>'+directReadings[second].good+'</p>':'')+'</section><details class="guide-proof"><summary>核对原局、旺衰与推演口径</summary>'+specificOldArticle(d,ch,w,temp,topic)+'</details>';
};
