'use strict';
// Written before scoring. Rules operate on the same normalized input.
module.exports = function keywordBaseline(t) {
  if (/说错|收回|收返|讲错|搞错|记错|讲反|错字|更正|改口|修正|作废|口误|读反|漏了|漏咗|写错|应该系|重讲|改成|抄错/.test(t)) return 'change';
  if (/手指|指尖|手势|手掌|遮|画|点住|手心|动作|这边|拇指|呢度嗰|盖住|掐|按住|敲|翻|指头/.test(t)) return 'gesture';
  if (/师|祖|同门|先生|长辈|自创|家传|自己|我教|听返|老师|教我|前辈|老人家|书上/.test(t)) return 'source';
  if (/如果|遇|除非|条件|只有|要是|只限|换|例外|假如|一旦|前提|未必|另一张|不足|只有|适用|先至|另外计/.test(t)) return 'case';
  if (/意思|名|讲紧|所谓|术语|本格|主格|月令|指的|所指|解作|称呼|层|含义|叫做|写法|俗称|字面|代表|意思/.test(t)) return 'term';
  return 'open';
};
