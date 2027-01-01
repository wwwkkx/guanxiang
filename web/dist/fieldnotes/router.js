/* Guanxiang field interview agent. Linear SVM inference; see tools/fieldnotes.
 * Scores are uncalibrated margins, never probabilities or a license decision.
 */
(function (scope) {
  'use strict';
  const model = typeof module === 'object' && module.exports
    ? require('./router-model.js') : scope.GXAskModel;
  const normalize = raw => Array.from(String(raw).normalize('NFKC').replace(/[^\u3400-\u9fff]/g, ''),
    c => model.table[c] || c).join('');
  function rank(raw) {
    const line = normalize(raw);
    const terms = new Set();
    for (let size = 1; size <= model.n; size++) {
      for (let i = 0; i + size <= line.length; ++i) {
        const gram = line.slice(i, i + size);
        if (Object.hasOwn(model.tokens, gram)) terms.add(gram);
      }
    }
    const hits = [...terms].map(key => [key, model.tokens[key]]);
    const norm = Math.sqrt(hits.reduce((sum, [, row]) => sum + row[0] ** 2, 0)) || 1;
    const ranked = model.labels.map((action, k) => {
      let s = model.bias[k];
      for (const [, row] of hits) s += (row[0] / norm) * row[k + 1];
      return { action, value: s / model.scale, k };
    }).sort((a,b) => b.value - a.value || a.k - b.k);
    const [first, second] = ranked;
    const gap = first.value - second.value;
    const features = hits.map(([gram,row]) => ({
      gram, delta: row[0] * (row[first.k + 1] - row[second.k + 1]) / norm / model.scale
    })).filter(r => r.delta > 0).sort((a,b) => b.delta - a.delta).slice(0,5);
    // A low-margin proposal gets a non-leading open question, not a guessed term.
    const sparse = line.length < 4 || hits.length < 3 || gap < 0.16;
    return { version: model.version, action: sparse ? 'open' : first.action,
      top: first.action, second: second.action, gap, features, sparse, count: hits.length,
      ranking: ranked.map(({action,value}) => ({action,value})) };
  }
  const api = { rank, normalize, labels: model.labels.slice() };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else scope.GXAskRouter = Object.freeze(api);
})(globalThis);
