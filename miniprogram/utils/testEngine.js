const { DIMENSIONS, QUESTIONS, RESULTS, FALLBACK_RESULT_IDS } = require("./testData");

function createEmptyScores() {
  return DIMENSIONS.reduce(function (scores, dimension) {
    scores[dimension.key] = 0;
    return scores;
  }, {});
}

function addOptionScores(scores, optionScores) {
  const nextScores = Object.assign(createEmptyScores(), scores || {});
  Object.keys(optionScores || {}).forEach(function (key) {
    nextScores[key] = (nextScores[key] || 0) + optionScores[key];
  });
  return nextScores;
}

function calculateScores(answers, questionSet) {
  const sourceQuestions = questionSet || QUESTIONS;
  return (answers || []).reduce(function (scores, answer) {
    const question = answer.questionId
      ? sourceQuestions.find(function (item) {
          return item.id === answer.questionId || item._id === answer.questionId;
        })
      : sourceQuestions[answer.questionIndex];
    if (!question) return scores;

    const option = question.options.find(function (item) {
      return item.id === answer.optionId;
    });

    if (!option) return scores;
    return addOptionScores(scores, option.scores);
  }, createEmptyScores());
}

function getRankedDimensions(scores) {
  return DIMENSIONS.map(function (dimension, index) {
    return {
      key: dimension.key,
      name: dimension.name,
      desc: dimension.desc,
      score: scores[dimension.key] || 0,
      order: index,
    };
  }).sort(function (a, b) {
    if (b.score === a.score) return a.order - b.order;
    return b.score - a.score;
  });
}

function isHigh(scores, key, ranked, offset) {
  const base = ranked[offset || 1] ? ranked[offset || 1].score : 0;
  return (scores[key] || 0) >= base;
}

function pickFallback(scores) {
  const signature = DIMENSIONS.reduce(function (sum, dimension, index) {
    return sum + (scores[dimension.key] || 0) * (index + 3);
  }, 0);
  return FALLBACK_RESULT_IDS[signature % FALLBACK_RESULT_IDS.length];
}

