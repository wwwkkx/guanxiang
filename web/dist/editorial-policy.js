/* Shared editorial rules. These are product copy rules, not scientific validation. */
(function(root){
 'use strict';
 const version='2026-10-14.conditional-v1',author='AresW·观象';
 // Loaded after reading.js and before the legacy editorial overrides, so the
 // original neutral prompts remain available without duplicating their text.
 const neutralPrompts=typeof topicText==='object'?Object.fromEntries(Object.entries(topicText).map(([name,value])=>[name,[...value]])):{};
 const disclaimer='当前内容为免费内容，仅供你在娱乐中探索自我；不等于专业测评，不代表价值评判，无任何现实指导意义。命盘不能代替真实经历、医学诊断、财务或法律判断。';
 const godData={
  比肩:['与日干五行相同、阴阳相同的天干关系。','自主与同伴','并肩做事','像一起搬桌子的同伴：方向可以一致，分工仍要说清。','若任务边界清楚、双方愿意沟通','可以比较各自的做法，再把分工写下来。','若各自都想拍板、职责又有重叠','先确认谁负责哪一步，避免反复改同一份方案。','你最近一次合作中，谁负责最后确认？'],
  劫财:['与日干五行相同、阴阳不同的天干关系。','合作与资源边界','先说清分工','像共用一张工作台：工具能互借，使用次序要约好。','若共同目标明确、投入与回报已商定','可以核对团队资源怎样分配，找出互补的位置。','若费用、时间或责任没有说清','先补齐约定，再观察合作是否仍然合适。','你们是否写清了各自投入的时间和责任？'],
  食神:['日干所生、且与日干阴阳相同的天干关系。','表达与技能积累','把手艺磨细','像反复试做一道菜：从能做出来，到稳定做好，需要练习和反馈。','若有练习时间、清晰标准和及时反馈','可以记录作品哪里更稳定，再决定下一轮练习。','若同时接了太多任务、没有时间复盘','先缩小练习范围，把一件事做到可重复。','哪项技能已有一份可以展示的作品？'],
  伤官:['日干所生、且与日干阴阳不同的天干关系。','创新与质疑','先试再提案','像给旧流程做一次小实验：指出问题之后，还要验证新办法。','若允许试错、建议有事实支持','可以先做一个小样，拿结果讨论改法。','若场合强调统一流程、沟通又缺少准备','先问清目标和限制，再说明具体改动。','你提过的建议，是否有小样或数据支撑？'],
  正财:['日干所克、且与日干阴阳不同的天干关系。','经营与稳定积累','把账目理清','像一本逐笔记清的账：先看投入、回收和维护成本。','若账目清楚、现有安排可以持续','可以核对时间与支出的分配是否符合自己的目标。','若承诺多、收支记录又不完整','先补齐记录，再区分必须支出和可推迟事项。','你的收支记录能否对应到具体事项？'],
  偏财:['日干所克、且与日干阴阳相同的天干关系。','机会与资源调配','先核实机会','像临时多出一张工作台：要先看工具、时间和人手能否接上。','若信息已核实、资源与职责能衔接','可以比较不同方案的投入，确认自己是否愿意承接。','若消息不完整、需要同时承担多项承诺','先核实来源和限制，不把热闹当作适合自己的机会。','这项机会的条件与成本，哪一条还没核实？'],
  正官:['克制日干、且与日干阴阳不同的天干关系。','规则与责任','把规则问清','像一份明确的工作说明：边界、标准和责任都需要对齐。','若职责清楚、评价标准公开','可以逐项核对要求，确认哪些已经完成。','若要求互相矛盾、责任却没有边界','先向相关人确认优先顺序与交付标准。','这项任务的完成标准，大家是否理解一致？'],
  七杀:['克制日干、且与日干阴阳相同的天干关系。','压力与挑战','拆小再推进','像有截止日期的难题：需要准备、资源和休息一起配合。','若任务有边界、准备与支持都到位','可以把难题拆成步骤，按现实进度逐项核对。','若任务超过目前承受范围、缺少协作','先缩小范围或寻求支持，再决定是否继续承接。','这项挑战中，哪一步已有准备，哪一步还需要协作？'],
  正印:['生扶日干、且与日干阴阳不同的天干关系。','学习与支持','把知识用上','像一份可靠的说明书：有人讲解，也需要自己动手试一遍。','若资料可靠、有人反馈、能实际练习','可以把所学用在一个小任务里，再检验理解是否准确。','若一直收集资料、迟迟没有实践','先选择一个能完成的小练习，记录不懂的地方。','你最近学到的内容，在哪件事上试用过？'],
  偏印:['生扶日干、且与日干阴阳相同的天干关系。','独立探索','给想法试验','像沿着冷门线索做研究：需要证据，也需要与别人交换看法。','若有可验证的问题、保留了检验步骤','可以比较不同解释，再用事实排除不合适的想法。','若只在脑中推演、缺少外部反馈','先写下可验证的问题，找一条现实资料核对。','哪条想法可以用一份资料或一次尝试验证？']
 };
 const tenGods=Object.fromEntries(Object.entries(godData).map(([name,d])=>[name,{name,definition:d[0],theme:d[1],tag:{label:d[2],explanation:d[1]+'的核对入口，不是能力评级。'},metaphor:d[3],conditions:[{when:d[4],text:d[5]},{when:d[6],text:d[7]}],question:d[8]}]));
 const terms={
  日主:'日柱的天干，是本页计算十神关系的参照。',月令:'出生节气月的地支，用作传统季节分析的参照。',透干:'某个藏干同时出现在命盘天干中；它描述字的位置。',有根:'天干在地支藏干中找到同字或同类支持；本页同字根另行标明。',无根:'按当前取法没有找到所需根气，不等于现实中缺少支持。',生扶:'五行相生或同类支持的传统关系。',制约:'五行相克等限制关系；不能等同于现实阻碍。',泄耗:'在五行关系中，生出其他五行或克制其他五行的消耗取象。',调候:'传统方法中对节令寒暖燥湿的平衡分析。',通关:'在两类相克五行之间寻找相生链条的传统分析方法。',成格:'按明确的取格条件认定某种传统结构成立。',破格:'取格条件不满足或受到干扰的传统结构判断。',喜用:'特定传统分析方法中用于平衡结构的五行选择。',忌神:'同一分析方法中可能加重结构偏向的五行标签。',伏吟:'两柱干支相同的关系。',反吟:'两柱出现相冲等相反关系的传统名称；具体取法须标明。',合:'特定天干或地支组成的相合关系；合不自动等于合化。',冲:'地支六冲等对冲关系；命中字面不等于生活变化。',刑:'特定地支之间的相刑关系，属于传统符号分类。',害:'特定地支之间的六害关系，属于传统符号分类。',空亡:'按旬空规则查得的地支标签；不是失去某个人或某件事。'
 };
 const starData={
  天乙贵人:['传统查表得到的辅助神煞，常作支持与求助的取象。','愿意开口求助','若现实中有愿意协作的人，可以核对沟通与帮助如何发生。'],文昌贵人:['传统查表得到的学习、表达类辅助神煞。','记录学习反馈','若已有学习计划和练习作品，可以观察反馈是否清楚。'],驿马:['传统查表得到的迁动类辅助神煞。','核对出行安排','若已有出行或调动计划，可以核对准备与实际安排。'],'桃花（咸池）':['传统查表得到的交往与审美类辅助神煞。','观察交往方式','若近期有社交场景，可以观察自己的表达与边界。'],华盖:['传统查表得到的独处、研究或审美类辅助神煞。','留点独处时间','若正在独立学习或创作，可以核对时间与反馈是否充足。'],羊刃:['帝旺等规则下取得的传统辅助标签，具体查法以本页规则为准。','先看行动边界','若任务竞争较多，可以核对分工与承受范围。'],禄神:['按日干临官位置等规则查得的传统辅助标签。','看清现有基础','若已有稳定任务，可以核对资源与职责怎样衔接。'],天德贵人:['由月令等规则查得的传统辅助神煞。','把支持说清楚','若有人提供支持，可以确认帮助的具体范围。'],月德贵人:['由月令等规则查得的传统辅助神煞。','沟通具体需要','若需要合作，可以先说明自己的具体需求。'],太极贵人:['传统查表得到的思考与探索类辅助神煞。','给问题找证据','若正在研究一个问题，可以比较资料与检验方法。'],金舆:['传统查表得到的生活资源类辅助神煞。','核对生活安排','若正在安排生活事项，可以记录真实预算和需求。'],将星:['传统查表得到的组织与责任类辅助神煞。','明确谁来负责','若正在协调一项任务，可以核对职责和沟通顺序。'],学堂:['传统查表得到的学习类辅助神煞。','留下一份练习','若已有学习机会，可以用作品检查理解。'],词馆:['传统查表得到的文书与表达类辅助神煞。','表达前先核实','若正在写作或沟通，可以核对事实和读者需求。'],天罗地网:['传统查表得到的限制类辅助标签，不代表灾祸。','把限制列出来','若现实任务存在限制，可以逐项分清可调整与不可调整的部分。'],孤辰寡宿:['传统查表得到的独处类辅助标签，不代表婚姻结局。','说清相处节奏','若现实中需要更多独处时间，可以与相关人商量相处节奏。'],亡神劫煞:['传统查表得到的辅助标签，不代表事故、损失或死亡。','核对当前安排','若任务较多，可以核对记录、分工和实际限制。']
 };
 Object.assign(starData,{
  国印贵人:['按本页规则查得的职责与文书类辅助神煞。','把职责写清楚','若现实中涉及手续或协作，可以核对文件、职责和确认人。'],
  德秀贵人:['按本页规则查得的学习与修养类辅助神煞。','核对学习反馈','若已有学习或表达记录，可以比较练习前后的具体反馈。'],
  红鸾:['按本页规则查得的关系联结类辅助神煞，不代表恋爱或婚姻结果。','谈清相处需要','若现实中有关系沟通，可以核对双方的意愿和相处安排。'],
  红艳:['按本页规则查得的表达与交往类辅助神煞，不代表关系评价。','说清交往边界','若正在参加社交活动，可以核对表达方式和彼此边界。'],
  元辰:['按本页规则查得的相处类辅助标签，不能单独评判他人。','核对相处误会','若现实沟通出现误会，可以用具体对话核对双方理解。'],
  阴差阳错:['按本页规则查得的沟通类辅助标签，不代表婚姻结局。','再确认一遍','若安排涉及多人，可以复述时间、责任和彼此的需求。'],
  天喜:['按本页规则查得的沟通与联结类辅助神煞，不预告事件。','交流具体安排','若已有共同活动，可以核对每个人的意愿与准备。']
 });
 starData.桃花=starData['桃花（咸池）'];
 starData.劫煞=['按本页规则查得的边界与调整类辅助标签，不代表损失或事故。','核对任务边界','若现实任务发生调整，可以核对责任与现有安排。'];
 starData.亡神=['按本页规则查得的专注与观察类辅助标签，不代表死亡或灾祸。','把记录核对清楚','若正在处理复杂事项，可以对照记录检查遗漏。'];
 const relations={天干五合:'甲己、乙庚、丙辛、丁壬、戊癸之间的相合关系。',天干相克:'按五行相克规则查得的天干关系。',天干同类并见:'不同柱位的天干具有相同五行。',地支六合:'子丑、寅亥、卯戌、辰酉、巳申、午未之间的相合关系。',地支六冲:'子午、丑未、寅申、卯酉、辰戌、巳亥之间的对冲关系。',地支三合:'申子辰、寅午戌、巳酉丑、亥卯未组成的传统三合组。',地支三会:'寅卯辰、巳午未、申酉戌、亥子丑组成的季节三会组。',地支半合:'三合组仅出现部分地支的辅助关系；不能按三合齐全处理。',地支相刑:'子卯、寅巳申、丑未戌及部分同支自刑的传统关系。',地支六害:'子未、丑午、寅巳、卯辰、申亥、酉戌之间的六害关系。',地支相破:'特定地支之间的传统相破关系。',伏吟:terms.伏吟,反吟:terms.反吟,天克地冲:'两柱同时出现天干相克和地支相冲的关系。',天合地合:'两柱同时出现天干相合和地支相合的关系。',同柱干支生扶:'同一柱的天干与地支本气按五行呈相生或同类关系。',同柱干支相克:'同一柱的天干与地支本气按五行呈相克关系。',合而不化:'查得合的字面关系，但尚未满足合化条件。',合化成立:'在某一传统取法下，合的关系满足明确的化气条件。',冲而发动:'传统解释中把对冲作为结构变化的核对线索。',冲开库气:'传统解释中对特定库支逢冲的讨论；逢冲不能自动证明开库。',空亡:terms.空亡,墓库被引动:'阶段干支与辰戌丑未等库支相遇的核对线索。',岁运并临:'所选大运与流年干支相同。'};
 const stemElements={甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'};
 const hidden={子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','庚','戊'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
 const seasons={寅:'春季起始',卯:'春季',辰:'春末',巳:'夏季起始',午:'夏季',未:'夏末',申:'秋季起始',酉:'秋季',戌:'秋末',亥:'冬季起始',子:'冬季',丑:'冬末'};
 const statusDefinitions={'得月令':'本页检出的十神与月支本气十神相同。','失月令':'本页检出的十神与月支本气十神不同。','透干有根':'相关十神同时见于天干与地支藏干。','透干无根':'相关十神见于天干，未检出对应的地支藏干线索。','只藏不透':'相关十神见于藏干，未出现在其他柱位天干。','藏于本气':'相关十神位于藏干表第一项。','藏于中气':'相关十神位于藏干表第二项。','藏于余气':'相关十神位于藏干表第三项。','原局独现':'相关十神只检出一个位置。','原局多现':'相关十神在原局检出多个位置。','天干重复':'同一十神在多个天干位置出现。','地支重复':'同一十神在多个地支藏干位置出现。','岁运新出现':'当前阶段出现的十神在出生结构中未检出。','岁运重复原局':'当前阶段出现的十神在出生结构中也存在。','被合':'相关位置参与本页所查的干支合关系。','被冲':'相关地支参与本页所查的六冲关系。','受生扶':'加权五行模型中检出同类或相生来源。','受克制':'加权五行模型中检出克制来源。','生扶过度':'加权模型达到本页生扶集中阈值，阈值不代表现实状态。','克制过度':'加权模型达到本页克制集中阈值，阈值不代表现实状态。','有通关':'在当前五行计数中检出相克两方之间的相生媒介。','无通关':'在当前五行计数中未检出所需的相生媒介。'};
 const patternDefinitions={
  月劫格:'以月令劫财为取格起点的传统分类；本页另核对透干与其他结构条件。',阳刃格:'以日干和月令的阳刃关系为取格起点；须依本页列明的查法核对。',
  曲直格:'以木类气势集中为核心的传统专旺格名；有木不等于满足专旺条件。',炎上格:'以火类气势集中为核心的传统专旺格名；有火不等于满足专旺条件。',从革格:'以金类气势集中为核心的传统专旺格名；有金不等于满足专旺条件。',润下格:'以水类气势集中为核心的传统专旺格名；有水不等于满足专旺条件。',稼穑格:'以土类气势集中为核心的传统专旺格名；有土不等于满足专旺条件。',
  杀印相生:'七杀生印、印生扶日干的传统相生链条；须核对每一环是否有实际位置线索。',食神制杀:'食神与七杀形成相制关系的传统组合；同见两者不等于制杀条件已成立。',伤官配印:'伤官与印星之间形成制约和支持关系的传统组合；位置与配合条件须分别核对。',官印相生:'官星生印、印生扶日干的传统相生链条；同见官印不等于配合完成。',食伤生财:'食伤五行生财星五行的传统关系；不能等同于作品已转化为收入。',伤官生财:'伤官五行生财星五行的传统关系；能否接续要看位置和其他支持。',财生官:'财星五行生官星五行的传统关系；不能直接解释成财富或职位变化。',官杀混杂:'正官与七杀同时出现的传统结构名称；还需区分它们的位置与制化。',伤官见官:'伤官与正官同时出现的传统组合名称；须核对相克关系和其他支持。',枭神夺食:'偏印与食神相遇且涉及相克的传统结构名称；是否构成该取法不能仅凭同见。',比劫夺财:'比劫与财星相遇且涉及相克的传统结构名称；不能等同于现实损失。',羊刃驾杀:'羊刃与七杀共同参与制衡的传统组合；须先核对羊刃查法及七杀位置。',财多身弱:'传统分析中财星较集中、日干支持较少的一类结构描述；不是收入或体力测量。',身杀两停:'传统分析中日干支持与七杀制约较有接应的一类结构描述；不代表现实承受能力相等。',从财格:'以财星方向作顺势分析的特殊取格；须严格核对日干支持与逆势干扰。',从杀格:'以官杀方向作顺势分析的特殊取格；须严格核对日干支持与逆势干扰。',从儿格:'以食伤方向作顺势分析的特殊取格；须严格核对印比支持与逆势干扰。',化气格:'日干参与天干五合，并满足额外化气条件的特殊取格；五合不等于化气。',调候优先结构:'采用寒暖燥湿分析作为优先阅读入口的传统结构；节令取象不是体质判断。',通关结构:'在两类相克五行之间检出相生媒介的传统结构；有媒介不等于现实矛盾已解决。'
 };
 const lifeData={
  事业方向:['已有工作任务或正在比较岗位','列出任务、交付标准与可选择的方向。','哪一项选择已经有具体资料？'],岗位职责:['已经接到明确任务','把目标、确认人和交付时间写在同一张清单上。','谁来确认这项任务已经完成？'],管理与领导:['正在协调多人的工作','分别确认每个人负责哪一步，哪些决定需要共同讨论。','大家是否知道谁负责最后确认？'],团队协作:['正在与他人共同做事','比较各自的投入与分工，找出重复或缺口。','哪项工作目前由两个人重复负责？'],创业与项目:['已经准备启动一个项目','把目标、现有资源和还缺的条件分别列出来。','哪个条件必须在启动前核实？'],学习与考试:['已有学习计划或具体课程','保留一份练习，用实际反馈检查理解。','哪一类题目或作品仍需要反馈？'],研究与深造:['已有一个可研究的问题','记录证据来源，并列出能推翻当前想法的反例。','哪份资料可以验证这个问题？'],创作与表达:['已有作品或想表达的主题','先做一个能让别人实际看到的小样，再收集反馈。','读者或使用者最需要哪一部分？'],固定收入与经营:['已有收支记录或经营事项','把收入、成本和维护投入对应到具体事项。','哪笔投入的用途还没有说清？'],机会资源与副业:['正在核实一个新机会','记录消息来源、条件和成本，再核对现有安排能否衔接。','哪条条件目前只有口头消息？'],投资交易与风险:['已有真实财务资料','把真实资料与传统符号分开记录；重要决定应依靠相应专业判断。','哪条信息来自真实记录，哪条只是推测？'],合同规则与权责:['正在核对约定或文件','逐条确认责任与疑问；专业结论须依据文件和相应专业判断。','哪一条约定需要向相关人确认？'],恋爱:['双方已有交往与沟通','分别确认意愿、相处节奏与边界。','哪些需要已经向对方说清？'],婚姻与长期关系:['双方正在讨论共同安排','把共同目标、分工与各自的需要放在一起讨论。','哪件长期安排还没有达成共识？'],父母与早年家庭:['有可核对的家庭记录或对话','先说明发生过的事，再区分自己的感受与他人的想法。','哪条回忆可以与记录或当事人核对？'],兄弟姐妹与同辈:['正在处理同辈之间的共同事项','说明能承担的部分和需要商量的部分。','大家的分工是否说清楚了？'],子女与晚辈:['已有实际照护或教育安排','核对对方的需要、现有计划和真实反馈。','这项安排是否考虑了对方的意愿？'],朋友与社交:['已有一次具体交往场景','回看彼此说过什么、哪些帮助已明确答应。','哪项承诺需要再确认范围？'],迁移出行与环境变化:['已有明确出行或迁移计划','核对时间、地点与准备事项。','哪项准备还有实际限制？'],住房与生活安置:['正在比较生活安排','记录真实需求与文件资料，重要判断依据实际条件。','哪项生活需求目前还没有确定？'],日常节奏与精力分配:['有近期任务与时间记录','比较计划与实际用时，找出可以调整的一步。','哪件事实际花的时间比计划多？'],情绪与压力反应:['有可描述的近期体验','记录具体场景与实际负担；需要专业帮助时依据现实情况判断。','什么场景让负担增加，什么支持能用上？'],名誉评价与公众形象:['已经收到具体评价或反馈','区分可核实的事实、他人的意见与自己的回应。','这条反馈有哪些事实可以核对？'],长期目标与晚年安排:['已有长期计划和现实资料','把目标、现有条件与待补充资料分开列出。','哪项计划需要更新真实资料？']
 };
 const forbidden=/(?:命中注定|命定|注定(?:会|要|是|大富|晚婚|离婚)|必引爆|彻底终结|天生(?:如此|倾向|适合|就是)|你天生|你骨子里|无法改变|江洋大盗|盗泄|克夫|克妻|横死|绝症|癌症|牢狱之灾|身败名裂|天选贵人|命中自带|人生高峰|福泽深长)/;
 const eventClaim=/(?:升职|晋升|发财|暴富|破产|离婚|婚变|死亡|入狱|官司|疾病|诉讼|失业|被辞退|被开除)/;
 const denial=/(?:不能|不等于|不代表|不可|不应|不由|未验证|无法|没有证据|不是|不得|不预测|不推定)[^。；！？]{0,55}$/;
 const conditional=/(?:若|如果|当[^。！？；]{1,90}时|在[^。！？；]{1,90}条件下|只有[^。！？；]{1,90}才)/;
 function isSafeText(value){
  const text=String(value??'');if(!text)return true;
  if(forbidden.test(text)||/\d+(?:\.\d+)?\s*%[^。；！？]{0,25}(?:的人|命中|概率|胜率|成功率)/.test(text))return false;
  return text.split(/[。！？；\n]+/).every(sentence=>{
   const event=eventClaim.exec(sentence);
   if(event&&/(?:你|您|将会|意味着|导致|引起|带来|注定|预示|必然|有望|预告|发生概率)/.test(sentence)&&!denial.test(sentence.slice(0,event.index)))return false;
   const personal=/(?:你|您)(?:很|是|有|最(?:擅长|适合|缺少)|会|总是|通常|容易|其实|骨子|身上|内心|天生|擅长|适合|不太擅长|本能|注定|必定|必须)|(?:你的|您的)[^，。；！？]{0,30}(?:能力|性格|人生|仕途|命运|财运|伴侣|健康|婚姻)/.exec(sentence);
   if(personal&&!conditional.test(sentence)&&!denial.test(sentence.slice(0,personal.index)))return false;
   const absolute=/(?:必然|必定|一定会|保证|百分之百)/.exec(sentence);
   return !absolute||denial.test(sentence.slice(0,absolute.index))||/(?:不把|不以|不作)[^。；！？]{0,55}$/.test(sentence.slice(0,absolute.index));
  });
 }
 function guardText(value,fallback=''){
  const text=String(value??'');return isSafeText(text)?text:String(fallback);
 }
 function conditionalReading(name,context={}){
  const entry=tenGods[name];if(!entry)return null;
  const positions=Array.isArray(context.positions)?context.positions:[];
  return {version,definition:entry.definition,situation:positions.length?`${name}见于${positions.join('、')}。这说明符号位置；现实表现还没有核实。`:`出生四柱中未检出${name}。未出现不表示缺少某种能力；若阶段新增，须另核对承接条件。`,conditions:entry.conditions,metaphor:entry.metaphor,tag:entry.tag,question:entry.question,author,disclaimer};
 }
 function tenGodEntry(name){
  const d=tenGods[name];if(!d)return null;
  const a=`${d.conditions[0].when}，${d.conditions[0].text}`,b=`${d.conditions[1].when}，${d.conditions[1].text}`;
  return {shortTitle:d.tag.label,plainDefinition:d.definition,directConclusion:d.theme+'是这条传统关系的观察主题，是否对应你的经历需要核对。',innerDrive:d.metaphor,outerBehavior:a,wellUsed:a,misused:b,overactive:b,weakOrAbsent:`原局未见${name}只说明符号位置，不表示缺少${d.theme}相关能力。`,work:a,learning:a,wealth:`若正在安排资源，可以核对记录与实际成本。${b}`,relationship:`若正在与他人协作，可以先说清需要和边界。${a}`,family:`若涉及家庭共同安排，可以核对分工和沟通。${b}`,emotion:`若任务让你感到吃力，可以记录实际负担，确认可调整的步骤。`,action:d.question,checkQuestions:d.question,notApplicable:`若位置、取法或现实经历不符合，应撤回这一解释，不等待它在未来应验。`,reading:conditionalReading(name)};
 }
 function moduleDefinition(module,key,source={}){
  const parts=key.split('|');
  if(module==='tenGods')return tenGods[key]?.definition||`${key}是本页的十神关系标签。`;
  if(module==='glossary')return tenGods[key]?.definition||terms[key]||`${key}是传统分析术语，请核对采用的取法。`;
  if(module==='shenSha')return starData[key]?.[0]||`${key}是按本页规则查得的辅助神煞标签；它不能单独推定现实事件。`;
  if(module==='stemBranchRelations')return relations[key]||`${key}是传统干支关系，须核对具体字与成立条件。`;
  if(module==='statusModifiers')return statusDefinitions[key]||`${key}用于描述本页检出的符号状态。`;
  if(module==='tenGodPairs')return `${parts[0]}与${parts[1]}同时出现的组合索引。${tenGods[parts[0]]?.definition||''}${parts[0]!==parts[1]?tenGods[parts[1]]?.definition||'':''}`;
  if(module==='dayMasters')return `${key}是${'甲丙戊庚壬'.includes(key)?'阳':'阴'}${stemElements[key]||''}日干，用作十神关系的参照。`;
  if(module==='monthCommands')return `${key}月对应${seasons[key]||'这一节气月'}，藏干次序为${(hidden[key]||[]).join('、')}。`;
  if(module==='dayMasterMonthPairs')return `${parts[0]}日干与${parts[1]}月令的组合。日干属${stemElements[parts[0]]||''}，月令对应${seasons[parts[1]]||'该节气月'}。`;
  if(module==='elementStates')return `${key}是本页加权五行模型的相对占比标签，描述结构比例。`;
  if(module==='elementFlows')return `${key}描述五行${key.includes('生')?'相生':'相克'}关系；相生与相克都不是现实事件。`;
  if(module==='patterns'){if(patternDefinitions[key])return patternDefinitions[key];const godName=key.replace(/格$/,'');if(tenGods[godName])return `本页以${godName}为月令取格起点的候选格名。${tenGods[godName].definition}是否成格还须核对透藏与制化条件。`;const def=guardText(source.plainDefinition);return def&&!/(?:你|性格|擅长|容易)/.test(def)?def:`${key}是传统取格的结构名称，需要分别核对月令、透藏与制化条件。`;}
  if(module==='timeScales')return `${key}是${{大运:'十年尺度',流年:'年度尺度',流月:'节气月尺度',流日:'日尺度',流时:'时辰尺度'}[key]||'阶段'}的干支观察索引。`;
  if(module==='periodGods')return `${key}在阶段干支中出现时，仍按它与日干的五行及阴阳关系理解。${tenGods[key]?.definition||''}`;
  if(module==='placement'){const [name,position]=key.split('|');return `${name}在${position}的落位解读。${tenGods[name]?.definition||''}位置描述符号，不能直接对应家庭人物或生活结果。`;}
  if(module==='period'){const [name,scale]=key.split('|');return `${scale}干支中的${name}关系。${tenGods[name]?.definition||''}阶段新增或重复的关系，均须放回出生结构核对。`;}
  if(module==='climatePatterns')return `${key}用于对照节令与环境资料。出生地气象不改写四柱，也不能证明身体或性格。`;
  if(module==='lifeTopics')return `${key}是你选择的现实问题；本页只提供与十神位置有关的核对入口。`;
  if(module==='eventTemplates')return `${key}是待核实的现实事件名称；原局与流年线索不能证明它已经发生。`;
  if(module==='hiddenStemBranches')return `${key}支按本页藏干表含${(hidden[key]||[]).join('、')}，依次为本气及中余气。`;
  if(module==='exposureStates')return `${key}描述藏干与天干、岁运位置的关系，不能直接当作现实资源。`;
  if(module==='evidenceLevels')return {L0:'L0：可复算的命盘位置和关系。',L1:'L1：一条符号线索，只能提出核对问题。',L2:'L2：多条不同符号线索，可比较观察主题。',L3:'L3：原局与所选阶段同时出现相关线索，仍未验证现实事件。',L4:'L4：需要用户核实的现实资料；本页不会自动达到。'}[key]||key;
  return `${key}是本页的传统内容索引；采用定义、实际线索与条件分支阅读。`;
 }
 function fallbackSchema(module,key,source={}){
  const definition=moduleDefinition(module,key,source),d=tenGods[key.split('|')[0]],topic=d?.theme||key;
  const schema={version,definition,situation:`先核对${key}的实际位置、取法与资料；目录检索不表示你的命盘已经符合。`,conditions:[{when:`若${topic}相关的符号条件与现实资料都已核实`,text:d?.conditions[0].text||`可以把${key}作为讨论入口，比较已有安排与实际反馈。`},{when:`若${topic}缺少成立条件，或现实经历与解释相反`,text:d?.conditions[1].text||`应降低${key}的解释优先级，记录缺失资料或撤回这项解释。`}],tag:d?.tag||{label:'先核对条件',explanation:`${key}的阅读入口，不是人生评级。`},metaphor:d?.metaphor||'',question:d?.question||`关于${key}，哪条条件已经有真实资料，哪条仍然缺少？`,author,disclaimer};
  const set=(a,x,b,y,question)=>{schema.conditions=[{when:a,text:x},{when:b,text:y}];if(question)schema.question=question;};
  if(module==='dayMasters')set(`若原局另见${key}或${stemElements[key]}类藏干`,'可记录日干得到支持的位置，再与月令和制化关系一起核对。',`若原局未检出这些同字或同类支持`,'继续查生扶、位置与其他关系；符号支持较少不等于缺少现实支持。',`${key}日干在哪些地支找到同字或同类？`);
  if(module==='monthCommands')set(`若${key}月本气${hidden[key]?.[0]||''}出现在其他柱位天干`,'按本页取格规则核对本气透干，再看其他藏干是否也透出。',`若${key}月本气未透，或中余气另有透出`,'按显示的候选与规则复核；月份不能直接当作你的性格。',`${key}月的本气、中余气，哪些实际透出？`);
  if(module==='dayMasterMonthPairs'){const [day,month]=key.split('|');set(`若${month}月藏干对${day}日干形成生扶线索`,'把支持的位置列出来，再比较它们在其他柱位是否得到接应。',`若${month}月藏干形成输出、资源或克制线索`,'分别核对各类关系；这些名称都不能直接说明能力、收入或职位。',`${day}日干与${month}月的每个藏干分别是什么十神关系？`);}
  if(module==='elementStates')set(`若${key[0]}达到本页当前标签的公开阈值`,'可说明它在这套模型中的相对份额，不能据此评定体质、能力或吉凶。',`若调整权重或阈值后，${key[0]}的标签改变`,'应将差异记录为模型敏感性，不能把某一个标签当作现实定论。',`${key[0]}的标签来自哪套权重与阈值？`);
  if(module==='elementFlows')set(`若原局同时检出${key[0]}与${key[2]}`,'记录相生或相克的方向，再核对位置与其他五行是否接续。',`若缺少其中一方，或只在所选阶段新增`,'须区分出生结构和阶段关系，不能直接套用完整流转链条。',`${key}的两方分别出现在哪些位置？`);
  if(module==='patterns')set(`若${key}列出的取格条件逐项成立`,'可按这一传统分类理解结构，同时保留本页取法与计算依据。',`若${key}缺少条件，或出现能改变取格的反例`,'应回到已计算的主格与成立状态，降低这个组合的阅读优先级。',`${key}的哪项门槛已检出，哪项仍未核实？`);
  if(module==='tenGodPairs'){const [first,second]=key.split('|');set(`若${first}与${second}的不同位置能够形成所述配合`,'先把两条关系的方向和支持条件写清，再用实际任务或反馈核对。',`若只是同见${first}与${second}，尚未满足配合条件`,'只能记录组合线索，不能把同见写成合作成功、固定性格或具体结果。',`${first}与${second}各出现在哪里，哪条配合条件仍缺少？`);}
  if(module==='statusModifiers')set(`若“${key}”的计算规则与实际位置一致`,'可记录这项符号状态，再核对月令、透藏和其他关系怎样接续。',`若“${key}”的依据只是一个名称，或取法不同`,'先复核具体字、位置及阈值；不能直接把标签写成你的生活状态。',`“${key}”由哪条位置或阈值规则得到？`);
  if(module==='stemBranchRelations')set(`若${key}所需的干支在实际柱位中齐备`,'可记录相遇的字与位置；涉及合化、开库等额外解释时，还须单独核对门槛。',`若${key}缺字、缺少接应，或只有目录名称`,'应保留为查阅条目，不能认定关系完整成立，更不能推定事件。',`${key}涉及哪两个字或哪一组地支？`);
  if(module==='climatePatterns')set(`若资料满足“${key}”的节令或环境分类条件`,'可比较传统取象与环境资料；月令、原局五行和实测气象应分别标明。',`若“${key}”缺少资料，或资料与取象相反`,'应说明数据缺口并保留计算四柱，不从出生地推定性格、身体或财富。',`“${key}”来自月令、原局符号，还是实际气象资料？`);
  if(module==='lifeTopics'&&lifeData[key]){const [carrier,action,question]=lifeData[key];set(`若${carrier}`,action,'若没有对应场景，或实际经历与取象相反',`先保留“${key}”为核对问题；从真实记录开始，不编造经历。`,question);}
  return schema;
 }
 function sanitizeEntry(module,key,source){
  if(module==='tenGods')return tenGodEntry(key)||fallbackSchema(module,key,source);
  if(module==='placements'||module==='periodGods'){
   return Object.fromEntries(Object.entries(source||{}).map(([child,value])=>[child,sanitizeEntry(module==='placements'?'placement':'period',`${key}|${child}`,value)]));
  }
  const entry=source&&typeof source==='object'&&!Array.isArray(source)?source:{},schema=fallbackSchema(module,key,entry),a=`${schema.conditions[0].when}，${schema.conditions[0].text}`,b=`${schema.conditions[1].when}，${schema.conditions[1].text}`;
  const fallbackFor=field=>/definition|Definition|meaning|Meaning|composition|rulingQi|seasonClimate|structure|coreImage|climateCapacity/.test(field)?schema.definition:/risk|adverse|misused|unbalanced|failure|weaken|imbalance|blocked|discount|misconception|boundary|prohibited|notAllowed|notApplicable|counter/.test(field)?b:/action|ask|question|Question|check|Check/.test(field)?schema.question:/wellUsed|favorable|balanced|smooth|strengthen|strengths|usefulWhen/.test(field)?a:/name|label|shortTitle/.test(field)?key:schema.definition+' '+a+' '+b;
  const clean=(value,field)=>{
   if(typeof value==='string'){
    if(['id','grade','name','label'].includes(field))return guardText(value,key);
    if(module==='patterns'&&field==='formationConditions'&&!value)return '';
    const safe=guardText(value),sentences=safe.split(/[。！？；\n]+/).filter(Boolean);
    const definitionField=/definition|Definition|meaning|Meaning|composition|rulingQi|seasonClimate|structure|coreImage|climateCapacity/.test(field);
    const approved=definitionField?sentences.every(sentence=>!/(?:你|您|当事人|伴侣|上司|性格|擅长|适合|通常|容易|必然|财富|健康|身体|天赋|情绪)/.test(sentence)):sentences.every(sentence=>conditional.test(sentence)&&!/(?:你|您)(?:会|总是|通常|容易|其实|骨子|身上|内心|天生|擅长|适合)/.test(sentence));
    return safe&&approved?safe:fallbackFor(field);
   }
   if(Array.isArray(value))return value.map(item=>typeof item==='string'?guardText(item):item).filter(item=>item!==''&&item!==undefined);
   if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([name,item])=>[name,clean(item,name)]));
   return value;
  };
  const out=Object.fromEntries(Object.entries(entry).map(([field,value])=>[field,clean(value,field)]));
  if(module==='glossary')Object.assign(out,{plainMeaning:schema.definition,lifeExample:tenGods[key]?.metaphor||`用一份实际记录核对“${key}”对应的条件，不能从词语反推你的经历。`,misconception:`“${key}”是传统标签，不能单独推出性格、能力或事件。`,alternatives:tenGods[key]?.theme||`${key}相关的结构线索`});
  if(module==='shenSha'){const star=starData[key];Object.assign(out,{plainMeaning:schema.definition,usefulWhen:star?.[2]||a,discountWhen:`若十神、月令和现实记录没有对应线索，应降低这个辅助标签的阅读优先级。`,misconception:`${key}只是一种辅助标签，不能代替实际资料。`,scope:star?.[1]||'辅助核对'});}
  if(module==='hiddenStemBranches')out.stems=hidden[key]||[];
  if(module==='placement'){const [name,position]=key.split('|');Object.assign(out,{scope:`${position}的符号位置，不等于对应人物或生活领域已经发生某事。`,directConclusion:`${name}落在${position}时，先看这一位置的透藏与配合条件。`,wellUsed:a,misused:b,boundary:`若${position}取法不同或现实资料不符合，应调整解释。`});}
  if(module==='period')Object.assign(out,{favorableConditions:a,risk:b});
  if(module==='tone'||module==='languageRules'||module==='shenShaRules')return `${schema.definition} ${a} ${b}`;
  return {...out,reading:schema,author,policyVersion:version};
 }
 // Generate only the accessed fallback entry. Catalogs stay small and remote
 // hydration updates the same original objects underneath these views.
 function moduleView(module,source){
  const cache=new Map();return new Proxy(source||{}, {get(target,key){
   if(typeof key!=='string'||!(key in target))return target[key];const value=target[key];
   if(value?.policyVersion===version||module==='tenGods'&&value?.reading?.version===version)return value;
   if(['placements','periodGods'].includes(module)&&value&&typeof value==='object'){
    if(!cache.has(key)){const children=new Map();cache.set(key,new Proxy(value,{get(entry,child){if(typeof child!=='string'||!(child in entry))return entry[child];if(entry[child]?.policyVersion===version)return entry[child];if(!children.has(child))children.set(child,sanitizeEntry(module==='placements'?'placement':'period',`${key}|${child}`,entry[child]));return children.get(child);}}));}
    return cache.get(key);
   }
   if(!cache.has(key))cache.set(key,sanitizeEntry(module,key,value));return cache.get(key);
  }});
 }
 root.GuanxiangEditorialPolicy=Object.freeze({version,author,disclaimer,tenGods,neutralPrompts,terms,starData,starTags:Object.fromEntries(Object.entries(starData).map(([name,data])=>[name,{label:data[1],explanation:data[0]}])),isSafeText,guardText,conditionalReading,tenGodEntry,sanitizeEntry,fallbackSchema,moduleView});
})(typeof globalThis==='object'?globalThis:window);
