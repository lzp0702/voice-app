// 首页推荐列表数据
// 来源说明：
// - 前 6 张卡照用户录屏（8 秒首页滚动）尽量照搬：昵称、标签、性别年龄、签名、话题标签
// - 第 7 张起是录屏后面滚动到/同风格补齐的卡，保证列表至少 10 张
// - 头像没有真实图片，用 hue（渐变色）+ emoji 做占位头像，上线时替换 avatar 字段即可
// 注意：录屏里的「直播展开遮罩」（声波 + 跟随进厅 + 旋转 CD）不是某张卡的属性，
// 它永远套在滚动停止后视口内第 3 张可见卡片上，由首页 activeIndex 逻辑动态决定
// （见 src/pages/index/index.vue），所以这里所有卡都是普通卡，不要加 live 之类的写死标记

export const recommendUsers = [
  {
    id: 1,
    nickname: '雨天',
    kind: '交友',
    gender: 'female',
    age: 24,
    sign: '处对象？只处对象',
    tags: ['#处对象', '#交友', '#声控福利'],
    emoji: '🌧️',
    hue: 205
  },
  {
    // 录屏开头第 2 张卡，昵称花体看不清，用同风格昵称占位；它只是普通卡，
    // 录屏里被套上遮罩的是当时视口的第 3 张，不是这张
    id: 2,
    nickname: '甜心电台',
    kind: '交友',
    gender: 'female',
    age: 21,
    sign: '聊聊天，唱唱歌，点歌也可以',
    tags: ['#听歌', '#聊天'],
    emoji: '🎤',
    hue: 330
  },
  {
    id: 3,
    nickname: '刘大美',
    kind: '交友',
    gender: 'male',
    age: 26,
    sign: '你好，帖子，我不是大哥是小宝贝',
    tags: ['#打游戏', '#声控福利', '#贴贴'],
    emoji: '🎮',
    hue: 150
  },
  {
    id: 4,
    nickname: '大美女一只',
    kind: '个播',
    gender: 'female',
    age: 24,
    sign: '人多就害羞',
    tags: ['#JK制服', '#二次元'],
    emoji: '🎀',
    hue: 285
  },
  {
    id: 5,
    nickname: '大耳朵',
    kind: '个播',
    gender: 'female',
    age: 19,
    sign: '害羞宝宝，不敢说话',
    tags: ['#听歌', '#处对象'],
    emoji: '🐰',
    hue: 20
  },
  {
    id: 6,
    nickname: '小兔子乖乖',
    kind: '交友',
    gender: 'female',
    age: 20,
    sign: '不处对象',
    tags: ['#交友', '#听歌'],
    emoji: '🐇',
    hue: 340
  },
  {
    id: 7,
    nickname: '大美女（深大版）',
    kind: '个播',
    gender: 'female',
    age: 22,
    sign: '深圳的，大学在读，晚上才有空',
    tags: ['#二次元', '#聊天'],
    emoji: '🌸',
    hue: 265
  },
  {
    id: 8,
    nickname: '奶糖三分甜',
    kind: '交友',
    gender: 'female',
    age: 23,
    sign: '找个能一直聊下去的人',
    tags: ['#交友', '#声控福利'],
    emoji: '🍬',
    hue: 45
  },
  {
    id: 9,
    nickname: '阿哲不emo',
    kind: '交友',
    gender: 'male',
    age: 25,
    sign: '打游戏缺个搭子，能开麦的来',
    tags: ['#打游戏', '#贴贴'],
    emoji: '🎧',
    hue: 190
  },
  {
    id: 10,
    nickname: '桃桃乌龙',
    kind: '个播',
    gender: 'female',
    age: 21,
    sign: '新人主播，点歌免费',
    tags: ['#听歌', '#二次元'],
    emoji: '🍑',
    hue: 10
  },
  {
    id: 11,
    nickname: '晚风轻轻',
    kind: '交友',
    gender: 'female',
    age: 26,
    sign: '睡不着的时候可以找我说话',
    tags: ['#聊天', '#处对象'],
    emoji: '🌙',
    hue: 230
  },
  {
    id: 12,
    nickname: '小熊软糖',
    kind: '个播',
    gender: 'female',
    age: 20,
    sign: '今天也想被人夸可爱',
    tags: ['#JK制服', '#贴贴'],
    emoji: '🧸',
    hue: 300
  }
]

// 推荐卡的真实元素（同风格补齐）：距离 / 真人认证 / 在线状态。
// 直播人数在 rooms 定义之后回填，和娱乐页房间人数用同一份数字，不另编一套。
const userMeta = {
  1: { distance: '0.6km', verified: true, online: true },
  2: { distance: '1.2km', verified: true, online: true },
  3: { distance: '2.3km', verified: false, online: true },
  4: { distance: '1.8km', verified: true, online: true },
  5: { distance: '0.9km', verified: true, online: true },
  6: { distance: '3.1km', verified: false, online: true },
  7: { distance: '5.4km', verified: true, online: true },
  8: { distance: '1.5km', verified: true, online: true },
  9: { distance: '2.8km', verified: false, online: true },
  10: { distance: '0.4km', verified: true, online: true },
  11: { distance: '4.2km', verified: true, online: false },
  12: { distance: '1.1km', verified: false, online: true }
}
recommendUsers.forEach((u) => {
  const meta = userMeta[u.id] || { distance: '1.0km', verified: false, online: true }
  u.distance = meta.distance
  u.verified = meta.verified
  u.online = meta.online
  u.level = 8 + ((u.id * 7) % 20)
})