function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  DIMENSIONS.forEach(function (dim) {
    const va = a[dim.key] || 0;
    const vb = b[dim.key] || 0;
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  });
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function matchResult(scores, options) {
  const safeScores = Object.assign(createEmptyScores(), scores || {});
  const ranked = getRankedDimensions(safeScores);
  const top = ranked[0].key;
  const second = ranked[1].key;
  const opts = typeof options === "string" ? { userGender: options } : (options || {});
  const userGender = opts.userGender || "any";
  const genderBoost = typeof opts.genderBoost === "number" ? opts.genderBoost : 1.15;

  // ─── Step 1: 文档规则表匹配（primary + secondary 组合） ───
  var ruleId = "";

  if (top === "O") {
    // O 最高：次高 A/I → Monica；次高 E/A → Claire
    if (second === "E") {
      ruleId = "claire";
    } else {
      ruleId = "monica";
    }
  } else if (top === "I") {
    // I 最高：Q 也高（前3）且 O 不垫底 → Sheldon；A 高 → Walter；E 高 → Leonard/Amy
    var qRank = ranked.findIndex(function (d) { return d.key === "Q"; });
    var oRank = ranked.findIndex(function (d) { return d.key === "O"; });
    if (qRank <= 2 && oRank <= 3) {
      ruleId = "sheldon";
    } else if (second === "A" || safeScores.A >= ranked[2].score) {
      ruleId = "walter";
    } else if (second === "E" && userGender === "female") {
      ruleId = "amy";
    } else {
      ruleId = "leonard";
    }
  } else if (top === "E") {
    // E 最高
    if (second === "Q") {
      // E+Q 组合 → Jesse（反骨灵魂）
      ruleId = "jesse";
    } else if (userGender === "female" && (second === "A" || safeScores.A >= ranked[2].score)) {
      // E+A 女 → Rachel（成长型）
      ruleId = "rachel";
    } else if (userGender === "female" && second === "H") {
      // E+H 女：Q 排名前3 且 Q 分数 >= 总分15% → Haley；否则 → Penny
      var qRankE = ranked.findIndex(function (d) { return d.key === "Q"; });
      var totalScore = ranked.reduce(function (s, d) { return s + d.score; }, 0);
      if (qRankE <= 2 && safeScores.Q >= totalScore * 0.15) {
        ruleId = "haley";
      } else {
        ruleId = "penny";
      }
    } else {
      // E 最高 + 其他组合（男性或 second 不是 Q/A/H）→ Joey
      ruleId = "joey";
    }
  } else if (top === "H") {
    // H 最高：E 是坚实后盾 → Chandler；E+Q 都高 → Phil
    if (safeScores.Q >= safeScores.E || (safeScores.Q >= ranked[2].score && safeScores.E >= ranked[2].score)) {
      ruleId = "phil";
    } else {
      ruleId = "chandler";
    }
  } else if (top === "Q") {
    // Q 最高：E 也高 → Phoebe
    ruleId = "phoebe";
  } else if (top === "A") {
    // A 最高：I 也高 → Walter；O 高 → Monica；其他 → Walter（野心+智识是 Walter 核心）
    if (second === "I" || safeScores.I >= ranked[2].score) {
      ruleId = "walter";
    } else if (second === "O") {
      ruleId = "monica";
    } else if (second === "E" && userGender === "female") {
      ruleId = "rachel";
    } else {
      ruleId = "walter";
    }
  }

  // ─── Step 2: 相似度计算（覆盖全 14 角色） ───
  var candidates = Object.keys(RESULTS).map(function (key) {
    var c = RESULTS[key];
    var sim = cosineSimilarity(safeScores, c.vector || {});

    // matchRules 加权
    if (c.matchRules && c.matchRules.primary && c.matchRules.primary.indexOf(top) >= 0) {
      sim *= 1.18;
    }
    if (c.matchRules && c.matchRules.secondary && c.matchRules.secondary.indexOf(second) >= 0) {
      sim *= 1.08;
    }
    if (c.matchRules && c.matchRules.avoid && c.matchRules.avoid.indexOf(top) >= 0) {
      sim *= 0.7;
    }

    // 性别加权
    if (userGender !== "any" && c.gender && c.gender === userGender) {
      sim *= genderBoost;
    }

    return { id: key, weight: sim };
  });

  candidates.sort(function (a, b) {
    return b.weight - a.weight;
  });

  // ─── Step 3: 决策 ───
  // 规则优先：如果规则命中了有效角色，直接用规则结果
  // 相似度只在规则没命中时作为兜底
  var resultId = "";

  if (ruleId && RESULTS[ruleId]) {
    resultId = ruleId;
  } else {
    // 规则没命中，用相似度 top1
    resultId = candidates[0] && candidates[0].id;
  }

  if (!resultId || !RESULTS[resultId]) {
    resultId = pickFallback(safeScores);
  }

  return {
    result: RESULTS[resultId],
    scores: safeScores,
    ranked: ranked,
  };
}

function getMaxScore() {
  return QUESTIONS.reduce(function (total, question) {
    const maxInQuestion = question.options.reduce(function (maxScores, option) {
      Object.keys(option.scores).forEach(function (key) {
        maxScores[key] = Math.max(maxScores[key] || 0, option.scores[key]);
      });
      return maxScores;
    }, {});

    return Math.max(total, Object.keys(maxInQuestion).reduce(function (sum, key) {
      return sum + maxInQuestion[key];
    }, 0));
  }, 18);
}

function buildRadarPoints(scores, size) {
  const center = size / 2;
  const radius = size * 0.38;
  const maxScore = Math.max(12, getMaxScore());

  return DIMENSIONS.map(function (dimension, index) {
    const angle = (Math.PI * 2 * index) / DIMENSIONS.length - Math.PI / 2;
    const ratio = Math.min((scores[dimension.key] || 0) / maxScore, 1);
    const x = center + Math.cos(angle) * radius * ratio;
    const y = center + Math.sin(angle) * radius * ratio;
    return x.toFixed(1) + "," + y.toFixed(1);
  }).join(" ");
}

function buildAxisPoints(size) {
  const center = size / 2;
  const radius = size * 0.42;

  return DIMENSIONS.map(function (dimension, index) {
    const angle = (Math.PI * 2 * index) / DIMENSIONS.length - Math.PI / 2;
    return {
      key: dimension.key,
      name: dimension.name,
      x: center + Math.cos(angle) * radius,
      y: center + Math.sin(angle) * radius,
      labelX: center + Math.cos(angle) * radius * 1.18,
      labelY: center + Math.sin(angle) * radius * 1.18,
    };
  });
}

module.exports = {
  createEmptyScores,
  addOptionScores,
  calculateScores,
  getRankedDimensions,
  matchResult,
  buildRadarPoints,
  buildAxisPoints,
};
