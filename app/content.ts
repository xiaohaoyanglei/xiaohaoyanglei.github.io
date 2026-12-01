// All homepage text lives here, in both languages. Edit this file to add news,
// papers or links; app/homepage.tsx only arranges it. The words of the interface
// itself (buttons, labels, the visitor map) are in app/strings.ts.
//
// { en: "…", zh: "…" } is one text in two languages; a plain string reads the
// same in both. In the research paragraphs, [@id] cites the paper with that id.

import type { Locale, Text } from "./i18n";

export const profile = {
  name: { en: "Xiaohaoyang Lei", zh: "雷肖浩阳" },
  /** The name on the papers, shown under the Chinese name. */
  latinName: "Xiaohaoyang Lei",
  email: "xlei0009@student.monash.edu",
  scholar: "https://scholar.google.com/citations?hl=en&user=xVA6DYcAAAAJ",
  github: "https://github.com/xiaohaoyanglei",
  cv: "/xiaohaoyang-lei-cv.pdf",
  repository: "https://github.com/xiaohaoyanglei/xiaohaoyanglei.github.io",
  portrait: "/portrait-crop.jpg",
  portraitAlt: {
    en: "Xiaohaoyang Lei with arms outstretched in front of a Monash University billboard",
    zh: "雷肖浩阳张开双臂，站在蒙纳士大学的巨幅海报前",
  },
  lastUpdated: { en: "December 2026", zh: "2026 年 12 月" },
  /** The arXiv-style stamp in the title page margin. */
  stamp: "xiaohaoyanglei.github.io  [cs.CV]  Dec 2026",
};

/**
 * Each language has its own night sky: the city whose clock and moon the page
 * shows, the hemisphere (which way up the moon is) and the constellation that
 * switches languages.
 */
export const skies: Record<Locale, { city: string; timeZone: string; southern: boolean; constellation: string }> = {
  en: { city: "Melbourne", timeZone: "Australia/Melbourne", southern: true, constellation: "Southern Cross" },
  zh: { city: "苏州", timeZone: "Asia/Shanghai", southern: false, constellation: "北斗七星" },
};

/** Title and description for browser tabs, search engines and link previews. */
export const pageMeta: Record<Locale, { title: string; description: string; siteName: string; keywords: string[] }> = {
  en: {
    title: "Xiaohaoyang Lei | Academic Homepage",
    description:
      "Xiaohaoyang Lei, M.Sc. student at Monash University, works on generative models for image editing and video generation, with earlier work in affective computing and computer vision.",
    siteName: "Xiaohaoyang Lei",
    keywords: [
      "Xiaohaoyang Lei",
      "image editing",
      "video generation",
      "diffusion models",
      "world models",
      "computer vision",
      "affective computing",
      "Monash University",
    ],
  },
  zh: {
    title: "雷肖浩阳 | 学术主页",
    description:
      "雷肖浩阳（Xiaohaoyang Lei），蒙纳士大学硕士研究生，研究面向图像编辑与视频生成的生成模型，此前从事情感计算与计算机视觉研究。",
    siteName: "雷肖浩阳",
    keywords: [
      "雷肖浩阳",
      "Xiaohaoyang Lei",
      "图像编辑",
      "视频生成",
      "扩散模型",
      "世界模型",
      "计算机视觉",
      "情感计算",
      "蒙纳士大学",
    ],
  },
};

/** Buttons under the email, on the title page and in the margin card. */
export const profileLinks = [
  { id: "scholar", label: { en: "Google Scholar", zh: "谷歌学术" }, href: profile.scholar },
  { id: "github", label: "GitHub", href: profile.github },
  { id: "cv", label: { en: "CV", zh: "英文简历" }, href: profile.cv },
] as const;

/** Title page, laid out like the first page of a paper. Keep it short. */
export const titlePage: {
  affiliations: { mark: string; name: Text }[];
  abstract: Text;
  indexTerms: Record<Locale, string[]>;
} = {
  affiliations: [
    { mark: "1", name: { en: "Monash University", zh: "蒙纳士大学" } },
    {
      mark: "2",
      name: {
        en: "Southeast University–Monash University Joint International School (Suzhou)",
        zh: "东南大学-蒙纳士大学国际学院（苏州）",
      },
    },
  ],
  abstract: {
    en: "I’m an M.Sc. student at Monash University working on generative models for image editing and video generation. Lately I’ve been drawn to action-conditioned video world models, which predict how a scene unfolds given what an agent does.",
    zh: "我是蒙纳士大学的硕士研究生，研究面向图像编辑与视频生成的生成模型。最近尤其着迷于动作条件的视频世界模型：给定智能体的动作，预测场景接下来会如何展开。",
  },
  indexTerms: {
    en: ["Image editing", "video generation", "diffusion models", "world models"],
    zh: ["图像编辑", "视频生成", "扩散模型", "世界模型"],
  },
};