// 娱乐页：语音房 / 直播间（同风格补齐）
// 照原 App 娱乐页：一间房有 6 位数 ID（code）、热度（heat，如 76.5w🔥）；
// cats 是娱乐页分类（订阅/推荐/女神/交友/点唱/男神/个播）的筛选字段，一间房可属于多个分类，
// 每个分类至少两间房；cat 是房间类型（房间页/榜单口径用），保留不动
export const rooms = [
  { id: 101, code: '230206', title: '甜心电台 · 深夜点歌台', host: '甜心电台', count: 1286, heat: '76.5w', emoji: '🎤', hue: 330, hot: true, cat: '点歌', cats: ['推荐', '点唱', '女神'] },
  { id: 102, code: '255426', title: '开黑大厅 · 五排缺一', host: '阿哲不emo', count: 864, heat: '88.1w', emoji: '🎮', hue: 190, cat: '游戏', cats: ['推荐', '交友', '男神'] },
  { id: 103, code: '258809', title: '二次元茶话会', host: '大美女一只', count: 642, heat: '253.3w', emoji: '🎀', hue: 285, hot: true, cat: '交友', cats: ['推荐', '女神', '个播'] },
  { id: 104, code: '131452', title: '情感树洞 · 聊聊心事', host: '晚风轻轻', count: 519, heat: '41.2w', emoji: '🌙', hue: 230, cat: '情感', cats: ['推荐', '交友'] },
  { id: 105, code: '201314', title: '新人主播集合啦', host: '桃桃乌龙', count: 388, heat: '18.9w', emoji: '🍑', hue: 10, cat: '交友', cats: ['推荐', '女神', '个播'] },
  { id: 106, code: '520131', title: '听歌房 · 华语金曲夜', host: '大耳朵', count: 731, heat: '96.7w', emoji: '🎵', hue: 20, cat: '点歌', cats: ['推荐', '点唱', '男神'] }
]
// 「订阅」分类 = 我收藏的主播（favoriteIds 对应的人）开的房，娱乐页按 favoriteIds 的房主过滤，不另存一份

// 房间在线人数回填：有对应房间的直接用房间在线数，没有的按 id 稳定生成，
// 娱乐页进房、房间页显示的数字都读这一份（首页卡片已按原 App 去掉人数显示，不再用它）
recommendUsers.forEach((u) => {
  const room = rooms.find((r) => r.host === u.nickname)
  u.liveCount = room ? room.count : 200 + ((u.id * 137) % 800)
})

// 消息页：私信列表（同风格补齐，未读合计 68，与录屏里底部消息 Tab 角标一致）
// 第一条固定是官方「朵朵兔小秘书」（secretary:true，点开进系统通知页）；
// lv 是昵称旁的等级胶囊（原 App 那种 👑93 样式），voice=true 的头像右下有紫色声浪小图标，
// online=true 的头像右下有在线绿点（voice 和 online 不要同时给一个人，位置会打架）
export const messages = [
  { id: 0, nickname: '朵朵兔小秘书', last: '装扮即将过期', time: '2天前', unread: 1, emoji: '🐰', hue: 315, secretary: true, days: 2 },
  { id: 1, nickname: '雨天', last: '那我们明天一起打游戏呀', time: '22:41', unread: 14, emoji: '🌧️', hue: 205, lv: { icon: '👑', num: 93 }, voice: true, days: 0 },
  { id: 2, nickname: '甜心电台', last: '谢谢你送的礼物，下次来我直播间玩', time: '21:18', unread: 12, emoji: '🎤', hue: 330, days: 0 },
  { id: 3, nickname: '刘大美', last: '哈哈哈你也太逗了', time: '20:02', unread: 10, emoji: '🎮', hue: 150, lv: { icon: '💎', num: 78 }, days: 0 },
  { id: 4, nickname: '大美女一只', last: '[语音消息] 12秒', time: '19:37', unread: 8, emoji: '🎀', hue: 285, voice: true, days: 0 },
  { id: 5, nickname: '小兔子乖乖', last: '在吗在吗', time: '18:20', unread: 7, emoji: '🐇', hue: 340, lv: { icon: '👑', num: 75 }, online: true, days: 0 },
  { id: 6, nickname: '系统通知', last: '你关注的主播开播啦，快去看看吧', time: '17:05', unread: 5, emoji: '🔔', hue: 45, days: 0 },
  { id: 7, nickname: '奶糖三分甜', last: '这首歌好好听，推给你', time: '15:44', unread: 4, emoji: '🍬', hue: 45, days: 0 },
  { id: 8, nickname: '桃桃乌龙', last: '明天见啦，晚安', time: '昨天', unread: 4, emoji: '🍑', hue: 10, online: true, days: 1 },
  { id: 9, nickname: '晚风轻轻', last: '嗯嗯，睡不着再找我', time: '昨天', unread: 3, emoji: '🌙', hue: 230, lv: { icon: '⭐', num: 22 }, days: 1 },
  // 婉婉：私聊页原图就是和她的对话（♀25 / 👑93 / 在麦上），未读 0 不改变总数 68
  { id: 10, nickname: '婉婉', last: '刚下载吗？谈恋爱还是找游戏搭子？', time: '昨天', unread: 0, emoji: '🍧', hue: 350, lv: { icon: '👑', num: 93 }, voice: true, days: 1 },
  // 45 天没联系的旧会话：放在列表末尾，让消息页「清除30天未联系消息」点下去看得见效果
  { id: 11, nickname: '旧友阿凯', last: '好久没联系啦，最近怎么样', time: '10月24日', unread: 0, emoji: '🎧', hue: 190, days: 45 }
]
// 未读合计：1+14+12+10+8+7+5+4+4+3 = 68（小秘书那 1 条也算在内，雨天从 15 减到 14 保持总数不变）
// days = 距最后联系的天数，消息页「清除30天未联系消息」按 days > 30 删除

