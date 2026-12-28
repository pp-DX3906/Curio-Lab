/* Module-owned catalog and editable teaching content. */
const VisualData = {
  // Remote Bangumi references. The anime entry image field declares independently supplied local assets.
  "bangumiCoverUrls": {
    "259": "https://lain.bgm.tv/r/800/pic/cover/l/cf/a0/259_BlBeX.jpg",
    "290": "https://lain.bgm.tv/r/800/pic/cover/l/f9/0f/290_6Qi5Q.jpg",
    "315": "https://lain.bgm.tv/r/800/pic/cover/l/ad/13/315_Z84F1.jpg",
    "880": "https://lain.bgm.tv/r/800/pic/cover/l/1f/50/880_Ny3w9.jpg",
    "899": "https://lain.bgm.tv/r/800/pic/cover/l/01/88/899_Q3F3X.jpg",
    "975": "https://lain.bgm.tv/r/800/pic/cover/l/92/97/975_YKuWd.jpg",
    "1424": "https://lain.bgm.tv/r/800/pic/cover/l/48/9d/1424_q8FMQ.jpg",
    "1510": "https://lain.bgm.tv/r/800/pic/cover/l/41/a6/1510_lo5O3.jpg",
    "1600": "https://lain.bgm.tv/r/800/pic/cover/l/9e/98/1600_dLcNL.jpg",
    "1608": "https://lain.bgm.tv/r/800/pic/cover/l/fa/af/1608_3I59P.jpg",
    "1940": "https://lain.bgm.tv/r/800/pic/cover/l/95/e6/1940_o9Lto.jpg",
    "3019": "https://lain.bgm.tv/r/800/pic/cover/l/a7/4c/3019_FfZq3.jpg",
    "3128": "https://lain.bgm.tv/r/800/pic/cover/l/df/f8/3128_4QNAH.jpg",
    "3425": "https://lain.bgm.tv/r/800/pic/cover/l/07/21/3425_9PQ1L.jpg",
    "4562": "https://lain.bgm.tv/r/800/pic/cover/l/44/54/4562_cGbgP.jpg",
    "9565": "https://lain.bgm.tv/r/800/pic/cover/l/84/45/9565_s98m3.jpg",
    "9717": "https://lain.bgm.tv/r/800/pic/cover/l/cb/57/9717_sAVag.jpg",
    "10380": "https://lain.bgm.tv/r/800/pic/cover/l/a9/79/10380_YwP4R.jpg",
    "23684": "https://lain.bgm.tv/r/800/pic/cover/l/09/07/23684_6OrHi.jpg",
    "23686": "https://lain.bgm.tv/r/800/pic/cover/l/2e/c8/23686_e36x9.jpg",
    "27364": "https://lain.bgm.tv/r/800/pic/cover/l/cd/38/27364_f432B.jpg",
    "55770": "https://lain.bgm.tv/r/800/pic/cover/l/78/c9/55770_HsJfh.jpg",
    "84171": "https://lain.bgm.tv/r/800/pic/cover/l/91/d8/84171_5KpYZ.jpg",
    "100444": "https://lain.bgm.tv/r/800/pic/cover/l/ec/c7/100444_yGsJZ.jpg",
    "144357": "https://lain.bgm.tv/r/800/pic/cover/l/01/4b/144357_Lg83V.jpg",
    "160209": "https://lain.bgm.tv/r/800/pic/cover/l/20/15/160209_2UzU8.jpg",
    "183878": "https://lain.bgm.tv/r/800/pic/cover/l/1e/e2/183878_Fef1o.jpg",
    "248175": "https://lain.bgm.tv/r/800/pic/cover/l/2a/f7/248175_2w4zT.jpg",
    "328609": "https://lain.bgm.tv/r/800/pic/cover/l/e2/e7/328609_2EHLJ.jpg",
    "329906": "https://lain.bgm.tv/r/800/pic/cover/l/de/4a/329906_hmtVD.jpg",
    "341163": "https://lain.bgm.tv/r/800/pic/cover/l/b4/db/341163_l525N.jpg"
  },
  "animeCategories": [
    { "id": "action", "label": "热血 / 战斗" },
    { "id": "sports-school", "label": "运动 / 校园" },
    { "id": "fantasy-sci-fi", "label": "奇幻 / 科幻" },
    { "id": "romance-drama", "label": "恋爱 / 剧情" },
    { "id": "classics", "label": "大众经典 / 综合" }
  ],
  "animes": [
    {
      "id": "jujutsu",
      "name": "咒术回战",
      "category": "action",
      "bangumiId": 294993,
      "image": "anime-selection/anime-0.jpg"
    },
    {
      "id": "chainsaw",
      "name": "电锯人",
      "category": "action",
      "bangumiId": 321885,
      "image": "anime-selection/anime-1.jpg"
    },
    {
      "id": "eva",
      "name": "新世纪福音战士",
      "category": "fantasy-sci-fi",
      "bangumiId": 265,
      "image": "anime-selection/anime-2.jpg"
    },
    {
      "id": "demon",
      "name": "鬼灭之刃",
      "category": "action",
      "bangumiId": 245665,
      "image": "anime-selection/anime-3.jpg"
    },
    {
      "id": "ouran",
      "name": "樱兰高校",
      "category": "romance-drama",
      "bangumiId": 1487,
      "image": "anime-selection/anime-4.jpg"
    },
    {
      "id": "jojo",
      "name": "JOJO的奇妙冒险",
      "category": "action",
      "bangumiId": 43558,
      "image": "anime-selection/anime-5.jpg"
    },
    {
      "id": "hunter",
      "name": "全职猎人",
      "category": "action",
      "bangumiId": 21032,
      "image": "anime-selection/anime-6.jpg"
    },
    {
      "id": "frieren",
      "name": "葬送的芙莉莲",
      "category": "fantasy-sci-fi",
      "bangumiId": 400602,
      "image": "anime-selection/anime-7.jpg"
    },
    {
      "id": "gintama",
      "name": "银魂",
      "category": "classics",
      "bangumiId": 247,
      "image": "anime-selection/anime-8.jpg"
    },
    { "id": "naruto", "name": "火影忍者", "category": "action", "bangumiId": 3425 },
    { "id": "one-piece", "name": "航海王（海贼王）", "category": "action", "bangumiId": 975 },
    { "id": "bleach", "name": "死神（BLEACH）", "category": "action", "bangumiId": 1600 },
    { "id": "dragon-ball", "name": "龙珠", "category": "action", "bangumiId": 9565 },
    { "id": "fullmetal-alchemist", "name": "钢之炼金术师", "category": "action", "bangumiId": 315 },
    { "id": "reborn", "name": "家庭教师", "category": "action", "bangumiId": 4562 },
    { "id": "bungo-stray-dogs", "name": "文豪野犬", "category": "action", "bangumiId": 144357 },
    { "id": "haikyu", "name": "排球少年!!", "category": "sports-school", "bangumiId": 84171 },
    { "id": "slam-dunk", "name": "灌篮高手", "category": "sports-school", "bangumiId": 1608 },
    { "id": "kuroko-basketball", "name": "黑子的篮球", "category": "sports-school", "bangumiId": 23684 },
    { "id": "blue-lock", "name": "蓝色监狱", "category": "sports-school", "bangumiId": 341163 },
    { "id": "k-on", "name": "轻音少女", "category": "sports-school", "bangumiId": 1424 },
    { "id": "bocchi-the-rock", "name": "孤独摇滚！", "category": "sports-school", "bangumiId": 328609 },
    { "id": "fate-stay-night", "name": "Fate/stay night", "category": "fantasy-sci-fi", "bangumiId": 290 },
    { "id": "sword-art-online", "name": "刀剑神域", "category": "fantasy-sci-fi", "bangumiId": 23686 },
    { "id": "madoka-magica", "name": "魔法少女小圆", "category": "fantasy-sci-fi", "bangumiId": 9717 },
    { "id": "cardcaptor-sakura", "name": "魔卡少女樱", "category": "fantasy-sci-fi", "bangumiId": 1940 },
    { "id": "sailor-moon", "name": "美少女战士", "category": "fantasy-sci-fi", "bangumiId": 1510 },
    { "id": "natsume", "name": "夏目友人帐", "category": "fantasy-sci-fi", "bangumiId": 259 },
    { "id": "fruits-basket", "name": "水果篮子", "category": "romance-drama", "bangumiId": 880 },
    { "id": "kaguya-sama", "name": "辉夜大小姐想让我告白", "category": "romance-drama", "bangumiId": 248175 },
    { "id": "your-lie-in-april", "name": "四月是你的谎言", "category": "romance-drama", "bangumiId": 100444 },
    { "id": "violet-evergarden", "name": "紫罗兰永恒花园", "category": "romance-drama", "bangumiId": 183878 },
    { "id": "detective-conan", "name": "名侦探柯南", "category": "classics", "bangumiId": 899 },
    { "id": "pokemon", "name": "宝可梦", "category": "classics", "bangumiId": 3019 },
    { "id": "digimon", "name": "数码宝贝", "category": "classics", "bangumiId": 3128 },
    { "id": "spy-family", "name": "间谍过家家", "category": "classics", "bangumiId": 329906 }
  ],
  "roles": [
    {
      "id": "gojo",
      "name": "五条悟",
      "anime": "jujutsu",
      "image": "anime-selection/role-0.jpg",
      "crop": null
    },
    {
      "id": "geto",
      "name": "夏油杰",
      "anime": "jujutsu",
      "image": "anime-selection/role-1.jpg",
      "crop": null
    },
    {
      "id": "megumi",
      "name": "伏黑惠",
      "anime": "jujutsu",
      "image": "anime-selection/role-2.jpg",
      "crop": null
    },
    {
      "id": "nanami",
      "name": "七海建人",
      "anime": "jujutsu",
      "image": "anime-selection/role-3.jpg",
      "crop": null
    },
    {
      "id": "yuji",
      "name": "虎杖悠仁",
      "anime": "jujutsu",
      "image": "anime-selection/role-4.jpg",
      "crop": null
    },
    {
      "id": "yuta",
      "name": "乙骨忧太",
      "anime": "jujutsu",
      "image": "anime-selection/role-5.jpg",
      "crop": null
    },
    {
      "id": "nobara",
      "name": "钉崎野蔷薇",
      "anime": "jujutsu",
      "image": "anime-selection/role-6.jpg",
      "crop": null
    },
    {
      "id": "sukuna",
      "name": "两面宿傩",
      "anime": "jujutsu",
      "image": "anime-selection/role-7.jpg",
      "crop": null
    },
    {
      "id": "toji",
      "name": "伏黑甚尔",
      "anime": "jujutsu",
      "image": "roles-extra.png",
      "crop": [
        60,
        110,
        212,
        220,
        818,
        948
      ]
    },
    {
      "id": "maki",
      "name": "禅院真希",
      "anime": "jujutsu",
      "image": "roles-extra.png",
      "crop": [
        65,
        400,
        200,
        200,
        818,
        948
      ]
    },
    {
      "id": "inumaki",
      "name": "狗卷棘",
      "anime": "jujutsu",
      "image": "roles-extra.png",
      "crop": [
        65,
        675,
        200,
        200,
        818,
        948
      ]
    },
    {
      "id": "todo",
      "name": "东堂葵",
      "anime": "jujutsu",
      "image": "roles-sheet-12.png",
      "crop": [
        42,
        24,
        218,
        200,
        778,
        856
      ]
    },
    {
      "id": "mahito",
      "name": "真人",
      "anime": "jujutsu",
      "image": "roles-sheet-12.png",
      "crop": [
        35,
        605,
        220,
        210,
        778,
        856
      ]
    },
    {
      "id": "tanjiro",
      "name": "灶门炭治郎",
      "anime": "demon",
      "image": "posters/03.jpg",
      "crop": [
        220,
        800,
        280,
        280,
        864,
        1440
      ]
    },
    {
      "id": "denji",
      "name": "电次",
      "anime": "chainsaw",
      "image": "posters/01.jpg",
      "crop": [
        985,
        145,
        230,
        230,
        1440,
        1350
      ]
    },
    {
      "id": "aki",
      "name": "早川秋",
      "anime": "chainsaw",
      "image": "posters/01.jpg",
      "crop": [
        835,
        65,
        180,
        210,
        1440,
        1350
      ]
    },
    {
      "id": "rei",
      "name": "绫波丽",
      "anime": "eva",
      "image": "posters/02.jpg",
      "crop": [
        150,
        775,
        150,
        170,
        810,
        1440
      ]
    },
    {
      "id": "shinji",
      "name": "碇真嗣",
      "anime": "eva",
      "image": "posters/02.jpg",
      "crop": [
        415,
        670,
        150,
        170,
        810,
        1440
      ]
    },
    {
      "id": "haruhi",
      "name": "藤冈春绯",
      "anime": "ouran",
      "image": "posters/04.jpg",
      "crop": [
        280,
        755,
        210,
        210,
        864,
        1440
      ]
    },
    {
      "id": "tamaki",
      "name": "须王环",
      "anime": "ouran",
      "image": "posters/04.jpg",
      "crop": [
        625,
        580,
        210,
        210,
        864,
        1440
      ]
    },
    {
      "id": "giorno",
      "name": "乔鲁诺·乔巴拿",
      "anime": "jojo",
      "image": "posters/05.jpg",
      "crop": [
        225,
        300,
        195,
        220,
        1080,
        1440
      ]
    },
    {
      "id": "bruno",
      "name": "布鲁诺·布加拉提",
      "anime": "jojo",
      "image": "posters/05.jpg",
      "crop": [
        660,
        255,
        185,
        220,
        1080,
        1440
      ]
    },
    {
      "id": "gon",
      "name": "小杰",
      "anime": "hunter",
      "image": "posters/06.jpg",
      "crop": [
        310,
        160,
        235,
        250,
        966,
        1440
      ]
    },
    {
      "id": "killua",
      "name": "奇犽",
      "anime": "hunter",
      "image": "posters/06.jpg",
      "crop": [
        520,
        455,
        235,
        235,
        966,
        1440
      ]
    },
    {
      "id": "frieren",
      "name": "芙莉莲",
      "anime": "frieren",
      "image": "posters/07.jpg",
      "crop": [
        650,
        270,
        250,
        260,
        1080,
        1440
      ]
    },
    {
      "id": "fern",
      "name": "菲伦",
      "anime": "frieren",
      "image": "posters/07.jpg",
      "crop": [
        230,
        300,
        155,
        200,
        1080,
        1440
      ]
    },
    {
      "id": "gintoki",
      "name": "坂田银时",
      "anime": "gintama",
      "image": "posters/08.jpg",
      "crop": [
        470,
        230,
        220,
        220,
        1046,
        1440
      ]
    },
    {
      "id": "kagura",
      "name": "神乐",
      "anime": "gintama",
      "image": "posters/08.jpg",
      "crop": [
        105,
        260,
        160,
        190,
        1046,
        1440
      ]
    }
  ],
  "courses": [
    {
      "id": "gojo-makeup",
      "role": "gojo",
      "type": "makeup",
      "title": "五条悟 · 成男妆教",
      "subtitle": "从基础眼型到白眉、白色眼线",
      "time": "按自身练习节奏",
      "image": "gojo/final.png",
      "steps": [
        {
          "title": "观察角色，再确定眼线方向",
          "body": "先看五条悟的白发、浅色眉睫与利落眼型。选定平视照片，在自己的练习纸上标出眼头、眼尾和眉峰；只确定这次要练的一处变化。",
          "check": "能说出本次要练的一个角色特征。",
          "image": "anime-selection/role-0.jpg"
        },
        {
          "title": "眼型与阴影：先轻后深",
          "body": "完成基础底妆后，用冷灰棕少量建立眼窝。白色眼线先沿眼尾平拉，再对照自己的眼型调整；外眼头轮廓不要侵入眼内。",
          "check": "睁眼后白线清晰，阴影边界柔和。",
          "image": "gojo/eye.png"
        },
        {
          "title": "眼头与下眼缘：保留层次",
          "body": "灰粉色少量放在眼头外侧，余粉带向下眼缘。每加一次颜色都退远观察，避免把整片下眼睑涂成同一深度。",
          "check": "下眼缘仍能看出轻重过渡。",
          "image": "gojo/eye.png"
        },
        {
          "title": "白色下睫毛：分组描绘",
          "body": "使用明确适用于眼周的白色产品，分组画出下睫毛。棕红色只加在需要阴影的位置；先画一组，检查方向后再补。",
          "check": "下睫毛有长短差异，方向不杂乱。",
          "image": "gojo/eye.png"
        },
        {
          "title": "白眉与毛流：轮廓之后画细节",
          "body": "先用浅色轻定略上挑的眉形，再顺原有毛流加白色短线。眉睫只用对应部位适用的产品，不用手工颜料替代。",
          "check": "眉头轻，眉尾清晰，左右方向协调。",
          "image": "gojo/final.png"
        },
        {
          "title": "假发、服装与个人调整",
          "body": "白色假发分束留出眉眼，整理黑色高领和发际线的衔接。拍一张正面与一张侧面照，写下你为了自身脸型做的调整。蓝瞳不是完成课程的必要条件。",
          "check": "眼部细节可见，底妆和颈部衔接，保留个人调整记录。",
          "image": "gojo/final.png"
        }
      ],
      "materials": [
        [
          "base",
          "适合自己的底妆与定妆用品",
          "按需",
          "少量练习，观察肤色衔接。",
          "材料"
        ],
        [
          "eye",
          "眼周适用的棕、灰粉与白色产品",
          "按需",
          "确认产品适用部位；手工颜料不可用于眼周。",
          "材料"
        ],
        [
          "brow",
          "眉笔、眉睫适用白色产品",
          "按需",
          "顺毛流少量叠加。",
          "材料"
        ],
        [
          "tools",
          "干净的刷具、镜子、卸妆用品",
          "各 1 套",
          "使用自己的工具，完成后及时清洁。",
          "工具"
        ]
      ],
      "sources": [
        {
          "title": "原型已有 · 成男眼型视频",
          "url": "https://www.xiaohongshu.com/explore/6a589dd3000000000f0104ec?xsec_token=AByuWoV38hBpORnfq6HL4OfbjbX2CvDFkIBlziCj-INPs=&xsec_source=pc_user",
          "note": "小红书：一颗猫猫头（深圳接妆版）。外部链接可能需要登录；未验证可播放状态。"
        }
      ],
      "tag": "角色专项",
      "foundation": "male",
      "makeupLabel": "成男妆教",
      "skills": [
        "眼型观察",
        "分组毛流",
        "整体衔接"
      ]
    },
    {
      "id": "tanjiro-earrings",
      "role": "tanjiro",
      "type": "accessory",
      "title": "炭治郎 · 花札耳饰",
      "subtitle": "先做轻量纸质试样，再完成一对配饰",
      "time": "建议分 2 次练习，干燥另计",
      "image": "visual-earrings.svg",
      "steps": [
        {
          "title": "先做纸样，再试比例",
          "body": "在普通纸上画一枚约 25 × 50 mm 的长方形作为站内练习尺寸，贴近耳侧比对照片。尺寸是起点，可以调整；确定后用同一纸样描出左右两片。",
          "check": "两片叠放时轮廓一致，记录最终宽高。",
          "image": "visual-template.svg"
        },
        {
          "title": "剪裁与补强，保持轻薄",
          "body": "用薄卡纸制作两片，剪圆微小尖角。先在废料上试胶量；如需背衬，只贴一层薄纸，平放压实，等胶按说明干燥。",
          "check": "边缘不刮手，整体平整，左右厚度接近。",
          "image": "materials/visual-scissors.jpg"
        },
        {
          "title": "对照参考，绘制角色图案",
          "body": "用铅笔轻定位上方圆形和下部弧线，再完成放射线与底部阴影。最后给上方圆形上色，比较左右构图；保持角色图案特征，线条可由你调整。",
          "check": "左右圆形高度接近，线条分布有节奏。",
          "image": "visual-earrings.svg"
        },
        {
          "title": "先补强，再做连接孔",
          "body": "在背面顶部贴一小片透明胶带补强。孔位不要贴着边缘；在平整垫板上使用合适的打孔工具，先在废料试孔。不要拿在手里戳孔。",
          "check": "轻提连接位置时，纸面不撕裂或卷起。",
          "image": "visual-reinforce.svg"
        },
        {
          "title": "连接耳夹，调整悬垂方向",
          "body": "无耳洞可选合适的耳夹，也可先做展示挂件。用小连接环或细绳连接，检查闭合与朝向；需要钳子的步骤请在成人指导下完成。",
          "check": "左右正面朝前，连接件闭合，边缘不夹皮肤。",
          "image": "visual-reinforce.svg"
        },
        {
          "title": "完成检查与自己的改进",
          "body": "先手持轻晃检查，再短时间试戴；不舒适立即取下。检查重量、耳夹压力和悬垂方向，拍正面与背面照片，记录一处你改进的结构。",
          "check": "舒适、轻巧、连接可靠；没有通过检查则返回对应步骤。",
          "image": "visual-earrings.svg"
        }
      ],
      "materials": [
        [
          "card",
          "薄卡纸／水彩纸",
          "一小张，足够做左右两片",
          "有薄硬度的纸更易保持形状；先用废纸试比例。",
          "材料"
        ],
        [
          "color",
          "铅笔、橡皮、红黑灰绘画工具",
          "各 1 套",
          "用你已有的水彩笔或彩铅；先测试是否晕色。",
          "材料"
        ],
        [
          "adhesive",
          "纸艺胶或胶棒、透明胶带",
          "少量",
          "用于薄层粘合与孔位补强；遵循产品标签。",
          "材料"
        ],
        [
          "clip",
          "轻量耳夹与小连接环／细绳",
          "左右各 1 组",
          "没有合适佩戴配件时，先做展示挂件。",
          "材料"
        ],
        [
          "ruler",
          "尺子、普通废纸",
          "各 1 件",
          "记录成品宽高与试样结果。",
          "工具"
        ],
        [
          "scissors",
          "圆头剪刀、合适的打孔工具与垫板",
          "各 1 件",
          "先在废料试剪试孔；需要时请成人协助。",
          "工具"
        ]
      ],
      "sources": [
        {
          "id": "geekmom",
          "title": "GeekMom · 炭治郎纸质耳饰",
          "url": "https://geekdad.com/2021/02/geekmom-easy-paper-jewelry-inspired-by-demon-slayer/",
          "note": "Lisa Tate，2021。纸质材料与连接方式参考；站内步骤为独立整理的练习方案。"
        },
        {
          "id": "yoga",
          "title": "GyakuYoga · 塑料片耳饰与纸样",
          "url": "https://www.gyakuyoga.com/bougu/bougu-akusesari-tanjirou_En.html",
          "note": "0.5 mm 塑料片进阶路线；含原作者纸样与视频入口，不与站内纸质路线混用。"
        },
        {
          "id": "oriart",
          "title": "ORIART · 炭治郎折纸耳饰",
          "url": "https://origami-oriart.com/zh/tsukurikata/tanjiro_earings/",
          "note": "另一种折纸与挂绳方案，结构与纸卡路线不同，请按原作者步骤学习。"
        }
      ],
      "tag": "配饰制作"
    },
    {
      "id": "tanjiro-makeup",
      "role": "tanjiro",
      "type": "makeup",
      "title": "灶门炭治郎 眼妆",
      "subtitle": "圆润眼型、浓眉与坚定神态",
      "time": "按自身练习节奏",
      "image": "tanjiro-makeup/visual-tanjiro-step-08-comic-v2.png",
      "tag": "眼妆",
      "foundation": "shota",
      "makeupLabel": "眼妆",
      "skills": [
        "圆润眼型",
        "浓眉与眉峰",
        "整体衔接"
      ],
      "steps": [
        {
          "title": "浅棕眼影打底",
          "body": "浅棕薄铺上眼皮，余粉带过下眼缘，先统一底色。",
          "check": "颜色均匀，边缘没有明显色块。",
          "image": "tanjiro-makeup/visual-tanjiro-step-01-comic-v2.png",
          "change": "上眼皮浅棕铺色"
        },
        {
          "title": "调整双眼皮",
          "body": "需要时按原有褶皱试放合适尺寸的贴片，取自然圆润的弧度；不贴也可以继续。",
          "check": "自然睁闭眼睛，贴片舒适、不拉扯。",
          "image": "tanjiro-makeup/visual-tanjiro-step-02-comic-v2.png",
          "change": "贴出圆润双眼皮"
        },
        {
          "title": "红棕加强眼头与下眼缘",
          "body": "用红棕少量加深眼头外缘和下眼睑后半段，逐层晕开。",
          "check": "深浅有过渡，颜色不进入眼睛。",
          "image": "tanjiro-makeup/visual-tanjiro-step-03-comic-v2.png",
          "change": "眼头与下眼缘加红棕"
        },
        {
          "title": "画出平行圆润的卧蚕",
          "body": "沿自然饱满处下缘轻画棕色阴影，再刷开边界，保留圆眼轮廓。",
          "check": "卧蚕与眼型衔接，不形成生硬双线。",
          "image": "tanjiro-makeup/visual-tanjiro-step-04-comic-v2.png",
          "change": "卧蚕下缘画阴影"
        },
        {
          "title": "提亮眼头与卧蚕",
          "body": "米白色高光少量点在眼头外缘与卧蚕中段。",
          "check": "亮部集中，不把整片眼周涂白。",
          "image": "tanjiro-makeup/visual-tanjiro-step-05-comic-v2.png",
          "change": "眼头和卧蚕加高光"
        },
        {
          "title": "加深褶线，整理边缘",
          "body": "用细斜角刷少量蘸棕色，顺已有褶皱描出层次，再用少量遮瑕整理周边。",
          "check": "睁眼后层次清楚，没有过深硬线。",
          "image": "tanjiro-makeup/visual-tanjiro-step-06-comic-v2.png",
          "change": "上眼皮加深褶线"
        },
        {
          "title": "下垂眼线与自然睫毛",
          "body": "贴着睫毛根部描线，眼尾短而略下落。按需加少量短束假睫毛，完成后检查贴合。",
          "check": "眼尾方向协调，睫毛不遮挡圆润眼型。",
          "image": "tanjiro-makeup/visual-tanjiro-step-07-comic-v2.png",
          "change": "加下垂眼线与上睫毛"
        },
        {
          "title": "调整眉形，补下睫毛",
          "body": "描出较浓、轻微转折的眉形，眉头柔化。下睫毛用短线少量补足，最后对照角色与自己的修改前照片。",
          "check": "两侧眉眼协调，记录一处自己做过的调整。",
          "image": "tanjiro-makeup/visual-tanjiro-step-08-comic-v2.png",
          "change": "画浓眉、补下睫毛"
        }
      ],
      "materials": [
        [
          "base",
          "底妆、定妆与卸妆用品",
          "各 1 套",
          "使用适合自己的产品。",
          "材料"
        ],
        [
          "eye",
          "米棕、暖棕与红棕眼影",
          "各 1 份",
          "仅使用适用于眼周的产品。",
          "材料"
        ],
        [
          "liner",
          "黑色或黑棕眼线产品",
          "1 支",
          "先练短线，贴近睫毛根部。",
          "材料"
        ],
        [
          "brow",
          "深棕眉笔与眉刷",
          "各 1 件",
          "用于浓眉和柔化边缘。",
          "材料"
        ],
        [
          "tools",
          "眼影刷、细节刷、镜子、棉签",
          "各 1 套",
          "完成后清洁。",
          "工具"
        ]
      ],
      "sources": [
        {
          "title": "炭治郎妆教原文 小红书",
          "url": "https://www.xiaohongshu.com/explore/69736349000000000c037c7c?xsec_token=ABlg92vHNTU2zQRe1AUaBzKzYT_nxZ88-oGkQ6AArN7_w=&xsec_source=pc_search&source=web_explore_feed",
          "note": "用户提供的原文链接与三张教程图片。八步说明根据附件整理；原文可能需要登录。"
        }
      ],
      "feedbackIssueOptions": [
        [
          "shape",
          "眼型拉得太长"
        ],
        [
          "joint",
          "下眼影太重或眉形太硬"
        ],
        [
          "weight",
          "假发与额头标志衔接"
        ]
      ],
      "feedbackHints": {
        "shape": [
          "比较上下眼缘的中段，先保留圆感。",
          "只缩短眼尾的一小段，再拍照比较。",
          "这次需要改变的是眼尾长度，还是中段眼线粗细？"
        ],
        "joint": [
          "先用干净刷具轻扫下眼影边缘，再决定是否补色。",
          "眉头颜色减轻，保留眉身与眉峰的方向。",
          "下眼缘和浓眉同时很重时，你会先减弱哪一处？"
        ],
        "weight": [
          "分开发束，检查是否遮住眉峰或额头标志。",
          "先把眉眼拍清楚，再调整假发与衣领。",
          "哪一处变化最能让角色特征清楚，同时保持舒适？"
        ]
      },
      "tutorialUrl": "https://www.xiaohongshu.com/explore/69736349000000000c037c7c?xsec_token=ABlg92vHNTU2zQRe1AUaBzKzYT_nxZ88-oGkQ6AArN7_w=&xsec_source=pc_search&source=web_explore_feed",
      "referenceImages": [
        "tanjiro-makeup/visual-tanjiro-step-08-comic-v2.png"
      ]
    },
    {
      "id": "tanjiro-scar",
      "role": "tanjiro",
      "type": "makeup",
      "title": "灶门炭治郎 疤痕妆",
      "subtitle": "定位、线稿、上色与加深",
      "time": "按自身练习节奏",
      "image": "tanjiro-makeup/visual-tanjiro-scar-04.png",
      "tag": "疤痕妆",
      "foundation": "shota",
      "makeupLabel": "疤痕妆",
      "skills": [
        "轮廓定位",
        "线稿与填色",
        "深浅调整"
      ],
      "steps": [
        {
          "title": "观察额头伤疤细节",
          "body": "对照角色图，观察伤疤与发际线、眉毛的位置，以及外轮廓的尖角和凹口。以角色图为准，先确认左右。",
          "check": "能指出伤疤的范围与主要转折。",
          "change": "观察伤疤轮廓与位置",
          "sourceKind": "scar",
          "image": "tanjiro-makeup/visual-tanjiro-scar-reference.png",
          "crop": [
            245,
            90,
            160,
            135,
            492,
            602
          ],
          "illustrationOnly": true
        },
        {
          "title": "定位伤疤范围",
          "body": "先把头发拨开，标出靠近发际线、眉上和外侧的几个定位点，轻点即可。",
          "check": "范围与角色图接近，没有碰到眉眼。",
          "change": "只标位置，暂不上色",
          "sourceKind": "scar",
          "image": "tanjiro-makeup/visual-tanjiro-scar-01.png"
        },
        {
          "title": "轻画伤疤线稿",
          "body": "用棕色眼影配细刷，或用眼线胶笔轻轻勾出轮廓。连接定位点，画出不规则尖角与凹口，内部先留空。",
          "check": "轮廓连贯，尖角与凹口清楚，线条方便修改。",
          "change": "只画轮廓，内部留空",
          "sourceKind": "scar",
          "image": "tanjiro-makeup/visual-tanjiro-scar-02.png"
        },
        {
          "title": "用眼影刷填红棕色",
          "body": "线稿完成后，直接用眼影刷蘸红色和棕色眼影，在轮廓内少量按压填色。也可先用适合皮肤的眼线胶笔铺色，再用刷具整理。",
          "check": "颜色覆盖轮廓内部，边缘没有大面积溢出。",
          "change": "眼影刷填满红棕底色",
          "sourceKind": "scar",
          "image": "tanjiro-makeup/visual-tanjiro-scar-03.png"
        },
        {
          "title": "加深凹口，调整颜色",
          "body": "用棕色加深局部凹口和发际线附近，黑色只少量点在深处。颜色偏黑就叠红色，再轻扫边缘；最后接上假发，检查整体。",
          "check": "主体呈红棕色，深浅有变化，轮廓清楚。",
          "change": "局部加深，偏黑处补红",
          "sourceKind": "scar",
          "image": "tanjiro-makeup/visual-tanjiro-scar-04.png"
        }
      ],
      "materials": [
        [
          "base",
          "底妆、定妆与卸妆用品",
          "各 1 套",
          "使用适合自己的产品。",
          "材料"
        ],
        [
          "scar",
          "红色、棕色、黑色眼影，或眼线胶笔",
          "各少量",
          "用于完整皮肤表面的妆容绘制。",
          "材料"
        ],
        [
          "tools",
          "眼影刷、细节刷、镜子、棉签",
          "各 1 套",
          "完成后清洁。",
          "工具"
        ]
      ],
      "sources": [
        {
          "title": "伤疤造型参考",
          "url": "visual-assets/tanjiro-makeup/visual-tanjiro-scar-reference.png",
          "note": "角色图与伤疤教程截图由用户提供，步骤据截图与用户说明整理；未提供伤疤视频链接。"
        }
      ],
      "feedbackIssueOptions": [
        [
          "shape",
          "轮廓或位置不准确"
        ],
        [
          "joint",
          "上色溢出或不均匀"
        ],
        [
          "weight",
          "颜色太黑或缺少层次"
        ]
      ],
      "feedbackHints": {
        "shape": [
          "对照发际线和眉毛，先检查左右与范围。",
          "用棉签修正偏差最大的一段，再连接轮廓。",
          "是定位点偏了，还是尖角方向不同？"
        ],
        "joint": [
          "用小号眼影刷少量按压，先填轮廓内部。",
          "用干净棉签整理溢色，再补缺色位置。",
          "换小一点的刷具，边缘是否更容易控制？"
        ],
        "weight": [
          "黑色只留在少量凹口与发际线附近。",
          "偏黑处薄叠红色，再用棕色连接过渡。",
          "主体是否仍然呈红棕色？"
        ]
      },
      "referenceImages": [
        "tanjiro-makeup/visual-tanjiro-scar-04.png"
      ],
      "scarReference": {
        "image": "tanjiro-makeup/visual-tanjiro-scar-reference.png",
        "crop": [
          245,
          90,
          160,
          135,
          492,
          602
        ],
        "illustrationOnly": true
      },
      "needsBasics": false
    },
    {
      "id": "tanjiro-wig",
      "role": "tanjiro",
      "type": "styling",
      "title": "灶门炭治郎 假发造型",
      "subtitle": "轮廓、毛流与分层定型",
      "time": "分次练习",
      "image": "tanjiro-wig/visual-wig-08.png",
      "tag": "假发造型",
      "needsBasics": false,
      "makeupLabel": "假发造型",
      "skills": [
        "毛流分区",
        "发根支撑",
        "分层定型"
      ],
      "tutorialUrl": "https://www.xiaohongshu.com/explore/699eb5fd0000000028022181?xsec_token=ABy4-IC9NQY0FIbFqK-wjl8iS4sWP7ARHz2XQ1MuIO328=&xsec_source=pc_search&source=web_explore_feed",
      "tutorialLabel": "小红书假发教程原文 ↗",
      "referenceImages": [
        "tanjiro-wig/visual-wig-08.png"
      ],
      "steps": [
        {
          "title": "观察轮廓与毛流",
          "body": "对照角色正面和侧面，先找抬起的发根、向后的毛流与外翘发尾。额头开口和左右轮廓先定好。",
          "check": "能指出头顶高度、前额开口和两侧宽度。",
          "change": "先确定整体轮廓",
          "image": "tanjiro-wig/visual-wig-01.png"
        },
        {
          "title": "固定假发，梳开毛丝",
          "body": "把假发固定在人台上，先从发尾轻梳，再逐段向发根整理。分开打结处，避免用力拉扯。",
          "check": "假发固定稳，梳理时不带动整顶假发。",
          "change": "固定人台，理顺毛丝",
          "image": "tanjiro-wig/visual-wig-02.png"
        },
        {
          "title": "分出前区与两侧",
          "body": "用夹子分开头顶、前额和鬓角。对照参考确定前区向上、向后及两侧的走向，不把前额梳成遮脸的齐刘海。",
          "check": "分区清楚，前额开口可见。",
          "change": "按毛流分区",
          "image": "tanjiro-wig/visual-wig-03.png"
        },
        {
          "title": "抬起发根，向后梳",
          "body": "用梳子托起前区发根，再顺毛流向后整理，保留发根与头皮之间的空间。少量定型，稳定后再松手。",
          "check": "前区有支撑，发根没有贴平。",
          "change": "托起发根，建立蓬松度",
          "image": "tanjiro-wig/visual-wig-04.png"
        },
        {
          "title": "整理鬓角，少量修剪",
          "body": "先把两侧发束摆到合适位置，再单独分出过长的发尾，用小剪刀少量修短。剪一小段就重新看比例。",
          "check": "鬓角与脸侧衔接，左右长度协调。",
          "change": "先摆位置，再修发尾",
          "image": "tanjiro-wig/visual-wig-05.png"
        },
        {
          "title": "后脑分层，逐区整理",
          "body": "夹起上层，从后脑下层开始，一层分成两三个小区，沿参考方向整理，再放下上一层。",
          "check": "层次清楚，没有把所有毛束堆在一起。",
          "change": "后脑分层分区",
          "image": "tanjiro-wig/visual-wig-06.png"
        },
        {
          "title": "捏出发束，分区定型",
          "body": "捏出一束向外的发尾，少量喷定型产品。完成一个小区就固定一次，再处理相邻区域。",
          "check": "发尾方向清楚，发束之间留有空隙。",
          "change": "一束成形，一区固定",
          "image": "tanjiro-wig/visual-wig-07.png"
        },
        {
          "title": "检查正面、侧面与后脑",
          "body": "取下夹子，比较前额开口、头顶高度和后脑层次。只调整偏差明显的发束，再拍照保存自己的版本。",
          "check": "轮廓完整，正侧后面都没有明显塌陷。",
          "change": "去掉夹子，检查整体",
          "image": "tanjiro-wig/visual-wig-08.png"
        }
      ],
      "materials": [
        [
          "wig",
          "炭治郎配色假发",
          "1 顶",
          "先确认材质和耐热说明。",
          "材料"
        ],
        [
          "spray",
          "假发定型产品",
          "1 份",
          "按产品标签使用。",
          "材料"
        ],
        [
          "stand",
          "人台、支架与固定针",
          "各 1 套",
          "人台固定在稳固桌面。",
          "工具"
        ],
        [
          "comb",
          "梳子与分区夹",
          "各 1 组",
          "分区整理。",
          "工具"
        ],
        [
          "scissors",
          "小剪刀",
          "1 把",
          "在支架上少量修剪。",
          "工具"
        ]
      ],
      "principles": [
        [
          "先看轮廓，再做发束",
          "先定头顶高度、前额开口与侧面宽度，再逐束整理发尾。",
          "tanjiro-wig/visual-wig-01.png"
        ],
        [
          "发根支撑决定蓬松度",
          "发根留出支撑空间，再顺毛流梳向后方，避免只捏发尾而压塌根部。",
          "tanjiro-wig/visual-wig-04.png"
        ],
        [
          "分层与分区定型",
          "后脑从下层向上做，一层分成两三个小区，完成一区再固定。",
          "tanjiro-wig/visual-wig-06.png"
        ]
      ],
      "notices": [
        "剪裁在固定人台上进行，分离发束后少量修剪，不戴在头上剪。",
        "定型产品通风使用，避开面部、远离火源。",
        "如需热工具，先查假发与工具说明，在隐蔽发束试用；喷雾完全干燥后再加热，冷却后再松开。"
      ],
      "sources": [
        {
          "title": "捡破烂的xp 炭治郎假发教程",
          "url": "https://www.xiaohongshu.com/explore/699eb5fd0000000028022181?xsec_token=ABy4-IC9NQY0FIbFqK-wjl8iS4sWP7ARHz2XQ1MuIO328=&xsec_source=pc_search&source=web_explore_feed",
          "note": "原文视频约09:58；教材依据浏览器中核对的轮廓、鬓角、分层与定型画面和作者分区说明重新组织。图为原创漫画示意，非逐帧复刻。"
        }
      ],
      "feedbackIssueOptions": [
        [
          "shape",
          "轮廓与毛流方向不对"
        ],
        [
          "joint",
          "层次混乱或发束粘连"
        ],
        [
          "weight",
          "发根塌或定型太重"
        ]
      ],
      "feedbackHints": {
        "shape": [
          "先比较前额开口和侧面宽度。",
          "只重梳方向偏差最大的一束，再看整体。",
          "偏差来自发根方向，还是发尾角度？"
        ],
        "joint": [
          "重新夹开上层，只处理一个小区。",
          "减少一次取发量，让发束之间留出空隙。",
          "是哪一层覆盖了下面的轮廓？"
        ],
        "weight": [
          "先减少定型用量，重新托起塌陷的发根。",
          "待当前区域稳定后再松手，不急着处理下一层。",
          "是发根没有支撑，还是发束取得太厚？"
        ]
      }
    }
  ],
  "basics": [
    {
      "title": "统一眼部底色",
      "body": "浅棕薄铺眼皮和下眼睑；先试一侧，观察原本的眼型。",
      "check": "两侧底色均匀，没有明显色块。",
      "image": "makeup/sharp-01.png"
    },
    {
      "title": "建立眼窝层次",
      "body": "用中棕少量加深褶皱附近，刷开边缘，保持睁眼后的层次。",
      "check": "正视时阴影边缘自然。",
      "image": "makeup/sharp-02.png"
    },
    {
      "title": "衔接下眼睑",
      "body": "红棕少量叠加在下眼睑，余粉衔接上眼影。",
      "check": "颜色逐渐过渡，没有一条硬边。",
      "image": "makeup/sharp-03.png"
    },
    {
      "title": "平拉眼尾",
      "body": "贴近睫毛根部描线，眼尾向外延伸；不必追求统一长度。",
      "check": "睁眼后方向平顺，两边接近。",
      "image": "makeup/sharp-04.png"
    },
    {
      "title": "调整下眼缘",
      "body": "深棕轻扫下眼睑后半段，先少量试画再观察。",
      "check": "拉长眼型且没有画得过低。",
      "image": "makeup/sharp-05.png"
    },
    {
      "title": "提亮卧蚕",
      "body": "米色轻提亮饱满处，浅棕晕开下缘。",
      "check": "提亮和阴影之间没有明显断层。",
      "image": "makeup/sharp-06.png"
    },
    {
      "title": "整理眼头",
      "body": "红棕轻补眼头外缘，避免将非适用产品画进眼睛。",
      "check": "线条短而清晰。",
      "image": "makeup/sharp-07.png"
    },
    {
      "title": "观察褶线",
      "body": "沿现有褶皱少量补棕色，睁眼对照后再晕染。",
      "check": "线条与自身眼型协调。",
      "image": "makeup/sharp-08.png"
    },
    {
      "title": "整理眉形",
      "body": "标记眉头、眉峰和眉尾，顺生长方向补短线。",
      "check": "眉头较轻，眉尾方向清晰。",
      "image": "makeup/sharp-09.png"
    },
    {
      "title": "完成整体检查",
      "body": "少量提亮眉骨与眼头，拍正面照检查两侧。",
      "check": "记录一处自己调整过的细节。",
      "image": "makeup/sharp-10.png"
    }
  ],
  "video": "https://www.xiaohongshu.com/explore/6a589dd3000000000f0104ec?xsec_token=AByuWoV38hBpORnfq6HL4OfbjbX2CvDFkIBlziCj-INPs=&xsec_source=pc_user",
  "sources": [
    {
      "id": "geekmom",
      "title": "GeekMom · 炭治郎纸质耳饰",
      "url": "https://geekdad.com/2021/02/geekmom-easy-paper-jewelry-inspired-by-demon-slayer/",
      "note": "Lisa Tate，2021。纸质材料与连接方式参考；站内步骤为独立整理的练习方案。"
    },
    {
      "id": "yoga",
      "title": "GyakuYoga · 塑料片耳饰与纸样",
      "url": "https://www.gyakuyoga.com/bougu/bougu-akusesari-tanjirou_En.html",
      "note": "0.5 mm 塑料片进阶路线；含原作者纸样与视频入口，不与站内纸质路线混用。"
    },
    {
      "id": "oriart",
      "title": "ORIART · 炭治郎折纸耳饰",
      "url": "https://origami-oriart.com/zh/tsukurikata/tanjiro_earings/",
      "note": "另一种折纸与挂绳方案，结构与纸卡路线不同，请按原作者步骤学习。"
    }
  ],
  "foundations": {
    "male": {
      "title": "成男妆基础",
      "steps": [
        {
          "title": "统一眼部底色",
          "body": "浅棕薄铺眼皮和下眼睑；先试一侧，观察原本的眼型。",
          "check": "两侧底色均匀，没有明显色块。",
          "image": "makeup/sharp-01.png"
        },
        {
          "title": "建立眼窝层次",
          "body": "用中棕少量加深褶皱附近，刷开边缘，保持睁眼后的层次。",
          "check": "正视时阴影边缘自然。",
          "image": "makeup/sharp-02.png"
        },
        {
          "title": "衔接下眼睑",
          "body": "红棕少量叠加在下眼睑，余粉衔接上眼影。",
          "check": "颜色逐渐过渡，没有一条硬边。",
          "image": "makeup/sharp-03.png"
        },
        {
          "title": "平拉眼尾",
          "body": "贴近睫毛根部描线，眼尾向外延伸；不必追求统一长度。",
          "check": "睁眼后方向平顺，两边接近。",
          "image": "makeup/sharp-04.png"
        },
        {
          "title": "调整下眼缘",
          "body": "深棕轻扫下眼睑后半段，先少量试画再观察。",
          "check": "拉长眼型且没有画得过低。",
          "image": "makeup/sharp-05.png"
        },
        {
          "title": "提亮卧蚕",
          "body": "米色轻提亮饱满处，浅棕晕开下缘。",
          "check": "提亮和阴影之间没有明显断层。",
          "image": "makeup/sharp-06.png"
        },
        {
          "title": "整理眼头",
          "body": "红棕轻补眼头外缘，避免将非适用产品画进眼睛。",
          "check": "线条短而清晰。",
          "image": "makeup/sharp-07.png"
        },
        {
          "title": "观察褶线",
          "body": "沿现有褶皱少量补棕色，睁眼对照后再晕染。",
          "check": "线条与自身眼型协调。",
          "image": "makeup/sharp-08.png"
        },
        {
          "title": "整理眉形",
          "body": "标记眉头、眉峰和眉尾，顺生长方向补短线。",
          "check": "眉头较轻，眉尾方向清晰。",
          "image": "makeup/sharp-09.png"
        },
        {
          "title": "完成整体检查",
          "body": "少量提亮眉骨与眼头，拍正面照检查两侧。",
          "check": "记录一处自己调整过的细节。",
          "image": "makeup/sharp-10.png"
        }
      ]
    },
    "shota": {
      "title": "正太妆基础",
      "steps": [
        {
          "title": "浅棕打底，统一色调",
          "body": "浅棕薄铺上眼皮，余粉轻扫下眼缘，统一底色。",
          "check": "颜色均匀，没有明显色块。",
          "image": "tanjiro-makeup/visual-shota-comic-reference.png",
          "crop": [
            40,
            245,
            300,
            175,
            1254,
            1254
          ],
          "illustrationOnly": true
        },
        {
          "title": "加深层次，画出眼窝",
          "body": "深棕从睫毛根部向上晕开，少量加深褶皱附近，边缘保持柔和。",
          "check": "睁眼能看见层次，深色没有铺满眼皮。",
          "image": "tanjiro-makeup/visual-shota-comic-reference.png",
          "crop": [
            670,
            245,
            300,
            175,
            1254,
            1254
          ],
          "illustrationOnly": true
        },
        {
          "title": "圆润眼头，调整内眼角",
          "body": "沿眼头外缘少量提亮，线条圆润短小，保留炭治郎偏圆的眼型。",
          "check": "眼头自然，不画成过长的尖角。",
          "image": "tanjiro-makeup/visual-shota-comic-reference.png",
          "crop": [
            40,
            610,
            300,
            175,
            1254,
            1254
          ],
          "illustrationOnly": true
        },
        {
          "title": "平拉眼线，控制眼型",
          "body": "贴近上睫毛根部描黑棕眼线，中段略加重。眼尾短而平，顺着原眼型轻轻下落。",
          "check": "两侧方向接近，没有夸张长翘尾。",
          "image": "tanjiro-makeup/visual-shota-comic-reference.png",
          "crop": [
            670,
            610,
            300,
            175,
            1254,
            1254
          ],
          "illustrationOnly": true
        },
        {
          "title": "下至与卧蚕，柔和放大",
          "body": "暖棕轻扫下眼缘后半段，边缘晕开。米色少量提亮卧蚕，按自己的眼型调整范围。",
          "check": "下眼影渐变自然，没有一整片深色眼袋。",
          "image": "tanjiro-makeup/visual-shota-comic-reference.png",
          "crop": [
            40,
            980,
            300,
            175,
            1254,
            1254
          ],
          "illustrationOnly": true
        },
        {
          "title": "下垂睫毛，完成细节",
          "body": "睫毛保持短而自然，按需少量补下睫毛。局部提亮眼头与卧蚕，最后检查两侧。",
          "check": "睫毛不遮挡轮廓，眉眼清楚且自然。",
          "image": "tanjiro-makeup/visual-shota-comic-reference.png",
          "crop": [
            670,
            980,
            300,
            175,
            1254,
            1254
          ],
          "illustrationOnly": true
        }
      ],
      "adaptation": [
        "圆润眼型保留，眼尾缩短",
        "粉色范围缩小，改用浅米棕",
        "卧蚕与长睫毛减弱，眉形加粗放平"
      ]
    }
  }
};
if (typeof module !== "undefined") module.exports = VisualData;
