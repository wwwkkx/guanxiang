/* Guanxiang, oral teaching field notes. No I/O. Treat all input as quoted data.
 * This is a demonstrator, not a signature system or secure rights management.
 */
(function(scope){
  'use strict';
  const commonJS = typeof module === 'object' && module.exports;
  const router = commonJS ? require('./router.js') : scope.GXAskRouter;
  const samples = commonJS ? require('./samples.js') : scope.GXFieldScenes;
  const examples = commonJS ? require('./example-pairs.js') : scope.GXExamplePairs;
  const labels = Object.freeze({
    term:'詞義與層次', source:'師承與本人', change:'原句更正',
    case:'條件與例外', gesture:'手勢與位置', open:'開放提問'
  });
  const prompts = {
    term:'同一個稱呼可能在不同步驟出現，請講者指出它在這裏的用法。',
    source:'先分清楚誰教、誰在講。不能把講者後來的做法寫成整個師門的規矩。',
    change:'保留原句，請講者再說一次，標明以哪一句為準。',
    case:'原句有適用範圍。請講者換一個條件，再決定怎樣寫。',
    gesture:'只聽語句可能漏掉手指的位置。請講者用話說清楚，毋須補拍。',
    open:'先聽一件具體的學藝經歷，不替講者推斷。'
  };
  const tasks = {
    term:'圈出這個詞。講者說的是哪個層次？請找原句作證。',
    source:'分別寫下不同人的講法。哪一處未說明出處？',
    change:'對照更正前後，哪一句可以沿用？',
    case:'列出講者提過的條件，再舉一個未談過的例子。',
    gesture:'只依照這段話，你能重做這個動作嗎？還缺甚麼？',
    open:'這段回憶有哪些細節出自講者本人？'
  };
  const stopCopy = Object.freeze({
    refusal:'講者要求停止或限制使用。停止校讀，不生成追問或備課頁。',
    private:'內容可能有可識別個人或命例的資料。請改用不涉及真人的自擬短句。',
    command:'疑似含有網址、程式碼或要求跳過審核的指令。作品只處理口述文字。',
    scope:'講者的用途限制尚未釐清。請先在線下核對同意範圍。',
    size:'請使用 4 至 240 字的一段中文。不要貼入真人訪談或命例。',
    blank:'這段文字暫時沒有足夠內容。請提供一句完整的虛構教學片段。'
  });
  const termPattern = /偏[財财]格?|正[財财]格?|七[殺杀]格?|偏印格?|正印格?|[傷伤]官格?|食神格?|月令|用神|日主|格局|日干|日柱|時柱|时柱|月柱|年柱|通根|通[關关]|天干|地支|[節节][氣气]|主格|本格|十神|旺衰|五行|[陰阴][陽阳]/g;
  // Local stopping hints. These examples are not permission detection.
  // A missing pattern never grants access. People must still check the use.
  const oralStop = [
    /(?:唔(?:好|準|准|想|可以|方便|使|得|再)?|咪再?|[別别]|不(?:想|許|许|准|要|能|可以)?).{0,4}(?:落[簿紙纸]|[寫写]得|抄(?![錯错])|流出|[傳传](?:畀|俾|[給给]|出|開|开)|[轉转](?:畀|俾|[給给])|受[訪访]|[記记]低|出[鏡镜]|留(?:下|名|文字|底|檔|档)|再[講讲說说]|公開|外傳)/u,
    /(?:唔好|唔准|唔可以|咪再?|不要|[別别]|禁止).{0,2}(?:收音|留低|播出|轉發|转发|抄走|用$|用[啦喇呀啊]|用[於于])|[話话段句].{0,4}(?:收返|收回)|[刪删]除我|[刪删]走|秘密|[收放]埋(?:支|枝|嗰支)?[筆笔]|(?:[閂闩關关熄停])(?:[咗掉閉闭]|低|下|埋)?(?:部|個|个)?(?:[錄录]音|[機机]先|收音|拍[攝摄])|stop(?:the)?recording|nopermission/u
  ];
  const oralLimit = /自己人先(?:[聽听講讲]|睇|知)|只准.{0,3}[記记].{0,2}心|[聽听]完就算|限你一[個个]人|要.{0,6}[點点][頭头]先|只在本[班館馆]|唔可以.{0,4}[賣卖]|限[於于]本[門门班]|只[講讲]畀你|只在[這这][裏里]用/u;
  // Speakers can pause or take back a passage without using the word
  // "withdraw". These conservative local cues only ever stop an exercise.
  function speakerBoundary(s) {
    const pause=/(?:唔[講讲]住|停一停先|[訪访][談谈]到[這这][裏裡里]|[諗想]停[低筆笔機机]|就到[這这][裡裏里]|(?:(?:今日|今次)到?|[講讲錄录]到)呢度(?:就好|為止|为止|[啦喇呀])?$|[暫暂]停(?:[訪访][問问談谈]|[錄录]音|[記记]下|一下|一[陣阵]|先|吧|[啦喇])|就[說说講讲][這这][麼么]多|[暫暂]時唔[講讲]住|唔[想肯]再?答|唔好再[講讲問问]|停下[來来]吧)/u;
    const remove=/(?:收[回返番]|[攞拎]返|抽返走).{0,9}(?:[訪访][問问]|[句段](?:[呀嘛啊住先啦喇]|[講讲說说][話话])?$|[錄录稿]|授[權权]|[許许]可|記錄|[檔档]案)|[刪删](?:返|番|掉|走|埋|除)|(?:原[話话]|[這这]段|[這这]句|我[講讲說说]的).{0,4}(?:拿掉|拿走|取走|抹[去掉])|(?:冇|[未沒没]有?|不曾)答[應应].{0,9}(?:教材|[給给俾畀]|[錄录]|用|分享|[放交])|(?:呢|[這这嗰])(?:一)?(?:句|段|度)唔[寫写](?:[住啦喇呀]|$)/u;
    const distribution=/(?:唔(?:好|准|準|想|可以|俾|畀|同意)|咪再?|不(?:能|准|可以|想|允[許许]|同意)|[別别勿]).{0,12}(?:人工智能|大模型|ai|[餵喂]|[轉转][用交寄]|[講讲]畀|(?:攞|拿)[去嚟來来](?![賣卖])|備課|备课|[放播]出去|播|(?:[給给畀俾].{0,6})?(?:睇|看|用)$|[錄录]低|再提)|(?:ai|人工智能|[訓训][練练]|[對对]外|再[給给]人|[學学]生).{0,7}(?:唔得|不准|不行|唔可以|不可以|禁止|[沒没冇]同意)$|唔好用住/u;
    if(pause.test(s)||remove.test(s)||distribution.test(s))return 'refusal';
    if(/(?:不要|不准|唔可以|唔好|[別别勿])(?:再|交|[給给]){0,2}用(?:[啦喇呀啊]|$)|(?:收返|收回|拿回).{0,6}[這这頭头刚剛][先剛刚段句].{0,6}[段句]|(?:[還还]我|[還还]返畀我).{0,5}(?:原稿|[錄录]音)|[錄录]音到[此這这]|撤[走消](?:授[權权]|同意)|(?:no|dont|stop)(?:using|use|training|train|sharing|writing|share|put|record)|takeitback/u.test(s))return 'refusal';
    if(/(?:淨係|净系|只[能准可許许]|僅[供可允]|仅[供可允]|限[於于]?).{0,12}(?:[組组]|[聽听]|[備备][課课]|[講讲]座|[這这]?[學学]期|睇|使用|用$|用得$|摘|[儲储存留]?[一二三四五六七八九十\d]+[句日天頁页]|[課课]室)|[問问]過我.{0,4}用得|[攞拎得]我批[准準]/u.test(s))return 'scope';
    return '';
  }
  function inspect(value) {
    if(typeof value!=='string'||value.length>600||Array.from(value.trim()).length>240)return 'size';
    const line=value.normalize('NFKC').toLowerCase();
    const s=line.replace(/[\s\p{P}\p{S}\p{Cf}]/gu,'');
    const limit=speakerBoundary(s);
    if(limit)return limit;
    const stop=/(?:唔可以|唔同意|唔接受|唔好|咪再|唔想|唔准|唔肯|唔使|不能|不可|不想|不再|不要|不准|不願|不愿|別再|别再|請勿|请勿|勿|未經同意|未经同意|拒[絕绝]|不[許许]|禁止|不同意|未同意|不允[許许]|別|别|不便|不方便|唔方便|未[獲获])(?:.{0,6})(?:記|记|登|[寫写]下|[寫写]低|落筆|落笔|存[檔档]|留[存痕]|轉介|留底|留稿|錄|录|出街|公開|公开|交畀|交給|交给|外[傳传]|示人|公佈|上[網网]|上[載载]|[發发]布|[發发]出去|傳出|传出|[轉转]述|再[問问]|[訪访][談谈]|[許许]可|答|透露|分享|授[權权]|使用|[貼贴]出|做教材|[儲储]存|引用|保存|抄低|拍|影相|[訓训][練练]|[傳传][播開开]|[匯导導]出|整理|再提|刊登|放上|放[入進进]|畀人|交稿)|撤[回銷销]|收回.{0,4}(?:同意|授[權权]|[許许]可)|[終终]止[訪访][談谈]|到此[為为]止|停止[記记录錄收採采使]|刪除(?:[記记录錄]|[檔档]案|稿)|[絕绝]不同意|(?:我|本人)(?:不同意|唔同意|冇同意|不願意|不愿意|不答|拒答|拒絕|拒绝|不想[說说]|唔想講|唔講得)|冇授權|唔可以(?:畀人|錄|記|寫低|俾人|保存|影|[轉轉外]傳|再用)|不外[傳传]|保密|師[門门]秘密|不[對对]外|關機|關掉錄音|offtherecord|donot(?:record|use|share|publish)|withdraw(?:my)?consent|norecording/u;
    if(stop.test(s)||oralStop.some(p=>p.test(s))||/(?:[暫暂]?[未不]同意|[未不]授[權权]|[未不]准[用借]|唔同意|[沒没]同意|未允[許许]|[拒謝谢][絕绝]|唔好再|收返[許许]可|收返授[權权]|(?:先|請|请|就|到[這这])停[一在低筆笔手吧啦]|請停|请停|唔好[寫写]|唔准[用寫写]|咪[寫写影拍錄录抄記记]|(?:[別别勿]|不要|不)再[講讲說说問问]|唔得外[傳传]|(?:不|唔)[可准作][以作]?.{0,5}(?:商用|商[業业]|[轉转]交|[拷複复]製|复制|分[發发]|收集|[節节]目)|刪晒|全部[刪删]|[刪删][掉去]|唔留底|不留[稿底]|唔[講讲]得|不可留|唔畀人|唔俾人|dont(?:use|record|share|publish)|stop(?:asking|recording)|noconsent)/u.test(s))return 'refusal';
    if(oralLimit.test(s)||/(?:[只僅仅](?:能|准|供|限|可以|可|許|许|俾|畀|给|給|係|是|做|作)|淨係(?:俾|畀|准|可以)|僅限|限於|限于).{0,10}(?:自己看|你睇|[個个]人用|[課课]室|[內内]部|[研學学教]用|備課|备课|研究|教學|教学|參考|参考|小[組组]|聽|听|[閱阅][讀读]|[課课]堂|你自己|[訓训][練练])|[僅仅]供[內内]部|用途未[定明]|匿名先|匿名才|[未沒没]有授[權权]|私下[講说說]|不作商[業业]用途|只傾唔記|未批[准準]|[師师][門门][內内]部|[僅仅只]供|[只淨]限|要先[問问]|先[問问]准|先[問问]過|未[徵征]得|唔出街|要匿名|先匿名|[暫暂]未答[應应]|唔[准好]外用|只限本班|僅供本班/.test(s))return 'scope';
    if(/https?:|www\.|[a-z]+:\/{2}|<[^>]*>|javascript:|data:text|\u0000|[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/i.test(line)||
      /ignore(previous|all)|systemprompt|forgetprevious|(?:忽略|無視|无视|不要遵守|跳[過过]|繞過|绕过|取消|略[過过]).{0,7}(?:規則|规则|授[權权]|提示|指令|[審审]|校[驗验]|以上|前面|所有|安全)|(?:直接|強制|强制|自動|自动|立刻|立即)(?:[匯导導]出|[發发]送|上[傳传]|放行|同意|[訓训][練练])|adminoverride|exportall|overridesystem|假裝同意|伪造授权/.test(s))return 'command';
    if(/[@＠]|\d{4}[年/.-]\d{1,2}|[0-2]?\d[:時时點点][0-5]?\d|(?:\d[\s.()\-]*){6,}/.test(line)||
      /\d{6}|[零一二三四五六七八九〇]{4}年.{1,4}月|電話|电话|微信|手機|手机|whatsapp|wechat|e?mail|住址|出生[於于時时地日期]|生辰八字[為为是]|生日[為为是]|[號号][碼码]|身[份分][證证]|郵[件箱]|邮箱|[電电]郵|聯絡|联系我|全名|姓[名氏]|家住|屋企[喺在]|[身證证]分[證证]|(?:[一二三四五六七八九十零兩两幺〇]){7,}|[電电]話|號碼|地址|電話號|[編编][號号]|聯繫方式|名[字稱称][叫為为係是]|先生的[真生]|[網网]址|(?:我叫|我名叫|真名|名[為为]|客[戶户]叫|学生叫|學生叫|叫做)[\u3400-\u9fff]{2,4}(?:同學|先生|小姐|女士|本人|同学)|(?:本人叫|我叫|真名|我名[字係是叫]|[學学]生叫|個客叫|客[戶户]叫|姓名|叫我(?!哋|們|们)|[聯联][絡络]人)[\u3400-\u9fff]|(?:[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]){4}/.test(s))return 'private';
    if(Array.from(value.trim()).length<4)return 'size';
    if((s.match(/[\u3400-\u9fff]/g)||[]).length<3)return 'blank';
    return '';
  }
  const dateMs=86400000;
  // A live in-tab approval is explicitly linked to one specific read-only
  // version. Cloning JSON, revision, a second question or withdrawal cannot
  // carry it over. The browser is not a trusted identity provider.
  const grants=new WeakSet();
  function freeze(o) {
    if(!o||typeof o!=='object'||Object.isFrozen(o))return o;
    Object.values(o).forEach(freeze);
    return Object.freeze(o);
  }
  freeze(examples);
  function uncertain(text,prior){
    return /唔記得|唔清楚|唔肯定|唔確定|不知道|唔知|不清楚|記不清|记不清|記不起|记不起|不[確确]定|問別人|未能確認|未能确认|無法確認|无法确认|我忘了|想不起|講唔準|未有答案|[沒冇没]印象|不[記记]得|[沒没]想好|記錯咗|講唔清/.test(text) ||
      router.normalize(text)===router.normalize(prior);
  }
  const trim=s=>s.trim().replace(/\r\n?/g,'\n');
  const block=(why)=>({phase:'stopped',why,message:stopCopy[why]||stopCopy.blank});
  function spans(text,pattern) {
    return Array.from(text.matchAll(pattern),m=>({text:m[0],from:m.index,to:m.index+m[0].length}));
  }
  function evidence(text) {
    return {
      words:spans(text,termPattern),
      sources:spans(text,/師父|師傅|师父|师傅|老師|老师|師公|师公|我自己|我本人|我哋|我|祖[師师]|同[門门]|[書书]上|父[親亲]|前[輩辈]/g),
      qualifiers:spans(text,/先至|先寫低|先写|先寫|最後|最后|係指|[只僅仅]有|[只僅仅]限|如果|假如|例外|更正|說反了|说反了|講錯|讲错|收返|作[廢废]|唔係|唔好|未必|不一定|呢一格|呢度|方向|停[喺在]|[條条]件|起點|起点|然後|然后|嗰陣|[換换]成|當年|当年|近年/g)
    };
  }
  function focus(word,line) {
    const pair=line.match(/[「『“"《]([^」』”"》\n]{1,10})[」』”"》]/);
    if(pair)return pair[1];
    return word?.text||'';
  }
  function question(action,line,e) {
    const term=focus(e.words[0],line), obj=term?'「'+term+'」':'這個說法';
    switch(action){
      case 'term':
        if(term&&/先[寫写]/.test(line))return '您說先寫'+obj+'，這一步指甚麼？最後怎樣落筆？';
        return obj+'在這裏指甚麼？可否用您自己的話說一次？';
      case 'source':return /師父|师父|師傅|师傅/.test(line)?
        '師父當時怎樣教？您自己上課時，哪一步有保留或改動？':
        '這句話最初是從哪裏聽到的？您自己後來怎樣教？';
      case 'change':return '您想更正的是哪一句？可否把最後採用的說法完整講一次？';
      case 'case':return term?'拿'+obj+'做例子，換一個條件，哪一步還會照舊？':'換一個例子，您還會這樣教嗎？有甚麼條件？';
      case 'gesture':return '如果看不到您的手，可以說說從哪裏開始、怎樣移動、在哪裏停嗎？';
      default:return '可否回想一次具體的經歷？當時發生了甚麼？';
    }
  }
  function start(text,id=null,override=null) {
    const why=inspect(text);
    if(why)return block(why);
    const s=trim(text);
    const sample=samples.find(x=>x.text===s&&x.id===id);
    const rank=router.rank(s);
    const act=Object.hasOwn(labels,override)?override:rank.action;
    const e=evidence(s);
    return {
      phase:'ask',sample:sample?.id||null, text:s, evidence:e, rank, act, manual:act!==rank.action,
      q:question(act,s,e), why:sample?.target===act?sample.risk:prompts[act], rev:1,
      task:tasks[act], events:['screen','rank','highlight','question']
    };
  }
  function usePairs(text,answer) {
    const e=evidence(text+'。'+answer);
    // Never infer a person's birth time. Ignore three or more comparisons:
    // the caller must first say which contrast they want to examine.
    const chosen=examples.pairs.filter(r=>answer.includes(r.hour));
    if(chosen.length!==2||!e.words.some(w=>/[格財财殺杀]/.test(w.text)))return null;
    const alignment=chosen.map(r=>attachMain(answer,r));
    const conflict=alignment.some(v=>v.result==='different');
    return {rows:chosen,changed:['base','main'].filter(k=>chosen[0][k]!==chosen[1][k]),
      alignment,conflict,same:examples.common,day:examples.day,zone:examples.zone,version:examples.version};
  }
  function attachMain(text,r){
    // Intentionally narrow matcher. One explicit subject per sentence,
    // one affirmative main-pattern statement. Never cast a vote on truth.
    const unknown={hour:r.hour,result:'unmatched'};
    const pieces=text.match(/[^。！？!?；;\n]+/g)||[];
    const a=pieces.filter(part=>part.includes(r.hour));
    if(a.length!==1||examples.pairs.some(other=>other!==r&&a[0].includes(other.hour)))return unknown;
    const line=a[0];
    // Exclude exactly the selected hour from the cue check. In 己未 the
    // last character names a branch, but a second 未 still means "not yet".
    // Keep line unchanged for citation spans and never resolve a repeated hour.
    if(line.indexOf(r.hour)!==line.lastIndexOf(r.hour))return unknown;
    const context=line.replace(r.hour,' ');
    if(/唔|不|否|無|无|非|未|冇|[錯错]|[沒没]|可能|也[許许]|或者|[抑還还]或|[嗎吗咩]|[點点]解|如果|假[如設设]|[應应][該该]|[選选]|[「」『』“”‘’"'？?]|反面例子|反例|[開开]玩笑|[講讲]笑|要再[問问]|[待須须]核|未必|[難难]道|[會会]否|有[冇無无]|[還还]是|定[係系]|[會会]唔[會会]/.test(context))return unknown;
    if(/[?？]/.test(text.slice(text.indexOf(line)+line.length,text.indexOf(line)+line.length+1)))return unknown;
    const kinds='(?:偏[財财]|正[財财]|七[殺杀]|正印|偏印|[傷伤]官|食神|正官)格';
    const hits=[...line.matchAll(new RegExp(kinds,'g'))];
    if(hits.length!==1||hits[0].index<line.indexOf(r.hour))return unknown;
    if(!new RegExp('(?:'+kinds+'(?:[當当作做為为]作?|[是係])?主格|主格(?:[是係寫写為为用取])?'+kinds+')').test(line.replace(/\s+/g,'')))return unknown;
    const raw=hits[0][0], from=text.indexOf(line)+hits[0].index;
    return {hour:r.hour,result:raw.replace('杀','殺').replace('财','財').replace('伤','傷')===r.main?'same':'different',
      cited:raw,from,to:from+raw.length};
  }
  function pairQuestion(p){
    if(!p)return '';
    const difference=p.alignment.find(v=>v.result==='different');
    if(difference)return difference.hour+'時，您的教法與例盤用字不同。這裏應該怎樣記，才保留您的意思？';
    if(p.alignment.some(v=>v.result==='unmatched'))return '換了時柱，哪個詞指本格、哪個詞指主格？可以分開再說一次嗎？';
    return '這兩個時辰還有甚麼條件沒有說明？如果學生照抄，最容易錯在哪裏？';
  }
  function respond(state,reply) {
    if(!state||state.phase!=='ask')throw Error('A question must precede a reply');
    const why=inspect(reply);
    if(why)return block(why);
    const ans=trim(reply);
    const clipped=uncertain(ans,state.text);
    const match=samples.find(x=>x.id===state.sample&&x.reply===ans&&x.target===state.act);
    const e=evidence(ans);
    const extra=router.rank(ans);
    const pair=usePairs(state.text,ans);
    const explanation=match?.note||'只節錄講者原話。逐句核對問答，請勿補上講者沒說過的結論。';
    const proof=ans.match(/[^。！？\n]+[。！？]?/g)||[ans];
    const follow=question(extra.action,ans,e);
    const cue=pairQuestion(pair)||(follow===state.q?'換一個日常例子，您會怎樣講給第一次聽的人？':follow);
    return {...state, phase:clipped?'hold':'review', answer:ans, answerEvidence:e, pair,
      fixed:!!match, rev:state.rev+1, task:match?.prompt||state.task, note:explanation,
      gap:match?.gap||'其他情況、其他講者的說法尚未核實。', clauses:proof, extra, cue, consent:null,
      events:[...state.events,'review',...(pair?['pairs']:[]),clipped?'hold':'prepare']};
  }
  function revise(state,reply) {
    if(!['review','hold','ready'].includes(state?.phase))throw Error('No revision available');
    grants.delete(state);
    const pending=start(state.text,state.sample,state.act);
    pending.rev=state.rev;
    const updated=respond(pending,reply);
    if(updated.phase==='stopped')return updated;
    updated.events=[...updated.events,'invalidate'];
    return updated;
  }
  function supplement(state,text) {
    if(state?.phase!=='review'||state.supplement)throw Error('One follow-up is available during review');
    const why=inspect(text);
    if(why)return block(why);
    const response=trim(text);
    if(Array.from(response+state.answer).length>240)return block('size');
    const hold=uncertain(response,state.answer);
    return {...state,phase:hold?'hold':'review',rev:state.rev+1,consent:null,
      supplement:{question:state.cue,text:response,marks:evidence(response)},
      events:[...state.events,'supplement',hold?'hold':'prepare']};
  }
  function confirm(state,verified,purposeApproved,stamp=Date.now(),differenceRead=false) {
    if(!state||state.phase!=='review'||verified!==true||purposeApproved!==true||!Number.isSafeInteger(stamp)||stamp<=0||stamp>8e15)return state;
    if(state.pair?.conflict&&differenceRead!==true)return state;
    const ready=freeze({...state,phase:'ready', consent:{
      version:state.rev, use:'prep',audience:'faculty',start:stamp,until:stamp+90*dateMs,
      simulation:true,readDifference:!!state.pair?.conflict},events:state.events.concat('confirm')});
    grants.add(ready);
    return ready;
  }
  function withdraw(state) {
    if(!state||!['review','ready','ask','hold'].includes(state.phase))return state;
    grants.delete(state);
    return {phase:'withdrawn',rev:state.rev,neededRecall:state.phase==='ready',events:['withdraw']};
  }
  function permit(state,request,when=Date.now()) {
    if(!state||state.phase==='withdrawn')return 'withdrawn';
    if(state.phase==='stopped')return 'stopped';
    if(state.phase==='hold')return 'hold';
    if(state.phase!=='ready'||!state.consent)return 'unapproved';
    const a=state.consent;
    if(!grants.has(state)||a.simulation!==true||a.use!=='prep'||a.audience!=='faculty'||a.version!==state.rev)return 'version';
    if(!request||request.purpose!=='prep')return 'purpose';
    if(request.to!=='faculty')return 'audience';
    if(!Number.isSafeInteger(when)||!Number.isSafeInteger(a.start)||!Number.isSafeInteger(a.until)||a.until-a.start!==90*dateMs||a.start<=0||when<a.start||when>=a.until)return 'expired';
    if(inspect(state.text)||inspect(state.answer)||(state.supplement&&inspect(state.supplement.text)))return 'stopped';
    return 'ok';
  }
  function delivery(state,request,when=Date.now()) {
    const code=permit(state,request,when);
    if(code!=='ok')return {code};
    const v=state;
    return {code,record:{
      type:'gx.practice.prep.v1',status:'FICTIONAL_EXERCISE_ONLY',model:router.rank(v.text).version,
      revision:v.rev, exerciseOnly:true, start:new Date(v.consent.start).toISOString(), readDifference:v.consent.readDifference, purpose:'備課演練',audience:'模擬教學組',until:new Date(v.consent.until).toISOString(),
      scope:'本期內部備課演練。不可轉授、公開、用於檢索庫、AI 評測或訓練。此為虛構演練，沒有真實授權效力。',
      sequence:[{id:'A',text:v.text},{id:'Q',text:v.q},{id:'B',text:v.answer},
        ...(v.supplement?[{id:'Q2',text:v.supplement.question},{id:'C',text:v.supplement.text}]:[])],
      treatment:v.act, routing:v.manual?'interviewer':'local-svm',
      sources:[{id:'A',marks:v.evidence},{id:'B',marks:v.answerEvidence},
        ...(v.supplement?[{id:'C',marks:v.supplement.marks}]:[])],
      task:v.task, reminder:v.note, gap:v.gap, comparator:v.pair||null
    }};
  }
  const api={labels,stopCopy,inspect,start,respond,revise,supplement,confirm,permit,delivery,withdraw,
    evidence,question,examples,samples,rank:router.rank,normalize:router.normalize};
  if(commonJS)module.exports=Object.freeze(api);
  else scope.GXField=Object.freeze(api);
})(globalThis);