// 直播间听众席（同风格补齐）：level 等级、contrib 贡献值、noble 贵族衔级，
// 房间观众席排序、在线列表、贡献榜都读这一份，不另编数字
export const audience = [
  { nickname: '雨天', emoji: '🌧️', hue: 205, level: 18, contrib: 12800, noble: '伯爵' },
  { nickname: '刘大美', emoji: '🎮', hue: 150, level: 12, contrib: 8600, noble: '骑士' },
  { nickname: '小兔子乖乖', emoji: '🐇', hue: 340, level: 9, contrib: 3200, noble: '' },
  { nickname: '奶糖三分甜', emoji: '🍬', hue: 45, level: 15, contrib: 9800, noble: '子爵' },
  { nickname: '阿哲不emo', emoji: '🎧', hue: 190, level: 11, contrib: 5400, noble: '' },
  { nickname: '小熊软糖', emoji: '🧸', hue: 300, level: 7, contrib: 1600, noble: '' },
  { nickname: '桃桃乌龙', emoji: '🍑', hue: 10, level: 6, contrib: 900, noble: '' },
  { nickname: '路人甲', emoji: '⭐', hue: 120, level: 2, contrib: 120, noble: '' }
]

/* ================= 以下为「补完整」用的共享状态 =================
   原则：同一个数字只存一份。钱包余额、未读数、收藏都在这里定义，
   各页面 import 同一份对象，改一处处处生效（发消息清未读、送礼扣余额等）。 */

// 当前用户（我页 / 私聊 / 房间里“我”的身份）；level 是我的等级，房间贡献榜里我的初始贡献值
export const me = { nickname: '我就是我', uid: '82355064', emoji: '😊', hue: 330, level: 12, contrib: 3200 }

// 同步底部消息 Tab 角标：总数 = messages 各条未读之和；为 0 时去掉角标
export function syncTabBadge() {
  const total = messages.reduce((sum, m) => sum + (m.unread || 0), 0)
  if (total > 0) {
    uni.setTabBarBadge({ index: 2, text: String(total), fail: () => {} })
  } else {
    uni.removeTabBarBadge({ index: 2, fail: () => {} })
  }
  return total
}

// 私聊历史（按对方昵称索引）：进私聊页时按昵称取；没有预置的用开场白兜底
export const chatSeeds = {
  // 婉婉：照原版私聊截图预置——居中时间、金色装扮气泡、居中 00:03 语音、防诈骗系统卡
  '婉婉': [
    { from: 'sys', type: 'time', text: '昨天 05:06' },
    { from: 'them', type: 'dress', text: '刚下载吗？谈恋爱还是找游戏搭子？' },
    { from: 'them', type: 'voice', seconds: 3, center: true, text: '00:03' },
    { from: 'sys', type: 'antifraud' }
  ],
  '雨天': [
    { from: 'them', text: '在干嘛呀' },
    { from: 'me', text: '刚下班，你呢' },
    { from: 'them', text: '我也是，累死了' },
    { from: 'them', text: '那我们明天一起打游戏呀' }
  ],
  '甜心电台': [
    { from: 'them', text: '哈喽，欢迎来到我的直播间' },
    { from: 'me', text: '唱得真好听' },
    { from: 'them', text: '谢谢你送的礼物，下次来我直播间玩' }
  ],
  '刘大美': [
    { from: 'them', text: '兄弟，昨天那把太坑了' },
    { from: 'me', text: '哈哈哈不怪我' },
    { from: 'them', text: '哈哈哈你也太逗了' }
  ],
  '大美女一只': [
    { from: 'them', text: '今天的制服好看吗' },
    // 礼物卡片：和钱包账单「送给『大美女一只』· 玫瑰 ×8 -¥48」是同一笔
    { from: 'me', type: 'gift', giftName: '玫瑰', giftEmoji: '🌹', count: 8, price: 6, text: '[礼物] 玫瑰 ×8' },
    // 语音消息：type=voice + seconds，聊天页渲染成可点播放的语音气泡
    { from: 'them', type: 'voice', seconds: 12, text: '[语音消息] 12秒' }
  ],
  '小兔子乖乖': [
    { from: 'them', text: '在吗在吗' },
    { from: 'them', text: '看到回我一下' }
  ],
  '奶糖三分甜': [
    { from: 'them', text: '这首歌好好听，推给你' },
    { from: 'me', text: '收到，我循环了' }
  ],
  '桃桃乌龙': [
    { from: 'them', text: '明天见啦，晚安' }
  ],
  '晚风轻轻': [
    { from: 'me', text: '睡不着…' },
    { from: 'them', text: '嗯嗯，睡不着再找我' }
  ]
}

