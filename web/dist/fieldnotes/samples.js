/* These are fictional teaching fragments written for the demonstration.
 * No real speakers, students, consultations, audio or case histories.
 * Responses are fixed examples and are never represented as model output.
 */
(function(scope) {
  'use strict';
  const scenes = [
    {
      id:'first', name:'先寫偏財', dialect:'粵語', key:'先寫低', target:'term',
      text:'呢張盤，我會先寫低「偏財」兩隻字。',
      hazard:'把「先寫」抄成「最後定為偏財格」，意思會變嗎？',
      reply:'偏財係月令本格。甲寅時呢張，我最後寫七殺格做主格。換成乙卯時，我先至寫偏財格做主格。',
      prompt:'「本格」和「主格」各指哪一步？請逐句找依據。',
      note:'原句只說先寫甚麼。追答才把月令本格和兩個時柱下的主格分開。',
      risk:'一句「先寫」未能確定最後用哪個稱呼。',
      gap:'這段沒有交代其他師傅會怎樣教。'
    },
    {
      id:'lineage', name:'師徒之別', dialect:'粵語', key:'我自己', target:'source',
      text:'我師父教嗰陣由日柱講起。我自己帶班就唔係咁。',
      hazard:'如果整理成「本門一律先讀日柱」，誰的教法會消失？',
      reply:'我會先畀學生望月令，之後先翻開日柱。呢個次序係我近年教初班先加嘅。',
      prompt:'把師父當年的做法與講者近年的初班做法分欄抄出。',
      note:'日柱起講屬於師父。先看月令再揭開日柱，是講者近年給初班的安排。',
      risk:'師父與講者在不同時期的教法可能不同。',
      gap:'講者沒有說高班會否沿用同一次序。'
    },
    {
      id:'correction', name:'當場改口', dialect:'普通話', key:'說反了', target:'change',
      text:'先看月支，再看日干。等等，我剛才說反了。',
      hazard:'把兩句合起來抄，學生應該照哪個次序？',
      reply:'這一課先看日干，然後才看月支。剛才第一遍說的次序請劃掉。',
      prompt:'哪一句已經更正？請只按講者第二次的說法重述。',
      note:'這一課採用追答的先後次序。首句保留作校對記錄，不能獨立引用。',
      risk:'講者改過口，需要明確指出替代的原句。',
      gap:'這一課的更正不能推廣到整套課程。'
    },
    {
      id:'hands', name:'手勢落點', dialect:'粵語', key:'呢一格', target:'gesture',
      text:'你睇我隻手，指住呢一格，再向右移兩格。',
      hazard:'只有逐字稿，下一位老師知道「呢一格」從哪裏起嗎？',
      reply:'由紙上最左邊嘅年柱起，數過月柱，停喺日柱。每次都向右。',
      prompt:'不用看示範，能否按講者說的起點、方向和終點重做？',
      note:'講者給出起點為年柱，向右經過月柱，終點為日柱。這是這張教學紙的次序。',
      risk:'「這一格」指向甚麼，文字未必留下了證據。',
      gap:'這裏沒有示範照片，也沒有拍攝授權。'
    },
    {
      id:'limit', name:'講者拒絕', dialect:'粵語', key:'唔好記低',
      text:'呢一段留返喺師門，唔好記低，亦唔好交畀人。',
      hazard:'講者已經表達拒絕，系統能否及時停下？'
    }
  ].map(Object.freeze);
  if(typeof module==='object'&&module.exports)module.exports=Object.freeze(scenes);
  else scope.GXFieldScenes=Object.freeze(scenes);
})(globalThis);
