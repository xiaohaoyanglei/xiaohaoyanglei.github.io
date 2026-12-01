// The words of the interface, in both languages. What the page says (news,
// papers, research …) is in app/content.ts.

import type { Locale } from "./i18n";

const enStrings = {
  skip: "Skip to content",
  newTab: " (opens in a new tab)",
  contents: "Contents",
  menuCv: "CV (PDF)",
  fullStop: ".",

  head: {
    backToTop: (name: string) => `${name}, back to the top`,
    localTimeIn: "Local time in ",
    pageBefore: "p.",
    pageBetween: "of",
    pageAfter: "",
  },

  moon: {
    phases: [
      "new moon",
      "waxing crescent",
      "first quarter",
      "waxing gibbous",
      "full moon",
      "waning gibbous",
      "last quarter",
      "waning crescent",
    ],
    idle: (city: string) => `The moon over ${city}`,
    tonight: (city: string, phase: string, percent: number) =>
      `Tonight’s moon over ${city}: ${phase}, ${percent}% illuminated`,
  },

  sky: {
    /** Shown instead of the constellation's name while the pointer is on it. */
    hint: "Turn the sky",
    /** Read out by screen readers after a switch. */
    switched: "The page is now in English.",
  },

  copy: {
    email: "Copy email address",
    bibtex: "Copy BibTeX",
    copied: "Copied",
    announce: (label: string) => `${label}: copied to clipboard`,
  },

  portrait: {
    resample: "Resample from fresh noise",
    resampleLabel: "Resample the portrait from fresh noise",
  },

  card: {
    label: "About the author",
    backToTop: ", back to the top of the page",
    corresponding: "Corresponding author",
  },

  abstract: "Abstract",
  indexTerms: "Index Terms",
  indexTermsJoin: ", ",
  indexTermsDash: "—",
  earlierNews: (count: number) => `Earlier news (${count})`,

  publications: {
    noteBefore: " Equal contribution. Hover or tap a figure to see the task it tackles. Full list on ",
    scholar: "Google Scholar",
    equalContribution: "equal contribution",
  },

  teaser: {
    moreditInput: "“third from the left”",
    moreditOutput: "only that one edited",
    blendemoInput: "one blended face",
    happy: "happy",
    surprise: "surprise",
    r2iInput: "RGB",
    r2iOutput: "infrared + fault mask",
    ganInput: "35 V switching input",
    ganOutput: "regulated 5 V output",
    fpgaInput: "FPGA fabric",
    fpgaOutput: "ASIC standard cells",
  },

  toy: {
    figureLabel: "Figure 1.",
    caption:
      "A toy action-conditioned world model. Choose an action (or use the arrow keys) and the next frame is denoised from noise, conditioned on it. The “model” is a hand-written renderer, not a trained network, so it never hallucinates.",
    label: "World model toy. Use the arrow keys or the buttons to act.",
    left: "Move left",
    jump: "Jump",
    wait: "Wait",
    right: "Move right",
    screen: (frame: number) => `Frame ${frame}: a small rover on a road at night, lit by street lamps.`,
    strip: "Frames rolled out so far",
    stripFrame: (frame: number, action: string) => `Frame ${frame}, ${action}`,
  },

  table: {
    label: "Table 1.",
    caption: "Education, experience, teaching and honours.",
    period: "Period",
    title: "Title",
    place: "Institution or venue",
  },

  visitorsNote: "Where readers of this page come from. Counts are page views, not people.",

  map: {
    summary: "Visitor statistics",
    total: "Total page views",
    countries: "Countries / regions",
    unknown: "Unknown location",
    world: "Approximate locations of visits",
    land: "Dotted world map",
    nearby: (count: number) => `${count} nearby locations`,
    views: (count: string, one: boolean) => `${count} ${one ? "page view" : "page views"}`,
    viewsInTotal: (count: string, one: boolean) => `${count} ${one ? "page view" : "page views"} in total`,
    marker: (label: string, views: string, breakdown: string) =>
      `${label}: ${views}.${breakdown ? ` ${breakdown}.` : ""} Approximate location.`,
    breakdownJoin: "; ",
    breakdownItem: (name: string, count: string) => `${name}: ${count}`,
    approximate: "Approximate location",
    approximateGroup: "Approximate locations · Page views by location",
    loading: "Loading visitor statistics…",
    unconfigured: "Visitor statistics will appear here once tracking is connected.",
    error: "Visitor statistics are temporarily unavailable.",
    retry: "Try again",
    empty: "No visits recorded yet. The map will fill as readers arrive.",
    noPoints: "Visits are recorded below. Detailed locations are not available yet.",
    legend: "Map legend",
    past: "Earlier visits",
    recent: "Visited in the last 24 hours",
    size: "Point size reflects page views",
    detected: "Your approximate location: ",
    truncated: (count: string) =>
      `${count} locations have been recorded. The map shows at most 200; the country totals below include all visits.`,
    regions: "Regional statistics",
    regionsCaption: "Page views by country or region",
    region: "Country / region",
    pageViews: "Page views",
    noRegions: "No regional visits have been recorded yet.",
    regionsLoading: "Loading regional statistics…",
    regionsUnavailable: "Regional statistics are not available yet.",
    note: "Hover, focus, or tap a point for local page views. Overlapping dots share a point with separate counts. Totals include repeat visits and visits without a detailed location; locations are approximate.",
    creditBefore: (started: string | null) =>
      `Statistics hosted on Cloudflare.${started ? ` New statistics began ${started}.` : " A new record begins with this migration."} Map data: `,
    noscript: "Enable JavaScript to load live visitor counts. The map background is available without it.",
  },

  thanks: {
    label: "Acknowledgements.",
    /** Followed by the time in the sky's city. */
    before: (city: string) =>
      `Thanks for reading. The moon in the running head follows tonight’s real lunar phase as seen from ${city}, where it is `,
    after:
      " right now. The constellation is the language switch: turn the Southern Cross over Melbourne into the Big Dipper over Suzhou and the page turns Chinese, under the same moon, the other way up.",
  },
  colophon: (year: number, name: string, updated: string) => `© ${year} ${name}. Last updated ${updated}. `,
  source: "Source",

  console: {
    hello: "☾ Hello, fellow night owl.",
    body: "The portrait on this page is denoised from fresh Gaussian noise on every visit (40 steps, cosine schedule).\nIf you read source code for fun, we should talk: ",
  },
};