// 对方自动回复池：发消息后随机回一句，按人区分语气，没有专属的用 default
export const replyPool = {
  '婉婉': ['在的在的，刚下麦', '你想聊点什么呀', '要不来我厅里玩会儿', '哈哈哈你真会说话'],
  '雨天': ['好呀好呀', '那说定了哦', '我先去洗澡，回来聊', '哈哈哈真的吗'],
  '甜心电台': ['谢谢～', '等下直播间见哦', '想听什么歌可以点', '你真好'],
  '刘大美': ['哈哈哈哈', '行，安排', '下把我带你飞', '帖子你太逗了'],
  '晚风轻轻': ['嗯嗯，我在听', '慢慢说，不着急', '抱抱，早点休息'],
  default: ['嗯嗯', '哈哈好的', '收到啦', '然后呢然后呢', '在的在的']
}

// 系统通知（消息页「系统通知」点开后的内容页数据）
export const notices = [
  { id: 1, title: '你关注的主播开播啦', content: '「甜心电台」正在直播《深夜点歌台》，快去看看吧。点击本条可直接进房。', time: '17:05', roomHost: '甜心电台' },
  { id: 2, title: '钱包到账提醒', content: '你收到的红包 ¥68.00 已存入钱包零钱，可在「我 - 钱包」里查看账单。', time: '16:40' },
  { id: 3, title: '等级提升', content: '恭喜！你的等级已提升到 Lv.6，解锁了「流光头像框」勋章。', time: '昨天' },
  { id: 4, title: '新粉丝提醒', content: '「小熊软糖」刚刚关注了你，去回关一下吧。', time: '昨天' },
  { id: 5, title: '活动预告', content: '周末「华语金曲夜」歌友赛开启，冠军可获得火箭礼物和首页推荐位。', time: '周一' }
]

// 钱包：余额只有这一份。我页菜单、钱包页、房间送礼都读它。
// 账单对得上：全部账单金额相加 = 余额 66.00（+200.00 充值 -66.00 皇冠 -48.00 玫瑰 -20.00 头像框）。
// 系统通知里那笔 ¥68.00 红包是合并计入下面「充值」那条的（标题里已注明），不重复记账。
export const wallet = {
  balance: 66.0,
  bills: [
    { id: 1, title: '购买装扮 · 流光头像框', amount: -20.0, time: '12-07 21:14' },
    { id: 2, title: '送给「大美女一只」· 玫瑰 ×8', amount: -48.0, time: '12-07 20:41' },
    { id: 3, title: '送给「甜心电台」· 皇冠', amount: -66.0, time: '12-06 23:02' },
    { id: 4, title: '充值（含活动赠送红包 ¥68.00）', amount: 200.0, time: '12-06 22:15' }
  ]
}

// 礼物目录（房间送礼面板 + 私聊送礼 + 我收到的礼物共用名称/价格，按价格递增分档）
// 注意：玫瑰 6 / 小花 1 / 棒棒糖 10 / 皇冠 66 是钱包账单和「我的礼物」总值 662 的计算依据，不要改价
export const giftCatalog = [
  { name: '小心心', emoji: '❤️', price: 1 },
  { name: '小花', emoji: '🌸', price: 1 },
  { name: '鲜花', emoji: '💐', price: 5 },
  { name: '玫瑰', emoji: '🌹', price: 6 },
  { name: '棒棒糖', emoji: '🍭', price: 10 },
  { name: '皇冠', emoji: '👑', price: 66 },
  { name: '跑车', emoji: '🏎️', price: 520 },
  { name: '火箭', emoji: '🚀', price: 888 }
]