export type Chapter = { id: string; number: string; label: Text };

export const chapters = [
  { id: "about", number: "", label: { en: "Abstract", zh: "摘要" } },
  { id: "news", number: "1", label: { en: "News", zh: "动态" } },
  { id: "publications", number: "2", label: { en: "Publications", zh: "论文" } },
  { id: "research", number: "3", label: { en: "Research", zh: "研究" } },
  { id: "background", number: "4", label: { en: "Background", zh: "经历" } },
  { id: "visitors", number: "A", label: { en: "Visitors", zh: "访客" } },
] as const satisfies readonly Chapter[];

/** How many news items show before the rest fold under "Earlier news". */
export const visibleNews = 4;

export type NewsItem = {
  date: Text;
  text: Text;
  /** Optional closing words that always stay on one line. */
  signoff?: Text;
  /** Optional in-page or external link appended to the item. */
  link?: { label: Text; href: string };
};

const paperLink = { en: "Paper", zh: "论文" };

export const news: NewsItem[] = [
  {
    date: { en: "Dec 2026", zh: "2026.12" },
    text: {
      en: "MorEdit, my first-author paper on ordinally referenced image editing, was accepted to AAAI 2027.",
      zh: "第一作者论文 MorEdit（序数指代图像编辑）被 AAAI 2027 录用。",
    },
    signoff: { en: "See you in Montréal!", zh: "我们 Montréal 见！" },
    link: { label: paperLink, href: "#pub-moredit" },
  },
  {
    date: { en: "May 2026", zh: "2026.05" },
    text: {
      en: "BlendEmo, our co-first-author paper on blended emotion recognition, was presented as an oral at IEEE FG 2026.",
      zh: "共同第一作者论文 BlendEmo（混合情绪识别）在 IEEE FG 2026 上作口头报告。",
    },
    link: { label: paperLink, href: "#pub-blendemo" },
  },
  {
    date: "2025",
    text: {
      en: "Started the M.Sc. in Data Science at Monash University, and joined the Southeast University–Monash University Joint International School (Suzhou) as a research assistant.",
      zh: "入读蒙纳士大学数据科学硕士，并加入东南大学-蒙纳士大学国际学院（苏州），任研究助理。",
    },
  },
  {
    date: "2025",
    text: {
      en: "Teaching assistant for Fundamentals of Artificial Intelligence, Machine Learning, and Natural Language Processing.",
      zh: "担任人工智能基础、机器学习、自然语言处理三门课程的助教。",
    },
  },
  {
    date: "2024",
    text: {
      en: "Graduated from the University of Liverpool with a B.Eng. in Electrical Engineering and Electronics.",
      zh: "毕业于利物浦大学，获电子电气工程工学学士学位。",
    },
  },
  {
    date: { en: "Sep 2023", zh: "2023.09" },
    text: {
      en: "Our monolithic GaN DC–DC floating buck converter was published in Semiconductor Science and Technology.",
      zh: "合作论文“单片集成 GaN 浮动降压 DC–DC 变换器”发表于 Semiconductor Science and Technology。",
    },
    link: { label: "DOI", href: "https://doi.org/10.1088/1361-6641/ace648" },
  },
  {
    date: "2023",
    text: {
      en: "Presented R2I, my first-author paper on photovoltaic fault diagnosis, as an oral at IEEE-EPEE 2023.",
      zh: "第一作者论文 R2I（光伏故障诊断）在 IEEE-EPEE 2023 上作口头报告。",
    },
    link: { label: paperLink, href: "#pub-r2i" },
  },
  {
    date: "2022",
    text: {
      en: "Best Poster Award at the International Forum on Wide Bandgap Semiconductors (IFWS).",
      zh: "获国际第三代半导体论坛（IFWS）最佳海报奖。",
    },
  },
];

export type TeaserKind = "moredit" | "blendemo" | "r2i" | "gan" | "fpga";

export type Tag = "oral" | "journal" | "toAppear" | "firstAuthor" | "coFirstAuthor" | "soleAuthor";

