const { DIMENSIONS } = require("./database/questions");

const PER_DIMENSION_MAX = 12;

const DIMENSION_COLORS = {
  O: "#EF2B35",
  I: "#2C7BD0",
  A: "#F6A43A",
  E: "#E9546B",
  H: "#35A6A0",
  Q: "#8BC34A",
};

const DIMENSION_ICONS = {
  O: "📝",
  I: "⚛",
  A: "🏆",
  E: "♥",
  H: "😄",
  Q: "⚡",
};

const DIMENSION_COMMENTS = {
  O: {
    high: "天生爱整理秩序，把混乱拆成清单。",
    mid: "能接受规则也愿意灵活，节奏稳得住。",
    low: "不爱被流程绑死，更相信现场感。",
  },
  I: {
    high: "习惯用逻辑拆世界，先想结构再行动。",
    mid: "尊重逻辑但不迷信，留位置给直觉。",
    low: "更信经验和体感，复杂理论容易劝退。",
  },
  A: {
    high: "目标感强，做事直奔结果，不爱空转。",
    mid: "野心和稳妥之间切换，能赢也能等。",
    low: "不被胜负驱动，过程舒服更重要。",
  },
  E: {
    high: "情绪浓度高，关系和共情是你的燃料。",
    mid: "有同理心也有边界，不会被情绪带走。",
    low: "先用脑后用心，外冷常被误读成不在意。",
  },
  H: {
    high: "幽默化解尴尬，是气氛的稳定器。",
    mid: "需要时能开玩笑，但不靠搞笑刷存在。",
    low: "更习惯认真模式，玩笑不是首选武器。",
  },
  Q: {
    high: "反常规感很强，独特口味就是身份证。",
    mid: "守规则也偷偷越界，看场合切换。",
    low: "欣赏稳定，脱轨设定让你不太舒服。",
  },
};

const TAG_COLORS = [
  { bg: "#4A90D9", border: "#2E5A8C", text: "#ffffff", rotate: -6 },
  { bg: "#E74C3C", border: "#A93226", text: "#ffffff", rotate: 4 },
  { bg: "#F4D03F", border: "#B7950B", text: "#1a1a1a", rotate: -3 },
  { bg: "#58D68D", border: "#239B56", text: "#ffffff", rotate: 5 },
];

function clampPercent(value) {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function getLevel(percent) {
  if (percent >= 66) return "high";
  if (percent >= 34) return "mid";
  return "low";
}

function getLevelLabel(level) {
  return level === "high" ? "高" : level === "mid" ? "中" : "低";
}

function buildDimensionCards(scores) {
  const safeScores = scores || {};
  return DIMENSIONS.map(function (dimension) {
    const raw = safeScores[dimension.key] || 0;
    const percent = clampPercent(Math.round((raw / PER_DIMENSION_MAX) * 100));
    const level = getLevel(percent);
    return {
      key: dimension.key,
      name: dimension.name,
      desc: dimension.desc,
      score: raw,
      percent,
      level,
      levelLabel: getLevelLabel(level),
      color: dimension.color || DIMENSION_COLORS[dimension.key] || "#050505",
      icon: DIMENSION_ICONS[dimension.key] || "★",
      comment: (DIMENSION_COMMENTS[dimension.key] || {})[level] || "",
    };
  });
}

function buildTagCards(result) {
  const fallback = ["人设高亮", "剧集灵魂", "关系关键词", "隐藏人格"];
  const sourceTags = (result && result.tags) || [];
  return TAG_COLORS.map(function (color, index) {
    return {
      text: sourceTags[index] || fallback[index],
      bg: color.bg,
      border: color.border,
      textColor: color.text,
      rotate: color.rotate,
    };
  });
}

function buildRadarPath(cards, size) {
  const center = size / 2;
  const radius = size * 0.36;
  return cards
    .map(function (card, index) {
      const angle = (Math.PI * 2 * index) / cards.length - Math.PI / 2;
      const ratio = (card.percent || 0) / 100;
      const x = center + Math.cos(angle) * radius * ratio;
      const y = center + Math.sin(angle) * radius * ratio;
      return x.toFixed(1) + "," + y.toFixed(1);
    })
    .join(" ");
}

function buildRadarGrid(size, levels) {
  const center = size / 2;
  const radius = size * 0.36;
  const grids = [];
  for (let l = 1; l <= levels; l++) {
    const r = (radius / levels) * l;
    const points = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      points.push((center + Math.cos(angle) * r).toFixed(1) + "," + (center + Math.sin(angle) * r).toFixed(1));
    }
    grids.push(points.join(" "));
  }
  return grids;
}