// 房间公告（按房主定制，没有专属的用 default）
export const roomNotices = {
  default:
    '欢迎来到直播间 🎉 文明聊天，禁止私下交易和广告。点歌请在公屏扣歌名，麦上的小哥哥小姐姐都可以互动；送礼物可以点亮房间心愿单，达成后房主加唱一首。祝大家玩得开心～',
  '晚风轻轻': '这里是深夜树洞 🌙 声音放轻，慢慢聊。睡不着的朋友可以点一首安静的歌，树洞里的秘密不会被说出去。',
  '阿哲不emo': '五排开黑大厅 🎮 缺人就上麦喊一声，段位不限，快乐第一。禁止演员和喷子，违者请出房间。'
}

// 房间心愿单：集齐 target 个指定礼物达成，房间页送出对应礼物推进进度
export const wishConfig = { giftName: '皇冠', giftEmoji: '👑', target: 10, reward: '房主加唱一首歌 + 全房抽奖' }

// 点歌单（房间「更多 - 点歌」和点歌房共用）
export const songList = [
  { title: '晴天', artist: '周杰伦' },
  { title: '海阔天空', artist: 'Beyond' },
  { title: '后来', artist: '刘若英' },
  { title: '光年之外', artist: '邓紫棋' },
  { title: '夜曲', artist: '周杰伦' },
  { title: '演员', artist: '薛之谦' }
]

// 表情面板（房间评论 / 私聊共用）
export const emojiPanel = ['😀', '😍', '😂', '🥰', '😎', '🤩', '😘', '👏', '👍', '❤️', '🌹', '🎉', '🔥', '💯', '🙌', '😭']

// 个人主页资料（点头像进主页用）：照片墙 / 动态 / 礼物墙。
// 没有专属资料的人，主页按 TA 的昵称和标签自动生成同风格内容兜底。
export const profiles = {
  '甜心电台': {
    photos: ['🎤', '🎧', '🌙', '🍰', '📸', '🎵'],
    moments: [
      { text: '今晚点歌台翻牌了三位新朋友，谢谢大家的皇冠 👑', time: '今天 21:30', likes: 128 },
      { text: '新学的歌练好了，晚上直播间首唱。', time: '昨天 20:12', likes: 86 }
    ],
    gifts: [
      { name: '皇冠', emoji: '👑', count: 12 },
      { name: '玫瑰', emoji: '🌹', count: 233 },
      { name: '棒棒糖', emoji: '🍭', count: 96 }
    ]
  },
  '大美女一只': {
    photos: ['🎀', '👗', '💄', '🌸', '📸', '🧸'],
    moments: [
      { text: '今天的制服被夸好看，开心～', time: '今天 19:02', likes: 210 },
      { text: '二次元茶话会每周三晚八点，老地方见。', time: '12-06 18:44', likes: 97 }
    ],
    gifts: [
      { name: '玫瑰', emoji: '🌹', count: 168 },
      { name: '鲜花', emoji: '💐', count: 74 },
      { name: '皇冠', emoji: '👑', count: 5 }
    ]
  },
  '雨天': {
    photos: ['🌧️', '☕', '📚', '🎮', '🐱', '🌃'],
    moments: [
      { text: '下雨天和打游戏最配了，缺个固定队友。', time: '今天 18:20', likes: 45 },
      { text: '新买的键盘手感不错，晚上开黑试试。', time: '昨天 22:03', likes: 32 }
    ],
    gifts: [
      { name: '棒棒糖', emoji: '🍭', count: 41 },
      { name: '小花', emoji: '🌸', count: 88 },
      { name: '玫瑰', emoji: '🌹', count: 19 }
    ]
  }
}

// 我收到的礼物（我页「我的礼物」）：总价值 = Σ 单价 × 数量 = 6×52 + 1×128 + 10×9 + 66×2 = 662
export const myGifts = [
  { name: '玫瑰', emoji: '🌹', count: 52, from: '雨天' },
  { name: '小花', emoji: '🌸', count: 128, from: '小兔子乖乖' },
  { name: '棒棒糖', emoji: '🍭', count: 9, from: '奶糖三分甜' },
  { name: '皇冠', emoji: '👑', count: 2, from: '刘大美' }
]

// 我的收藏：收藏的主播（recommendUsers 的 id），首页星标和我页收藏共用
export const favoriteIds = [2, 4, 10]

// 我的动态（我页「我的动态」）
export const myMoments = [
  { id: 1, text: '今晚在甜心电台的点歌台被翻牌了，开心！', time: '今天 22:10', emoji: '🎤', likes: 23 },
  { id: 2, text: '深夜睡不着，晚风轻轻的声音真的很治愈。', time: '昨天 23:48', emoji: '🌙', likes: 15 },
  { id: 3, text: '开黑五连胜，纪念一下。', time: '12-06 20:31', emoji: '🎮', likes: 31 }
]

// 等级与勋章（我页「等级与勋章」）
export const levelInfo = {
  level: 6,
  exp: 2680,
  nextExp: 3000,
  badges: [
    { name: '夜猫子', emoji: '🌙', got: true },
    { name: '点歌达人', emoji: '🎤', got: true },
    { name: '流光头像框', emoji: '🖼️', got: true },
    { name: '守护者', emoji: '🛡️', got: true },
    { name: '一掷千金', emoji: '💰', got: false },
    { name: '人气王', emoji: '👑', got: false }
  ]
}