export const tagLabels: Record<Tag, Text> = {
  oral: { en: "Oral", zh: "口头报告" },
  journal: { en: "Journal", zh: "期刊" },
  toAppear: { en: "To appear", zh: "已录用" },
  firstAuthor: { en: "First author", zh: "第一作者" },
  coFirstAuthor: { en: "Co-first author", zh: "共同第一作者" },
  soleAuthor: { en: "Sole author", zh: "独立作者" },
};

export type Publication = {
  id: string;
  title: string;
  /** Author names as printed. The site owner's name is highlighted automatically. */
  authors: string[];
  /** Authors marked with an asterisk (equal contribution). */
  equalContribution?: string[];
  venue: string;
  /** Short form used in citation previews, e.g. "IEEE FG 2026". */
  venueShort: string;
  year: number;
  tags: Tag[];
  summary: Text;
  teaser: TeaserKind;
  links: { label: string; href: string }[];
  bibtex: string;
};

export const selfName = "X. Lei";

export const publications: Publication[] = [
  {
    id: "moredit",
    title: "Ordinally Referenced Image Editing: ORIE-Bench and the MorEdit Verification-Guided Agent",
    authors: ["X. Lei", "K. Cheng", "H. Li", "K. Ma", "C. Chen"],
    venue: "AAAI Conference on Artificial Intelligence",
    venueShort: "AAAI 2027",
    year: 2027,
    tags: ["toAppear", "firstAuthor"],
    summary: {
      en: "Edits the one instance an instruction singles out by order (“the third person from the left”) among several of the same kind. Introduces the ORIE-25K dataset, ORIE-Bench, and MorEdit, an agent that verifies each edit before committing it.",
      zh: "同类目标成群出现时，只编辑指令按次序点名的那一个（例如“左起第三个人”）。构建 ORIE-25K 数据集与 ORIE-Bench 基准，并提出智能体 MorEdit：每一步编辑都先验证、再提交。",
    },
    teaser: "moredit",
    links: [],
    bibtex: `@inproceedings{lei2027moredit,
  title     = {Ordinally Referenced Image Editing: {ORIE-Bench} and the {MorEdit} Verification-Guided Agent},
  author    = {Lei, Xiaohaoyang and Cheng, Kai and Li, Haojie and Ma, Kai and Chen, Cunjian},
  booktitle = {Proceedings of the AAAI Conference on Artificial Intelligence},
  year      = {2027},
  note      = {To appear}
}`,
  },
  {
    id: "blendemo",
    title:
      "BlendEmo: Structured set prediction and pair-conditioned ratio modeling for blended emotion recognition",
    authors: ["K. Cheng", "X. Lei", "R. Wang", "H. Li", "C. Chen"],
    equalContribution: ["K. Cheng", "X. Lei"],
    venue: "IEEE International Conference on Automatic Face and Gesture Recognition (FG)",
    venueShort: "IEEE FG 2026",
    year: 2026,
    tags: ["oral", "coFirstAuthor"],
    summary: {
      en: "Recognises which two emotions are blended in a face and how much each contributes, using structured set prediction with pair-conditioned ratio decoding.",
      zh: "识别一张脸上混合了哪两种情绪、各占多少：用结构化集合预测找出情绪对，再以情绪对为条件解码比例。",
    },
    teaser: "blendemo",
    links: [],
    bibtex: `@inproceedings{cheng2026blendemo,
  title     = {{BlendEmo}: Structured set prediction and pair-conditioned ratio modeling for blended emotion recognition},
  author    = {Cheng, K. and Lei, X. and Wang, R. and Li, H. and Chen, C.},
  booktitle = {Proceedings of the IEEE International Conference on Automatic Face and Gesture Recognition (FG)},
  year      = {2026}
}`,
  },
  {
    id: "r2i",
    title:
      "R2I: A deep fault diagnosis semantic segmentation system based on knowledge distillation in photovoltaic panels",
    authors: ["X. Lei", "K. Ma", "J. Zhao"],
    venue: "International Conference on Energy, Power and Electrical Engineering (IEEE-EPEE)",
    venueShort: "IEEE-EPEE 2023",
    year: 2023,
    tags: ["oral", "firstAuthor"],
    summary: {
      en: "Distils an RGB U-Net teacher into a lightweight infrared student to segment panel faults, then estimates severity from the predicted defect area.",
      zh: "把 RGB U-Net 教师网络蒸馏成轻量的红外学生网络，用来分割光伏面板故障，再由预测的缺陷面积估计严重程度。",
    },
    teaser: "r2i",
    links: [],
    bibtex: `@inproceedings{lei2023r2i,
  title     = {{R2I}: A deep fault diagnosis semantic segmentation system based on knowledge distillation in photovoltaic panels},
  author    = {Lei, X. and Ma, K. and Zhao, J.},
  booktitle = {International Conference on Energy, Power and Electrical Engineering (IEEE-EPEE)},
  year      = {2023}
}`,
  },
  {
    id: "gan",
    title: "A 35 V–5 V monolithic integrated GaN-based DC–DC floating buck converter",
    authors: ["Y. Zhu", "H. Su", "F. Li", "A. Li", "X. Lei", "M. Cui", "W.-C. Lai", "H. Wen", "W. Liu"],
    venue: "Semiconductor Science and Technology, vol. 38, no. 9, 095001",
    venueShort: "Semiconductor Science and Technology 2023",
    year: 2023,
    tags: ["journal"],
    summary: {
      en: "A GaN power IC that steps 35 V down to 5 V on a single chip. I worked on device characterisation, converter measurement and the paper's figures.",
      zh: "在单颗芯片上把 35 V 降到 5 V 的 GaN 功率集成电路。我参与了器件表征、变换器测试和论文作图。",
    },
    teaser: "gan",
    links: [{ label: "DOI", href: "https://doi.org/10.1088/1361-6641/ace648" }],
    bibtex: `@article{zhu2023gan,
  title   = {A 35 {V}--5 {V} monolithic integrated {GaN}-based {DC}--{DC} floating buck converter},
  author  = {Zhu, Yuhao and Su, Haodong and Li, Fan and Li, Ang and Lei, Xiaohaoyang and Cui, Miao and Lai, Wen-Cheng and Wen, Huiqing and Liu, Wen},
  journal = {Semiconductor Science and Technology},
  volume  = {38},
  number  = {9},
  pages   = {095001},
  year    = {2023},
  doi     = {10.1088/1361-6641/ace648}
}`,
  },
  {
    id: "fpga",
    title: "Review on the FPGA design optimization for ASIC",
    authors: ["X. Lei"],
    venue: "International Conference on Software Engineering and Machine Learning (ICSEML), vol. 4, pp. 524–531",
    venueShort: "ICSEML 2023",
    year: 2023,
    tags: ["soleAuthor"],
    summary: {
      en: "Surveys how FPGA prototyping and optimisation techniques carry over into ASIC design flows.",
      zh: "综述 FPGA 原型验证与优化技术如何延续到 ASIC 设计流程。",
    },
    teaser: "fpga",
    links: [],
    bibtex: `@inproceedings{lei2023fpga,
  title     = {Review on the {FPGA} design optimization for {ASIC}},
  author    = {Lei, X.},
  booktitle = {International Conference on Software Engineering and Machine Learning (ICSEML)},
  volume    = {4},
  pages     = {524--531},
  year      = {2023}
}`,
  },
];