function buildRadarAxes(size) {
  const center = size / 2;
  const radius = size * 0.36;
  const axes = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    axes.push({
      x2: (center + Math.cos(angle) * radius).toFixed(1),
      y2: (center + Math.sin(angle) * radius).toFixed(1),
    });
  }
  return axes;
}

function buildRadarLabels(cards, size) {
  const center = size / 2;
  const labelRadius = size * 0.46;
  return cards.map(function (card, index) {
    const angle = (Math.PI * 2 * index) / cards.length - Math.PI / 2;
    const x = center + Math.cos(angle) * labelRadius;
    const y = center + Math.sin(angle) * labelRadius;
    return {
      key: card.key,
      name: card.name,
      x: x.toFixed(1),
      y: y.toFixed(1),
      anchor: x >= center ? "start" : "end",
    };
  });
}

function buildRadarPoints(cards, size) {
  const center = size / 2;
  const radius = size * 0.36;
  return cards.map(function (card, index) {
    const angle = (Math.PI * 2 * index) / cards.length - Math.PI / 2;
    const ratio = (card.percent || 0) / 100;
    return {
      key: card.key,
      x: (center + Math.cos(angle) * radius * ratio).toFixed(1),
      y: (center + Math.sin(angle) * radius * ratio).toFixed(1),
    };
  });
}

function buildRadar(cards, size) {
  const _size = size || 280;
  const radius = _size * 0.36;
  const grid = buildRadarGrid(_size, 4);
  const axes = buildRadarAxes(_size);
  const path = buildRadarPath(cards, _size);
  const points = buildRadarPoints(cards, _size);
  const labels = buildRadarLabels(cards, _size);
  return {
    size: _size,
    center: _size / 2,
    radius: radius,
    grid,
    axes,
    path,
    points,
    labels,
    svgUri: buildRadarSvgUri({
      size: _size,
      bgRadius: radius + 16,
      grid,
      axes,
      path,
      points,
      labels,
    }),
  };
}