// 榜单页（娱乐页点头条/榜单进）：全站送礼动态 feed，照原 App 榜单页
// kind: confess=告白卡（桃粉渐变+告白角标）/ vip=VIP 送礼卡（紫角标）/ rank=榜单公告卡（蓝渐变+榜单角标）
// 标签页筛选：全部=所有，荣耀=只看 rank 公告，VIP=只看 vip，告白=只看 confess
// 第一条同时是娱乐页头条播报卡的内容（月白*** 送给 H.宠宠 心愿单 水晶女神x1），两处口径一致
// 娱乐页「榜单」态的播报条：榜单口径的一条送礼播报（点 › 才进榜单页看全量）
export const rankTicker = { giver: { nickname: '🍀***', emoji: '🎵', hue: 140 }, receiver: { nickname: 'Sc.钦渊👑', emoji: '🎧', hue: 220 }, suffix: '啾啾', giftEmoji: '👸', giftName: '神女降临', count: 1 }

export const rankFeed = [
  { id: 1, kind: 'confess', giver: { nickname: '月白***', emoji: '🌙', hue: 260 }, receiver: { nickname: 'H.宠宠', emoji: '🐱', hue: 330 }, giftEmoji: '👸', giftName: '水晶女神', wish: true, count: 1 },
  { id: 2, kind: 'confess', giver: { nickname: '荒**', emoji: '🏜️', hue: 35 }, receiver: { nickname: '月っ', emoji: '🌛', hue: 290 }, giftEmoji: '👸', giftName: '水晶女神', count: 1 },
  { id: 3, kind: 'confess', giver: { nickname: 'J.***', emoji: '💃', hue: 350 }, receiver: { nickname: 'J.淼淼姐姐', emoji: '💧', hue: 200 }, giftEmoji: '🏮', giftName: '孔明灯', count: 1 },
  { id: 4, kind: 'confess', giver: { nickname: '🍀***', emoji: '🎵', hue: 140 }, receiver: { nickname: 'S𝒸.钦渊', emoji: '🎧', hue: 220 }, giftEmoji: '👑', giftName: '女神冠冕', count: 1 },
  { id: 5, kind: 'rank', roomName: '百万男一🎠 美女首选Top1', emoji: '🦋', hue: 210, rankText: '热度榜-小时榜', rankNo: '第一名' },
  { id: 6, kind: 'confess', giver: { nickname: '北鹤**', emoji: '🐶', hue: 45 }, receiver: { nickname: '夏富贵', emoji: '🌻', hue: 55 }, giftEmoji: '🦋', giftName: '蝶翼之梦', count: 1 },
  { id: 7, kind: 'vip', giver: { nickname: '阳光***', emoji: '🐰', hue: 315 }, receiver: { nickname: 'S𝓈.讲理/歌', emoji: '🎤', hue: 275 }, giftEmoji: '🧚', giftName: '精灵女王', count: 1 },
  { id: 8, kind: 'confess', giver: { nickname: '?**', emoji: '🐇', hue: 320 }, receiver: { nickname: 'ฅ好感ღ', emoji: '🌸', hue: 340 }, giftEmoji: '🎎', giftName: '梦幻城堡', count: 1 }
]

/* ================= 小秘书 / 搜索 / 私聊 / 贵族 / 装扮 / 充值奖励（照原版截图补） ================= */

// 私聊页顶栏对方资料：性别年龄胶囊、等级胶囊、是否在麦上（在麦上才显示声浪状态行）
export const peerMeta = {
  '婉婉': { gender: 'female', age: 25, lvIcon: '👑', lvNum: 93, onMic: true },
  '雨天': { gender: 'female', age: 24, lvIcon: '👑', lvNum: 93, onMic: false },
  '甜心电台': { gender: 'female', age: 21, lvIcon: '🎤', lvNum: 66, onMic: true },
  '刘大美': { gender: 'male', age: 26, lvIcon: '💎', lvNum: 78, onMic: false },
  '大美女一只': { gender: 'female', age: 23, lvIcon: '🎀', lvNum: 71, onMic: false },
  '小兔子乖乖': { gender: 'female', age: 22, lvIcon: '👑', lvNum: 75, onMic: false },
  '奶糖三分甜': { gender: 'female', age: 24, lvIcon: '🍬', lvNum: 45, onMic: false },
  '桃桃乌龙': { gender: 'female', age: 21, lvIcon: '🍑', lvNum: 38, onMic: false },
  '晚风轻轻': { gender: 'female', age: 26, lvIcon: '⭐', lvNum: 22, onMic: false },
  '旧友阿凯': { gender: 'male', age: 27, lvIcon: '🎧', lvNum: 18, onMic: false }
}