/** The Research section. [@id] becomes a numbered citation with a hover preview. */
export const research: { id: string; label: Text; text: Text }[] = [
  {
    id: "now",
    label: { en: "Now.", zh: "当下" },
    text: {
      en: "Generative models for images and video. I’m interested in edits that change exactly what an instruction asks for and leave everything else alone [@moredit], and in video generation that stays consistent from one frame to the next.",
      zh: "图像与视频的生成模型。我关心两件事：编辑只改指令要改的地方，其余一概不动 [@moredit]；生成的视频从上一帧到下一帧始终一致。",
    },
  },
  {
    id: "next",
    label: { en: "Next.", zh: "接下来" },
    text: {
      en: "Action-conditioned video world models, which roll a scene forward frame by frame given an agent’s actions: a step from generating video towards simulating the world it shows. Figure 1 is a toy version.",
      zh: "动作条件的视频世界模型：按智能体的动作逐帧推演场景，从生成一段视频，走向模拟视频里的那个世界。图 1 是个玩具版。",
    },
  },
  {
    id: "before",
    label: { en: "Before.", zh: "此前" },
    text: {
      en: "Blended emotion recognition with structured set prediction [@blendemo], RGB-to-infrared distillation for photovoltaic fault segmentation [@r2i], and, as an undergraduate across XJTLU and Liverpool, measuring GaN power ICs [@gan].",
      zh: "用结构化集合预测识别混合情绪 [@blendemo]；用 RGB 到红外的知识蒸馏分割光伏故障 [@r2i]；本科在西交利物浦大学和利物浦大学期间，参与 GaN 功率集成电路的测试 [@gan]。",
    },
  },
];