function buildRadarSvgUri(options) {
  const center = options.size / 2;
  const gridPolygons = options.grid
    .map(function (points) {
      return '<polygon points="' + points + '" fill="none" stroke="#1a1a1a" stroke-width="1" stroke-dasharray="3,2" opacity="0.4"/>';
    })
    .join("");
  const axisLines = options.axes
    .map(function (axis) {
      return '<line x1="' + center + '" y1="' + center + '" x2="' + axis.x2 + '" y2="' + axis.y2 + '" stroke="#1a1a1a" stroke-width="1" stroke-dasharray="3,2" opacity="0.4"/>';
    })
    .join("");
  const dataPolygon = '<polygon points="' + options.path + '" fill="rgba(231,76,60,0.25)" stroke="#E74C3C" stroke-width="3" stroke-linejoin="round"/>';
  const dataPoints = options.points
    .map(function (pt) {
      return '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="5" fill="#E74C3C" stroke="#1a1a1a" stroke-width="2"/>';
    })
    .join("");
  const labelTexts = options.labels
    .map(function (lb) {
      return (
        '<text x="' + lb.x + '" y="' + lb.y +
        '" text-anchor="' + lb.anchor +
        '" dominant-baseline="middle" font-size="13" font-weight="700" fill="#1a1a1a">' +
        escapeXml(lb.name + " " + lb.key) + "</text>"
      );
    })
    .join("");

  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + options.size + ' ' + options.size + '">' +
    '<circle cx="' + center + '" cy="' + center + '" r="' + options.bgRadius + '" fill="#F9F6F0" stroke="#1a1a1a" stroke-width="2" stroke-dasharray="4,3"/>' +
    gridPolygons + axisLines + dataPolygon + dataPoints + labelTexts +
    "</svg>";

  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

function escapeXml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const SPARKLE_URI = svgToDataUri(
  '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20">' +
    '<path d="M10,0 L12,8 L20,10 L12,12 L10,20 L8,12 L0,10 L8,8 Z" fill="#F4D03F" stroke="#1a1a1a" stroke-width="1.5"/>' +
    "</svg>"
);

const LIGHTNING_URI = svgToDataUri(
  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="24" viewBox="0 0 16 24">' +
    '<path d="M9,0 L2,12 L7,12 L4,24 L14,10 L9,10 L12,0 Z" fill="#F4D03F" stroke="#1a1a1a" stroke-width="1.5" stroke-linejoin="round"/>' +
    "</svg>"
);

const DOODLE_CURVE_URI = svgToDataUri(
  '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40" viewBox="0 0 100 40">' +
    '<path d="M5,30 Q25,5 50,20 T95,10" fill="none" stroke="#1a1a1a" stroke-width="2" stroke-linecap="round" stroke-dasharray="4,3"/>' +
    "</svg>"
);

const CARD_DOODLE_URI = svgToDataUri(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30">' +
    '<path d="M5,15 Q10,5 15,15 T25,15" fill="none" stroke="#1a1a1a" stroke-width="2" stroke-dasharray="3,2"/>' +
    "</svg>"
);

function svgToDataUri(svg) {
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function buildScribbleLineUri(width) {
  const w = width || 80;
  const cp1y = (4 + rand(-1.5, 1.5)).toFixed(2);
  const cp2y = (4 + rand(-1.5, 1.5)).toFixed(2);
  const path = "M2," + (4 + rand(-0.6, 0.6)).toFixed(2) +
    " Q" + (w * 0.25).toFixed(1) + "," + cp1y +
    " " + (w * 0.5).toFixed(1) + "," + (4 + rand(-0.6, 0.6)).toFixed(2) +
    " T" + (w - 2).toFixed(1) + "," + (4 + rand(-0.6, 0.6)).toFixed(2);
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="8" viewBox="0 0 ' + w + ' 8">' +
    '<path d="' + path + '" fill="none" stroke="#E74C3C" stroke-width="2.5" stroke-linecap="round"/>' +
    "</svg>";
  return svgToDataUri(svg);
}

function buildSparkles(specs) {
  return (specs || []).map(function (spec, index) {
    return {
      id: "sp-" + index,
      uri: SPARKLE_URI,
      style: spec,
    };
  });
}

function buildLightnings(specs) {
  return (specs || []).map(function (spec, index) {
    return {
      id: "lt-" + index,
      uri: LIGHTNING_URI,
      style: spec,
    };
  });
}

function buildAnalysisCards(result) {
  return buildAnalysisCardsFull(result);
}

function buildAnalysisCardsBrief(result) {
  const profile = (result && result.profile) || {};
  const who = profile.who || {};
  const why = profile.why || {};
  const tip = profile.tipDeep || {};
  const fallbackCards = (result && result.analysisCards) || [];

  const palette = [
    { badge: "A", bg: "#E74C3C", scribbleWidth: 80, cardClass: "card-a", badgeClass: "bg-red" },
    { badge: "B", bg: "#4A90D9", scribbleWidth: 90, cardClass: "card-b", badgeClass: "bg-blue" },
    { badge: "F", bg: "#F4D03F", scribbleWidth: 100, cardClass: "card-c", badgeClass: "bg-yellow" },
  ];

  const items = [
    {
      title: "TA 是谁？",
      text: who.brief || (fallbackCards[0] && fallbackCards[0].text) || "",
    },
    {
      title: "你为什么像 TA？",
      text: why.brief || (fallbackCards[1] && fallbackCards[1].text) || "",
    },
    {
      title: "行走江湖小贴士",
      text: tip.lead || (fallbackCards[2] && fallbackCards[2].text) || "",
    },
  ];

  return palette.map(function (style, index) {
    const item = items[index];
    return {
      badge: style.badge,
      cardClass: style.cardClass,
      badgeClass: style.badgeClass,
      title: item.title,
      text: item.text,
      segments: parseHighlightSegments(item.text || ""),
      scribbleUri: buildScribbleLineUri(style.scribbleWidth),
    };
  });
}

function buildAnalysisCardsFull(result, scoresContext) {
  const profile = (result && result.profile) || {};
  const fallbackCards = (result && result.analysisCards) || [];
  const who = profile.who || {};
  const why = profile.why || {};
  const tip = profile.tipDeep || {};

  const fillVars = function (text) { return interpolateScores(text, scoresContext); };

  const palette = [
    { badge: "A", bg: "#E74C3C", scribbleWidth: 80, cardClass: "card-a", badgeClass: "bg-red" },
    { badge: "B", bg: "#4A90D9", scribbleWidth: 90, cardClass: "card-b", badgeClass: "bg-blue" },
    { badge: "F", bg: "#F4D03F", scribbleWidth: 100, cardClass: "card-c", badgeClass: "bg-yellow" },
  ];

  const items = [
    {
      title: "TA 是谁？",
      text: fillVars(who.detail || (fallbackCards[0] && fallbackCards[0].text) || ""),
    },
    {
      title: "你为什么像 TA？",
      text: fillVars(why.detail || (fallbackCards[1] && fallbackCards[1].text) || ""),
    },
    {
      title: "行走江湖小贴士",
      text: fillVars(tip.detail || (fallbackCards[2] && fallbackCards[2].text) || ""),
      lead: fillVars(tip.lead || ""),
    },
  ];

  return palette.map(function (style, index) {
    const item = items[index];
    return {
      badge: style.badge,
      cardClass: style.cardClass,
      badgeClass: style.badgeClass,
      title: item.title,
      text: item.text,
      lead: item.lead || "",
      segments: parseHighlightSegments(item.text || ""),
      scribbleUri: buildScribbleLineUri(style.scribbleWidth),
      doodleUri: CARD_DOODLE_URI,
    };
  });
}

function interpolateScores(text, scoresContext) {
  if (!text || !scoresContext) return text || "";
  return String(text).replace(/\{\{([OIAEHQ])\}\}/g, function (m, key) {
    const card = (scoresContext.cards || []).find(function (c) { return c.key === key; });
    if (!card) return m;
    return card.name + "（" + card.percent + "%）";
  });
}

function pickBriefSentence(text, maxLen) {
  const safe = String(text || "").trim();
  if (!safe) return "";
  const limit = maxLen || 24;
  const sentences = safe.split(/[。！？!?\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
  if (!sentences.length) return safe.slice(0, limit);
  const first = sentences[0];
  if (first.length <= limit + 4) return first + "。";
  const cut = first.slice(0, limit);
  const lastComma = Math.max(cut.lastIndexOf("，"), cut.lastIndexOf("、"), cut.lastIndexOf("，"));
  if (lastComma > limit * 0.5) return cut.slice(0, lastComma) + "…";
  return cut + "…";
}

const HIGHLIGHT_PATTERN = /(「[^」]+」|"[^"]+"|"[^"]+"|（[^（）]*\d+%[^（）]*）|\([^()]*\d+%[^()]*\))/g;

function parseHighlightSegments(text) {
  const safe = String(text || "");
  if (!safe) return [];
  const segments = [];
  let lastIndex = 0;
  let match;
  HIGHLIGHT_PATTERN.lastIndex = 0;
  while ((match = HIGHLIGHT_PATTERN.exec(safe)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", value: safe.slice(lastIndex, match.index) });
    }
    segments.push({ type: "highlight", value: match[0] });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < safe.length) {
    segments.push({ type: "text", value: safe.slice(lastIndex) });
  }
  return segments;
}

function buildShareQuote(result) {
  const safe = result || {};
  const quote = safe.famousQuote || safe.slogan || "";
  const lines = String(quote).split(/[，。,!?！？\n]/).map(function (line) {
    return line.trim();
  }).filter(Boolean);

  return {
    main: lines[0] || quote,
    sub: lines.slice(1).join("，"),
    raw: quote,
  };
}

function buildReasoning(cards, result) {
  const sortedHigh = cards.slice().sort(function (a, b) {
    return b.percent - a.percent;
  });
  const top1 = sortedHigh[0];
  const top2 = sortedHigh[1];
  const lowest = sortedHigh[sortedHigh.length - 1];
  const characterName = (result && (result.cnName || result.name)) || "这个角色";
  const archetype = (result && result.archetype) || "";

  return [
    "你的雷达图里，最突出的两个方向是 " + top1.name + "（" + top1.percent + "%）和 " + top2.name + "（" + top2.percent + "%）。",
    "这意味着你看世界的主框架，往往先被「" + top1.desc + "」点亮，再被「" + top2.desc + "」加固。",
    "这套组合在剧集人物里，最贴近的是 " + characterName + (archetype ? "（" + archetype + "）" : "") + "。",
    "他的核心驱动力和你高度重合，所以匹配算法把他推到了你前面。",
    "而你相对最低的维度是 " + lowest.name + "（" + lowest.percent + "%），这并不是缺点，只是说明你不会优先用这个方式去解决问题。",
  ];
}

function buildStrengths(cards, result) {
  const sorted = cards.slice().sort(function (a, b) {
    return b.percent - a.percent;
  });
  const picks = sorted.filter(function (item) {
    return item.percent >= 34;
  }).slice(0, 3);
  const list = picks.length ? picks : sorted.slice(0, 3);

  const map = {
    O: "你能把无序状态快速翻译成可执行的步骤，关键时刻是大家的稳定锚。",
    I: "你具备拆解复杂问题的能力，能在信息噪声里提炼出真正重要的那一条。",
    A: "你在乎结果，也愿意为结果付出长期努力，不会被一次挫败劝退。",
    E: "你共情力强，能感知到别人没说出口的情绪，是关系里的安全垫。",
    H: "你善于用幽默化解尴尬，让紧张的对话有出口，是团队氛围的润滑剂。",
    Q: "你保有自己的怪趣味和审美，提供别人提供不了的角度和灵感。",
  };
  const archetype = (result && result.archetype) || "";

  return list.map(function (item) {
    const base = map[item.key] || "";
    const detail = archetype && item.percent >= 66
      ? base + "这一点和「" + archetype + "」的核心高度契合。"
      : base;
    return {
      title: item.name + " · " + item.levelLabel,
      key: item.key,
      color: item.color,
      icon: item.icon,
      percent: item.percent,
      detail: detail,
    };
  });
}

function buildBlindspots(cards, result) {
  const sortedAsc = cards.slice().sort(function (a, b) {
    return a.percent - b.percent;
  });
  const picks = sortedAsc.slice(0, 2);
  const map = {
    O: "你不爱给生活上夹板，但当事情堆到一起时，提前列两条最关键的步骤会救你。",
    I: "并不是要你变成理论派，而是在做大决定前，多问自己一句「证据呢」。",
    A: "你不必什么都争第一，但偶尔给自己定一个明确的小目标，会让努力更有方向。",
    E: "情绪不是软弱，多花一点时间识别自己和别人的感受，关系会更顺。",
    H: "认真没问题，但学会偶尔自嘲一下，能让别人更容易靠近你。",
    Q: "稳定是优势，偶尔允许自己跑出舒适区，会刷新你对世界的认知。",
  };
  const tip = (result && result.profile && result.profile.tip) || (result && result.tip) || "";

  return picks.map(function (item) {
    const base = map[item.key] || "";
    return {
      title: item.name + " · 偏低",
      key: item.key,
      color: item.color,
      icon: item.icon,
      percent: item.percent,
      detail: tip ? base + " 顺带一句剧中提示：" + tip : base,
    };
  });
}

function buildTraits(result) {
  const profile = (result && result.profile) || {};
  return {
    summary: profile.summary || (result && result.slogan) || "",
    role: profile.role || "",
    connection: profile.connection || "",
    tip: profile.tip || (result && result.tip) || "",
  };
}

function buildDetailInsightLegacy(scores, result) {
  const cards = buildDimensionCards(scores);
  return {
    cards,
    reasoning: buildReasoning(cards, result),
    traits: buildTraits(result),
    strengths: buildStrengths(cards, result),
    blindspots: buildBlindspots(cards, result),
  };
}

function buildResultInsight(scores, result, options) {
  const opts = options || {};
  const cards = buildDimensionCards(scores);
  const decor = buildDecorations();
  return {
    cards,
    tags: buildTagCards(result),
    radar: buildRadar(cards, opts.radarSize || 260),
    analysisCards: buildAnalysisCardsBrief(result),
    shareQuote: buildShareQuote(result),
    strengths: buildStrengths(cards, result),
    blindspots: buildBlindspots(cards, result),
    traits: buildTraits(result),
    reasoning: buildReasoning(cards, result),
    decor: decor,
    assets: {
      doodleCurveUri: DOODLE_CURVE_URI,
      cardDoodleUri: CARD_DOODLE_URI,
      heroLabelScribble: buildScribbleLineUri(140),
    },
  };
}

function buildDetailInsight(scores, result) {
  const cards = buildDimensionCards(scores);
  const scoresContext = { cards: cards };
  const analysisFull = buildAnalysisCardsFull(result, scoresContext);
  const strengths = buildStrengths(cards, result);
  const blindspots = buildBlindspots(cards, result);
  const traits = buildTraits(result);
  const profile = (result && result.profile) || {};
  const connectionDeep = profile.connectionDeep || {};

  const connectionText = connectionDeep.detail || profile.connection || (traits && traits.connection) || "";
  const tipLead = (analysisFull[2] && analysisFull[2].lead) || "";
  const tipDetail = analysisFull[2].text || "";

  const modules = [
    {
      key: "who",
      badge: "A",
      cardClass: "card-a",
      badgeClass: "bg-red",
      title: analysisFull[0].title,
      text: analysisFull[0].text,
      segments: analysisFull[0].segments,
      scribbleUri: analysisFull[0].scribbleUri,
    },
    {
      key: "why",
      badge: "B",
      cardClass: "card-b",
      badgeClass: "bg-blue",
      title: analysisFull[1].title,
      text: analysisFull[1].text,
      segments: analysisFull[1].segments,
      scribbleUri: analysisFull[1].scribbleUri,
    },
    {
      key: "strengths",
      badge: "C",
      cardClass: "card-c",
      badgeClass: "bg-yellow",
      title: "你的强项",
      list: strengths,
      scribbleUri: buildScribbleLineUri(80),
    },
    {
      key: "blindspots",
      badge: "D",
      cardClass: "card-d",
      badgeClass: "bg-pink",
      title: "需要注意的补足点",
      list: blindspots,
      scribbleUri: buildScribbleLineUri(110),
    },
    {
      key: "connection",
      badge: "E",
      cardClass: "card-e",
      badgeClass: "bg-green",
      title: "关系里的你",
      text: connectionText,
      segments: parseHighlightSegments(connectionText),
      scribbleUri: buildScribbleLineUri(70),
    },
    {
      key: "tip",
      badge: "F",
      cardClass: "card-f",
      badgeClass: "bg-yellow",
      title: analysisFull[2].title,
      lead: tipLead,
      text: tipDetail,
      segments: parseHighlightSegments(tipDetail),
      scribbleUri: analysisFull[2].scribbleUri,
    },
  ];

  return {
    cards,
    modules,
    strengths,
    blindspots,
    traits,
    reasoning: buildReasoning(cards, result),
  };
}

function buildDecorations() {
  const tag = function (list) {
    return list.map(function (item, index) {
      return Object.assign(
        {
          id: "d-" + index,
          top: "auto",
          left: "auto",
          right: "auto",
          bottom: "auto",
          rotate: 0,
          scale: 1,
        },
        item
      );
    });
  };
  return {
    hero: {
      sparkles: tag([
        { top: "8%", left: "6%", rotate: rand(-20, 20).toFixed(1), scale: 1 },
        { top: "12%", right: "8%", rotate: rand(-20, 20).toFixed(1), scale: 0.8 },
      ]),
      lightnings: tag([
        { top: "25%", left: "4%", rotate: rand(-15, 15).toFixed(1), scale: 1 },
      ]),
    },
    tags: {
      sparkles: tag([
        { bottom: "10%", right: "10%", rotate: 0, scale: 0.7 },
      ]),
      lightnings: [],
    },
    radar: {
      sparkles: tag([
        { top: "8%", left: "5%", rotate: 0, scale: 0.6 },
      ]),
      lightnings: tag([
        { bottom: "15%", right: "6%", rotate: 0, scale: 1 },
      ]),
    },
    bars: {
      sparkles: tag([
        { top: "10%", right: "8%", rotate: 0, scale: 0.7 },
      ]),
      lightnings: [],
    },
    analysis: {
      sparkles: tag([
        { top: "5%", left: "6%", rotate: 0, scale: 1 },
      ]),
      lightnings: tag([
        { bottom: "10%", right: "5%", rotate: 10, scale: 1 },
      ]),
    },
    share: {
      sparkles: tag([
        { top: "8%", right: "10%", rotate: 0, scale: 1 },
        { bottom: "12%", left: "8%", rotate: 0, scale: 0.6 },
        { top: "15%", left: "8%", rotate: 0, scale: 0.5 },
        { top: "20%", right: "6%", rotate: 0, scale: 0.6 },
      ]),
      lightnings: [],
    },
  };
}

module.exports = {
  DIMENSION_COLORS,
  DIMENSION_ICONS,
  buildDimensionCards,
  buildTagCards,
  buildRadar,
  buildAnalysisCards,
  buildAnalysisCardsBrief,
  buildAnalysisCardsFull,
  buildShareQuote,
  buildStrengths,
  buildBlindspots,
  buildTraits,
  buildReasoning,
  buildDetailInsight,
  buildResultInsight,
  buildDecorations,
  buildScribbleLineUri,
  parseHighlightSegments,
  SPARKLE_URI,
  LIGHTNING_URI,
  DOODLE_CURVE_URI,
  CARD_DOODLE_URI,
};