// 朵朵兔小秘书页的通知卡（时间戳 + 标题 + 内容，围绕装扮/系统提醒）
export const secretaryNotices = [
  { id: 1, time: '12月06日 05:31', title: '装扮即将过期', content: '装扮萌新lv0即将过期' },
  { id: 2, time: '12月05日 20:14', title: '装扮上新提醒', content: '装扮中心上新了一批头像框，去「我的 - 我的装扮」看看吧' },
  { id: 3, time: '12月04日 09:02', title: '系统提醒', content: '你的账号已连续登录 7 天，继续保持哦' }
]

// 搜索页历史搜索（共享数组：清空/新增都改这一份，初始照原图有一条「1」）
export const searchHistory = ['1']

// 私聊礼物面板（照原图这批，价格单位是萝卜，和钱包余额同一口径）
export const chatGifts = [
  { name: 'love u', emoji: '💌', price: 99 },
  { name: '招桃花', emoji: '🌸', price: 299 },
  { name: '星星花束', emoji: '💐', price: 521 },
  { name: '甜蜜蛋糕', emoji: '🎂', price: 999 },
  { name: '告白飞机', emoji: '✈️', price: 5299 },
  { name: '蜜月旅行', emoji: '🏝️', price: 9999 },
  { name: '欧式婚礼', emoji: '💒', price: 52000 }
]

// 私聊表情面板：黄脸 emoji，7 个一行（照原图排两排半）
export const chatEmojis = [
  '😊', '😂', '🤣', '😍', '😘', '😎', '🤩',
  '😜', '😝', '🙄', '😏', '🥳', '😴', '🤤',
  '😱', '🥺', '😭', '😤', '👍', '👏', '🙏',
  '❤️', '💔', '🔥', '🎉', '🌹', '🍧', '🐰'
]

/* ---------- 贵族特权 ---------- */
// 每级：徽章中央字、经验门槛（到下一级）、点亮的特权数（宫格共 10 个，高等级多亮）
export const nobleLevels = [
  { name: '子爵', char: '子', threshold: 10000, thresholdText: '子爵1W', lit: 4 },
  { name: '伯爵', char: '伯', threshold: 50000, thresholdText: '伯爵5W', lit: 6 },
  { name: '公爵', char: '公', threshold: 200000, thresholdText: '公爵20W', lit: 7 },
  { name: '国王', char: '王', threshold: 500000, thresholdText: '国王50W', lit: 9 },
  { name: '皇帝', char: '皇', threshold: 1000000, thresholdText: '皇帝100W', lit: 10 }
]
export const noblePerks = [
  { name: '贵族坐席', icon: '🪑' },
  { name: '开通特效', icon: '✨' },
  { name: '专属勋章', icon: '🏅' },
  { name: '贵族礼物', icon: '🎁' },
  { name: '加速升级(10%)', icon: '⏩' },
  { name: 'pk加成(10%)', icon: '⚔️' },
  { name: '开通广播', icon: '📣' },
  { name: '上麦特效', icon: '🎙️' },
  { name: '送礼横幅', icon: '🎀' },
  { name: '房间欢迎动画', icon: '🎬' }
]