export type BackgroundEntry = { when: Text; title: Text; place: Text; note?: Text };

const sinceNow = { en: "2025 – now", zh: "2025 至今" };
const jointSchool = titlePage.affiliations[1].name;

export const education: BackgroundEntry[] = [
  {
    when: "2025 – 27",
    title: { en: "M.Sc. Data Science", zh: "数据科学硕士" },
    place: titlePage.affiliations[0].name,
    note: { en: "Melbourne, Australia; expected January 2027", zh: "澳大利亚墨尔本，预计 2027 年 1 月毕业" },
  },
  {
    when: "2020 – 24",
    title: { en: "B.Eng. Electrical Engineering and Electronics", zh: "电子电气工程工学学士" },
    place: { en: "University of Liverpool", zh: "利物浦大学" },
    note: {
      en: "2+2 joint programme with XJTLU, Liverpool, UK",
      zh: "与西交利物浦大学 2+2 联合培养，英国利物浦",
    },
  },
];

export const experience: BackgroundEntry[] = [
  {
    when: sinceNow,
    title: { en: "Research Assistant", zh: "研究助理" },
    place: jointSchool,
    note: {
      en: "Diffusion models for image and video generation and editing in computer vision. Research interests include aligning world action models (WAMs) with real-world physics in embodied AI.",
      zh: "聚焦机器视觉中的扩散式图像与视频生成及编辑，关注具身智能中世界动作模型（WAM）的物理对齐。",
    },
  },
  {
    when: "2024",
    title: { en: "Embedded Software Engineer Intern", zh: "嵌入式软件工程师实习生" },
    place: "BEHOME",
    note: {
      en: "Developed an emergency-broadcast application and tested IoT RF modules (Zigbee Ember / TI, LoRa base-station / patch); documented test results.",
      zh: "开发应急广播应用，测试物联网射频模块（Zigbee Ember / TI、LoRa 基站 / 贴片模块），整理测试文档。",
    },
  },
  {
    when: "2022 – 23",
    title: { en: "Research Assistant", zh: "研究助理" },
    place: {
      en: "Xi’an Jiaotong–Liverpool University, Nano-Micro Fabrication Laboratory",
      zh: "西交利物浦大学微纳加工实验室",
    },
    note: {
      en: "Assisted with IC design, collected experimental data, operated lithography and etching equipment across multiple chip fabrication runs, and drafted and revised a journal manuscript.",
      zh: "协助集成电路设计与实验数据采集，操作光刻及刻蚀设备并完成多批次流片，撰写并修订期刊论文初稿。",
    },
  },
];

export const teaching: BackgroundEntry[] = [
  {
    when: sinceNow,
    title: { en: "Teaching Assistant", zh: "课程助教" },
    place: jointSchool,
    note: {
      en: "FIT5047 AI, FIT5201 ML, FIT5217 NLP: tutorials, consultations, assignment marking and interviews.",
      zh: "FIT5047 人工智能、FIT5201 机器学习、FIT5217 自然语言处理：负责辅导课、答疑、作业评分与面试。",
    },
  },
];

const oralPresentation = { en: "Oral Presentation", zh: "口头报告" };

export const honours: BackgroundEntry[] = [
  {
    when: "2026",
    title: oralPresentation,
    place: {
      en: "IEEE International Conference on Automatic Face and Gesture Recognition (FG\u00a02026)",
      zh: "IEEE 国际自动人脸与手势识别会议（FG\u00a02026）",
    },
  },
  {
    when: "2023",
    title: oralPresentation,
    place: {
      en: "International Conference on Energy, Power and Electrical Engineering (EPEE\u00a02023)",
      zh: "国际能源、电力与电气工程会议（EPEE\u00a02023）",
    },
  },
  {
    when: "2022",
    title: { en: "Best Poster Award", zh: "最佳海报奖" },
    place: {
      en: "International Forum on Wide Bandgap Semiconductors (IFWS\u00a02022)",
      zh: "国际第三代半导体论坛（IFWS\u00a02022）",
    },
  },
];

/** Table 1, one group of rows each. */
export const background: { id: string; label: Text; entries: BackgroundEntry[] }[] = [
  { id: "education", label: { en: "Education", zh: "教育" }, entries: education },
  { id: "experience", label: { en: "Research and industry", zh: "科研与工作" }, entries: experience },
  { id: "teaching", label: { en: "Teaching", zh: "教学" }, entries: teaching },
  { id: "honours", label: { en: "Honours", zh: "荣誉" }, entries: honours },
];
