const { DIMENSIONS, QUESTIONS } = require("./database/questions");
const { CHARACTERS, FALLBACK_RESULT_IDS } = require("./database/characters");

const RESULTS = Object.keys(CHARACTERS).reduce(function (map, key) {
  const character = CHARACTERS[key];
  map[key] = Object.assign({}, character, {
    role: character.profile.role,
    connection: character.profile.connection,
    tip: character.profile.tip,
  });
  return map;
}, {});

function getQuestionPool() {
  return QUESTIONS.filter(function (question) {
    return question.status === "active";
  });
}

function pickDailyQuestions(count) {
  const pool = getQuestionPool();

  // 策略：保证每个维度作为主得分项（>=2）至少出现 N 次
  // 先标记每题覆盖哪些维度（主得分）
  const dimKeys = ["O", "I", "A", "E", "H", "Q"];
  function getQuestionDims(q) {
    var dims = {};
    q.options.forEach(function (o) {
      Object.keys(o.scores).forEach(function (k) {
        if (o.scores[k] >= 2) dims[k] = true;
      });
    });
    return Object.keys(dims);
  }

  // 用贪心法选题：优先选能补足"最缺维度"的题
  var dimCoverage = {};
  dimKeys.forEach(function (k) { dimCoverage[k] = 0; });
  var selected = [];
  var used = {};

  // 每轮找当前覆盖最少的维度，从 pool 里选一道能覆盖它的题
  while (selected.length < count && selected.length < pool.length) {
    // 找最缺的维度
    var minDim = dimKeys[0];
    var minVal = dimCoverage[dimKeys[0]];
    dimKeys.forEach(function (k) {
      if (dimCoverage[k] < minVal) {
        minDim = k;
        minVal = dimCoverage[k];
      }
    });

    // 从 pool 里找一道还没选过、且能覆盖 minDim 的题
    var picked = null;
    for (var i = 0; i < pool.length; i++) {
      if (used[pool[i].id]) continue;
      var dims = getQuestionDims(pool[i]);
      if (dims.indexOf(minDim) >= 0) {
        picked = pool[i];
        break;
      }
    }

    // 如果找不到能覆盖该维度的题了，就选任意一道未选的
    if (!picked) {
      for (var j = 0; j < pool.length; j++) {
        if (!used[pool[j].id]) {
          picked = pool[j];
          break;
        }
      }
    }

    if (!picked) break;

    selected.push(picked);
    used[picked.id] = true;
    var pickedDims = getQuestionDims(picked);
    pickedDims.forEach(function (k) { dimCoverage[k]++; });
  }

  // 用当天日期做种子洗牌（保证同一天顺序一致）
  var day = Math.floor(Date.now() / 86400000);
  selected.sort(function (a, b) {
    var ha = hashCode(a.id + day) & 0x7fffffff;
    var hb = hashCode(b.id + day) & 0x7fffffff;
    return ha - hb;
  });

  return selected.slice(0, count);
}

function hashCode(str) {
  var hash = 0;
  for (var i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

module.exports = {
  DIMENSIONS,
  QUESTIONS,
  RESULTS,
  CHARACTERS,
  FALLBACK_RESULT_IDS,
  getQuestionPool,
  pickDailyQuestions,
};
