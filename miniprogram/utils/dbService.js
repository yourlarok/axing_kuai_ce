const { QUESTIONS, DIMENSIONS, CHARACTERS, pickDailyQuestions } = require("./testData");

const COLLECTIONS = {
  questions: "questions",
  characters: "characters",
  testRecords: "test_records",
};

function canUseCloud() {
  const app = getApp();
  return Boolean(wx.cloud && app && app.globalData && app.globalData.env);
}

function normalizeCharacterMap(list) {
  return (list || []).reduce(function (map, item) {
    if (item && item.id) {
      map[item.id] = item;
    }
    return map;
  }, {});
}

function fetchCollection(collectionName, options) {
  if (!canUseCloud()) {
    return Promise.reject(new Error("cloud env is not configured"));
  }

  const db = wx.cloud.database();
  const pageSize = (options && options.pageSize) || 100;
  const where = (options && options.where) || {};
  const orderBy = (options && options.orderBy) || null;
  let query = db.collection(collectionName).where(where);

  if (orderBy) {
    query = query.orderBy(orderBy.field, orderBy.direction || "asc");
  }

  return query.count().then(function (countRes) {
    const total = countRes.total || 0;
    const tasks = [];
    for (let skip = 0; skip < total; skip += pageSize) {
      tasks.push(query.skip(skip).limit(pageSize).get());
    }
    if (!tasks.length) return [];
    return Promise.all(tasks).then(function (resList) {
      return resList.reduce(function (list, res) {
        return list.concat(res.data || []);
      }, []);
    });
  });
}

function fetchQuestions() {
  return fetchCollection(COLLECTIONS.questions, {
    where: { status: "active" },
    orderBy: { field: "index", direction: "asc" },
    pageSize: 50,
  }).then(function (questions) {
    return questions.length ? questions : QUESTIONS;
  }).catch(function () {
    return QUESTIONS;
  });
}

function fetchCharacters() {
  return fetchCollection(COLLECTIONS.characters, {
    where: { status: "active" },
    orderBy: { field: "no", direction: "asc" },
    pageSize: 50,
  }).then(function (characters) {
    return characters.length ? normalizeCharacterMap(characters) : CHARACTERS;
  }).catch(function () {
    return CHARACTERS;
  });
}

function pickQuestionsFromPool(pool, count) {
  const activePool = (pool || QUESTIONS).filter(function (question) {
    return question.status === "active";
  });
  if (activePool.length === QUESTIONS.length && activePool[0] && activePool[0].id === QUESTIONS[0].id) {
    return pickDailyQuestions(count);
  }

  const categoryCount = {};
  const selected = [];
  // 第一轮：每 category 最多 4 题（确保均衡）
  activePool.forEach(function (question) {
    if (selected.length >= count) return;
    const used = categoryCount[question.category] || 0;
    if (used < 4) {
      selected.push(question);
      categoryCount[question.category] = used + 1;
    }
  });

  if (selected.length < count) {
    activePool.forEach(function (question) {
      const exists = selected.some(function (item) {
        return item.id === question.id;
      });
      if (!exists && selected.length < count) {
        selected.push(question);
      }
    });
  }

  return selected.slice(0, count);
}

function fetchQuizQuestions(count) {
  return fetchQuestions().then(function (pool) {
    return pickQuestionsFromPool(pool, count || 15);
  });
}

function saveTestRecord(record) {
  if (!canUseCloud()) {
    return Promise.resolve({ success: false, fallback: true, reason: "cloud env is not configured" });
  }

  const db = wx.cloud.database();
  return db.collection(COLLECTIONS.testRecords).add({
    data: Object.assign({}, record, {
      createdAt: db.serverDate(),
    }),
  }).then(function (res) {
    return { success: true, id: res._id };
  }).catch(function (err) {
    return { success: false, errMsg: err && err.errMsg ? err.errMsg : String(err) };
  });
}

module.exports = {
  COLLECTIONS,
  canUseCloud,
  fetchQuestions,
  fetchCharacters,
  fetchQuizQuestions,
  pickQuestionsFromPool,
  saveTestRecord,
  DIMENSIONS,
};