/* ---------- 我的装扮 ---------- */
// colors 是光环渐变色对；owned=false 的带锁，tag 是门槛文案；
// bunny-frame / bunny-seat 是充值奖励领取后才变 owned 的（和充值弹窗打通）
export const dressState = { frameId: 'mengxin', seatId: 'mengxin-seat', entryId: 'en3', badgeId: 'bd1', themeId: 'th3' }
export const dressCatalog = {
  framesVip: [
    { id: 'mengxin', name: '头像框', tag: '萌新专享', colors: ['#7fe3ff', '#4d9bff'], owned: true },
    { id: 'xingyuan', name: '头像框', tag: '已拥有', colors: ['#ffb8dd', '#c86bff'], owned: true },
    { id: 'fv3', name: '头像框', tag: 'VIP3', colors: ['#8ef6ff', '#37b6ff'], owned: false },
    { id: 'fv13', name: '头像框', tag: 'VIP13', colors: ['#ffe29a', '#ffb340'], owned: false },
    { id: 'fv23', name: '头像框', tag: 'VIP23', colors: ['#ffc39e', '#ff7a3c'], owned: false },
    { id: 'fv33', name: '头像框', tag: 'VIP33', colors: ['#ffb8dd', '#ff5c8a'], owned: false },
    { id: 'fv43', name: '头像框', tag: 'VIP43', colors: ['#d9b8ff', '#8a5cf6'], owned: false },
    { id: 'fv53', name: '头像框', tag: 'VIP53', colors: ['#a8c8ff', '#4d7bff'], owned: false },
    { id: 'fv63', name: '头像框', tag: 'VIP63', colors: ['#b8ffd9', '#2ecc71'], owned: false },
    { id: 'fv73', name: '头像框', tag: 'VIP73', colors: ['#ffd3a8', '#e67e22'], owned: false }
  ],
  framesAct: [
    { id: 'bunny-frame', name: '小兔子头像框', tag: '首充奖励', colors: ['#ffd1e8', '#ff8fc7'], owned: false },
    { id: 'fa-star', name: '头像框', tag: '活动获取', colors: ['#fff3a3', '#ffc93c'], owned: false },
    { id: 'fa-sakura', name: '头像框', tag: '活动获取', colors: ['#ffd7e8', '#ff8fb8'], owned: false },
    { id: 'fa-wave', name: '头像框', tag: '活动获取', colors: ['#a3e8ff', '#3c8bff'], owned: false },
    { id: 'fa-rainbow', name: '头像框', tag: '活动获取', colors: ['#ffb8b8', '#b8a3ff'], owned: false },
    { id: 'fa-moon', name: '头像框', tag: '活动获取', colors: ['#c9c2ff', '#6a5cff'], owned: false }
  ],
  seatsVip: [
    { id: 'mengxin-seat', name: '座位框', tag: '萌新专享', colors: ['#7fe3ff', '#4d9bff'], owned: true },
    { id: 'sv13', name: '座位框', tag: 'VIP13', colors: ['#ffe29a', '#ffb340'], owned: false },
    { id: 'sv33', name: '座位框', tag: 'VIP33', colors: ['#ffb8dd', '#ff5c8a'], owned: false },
    { id: 'sv53', name: '座位框', tag: 'VIP53', colors: ['#a8c8ff', '#4d7bff'], owned: false }
  ],
  seatsAct: [
    { id: 'bunny-seat', name: '小兔子座位框', tag: '首充奖励', colors: ['#ffd1e8', '#ff8fc7'], owned: false },
    { id: 'sa-music', name: '座位框', tag: '活动获取', colors: ['#d9b8ff', '#8a5cf6'], owned: false },
    { id: 'sa-candy', name: '座位框', tag: '活动获取', colors: ['#ffc39e', '#ff7a3c'], owned: false }
  ],
  entries: [
    { id: 'en1', name: '星光入场', tag: 'VIP5', icon: '✨', colors: ['#ffe29a', '#ffb340'], owned: false },
    { id: 'en2', name: '花瓣入场', tag: '活动获取', icon: '🌸', colors: ['#ffd7e8', '#ff8fb8'], owned: false },
    { id: 'en3', name: '萌新入场', tag: '萌新专享', icon: '🐰', colors: ['#7fe3ff', '#4d9bff'], owned: true },
    { id: 'en4', name: '流星入场', tag: 'VIP23', icon: '☄️', colors: ['#a8c8ff', '#4d7bff'], owned: false }
  ],
  badges: [
    { id: 'bd1', name: '萌新徽章', tag: '萌新专享', icon: '🌱', colors: ['#b8ffd9', '#2ecc71'], owned: true },
    { id: 'bd2', name: '守护徽章', tag: 'VIP13', icon: '🛡️', colors: ['#ffe29a', '#ffb340'], owned: false },
    { id: 'bd3', name: '人气徽章', tag: '活动获取', icon: '🔥', colors: ['#ffc39e', '#ff7a3c'], owned: false },
    { id: 'bd4', name: '歌王徽章', tag: 'VIP33', icon: '🎤', colors: ['#d9b8ff', '#8a5cf6'], owned: false },
    { id: 'bd5', name: '土豪徽章', tag: 'VIP53', icon: '💰', colors: ['#fff3a3', '#ffc93c'], owned: false }
  ],
  themes: [
    { id: 'th1', name: '樱花主题', tag: '活动获取', icon: '🌸', colors: ['#ffd7e8', '#ff8fb8'], owned: false },
    { id: 'th2', name: '星空主题', tag: 'VIP13', icon: '🌌', colors: ['#c9c2ff', '#6a5cff'], owned: false },
    { id: 'th3', name: '清新主题', tag: '萌新专享', icon: '🍃', colors: ['#b8ffd9', '#2ecc71'], owned: true },
    { id: 'th4', name: '霓虹主题', tag: 'VIP43', icon: '🌈', colors: ['#ffb8b8', '#b8a3ff'], owned: false }
  ]
}
// 按 id 在全部装扮里找一件（充值奖励领取、我的页头像框都用它）
export function findDressItem(id) {
  for (const key of Object.keys(dressCatalog)) {
    const hit = dressCatalog[key].find((i) => i.id === id)
    if (hit) return hit
  }
  return null
}

/* ---------- 充值奖励弹窗 ---------- */
export const rechargeTiers = [
  { radish: 70, yuan: 1 },
  { radish: 630, yuan: 9 },
  { radish: 2030, yuan: 29 },
  { radish: 4130, yuan: 59 },
  { radish: 6930, yuan: 99 },
  { radish: 20930, yuan: 299 }
]
// 首充状态：firstCharged 后三件首充奖励可领取；frame/seat 领取后进装扮页已拥有列表
export const rechargeState = {
  firstCharged: false,
  claimed: { frame: false, seat: false, star: false },
  stars: 0,
  weekCard: false,
  weekClaimedToday: false
}
