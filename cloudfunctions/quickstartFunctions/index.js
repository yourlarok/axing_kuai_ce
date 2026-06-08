const cloud = require("wx-server-sdk");
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
});

const db = cloud.database();
const { QUESTIONS, DIMENSIONS } = require("./seedData/questions");
const { CHARACTERS } = require("./seedData/characters");

const getOpenId = async () => {
  const wxContext = cloud.getWXContext();
  return {
    openid: wxContext.OPENID,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID,
  };
};

const getMiniProgramCode = async () => {
  const resp = await cloud.openapi.wxacode.get({
    path: "pages/index/index",
  });
  const { buffer } = resp;
  const upload = await cloud.uploadFile({
    cloudPath: "code.png",
    fileContent: buffer,
  });
  return upload.fileID;
};

const ensureCollection = async (name) => {
  try {
    await db.createCollection(name);
    return { name, created: true };
  } catch (e) {
    return { name, created: false };
  }
};

const clearCollection = async (name) => {
  const MAX_LIMIT = 100;
  let totalRemoved = 0;
  while (true) {
    const res = await db.collection(name).limit(MAX_LIMIT).get();
    const list = res.data || [];
    if (!list.length) break;
    await Promise.all(
      list.map((item) =>
        db.collection(name).doc(item._id).remove().catch(() => null)
      )
    );
    totalRemoved += list.length;
    if (list.length < MAX_LIMIT) break;
  }
  return totalRemoved;
};

const batchInsert = async (name, list) => {
  const chunks = [];
  const chunkSize = 20;
  for (let i = 0; i < list.length; i += chunkSize) {
    chunks.push(list.slice(i, i + chunkSize));
  }

  let inserted = 0;
  for (let i = 0; i < chunks.length; i++) {
    const tasks = chunks[i].map((rawItem) => {
      const item = Object.assign({}, rawItem, {
        seededAt: db.serverDate(),
      });
      return db.collection(name).add({ data: item });
    });
    const results = await Promise.all(tasks);
    inserted += results.length;
  }
  return inserted;
};

const seedCelemeDatabase = async (event) => {
  const force = Boolean(event && event.force);
  const collectionResults = await Promise.all([
    ensureCollection("questions"),
    ensureCollection("characters"),
    ensureCollection("dimensions"),
    ensureCollection("test_records"),
  ]);

  const cleared = {
    questions: 0,
    characters: 0,
    dimensions: 0,
  };

  if (force) {
    const clearResults = await Promise.all([
      clearCollection("questions"),
      clearCollection("characters"),
      clearCollection("dimensions"),
    ]);
    cleared.questions = clearResults[0];
    cleared.characters = clearResults[1];
    cleared.dimensions = clearResults[2];
  }

  const questionCount = await db.collection("questions").count();
  const characterCount = await db.collection("characters").count();
  const dimensionCount = await db.collection("dimensions").count();

  const insertResults = await Promise.all([
    questionCount.total ? Promise.resolve(0) : batchInsert("questions", QUESTIONS),
    characterCount.total
      ? Promise.resolve(0)
      : batchInsert(
          "characters",
          Object.keys(CHARACTERS).map((key) => CHARACTERS[key])
        ),
    dimensionCount.total ? Promise.resolve(0) : batchInsert("dimensions", DIMENSIONS),
  ]);

  return {
    success: true,
    force,
    collections: collectionResults,
    cleared,
    inserted: {
      questions: insertResults[0],
      characters: insertResults[1],
      dimensions: insertResults[2],
    },
  };
};

exports.main = async (event, context) => {
  switch (event && event.type) {
    case "getOpenId":
      return await getOpenId();
    case "getMiniProgramCode":
      return await getMiniProgramCode();
    case "seedCelemeDatabase":
      return await seedCelemeDatabase(event);
    default:
      return { success: false, errMsg: "unknown event.type" };
  }
};