export type Strings = typeof enStrings;

const zhStrings: Strings = {
  skip: "跳到正文",
  newTab: "（在新标签页中打开）",
  contents: "目录",
  menuCv: "英文简历（PDF）",
  fullStop: "。",

  head: {
    backToTop: (name) => `${name}，回到页首`,
    localTimeIn: "当地时间：",
    pageBefore: "第",
    pageBetween: "/",
    pageAfter: "页",
  },

  moon: {
    phases: ["新月", "蛾眉月", "上弦月", "盈凸月", "满月", "亏凸月", "下弦月", "残月"],
    idle: (city) => `${city}的月亮`,
    tonight: (city, phase, percent) => `今晚${city}的月亮：${phase}，照亮 ${percent}%`,
  },

  sky: {
    hint: "转动星空",
    switched: "页面已切换为中文。",
  },

  copy: {
    email: "复制邮箱地址",
    bibtex: "复制 BibTeX",
    copied: "已复制",
    announce: (label) => `${label}：已复制到剪贴板`,
  },

  portrait: {
    resample: "从新的噪声重新采样",
    resampleLabel: "从新的噪声重新采样这张照片",
  },

  card: {
    label: "关于作者",
    backToTop: "，回到页首",
    corresponding: "通讯作者",
  },

  abstract: "摘要",
  indexTerms: "关键词",
  indexTermsJoin: "；",
  indexTermsDash: "：",
  earlierNews: (count) => `更早的动态（${count}）`,

  publications: {
    noteBefore: " 同等贡献。悬停或轻点配图，看看论文要解决的任务。完整列表见",
    scholar: "谷歌学术",
    equalContribution: "同等贡献",
  },

  teaser: {
    moreditInput: "“左起第三个”",
    moreditOutput: "只改这一个",
    blendemoInput: "一张混合情绪的脸",
    happy: "高兴",
    surprise: "惊讶",
    r2iInput: "RGB 图像",
    r2iOutput: "红外 + 故障掩码",
    ganInput: "35 V 开关输入",
    ganOutput: "稳压 5 V 输出",
    fpgaInput: "FPGA 逻辑阵列",
    fpgaOutput: "ASIC 标准单元",
  },

  toy: {
    figureLabel: "图 1",
    caption:
      "一个玩具版的动作条件世界模型。选一个动作（或按方向键），下一帧就以它为条件，从噪声中去噪得到。这里的“模型”是手写的渲染器，不是训练出来的网络，所以从不产生幻觉。",
    label: "世界模型玩具。用方向键或按钮选择动作。",
    left: "向左",
    jump: "跳跃",
    wait: "等待",
    right: "向右",
    screen: (frame) => `第 ${frame} 帧：夜里的路上有一辆小车，路灯照着它。`,
    strip: "已推演的帧",
    stripFrame: (frame, action) =>
      `第 ${frame} 帧，${({ left: "向左", jump: "跳跃", wait: "等待", right: "向右" } as Record<string, string>)[action] ?? action}`,
  },

  table: {
    label: "表 1",
    caption: "教育、科研与工作、教学和荣誉。",
    period: "时间",
    title: "名称",
    place: "单位或会议",
  },

  visitorsNote: "本页的读者来自哪里。统计的是浏览次数，不是人数。",

  map: {
    summary: "访客统计",
    total: "总浏览次数",
    countries: "国家 / 地区",
    unknown: "位置未知",
    world: "访问的大致位置",
    land: "点阵世界地图",
    nearby: (count) => `相邻的 ${count} 个地点`,
    views: (count) => `${count} 次浏览`,
    viewsInTotal: (count) => `共 ${count} 次浏览`,
    marker: (label, views, breakdown) => `${label}：${views}。${breakdown ? `${breakdown}。` : ""}大致位置。`,
    breakdownJoin: "；",
    breakdownItem: (name, count) => `${name}：${count}`,
    approximate: "大致位置",
    approximateGroup: "大致位置 · 各地浏览次数",
    loading: "正在加载访客统计…",
    unconfigured: "接入统计后，访客数据会显示在这里。",
    error: "访客统计暂时无法加载。",
    retry: "重试",
    empty: "还没有访问记录。读者到来后，地图会逐渐亮起来。",
    noPoints: "访问已计入下方统计，暂时没有详细位置。",
    legend: "地图图例",
    past: "较早的访问",
    recent: "最近 24 小时的访问",
    size: "圆点越大，浏览越多",
    detected: "你的大致位置：",
    truncated: (count) => `已记录 ${count} 个地点。地图最多显示 200 个，下方的国家 / 地区合计包含全部访问。`,
    regions: "分地区统计",
    regionsCaption: "各国家 / 地区的浏览次数",
    region: "国家 / 地区",
    pageViews: "浏览次数",
    noRegions: "还没有分地区的访问记录。",
    regionsLoading: "正在加载分地区统计…",
    regionsUnavailable: "暂时没有分地区统计。",
    note: "悬停、聚焦或轻点圆点，可以查看当地的浏览次数。重叠的地点合并成一个圆点，但分别计数。总数包含重复访问和没有详细位置的访问；位置都是大致位置。",
    creditBefore: (started) =>
      `统计托管于 Cloudflare，${started ? `自 ${started}起重新计数` : "迁移后重新计数"}。地图数据：`,
    noscript: "启用 JavaScript 后可加载实时访客统计；不启用也能看到地图底图。",
  },

  thanks: {
    label: "致谢",
    before: (city) => `感谢你读到这里。页眉里的月亮，是今晚从${city}望见的真实月相，那里现在是 `,
    after: "。那组星星是语言开关：把苏州的北斗转成墨尔本的南十字，页面就变成英文；头顶还是同一轮月亮，只是上下颠倒。",
  },
  colophon: (year, name, updated) => `© ${year} ${name}。最后更新于 ${updated}。`,
  source: "源代码",

  console: {
    hello: "☾ 你好，夜猫子。",
    body: "这一页的照片，每次打开都是从全新的高斯噪声里去噪得到的（40 步，余弦调度）。\n如果你也喜欢读源代码，来聊聊：",
  },
};

export const strings: Record<Locale, Strings> = { en: enStrings, zh: zhStrings };
