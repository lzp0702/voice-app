<template>
  <view class="room" :class="'bg-' + bgIndex">
    <!-- 深蓝舞台背景装饰：斜射光束 + 右下角大音符奖章水印 -->
    <view class="bg-beams" />
    <view class="bg-note"><text class="bg-note-text">🎵</text></view>

    <!-- 大礼物全屏特效（跑车/火箭级） -->
    <view v-if="bigFx.show" class="big-fx">
      <text class="big-fx-emoji">{{ bigFx.emoji }}</text>
      <text class="big-fx-text">{{ bigFx.text }}</text>
    </view>

    <!-- 顶部栏一行：左 房主头像（头像框）+房名+本场点赞，紧跟粉色关注胶囊；右 观众头像叠放+在线人数+关闭 -->
    <view class="topbar">
      <view class="host-info">
        <view class="room-avatar" :style="avatarStyle(hostHue)">
          <text class="room-avatar-emoji">{{ hostEmoji }}</text>
        </view>
        <view class="room-meta">
          <view class="room-name-line">
            <text class="room-name">{{ roomTitle }}</text>
            <text v-if="isOwner" class="owner-tag">房主</text>
          </view>
          <text class="room-likes">{{ likeText }}本场点赞</text>
        </view>
        <text class="follow-btn" :class="{ on: following }" @tap="toggleFollow">
          {{ following ? '已关注' : '关注' }}
        </text>
      </view>
      <view class="top-right">
        <view class="aud-stack" @tap="showOnline = true">
          <view
            v-for="(user, i) in topAudience.slice(0, 3)"
            :key="user.nickname"
            class="aud-dot"
            :style="[avatarStyle(user.hue), { zIndex: 8 - i }]"
          >
            <text class="aud-emoji">{{ user.emoji }}</text>
          </view>
        </view>
        <text class="online-num">{{ onlineCount }}</text>
        <view class="close-btn" @tap="goBack"><text class="close-text">✕</text></view>
      </view>
    </view>

    <!-- 榜单入口一排小胶囊（深色半透明）：左 聊天室榜/小时榜，右 直播广场 -->
    <view class="rank-row">
      <view class="rank-pills">
        <text class="mini-pill" @tap="openRanks">聊天室榜</text>
        <text class="mini-pill" @tap="openContribRanks">小时榜</text>
      </view>
      <text class="mini-pill plaza" @tap="goPlaza">直播广场 ›</text>
    </view>

    <!-- 活动小卡一排（矮、深色半透明）：嘉宾榜单 / 心愿展馆进度 / 活动横幅 -->
    <view class="act-row">
      <view class="act-card" @tap="openRanks">
        <view class="act-card-top">
          <text class="act-label">嘉宾榜单 ›</text>
          <view class="act-avatar" :style="avatarStyle(guestTop.hue)">
            <text class="act-avatar-emoji">{{ guestTop.emoji }}</text>
          </view>
        </view>
        <text class="act-main">1 {{ guestTop.nickname }}</text>
      </view>
      <view class="act-card" @tap="showGifts = true">
        <view class="act-card-top">
          <text class="act-label">心愿展馆</text>
          <text class="act-emoji">{{ wishConfig.giftEmoji }}</text>
        </view>
        <text class="act-main gold">{{ wishCount }}<text class="act-total">/{{ wishConfig.target }}</text></text>
        <view class="act-progress">
          <view class="act-progress-fill" :style="{ width: wishPercent + '%' }" />
        </view>
      </view>
      <view class="act-banner" @tap="onActBanner">
        <view class="act-banner-main">
          <text class="act-banner-title">全新主播装扮</text>
          <text class="act-banner-sub">活动进行中</text>
        </view>
        <text class="act-banner-emoji">🌹</text>
      </view>
    </view>

    <!-- 房间标题：居中一行纯白字，不带容器 -->
    <text class="room-slogan">{{ slogan }}</text>

    <!-- 主舞台：左主持大位 + 中间文字列 + 右主咖（1 号麦）大位，两个大位一样大 -->
    <view class="main-stage">
      <view class="big-seat" @tap="onHostTap">
        <view class="big-avatar-wrap">
          <view class="big-avatar" :class="{ speaking: isSpeaking(hostName) }" :style="avatarStyle(hostHue)">
            <text class="big-emoji">{{ hostEmoji }}</text>
          </view>
          <view v-if="isSpeaking(hostName)" class="speak-ring" />
          <view v-if="isSpeaking(hostName)" class="speak-ring ripple-b" />
        </view>
        <view class="big-name-line">
          <text class="big-name">{{ hostName }}</text>
          <view class="gift-chip">
            <text class="gift-chip-icon">🎁</text>
            <text class="gift-chip-num">{{ hostGiftVal }}</text>
          </view>
        </view>
      </view>
      <view class="stage-lines" @tap="onStageLineTap">
        <text v-for="(line, i) in stageLines" :key="i" class="stage-line" :class="'sl-' + i">{{ line }}</text>
      </view>
      <view class="big-seat" @tap="onSeatTap(0)">
        <view class="big-avatar-wrap">
          <view
            v-if="seats[0] && seats[0].user"
            class="big-avatar"
            :class="{ speaking: isSpeaking(seats[0].user.nickname), 'seat-me': seats[0].user.isMe }"
            :style="avatarStyle(seats[0].user.hue)"
          >
            <text class="big-emoji">{{ seats[0].user.emoji }}</text>
          </view>
          <view v-else class="big-avatar big-empty">
            <text class="seat-plus">{{ seats[0] && seats[0].locked ? '🔒' : '+' }}</text>
          </view>
          <view v-if="seats[0] && seats[0].user && isSpeaking(seats[0].user.nickname)" class="speak-ring" />
          <view v-if="seats[0] && seats[0].user && isSpeaking(seats[0].user.nickname)" class="speak-ring ripple-b" />
          <text v-if="seats[0] && seats[0].user && seats[0].user.muted" class="mute-badge big-mute">🔇</text>
        </view>
        <view class="big-name-line">
          <text class="big-name">{{ seats[0] && seats[0].user ? seats[0].user.nickname : seats[0] && seats[0].locked ? '锁麦' : '虚位以待' }}</text>
          <view v-if="seats[0] && seats[0].user" class="gift-chip">
            <text class="gift-chip-icon">🎁</text>
            <text class="gift-chip-num">{{ seats[0].user.giftVal || 0 }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 嘉宾麦位：4 列 × 2 行等大圆头像（这里是 2-9 号麦），每位下面昵称 + 礼物 chip 两行 -->
    <view class="seats-grid">
      <view v-for="(seat, gi) in seats.slice(1)" :key="gi + 1" class="seat" @tap="onSeatTap(gi + 1)">
        <view class="seat-avatar-wrap">
          <view
            v-if="seat.user"
            class="seat-avatar"
            :class="{ speaking: isSpeaking(seat.user.nickname), 'seat-me': seat.user.isMe }"
            :style="avatarStyle(seat.user.hue)"
          >
            <text class="seat-emoji">{{ seat.user.emoji }}</text>
          </view>
          <view v-if="seat.user && isSpeaking(seat.user.nickname)" class="speak-ring small" />
          <view v-if="seat.user && isSpeaking(seat.user.nickname)" class="speak-ring small ripple-b" />
          <view v-if="!seat.user" class="seat-avatar seat-empty">
            <text class="seat-plus">{{ seat.locked ? '🔒' : '+' }}</text>
          </view>
          <text v-if="seat.user && (gi + 1) % 4 === 2" class="seat-star">✦</text>
          <text v-if="seat.user && seat.user.muted" class="mute-badge">🔇</text>
        </view>
        <text class="seat-name">{{ seat.user ? seat.user.nickname : seat.locked ? '锁麦' : '虚位以待' }}</text>
        <view class="gift-chip seat-chip" :class="{ ghost: !seat.user }">
          <text class="gift-chip-icon">🎁</text>
          <text class="gift-chip-num">{{ seat.user ? seat.user.giftVal || 0 : 0 }}</text>
        </view>
      </view>
    </view>

    <!-- 右侧竖版蓝色绶带徽章：压在公屏区右侧，不占布局行 -->
    <view class="city-medal" @tap="openRanks">
      <view class="medal-top"><text class="medal-note">🎵</text></view>
      <view class="medal-ribbon">
        <text class="medal-text">城市100强</text>
      </view>
    </view>

    <!-- 公屏：在流式布局里排在麦位网格下方（flex:1 占剩余高度），不浮压任何麦位。
         内部从上到下：礼物跑道 + 无容器的平台提示小字 + 房间寄语气泡 + 聊天消息 -->
    <view class="chat-float">
      <view v-if="banner.show" class="runway">
        <view class="runway-track">
          <text class="runway-text">{{ banner.emoji }} {{ banner.text }}</text>
        </view>
      </view>
      <text class="platform-tip">理性消费，谨防诈骗。如主播在直播中以不当方式诱导消费，请谨慎辨别。切勿私下交易，以防人身财产损失，谨防网络诈骗。</text>
      <view class="motto-bubble" @tap="noticeOpen = !noticeOpen">
        <text class="motto-text">{{ noticeOpen ? notice : mottoText }}</text>
      </view>
      <scroll-view scroll-y class="chat-scroll" :scroll-top="chatScrollTop" :show-scrollbar="false">
        <view class="chat-list">
          <view v-for="(line, index) in comments" :key="index" class="chat-line">
            <text v-if="line.kind === 'welcome'" class="line-welcome">🎉 {{ line.text }}</text>
            <text v-else-if="line.kind === 'gift'" class="line-gift">🎁 {{ line.text }}</text>
            <text v-else-if="line.kind === 'system'" class="line-system">{{ line.text }}</text>
            <text v-else class="line-chat">
              <text class="lv-badge">◆{{ line.level }}</text>
              <text v-if="line.admin" class="admin-badge">管</text>
              <text v-if="line.level >= 12" class="fan-badge">{{ hostName.slice(0, 2) }}粉</text>
              <text class="line-name">{{ line.name }}：</text>
              <text v-for="(part, pi) in line.parts || [{ t: line.text }]" :key="pi" :class="{ 'at-text': part.at }">{{ part.t }}</text>
            </text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 表情面板 -->
    <view v-if="showEmoji" class="emoji-panel">
      <text
        v-for="emoji in emojiPanel"
        :key="emoji"
        class="emoji-cell"
        @tap="insertEmoji(emoji)"
      >{{ emoji }}</text>
    </view>

    <!-- 底部栏一行：自己头像（等级角标）+ 深色胶囊输入框 + 表情/连麦/爱心/礼物/分享圆钮，无文字标签 -->
    <view class="bottom-bar">
      <view class="my-avatar" :style="avatarStyle(me.hue)">
        <text class="my-avatar-emoji">{{ me.emoji }}</text>
        <text class="my-lv">{{ me.level }}</text>
      </view>
      <input
        class="comment-input"
        v-model="draft"
        placeholder="说点什么..."
        placeholder-style="color: rgba(255,255,255,0.5)"
        confirm-type="send"
        @confirm="sendComment"
      />
      <view class="round-act" @tap="showEmoji = !showEmoji"><text class="round-act-emoji">😊</text></view>
      <view class="round-act" @tap="onMicButton">
        <view class="rings">
          <view class="ring ring-a" />
          <view class="ring ring-b" />
        </view>
        <text v-if="mySeatIndex >= 0 && myMuted" class="mini-mute">🔇</text>
        <text v-if="applying" class="applying-dot" />
      </view>
      <view class="round-act" @tap="tapLike">
        <view class="heart-wrap" :class="{ 'like-pop': likePop }">
          <text class="round-act-emoji">❤️</text>
          <view class="heart-orbit" />
        </view>
      </view>
      <view class="round-act gift-act" @tap="showGifts = true"><text class="round-act-emoji">🎁</text></view>
      <view class="round-act" @tap="showMore = true"><text class="share-arrow">➤</text></view>
    </view>

    <!-- 礼物面板：分档礼物 + 数量 + 连送，扣共享钱包记账单 -->
    <view v-if="showGifts" class="sheet-mask" @tap="showGifts = false">
      <view class="sheet" @tap.stop>
        <view class="sheet-head">
          <text class="sheet-title">送礼物给 {{ hostName }}</text>
          <text class="sheet-balance">余额 ¥{{ wallet.balance.toFixed(2) }}</text>
        </view>
        <view class="gift-grid">
          <view
            v-for="gift in giftCatalog"
            :key="gift.name"
            class="gift-cell"
            :class="{ selected: selectedGift && selectedGift.name === gift.name }"
            @tap="selectedGift = gift"
          >
            <text class="gift-emoji">{{ gift.emoji }}</text>
            <text class="gift-name">{{ gift.name }}</text>
            <text class="gift-price">¥{{ gift.price }}</text>
          </view>
        </view>
        <view class="gift-foot">
          <view class="count-chips">
            <text
              v-for="count in countOptions"
              :key="count"
              class="count-chip"
              :class="{ on: giftCount === count }"
              @tap="giftCount = count"
            >×{{ count }}</text>
          </view>
          <text class="gift-total" v-if="selectedGift">合计 ¥{{ selectedGift.price * giftCount }}</text>
          <button class="send-gift-btn" @tap="sendGift">连送</button>
        </view>
        <text class="gift-hint">点「连送」送出，连点可连击；送{{ wishConfig.giftName }}推进房间心愿</text>
      </view>
    </view>

    <!-- 更多面板 -->
    <view v-if="showMore" class="sheet-mask" @tap="showMore = false">
      <view class="sheet" @tap.stop>
        <view class="sheet-head"><text class="sheet-title">更多功能</text></view>
        <view class="more-grid">
          <view class="more-cell" @tap="openSongs">
            <text class="more-emoji">🎵</text><text class="more-name">点歌</text>
          </view>
          <view class="more-cell" @tap="toggleMusic">
            <text class="more-emoji">{{ music.playing ? '⏸' : '🎶' }}</text>
            <text class="more-name">{{ music.playing ? '暂停音乐' : '播放音乐' }}</text>
          </view>
          <view class="more-cell" @tap="clearScreen">
            <text class="more-emoji">🧹</text><text class="more-name">清屏</text>
          </view>
          <view class="more-cell" @tap="switchBg">
            <text class="more-emoji">🖼️</text><text class="more-name">换背景</text>
          </view>
          <view class="more-cell" @tap="toggleDnd">
            <text class="more-emoji">{{ dnd ? '🔔' : '🔕' }}</text>
            <text class="more-name">{{ dnd ? '关闭免打扰' : '免打扰' }}</text>
          </view>
          <view class="more-cell" @tap="openRanksFromMore">
            <text class="more-emoji">🏆</text><text class="more-name">排行榜</text>
          </view>
          <view class="more-cell" @tap="openOnlineFromMore">
            <text class="more-emoji">👥</text><text class="more-name">观众</text>
          </view>
          <view v-if="isOwner" class="more-cell" @tap="openApplicantsFromMore">
            <text class="more-emoji">🎙️</text>
            <text class="more-name">上麦申请{{ applicants.length ? ' · ' + applicants.length : '' }}</text>
          </view>
          <view class="more-cell" @tap="onShare">
            <text class="more-emoji">⤴</text><text class="more-name">分享</text>
          </view>
          <view class="more-cell" @tap="onMinimize">
            <text class="more-emoji">🗕</text><text class="more-name">最小化</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 点歌面板 -->
    <view v-if="showSongs" class="sheet-mask" @tap="showSongs = false">
      <view class="sheet" @tap.stop>
        <view class="sheet-head"><text class="sheet-title">点歌台</text></view>
        <view v-for="song in songList" :key="song.title" class="song-row" @tap="orderSong(song)">
          <text class="song-title">《{{ song.title }}》</text>
          <text class="song-artist">{{ song.artist }}</text>
          <text class="song-act">点歌</text>
        </view>
      </view>
    </view>

    <!-- 在线列表面板 -->
    <view v-if="showOnline" class="sheet-mask" @tap="showOnline = false">
      <view class="sheet" @tap.stop>
        <view class="sheet-head">
          <text class="sheet-title">在线观众 · {{ onlineCount }}</text>
          <text class="sheet-close" @tap="showOnline = false">关闭</text>
        </view>
        <scroll-view scroll-y class="sheet-scroll" :show-scrollbar="false">
          <view v-for="(user, i) in onlineList" :key="user.nickname" class="online-row">
            <text class="online-rank">{{ i + 1 }}</text>
            <view class="online-avatar" :style="avatarStyle(user.hue)">
              <text class="online-emoji">{{ user.emoji }}</text>
            </view>
            <view class="online-main">
              <view class="online-name-line">
                <text class="online-name">{{ user.nickname }}</text>
                <text v-if="user.noble" class="noble-tag">{{ user.noble }}</text>
                <text v-if="user.isHost" class="owner-tag">房主</text>
                <text v-if="user.isMe" class="owner-tag">我</text>
              </view>
              <text class="online-sub">Lv.{{ user.level }} · 贡献 {{ user.contrib }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 榜单面板：魅力榜 / 贡献榜 -->
    <view v-if="showRanks" class="sheet-mask" @tap="showRanks = false">
      <view class="sheet" @tap.stop>
        <view class="sheet-head">
          <text class="sheet-title">房间榜单</text>
          <view class="rank-tabs">
            <text class="rank-tab" :class="{ on: rankTab === 'charm' }" @tap="rankTab = 'charm'">魅力榜</text>
            <text class="rank-tab" :class="{ on: rankTab === 'contrib' }" @tap="rankTab = 'contrib'">贡献榜</text>
          </view>
        </view>
        <scroll-view scroll-y class="sheet-scroll" :show-scrollbar="false">
          <view
            v-for="(row, i) in currentRankList"
            :key="row.nickname"
            class="online-row"
            :class="{ 'rank-me': row.isMe }"
          >
            <text class="online-rank" :class="{ top: i < 3 }">{{ i + 1 }}</text>
            <view class="online-avatar" :style="avatarStyle(row.hue)">
              <text class="online-emoji">{{ row.emoji }}</text>
            </view>
            <view class="online-main">
              <text class="online-name">{{ row.nickname }}{{ row.isMe ? '（我）' : '' }}</text>
              <text class="online-sub">{{ rankTab === 'charm' ? '魅力' : '贡献' }} {{ row.value }}</text>
            </view>
            <text v-if="i === 0" class="rank-crown">👑</text>
          </view>
        </scroll-view>
        <text class="my-rank">我的{{ rankTab === 'charm' ? '魅力' : '贡献' }}排名：第 {{ myRank }} 名</text>
      </view>
    </view>

    <!-- 申请上麦面板（房主视角） -->
    <view v-if="showApplicants" class="sheet-mask" @tap="showApplicants = false">
      <view class="sheet" @tap.stop>
        <view class="sheet-head">
          <text class="sheet-title">上麦申请 · {{ applicants.length }}</text>
          <text class="sheet-close" @tap="showApplicants = false">关闭</text>
        </view>
        <view v-if="!applicants.length" class="sheet-empty">
          <text class="sheet-empty-text">暂时没有人申请上麦</text>
        </view>
        <view v-for="user in applicants" :key="user.nickname" class="online-row">
          <view class="online-avatar" :style="avatarStyle(user.hue)">
            <text class="online-emoji">{{ user.emoji }}</text>
          </view>
          <view class="online-main">
            <text class="online-name">{{ user.nickname }}</text>
            <text class="online-sub">Lv.{{ user.level }} · 申请上麦</text>
          </view>
          <text class="apply-agree" @tap="agreeApply(user)">同意</text>
          <text class="apply-reject" @tap="rejectApply(user)">拒绝</text>
        </view>
      </view>
    </view>

    <!-- 抱人上麦面板（房主点空麦位后选人） -->
    <view v-if="showInvite" class="sheet-mask" @tap="showInvite = false">
      <view class="sheet" @tap.stop>
        <view class="sheet-head">
          <text class="sheet-title">抱人上麦 · {{ inviteSeatIndex + 1 }}号麦</text>
          <text class="sheet-close" @tap="showInvite = false">关闭</text>
        </view>
        <scroll-view scroll-y class="sheet-scroll" :show-scrollbar="false">
          <view v-for="user in inviteCandidates" :key="user.nickname" class="online-row" @tap="inviteToSeat(user)">
            <view class="online-avatar" :style="avatarStyle(user.hue)">
              <text class="online-emoji">{{ user.emoji }}</text>
            </view>
            <view class="online-main">
              <text class="online-name">{{ user.nickname }}</text>
              <text class="online-sub">Lv.{{ user.level }} · 贡献 {{ user.contrib }}</text>
            </view>
            <text class="apply-agree">抱上麦</text>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script>
import {
  rooms,
  recommendUsers,
  audience,
  giftCatalog,
  wallet,
  me,
  roomNotices,
  wishConfig,
  songList,
  emojiPanel
} from '../../data/users.js'

// 进房时公屏的开场评论（按房主语气给一句定制的）
function seedComments(host) {
  const base = [
    { name: '雨天', level: 18, text: '主播唱得好好听！' },
    { name: '刘大美', level: 12, text: '来了来了，跟随进厅了' },
    { name: '小兔子乖乖', level: 9, text: '点一首周杰伦可以吗' }
  ]
  if (host === '阿哲不emo') {
    return [
      { name: '刘大美', level: 12, text: '五排还缺一个，快上车' },
      { name: '雨天', level: 18, text: '这把我玩辅助' },
      { name: '奶糖三分甜', level: 15, text: '主播带带我' }
    ]
  }
  if (host === '晚风轻轻') {
    return [
      { name: '雨天', level: 18, text: '睡不着，来听会儿' },
      { name: '小熊软糖', level: 7, text: '声音好治愈' },
      { name: '桃桃乌龙', level: 6, text: '晚安电台开始啦' }
    ]
  }
  return base
}

const CHAT_POOL = ['说得对！', '哈哈哈同感', '主播看这里', '这首歌我也喜欢', '来了来了', '❤️❤️❤️', '麦上的声音好好听', '扣个1', '刚进来，这房氛围不错']
const ENTER_POOL = [
  { nickname: '星野', emoji: '🌟', hue: 45, level: 14, contrib: 7600, noble: '子爵' },
  { nickname: '清风徐来', emoji: '🍃', hue: 140, level: 8, contrib: 2100, noble: '' },
  { nickname: '奶凶小橘', emoji: '🐱', hue: 30, level: 5, contrib: 640, noble: '' },
  { nickname: '夜行者', emoji: '🦉', hue: 260, level: 16, contrib: 11200, noble: '伯爵' }
]

export default {
  data() {
    return {
      wallet,
      giftCatalog,
      wishConfig,
      songList,
      emojiPanel,
      me,
      roomId: 101,
      roomTitle: '',
      hostName: '甜心电台',
      hostEmoji: '🎤',
      hostHue: 330,
      hostSign: '',
      hostGiftVal: 0,
      lastGiftText: '',
      isOwner: false,
      following: false,
      onlineCount: 0,
      heat: 0,
      notice: '',
      noticeOpen: false,
      bgIndex: 0,
      // 麦位：主持在主舞台左大位，嘉宾 9 个（1 号麦在主舞台右大位，其余在 4×2 宫格）。seat = { user: null | {nickname,emoji,hue,level,contrib,charm,giftVal,muted,isMe}, locked }
      seats: [],
      speakingMap: {},
      mySeatIndex: -1,
      myMuted: false,
      applying: false,
      applicants: [],
      comments: [],
      draft: '',
      likeCount: 128,
      likePop: false,
      wishCount: 0,
      myContrib: me.contrib,
      music: { song: null, playing: false },
      dnd: false,
      // 面板开关
      showGifts: false,
      showMore: false,
      showSongs: false,
      showOnline: false,
      showRanks: false,
      showApplicants: false,
      showInvite: false,
      showEmoji: false,
      rankTab: 'charm',
      selectedGift: null,
      giftCount: 1,
      countOptions: [1, 10, 66, 99],
      inviteSeatIndex: -1,
      chatScrollTop: 0,
      banner: { show: false, text: '', emoji: '' },
      bigFx: { show: false, emoji: '', text: '' },
      timers: [],
      intervals: []
    }
  },
  computed: {
    hostCharm() {
      return 50000 + ((this.roomId * 137) % 40000)
    },
    heatText() {
      return this.heat >= 10000 ? (this.heat / 10000).toFixed(1) + '万' : String(this.heat)
    },
    // 顶部栏「XX万本场点赞」
    likeText() {
      return this.likeCount >= 10000 ? (this.likeCount / 10000).toFixed(1) + '万' : String(this.likeCount)
    },
    // 房间标题（居中纯文字一行，按房号稳定选一句）
    slogan() {
      const lines = ['这个语音厅不烧心', '好声音都在这里', '今晚不打烊，陪你聊到深夜', '点歌聊天两不误', '星光不负赶路人', '来了就别走了']
      return lines[this.roomId % lines.length]
    },
    // 嘉宾榜单第一名（魅力榜里除房主外的第一位）
    guestTop() {
      const row = this.charmRankList.find((r) => r.nickname !== this.hostName)
      return row || { nickname: '虚位以待', emoji: '🎤', hue: 200 }
    },
    // 房间寄语气泡：优先房主签名，没有就用公告开头
    mottoText() {
      return this.hostSign || this.notice.slice(0, 42) + '…'
    },
    // 主舞台中间文字列：只放两行短文案（主题/点歌行 + 最近一笔礼物行）。
    // 心愿进度不在这里重复展示——心愿展馆活动卡里已经有了
    stageLines() {
      const lines = []
      if (this.music.song) lines.push(`♪ 正在唱《${this.music.song.title}》· ${this.music.song.artist}`)
      else lines.push('想听什么歌，扣出来～')
      lines.push(this.lastGiftText || `给${this.hostName}刷个礼物吧`)
      return lines
    },
    wishPercent() {
      return Math.min(100, Math.round((this.wishCount / this.wishConfig.target) * 100))
    },
    // 已上麦的昵称集合（观众席/抱人候选要排除，避免同一个人出现两次）
    onMicNames() {
      const names = new Set([this.hostName])
      this.seats.forEach((s) => {
        if (s.user) names.add(s.user.nickname)
      })
      return names
    },
    // 观众席头像条：听众按等级从高到低
    topAudience() {
      return audience
        .filter((a) => !this.onMicNames.has(a.nickname))
        .slice()
        .sort((a, b) => b.level - a.level)
        .slice(0, 6)
    },
    // 在线列表：房主 + 麦上嘉宾 + 听众，带贡献值，按贡献排序
    onlineList() {
      const list = [
        {
          nickname: this.hostName,
          emoji: this.hostEmoji,
          hue: this.hostHue,
          level: 30,
          contrib: this.hostCharm,
          noble: '房主',
          isHost: true,
          isMe: this.isOwner
        }
      ]
      this.seats.forEach((s) => {
        if (s.user) list.push({ ...s.user })
      })
      audience.forEach((a) => {
        if (!this.onMicNames.has(a.nickname)) list.push({ ...a })
      })
      return list.sort((a, b) => b.contrib - a.contrib)
    },
    // 抱人上麦候选：还没上麦的听众
    inviteCandidates() {
      return audience.filter((a) => !this.onMicNames.has(a.nickname))
    },
    // 魅力榜：主持 + 麦上 + 听众（魅力按贡献折算，同一份数据）
    charmRankList() {
      const rows = [
        { nickname: this.hostName, emoji: this.hostEmoji, hue: this.hostHue, value: this.hostCharm, isMe: this.isOwner }
      ]
      this.seats.forEach((s) => {
        if (s.user) rows.push({ nickname: s.user.nickname, emoji: s.user.emoji, hue: s.user.hue, value: s.user.charm, isMe: !!s.user.isMe })
      })
      audience.forEach((a) => {
        if (!this.onMicNames.has(a.nickname)) {
          rows.push({ nickname: a.nickname, emoji: a.emoji, hue: a.hue, value: Math.round(a.contrib * 0.6) })
        }
      })
      return rows.sort((a, b) => b.value - a.value)
    },
    // 贡献榜：听众贡献 + 我（送礼实时累加 myContrib）
    contribRankList() {
      const rows = audience.map((a) => ({ nickname: a.nickname, emoji: a.emoji, hue: a.hue, value: a.contrib }))
      rows.push({ nickname: me.nickname, emoji: me.emoji, hue: me.hue, value: this.myContrib, isMe: true })
      return rows.sort((a, b) => b.value - a.value)
    },
    currentRankList() {
      return this.rankTab === 'charm' ? this.charmRankList : this.contribRankList
    },
    myRank() {
      const list = this.currentRankList
      const idx = list.findIndex((r) => r.isMe)
      return idx >= 0 ? idx + 1 : list.length
    }
  },
  onLoad(options) {
    const id = options && options.id ? Number(options.id) : 0
    const name = options && options.name ? decodeURIComponent(options.name) : ''
    // 房主以入口传进来的 name 为准；房间标题/人数优先按房主在 rooms 里匹配，
    // 保证从首页卡片、娱乐页、榜单、通知、主页进来的房名和房主都对得上
    const byHost = name ? rooms.find((r) => r.host === name) : null
    const byId = id ? rooms.find((r) => r.id === id) : null
    const room = byHost || byId
    const hostUser = name ? recommendUsers.find((u) => u.nickname === name) : null
    this.hostName = name || (room ? room.host : '甜心电台')
    this.roomId = room ? room.id : id || 100
    this.roomTitle = room ? room.title : `${this.hostName}的直播间`
    this.isOwner = this.hostName === me.nickname
    if (this.isOwner) {
      this.hostEmoji = me.emoji
      this.hostHue = me.hue
    } else if (hostUser) {
      this.hostEmoji = hostUser.emoji
      this.hostHue = hostUser.hue
    } else if (room) {
      this.hostEmoji = room.emoji
      this.hostHue = room.hue
    }
    if (hostUser) this.hostSign = hostUser.sign || ''
    this.likeCount = 100000 + ((this.roomId * 997) % 90000)
    this.hostGiftVal = 200 + ((this.roomId * 37) % 400)
    this.onlineCount = room ? room.count : 300 + ((this.roomId * 37) % 900)
    this.heat = this.onlineCount * 3 + 2000 + ((this.roomId * 91) % 3000)
    this.notice = roomNotices[this.hostName] || roomNotices.default
    // 嘉宾麦位共 9 个：1 号麦在主舞台右大位，其余 8 个在下方 4×2 宫格。
    // 先坐两个人（从听众里挑不是房主的），其余空位
    const guests = audience
      .filter((a) => a.nickname !== this.hostName)
      .slice(0, 2)
      .map((a) => ({ ...a, charm: Math.round(a.contrib * 0.8), giftVal: this.giftValueOf(a.nickname), muted: false }))
    this.seats = Array.from({ length: 9 }, (_, i) => ({
      user: guests[i] || null,
      locked: i === 8 // 最后一个麦位默认锁麦，展示锁麦状态
    }))
    // 心愿进度：按房号稳定生成一个已有进度，进房不是从 0 开始
    this.wishCount = this.roomId % (this.wishConfig.target - 2)
    // 公屏开场：系统欢迎 + 高等级欢迎播报 + 房主语气的开场评论
    this.comments = [
      { kind: 'system', text: `欢迎来到「${this.roomTitle}」，文明聊天，理性送礼。` },
      { kind: 'welcome', text: `伯爵「雨天」进入直播间` },
      ...seedComments(this.hostName)
    ].map((line) => this.processLine(line))
    this.chatScrollTop = 0 // 公屏初始停在第一条消息，不要预滚（预滚会把第一条系统消息顶出半截）
    this.selectedGift = this.giftCatalog[3] // 默认选中玫瑰
    this.startLoops()
    if (this.isOwner) {
      // 房主视角：开播一会儿就有观众申请上麦
      this.timers.push(setTimeout(() => this.newApplicant(), 2500))
    }
  },
  onUnload() {
    this.timers.forEach((t) => clearTimeout(t))
    this.intervals.forEach((t) => clearInterval(t))
  },
  methods: {
    avatarStyle(hue) {
      return {
        background: `linear-gradient(135deg, hsl(${hue}, 85%, 78%), hsl(${(hue + 40) % 360}, 85%, 62%))`
      }
    },
    waveHeight(n) {
      const heights = [20, 34, 50, 28, 58, 40, 22, 52, 34, 62, 26, 44]
      return heights[n % heights.length] + 'rpx'
    },
    isSpeaking(nickname) {
      return !!this.speakingMap[nickname]
    },
    // 按昵称稳定生成一个礼物值（同一人每次进房都一样）
    giftValueOf(name) {
      let h = 0
      for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 9973
      return h % 900
    },
    // 聊天行预处理：管理员标记 + 把 @某人 切成蓝色片段
    processLine(line) {
      if (line.kind) return line
      if (line.name === '雨天') line.admin = true
      const parts = []
      const re = /(@\S+)/g
      let last = 0
      let m
      while ((m = re.exec(line.text))) {
        if (m.index > last) parts.push({ t: line.text.slice(last, m.index) })
        parts.push({ t: m[1], at: true })
        last = m.index + m[1].length
      }
      if (last < line.text.length) parts.push({ t: line.text.slice(last) })
      line.parts = parts.length ? parts : [{ t: line.text }]
      return line
    },
    pushLine(line) {
      this.comments.push(this.processLine(line))
      if (this.comments.length > 80) this.comments.splice(0, this.comments.length - 80)
      // 公屏是左下浮层：新消息进来自动滚到最新一条
      this.$nextTick(() => {
        this.chatScrollTop += 1200
      })
    },
    /* ---------- 定时氛围：人数波动 / 说话光圈 / 弹幕事件 / 上麦申请 ---------- */
    startLoops() {
      // 在线人数小幅波动，热度跟着小涨
      this.intervals.push(
        setInterval(() => {
          const delta = Math.floor(Math.random() * 11) - 4
          this.onlineCount = Math.max(50, this.onlineCount + delta)
          if (delta > 0) this.heat += delta * 2
        }, 4000)
      )
      // 说话光圈：轮流点亮麦上的人（闭麦的不亮）
      this.intervals.push(
        setInterval(() => {
          const map = {}
          if (Math.random() < 0.75) map[this.hostName] = true
          this.seats.forEach((s) => {
            if (s.user && !s.user.muted && Math.random() < 0.35) map[s.user.nickname] = true
          })
          this.speakingMap = map
        }, 1600)
      )
      // 公屏氛围事件：弹幕 / 进房欢迎 / 听众送小礼物（免打扰时暂停）
      this.intervals.push(
        setInterval(() => {
          if (this.dnd) return
          const roll = Math.random()
          const pool = audience.filter((a) => !this.onMicNames.has(a.nickname))
          if (roll < 0.55 && pool.length) {
            const who = pool[Math.floor(Math.random() * pool.length)]
            const text = CHAT_POOL[Math.floor(Math.random() * CHAT_POOL.length)]
            this.pushLine({ name: who.nickname, level: who.level, text })
          } else if (roll < 0.8) {
            const guest = ENTER_POOL[Math.floor(Math.random() * ENTER_POOL.length)]
            this.onlineCount += 1
            this.heat += 5
            if (guest.level >= 12) {
              this.pushLine({ kind: 'welcome', text: `${guest.noble}「${guest.nickname}」驾到，全场欢迎！` })
            } else {
              this.pushLine({ kind: 'welcome', text: `「${guest.nickname}」进入直播间` })
            }
          } else if (pool.length) {
            const who = pool[Math.floor(Math.random() * pool.length)]
            const gift = this.giftCatalog[Math.floor(Math.random() * 4)]
            this.pushLine({ kind: 'gift', text: `${who.nickname} 送给 ${this.hostName} 「${gift.emoji} ${gift.name}」×1` })
            this.heat += gift.price * 2
            this.hostGiftVal += gift.price
            this.lastGiftText = `${who.nickname} 送出 ${gift.emoji} ${gift.name}`
            if (gift.name === this.wishConfig.giftName) this.advanceWish(1, who.nickname)
          }
        }, 7000)
      )
      // 房主视角：时不时有新的上麦申请
      if (this.isOwner) {
        this.intervals.push(
          setInterval(() => {
            if (this.applicants.length < 3) this.newApplicant()
          }, 18000)
        )
      }
    },
    newApplicant() {
      const candidates = audience.filter(
        (a) => !this.onMicNames.has(a.nickname) && !this.applicants.some((p) => p.nickname === a.nickname)
      )
      if (!candidates.length) return
      const who = candidates[Math.floor(Math.random() * candidates.length)]
      this.applicants.push({ ...who })
      this.pushLine({ kind: 'system', text: `「${who.nickname}」申请上麦` })
    },
    /* ---------- 顶部 ---------- */
    toggleFollow() {
      this.following = !this.following
      uni.showToast({ title: this.following ? `已关注 ${this.hostName}` : '已取消关注', icon: 'none' })
    },
    onShare() {
      uni.showToast({ title: '房间链接已复制，快喊朋友来听（演示）', icon: 'none' })
    },
    onMinimize() {
      uni.showToast({ title: '房间已最小化（演示）', icon: 'none' })
      this.timers.push(setTimeout(() => this.goBack(), 500))
    },
    goBack() {
      uni.navigateBack({ delta: 1 })
    },
    /* ---------- 麦位 ---------- */
    makeSeatUser(person) {
      return {
        nickname: person.nickname,
        emoji: person.emoji,
        hue: person.hue,
        level: person.level || 1,
        contrib: person.contrib || 0,
        charm: person.charm || Math.round((person.contrib || 0) * 0.8),
        giftVal: person.giftVal != null ? person.giftVal : this.giftValueOf(person.nickname),
        muted: false,
        isMe: !!person.isMe
      }
    },
    occupySeat(index, person) {
      this.seats[index].user = this.makeSeatUser(person)
      this.seats[index].locked = false
      if (person.isMe) {
        this.mySeatIndex = index
        this.myMuted = false
      }
    },
    freeSeat(index) {
      const user = this.seats[index].user
      if (user && user.isMe) {
        this.mySeatIndex = -1
        this.myMuted = false
      }
      this.seats[index].user = null
      return user
    },
    firstFreeSeat() {
      return this.seats.findIndex((s) => !s.user && !s.locked)
    },
    // 点麦位：按身份和麦位状态分流
    onSeatTap(index) {
      const seat = this.seats[index]
      if (seat.user && seat.user.isMe) {
        uni.showActionSheet({
          itemList: this.myMuted ? ['开麦说话', '下麦'] : ['闭麦', '下麦'],
          success: (res) => {
            if (res.tapIndex === 0) this.toggleMyMute()
            else this.leaveMic()
          }
        })
        return
      }
      if (seat.user) {
        if (this.isOwner) {
          uni.showActionSheet({
            itemList: [seat.user.muted ? '解除闭麦' : '闭麦', '请下麦'],
            success: (res) => {
              if (res.tapIndex === 0) {
                seat.user.muted = !seat.user.muted
                uni.showToast({ title: seat.user.muted ? `已闭麦「${seat.user.nickname}」` : '已解除闭麦', icon: 'none' })
              } else {
                const user = this.freeSeat(index)
                this.pushLine({ kind: 'system', text: `「${user.nickname}」已被房主请下麦` })
              }
            }
          })
        } else {
          uni.showToast({ title: `「${seat.user.nickname}」正在麦上`, icon: 'none' })
        }
        return
      }
      if (seat.locked) {
        if (this.isOwner) {
          uni.showActionSheet({
            itemList: ['解锁麦位'],
            success: () => {
              seat.locked = false
              uni.showToast({ title: `${index + 1}号麦已解锁`, icon: 'none' })
            }
          })
        } else {
          uni.showToast({ title: '这个麦位被房主锁了', icon: 'none' })
        }
        return
      }
      // 空位
      if (this.isOwner) {
        this.inviteSeatIndex = index
        uni.showActionSheet({
          itemList: ['抱人上麦', '锁定麦位'],
          success: (res) => {
            if (res.tapIndex === 0) this.showInvite = true
            else {
              seat.locked = true
              uni.showToast({ title: `${index + 1}号麦已锁定`, icon: 'none' })
            }
          }
        })
        return
      }
      this.applyForMic(index)
    },
    // 听众申请上麦：先排队，房主 1.4 秒后“同意”，落到申请的麦位（被占了就找第一个空位）
    applyForMic(preferIndex = -1) {
      if (this.mySeatIndex >= 0) {
        uni.showToast({ title: '你已经在麦上了', icon: 'none' })
        return
      }
      if (this.applying) {
        uni.showToast({ title: '已申请，等待房主同意…', icon: 'none' })
        return
      }
      this.applying = true
      this.pushLine({ kind: 'system', text: `你申请上麦，等待房主同意…` })
      uni.showToast({ title: '已申请上麦', icon: 'none' })
      this.timers.push(
        setTimeout(() => {
          this.applying = false
          let index = preferIndex >= 0 && !this.seats[preferIndex].user && !this.seats[preferIndex].locked ? preferIndex : this.firstFreeSeat()
          if (index < 0) {
            uni.showToast({ title: '麦位已满，下次再来', icon: 'none' })
            return
          }
          this.occupySeat(index, { ...me, isMe: true })
          this.pushLine({ kind: 'system', text: `房主同意了你的上麦申请，你已上到 ${index + 1} 号麦` })
          uni.showToast({ title: '房主已同意，你上麦啦', icon: 'none' })
        }, 1400)
      )
    },
    // 底部麦克风按钮：在麦上=闭麦/开麦切换，不在麦上=申请上麦；房主本人就是主持，不走申请
    onMicButton() {
      if (this.isOwner) {
        uni.showToast({ title: '你是房主，主持位就是你的麦', icon: 'none' })
        return
      }
      if (this.mySeatIndex >= 0) this.toggleMyMute()
      else this.applyForMic(-1)
    },
    toggleMyMute() {
      if (this.mySeatIndex < 0) return
      this.myMuted = !this.myMuted
      this.seats[this.mySeatIndex].user.muted = this.myMuted
      uni.showToast({ title: this.myMuted ? '已闭麦' : '已开麦，可以说话啦', icon: 'none' })
    },
    leaveMic() {
      if (this.mySeatIndex < 0) return
      const index = this.mySeatIndex
      this.freeSeat(index)
      this.pushLine({ kind: 'system', text: `你已下麦` })
      uni.showToast({ title: '已下麦', icon: 'none' })
    },
    // 房主审批申请
    agreeApply(user) {
      const index = this.firstFreeSeat()
      this.applicants = this.applicants.filter((p) => p.nickname !== user.nickname)
      if (index < 0) {
        uni.showToast({ title: '麦位已满，先解锁或请人下麦', icon: 'none' })
        return
      }
      this.occupySeat(index, user)
      this.pushLine({ kind: 'system', text: `房主同意「${user.nickname}」上麦，TA 已上到 ${index + 1} 号麦` })
      if (!this.applicants.length) this.showApplicants = false
    },
    rejectApply(user) {
      this.applicants = this.applicants.filter((p) => p.nickname !== user.nickname)
      this.pushLine({ kind: 'system', text: `房主拒绝了「${user.nickname}」的上麦申请` })
      if (!this.applicants.length) this.showApplicants = false
    },
    // 房主抱人上麦
    inviteToSeat(user) {
      const index = this.inviteSeatIndex
      this.showInvite = false
      if (index < 0 || this.seats[index].user) return
      this.occupySeat(index, user)
      this.pushLine({ kind: 'system', text: `房主把「${user.nickname}」抱上了 ${index + 1} 号麦` })
    },
    /* ---------- 公屏 ---------- */
    sendComment() {
      const text = this.draft.trim()
      if (!text) return
      this.pushLine({ name: me.nickname, level: me.level, text })
      this.draft = ''
      this.showEmoji = false
      // 随机一位听众接话
      this.timers.push(
        setTimeout(() => {
          const pool = audience.filter((a) => !this.onMicNames.has(a.nickname))
          if (!pool.length) return
          const who = pool[Math.floor(Math.random() * pool.length)]
          const reply = CHAT_POOL[Math.floor(Math.random() * CHAT_POOL.length)]
          this.pushLine({ name: who.nickname, level: who.level, text: reply })
        }, 1100)
      )
    },
    insertEmoji(emoji) {
      this.draft += emoji
    },
    tapLike() {
      this.likeCount += 1
      this.likePop = true
      this.heat += 1
      this.timers.push(setTimeout(() => (this.likePop = false), 260))
    },
    /* ---------- 礼物 / 心愿 ---------- */
    advanceWish(count, fromName) {
      this.wishCount += count
      if (this.wishCount >= this.wishConfig.target) {
        this.pushLine({
          kind: 'welcome',
          text: `🎉 房间心愿达成！${fromName} 送出的${this.wishConfig.giftName}点亮了心愿单，奖励：${this.wishConfig.reward}`
        })
        this.showBanner('❤️', `心愿达成！${this.wishConfig.giftName} ×${this.wishConfig.target} 集齐啦`)
        this.wishCount = 0
      }
    },
    showBanner(emoji, text) {
      this.banner = { show: true, emoji, text }
      this.timers.push(setTimeout(() => (this.banner.show = false), 3600))
    },
    sendGift() {
      const gift = this.selectedGift
      if (!gift) {
        uni.showToast({ title: '先选一个礼物', icon: 'none' })
        return
      }
      const total = gift.price * this.giftCount
      if (this.wallet.balance < total) {
        uni.showModal({
          title: '余额不足',
          content: `送「${gift.name}」×${this.giftCount} 需要 ¥${total}，你的余额是 ¥${this.wallet.balance.toFixed(2)}。`,
          confirmText: '去钱包',
          success: (res) => {
            if (res.confirm) uni.navigateTo({ url: '/pages/detail/detail?type=wallet' })
          }
        })
        return
      }
      this.wallet.balance = Math.round((this.wallet.balance - total) * 100) / 100
      this.wallet.bills.unshift({
        id: Date.now(),
        title: `送给「${this.hostName}」· ${gift.name}${this.giftCount > 1 ? ' ×' + this.giftCount : ''}`,
        amount: -total,
        time: '刚刚'
      })
      this.myContrib += total
      this.hostGiftVal += total
      this.lastGiftText = `${me.nickname} 送出 ${gift.emoji} ${gift.name} ×${this.giftCount}`
      this.heat += total * 2
      this.pushLine({
        kind: 'gift',
        text: `${me.nickname} 送给 ${this.hostName} 「${gift.emoji} ${gift.name}」×${this.giftCount}`
      })
      // 跑道横幅：66 元以上的礼物全房播报；跑车/火箭级再加全屏特效
      if (total >= 66) this.showBanner(gift.emoji, `${me.nickname} 送给 ${this.hostName} ${gift.name} ×${this.giftCount}，全场撒花！`)
      if (gift.price >= 500) {
        this.bigFx = { show: true, emoji: gift.emoji, text: `${gift.name} 降临直播间！` }
        this.timers.push(setTimeout(() => (this.bigFx.show = false), 2600))
      }
      if (gift.name === this.wishConfig.giftName) this.advanceWish(this.giftCount, me.nickname)
      uni.showToast({ title: `已送出 ${gift.emoji} ${gift.name} ×${this.giftCount}（连点可连击）`, icon: 'none' })
    },
    /* ---------- 更多：点歌 / 音乐 / 清屏 / 背景 / 免打扰 ---------- */
    openSongs() {
      this.showMore = false
      this.showSongs = true
    },
    orderSong(song) {
      this.showSongs = false
      this.music = { song, playing: true }
      this.pushLine({ kind: 'system', text: `你点了一首《${song.title}》· ${song.artist}` })
      this.timers.push(
        setTimeout(() => {
          this.pushLine({ name: this.hostName, level: 30, text: `好嘞，这就给大家唱《${song.title}》🎤` })
        }, 900)
      )
    },
    toggleMusic() {
      this.showMore = false
      if (!this.music.song) {
        // 还没点过歌：默认放点歌单第一首
        this.music = { song: this.songList[0], playing: true }
        this.pushLine({ kind: 'system', text: `开始播放《${this.music.song.title}》· ${this.music.song.artist}` })
        return
      }
      this.music.playing = !this.music.playing
      uni.showToast({ title: this.music.playing ? '音乐继续播放' : '音乐已暂停', icon: 'none' })
    },
    clearScreen() {
      this.showMore = false
      this.comments = [{ kind: 'system', text: '公屏已清，文明聊天哦' }]
      this.chatScrollTop = 0
      uni.showToast({ title: '已清屏', icon: 'none' })
    },
    switchBg() {
      this.showMore = false
      this.bgIndex = (this.bgIndex + 1) % 3
      uni.showToast({ title: `已切换房间背景 ${this.bgIndex + 1}`, icon: 'none' })
    },
    toggleDnd() {
      this.showMore = false
      this.dnd = !this.dnd
      uni.showToast({ title: this.dnd ? '免打扰已开：弹幕氛围暂停' : '免打扰已关', icon: 'none' })
    },
    openRanks() {
      this.showRanks = true
    },
    openRanksFromMore() {
      this.showMore = false
      this.showRanks = true
    },
    openOnlineFromMore() {
      this.showMore = false
      this.showOnline = true
    },
    openApplicantsFromMore() {
      this.showMore = false
      this.showApplicants = true
    },
    // 小时榜入口：打开贡献榜
    openContribRanks() {
      this.rankTab = 'contrib'
      this.showRanks = true
    },
    // 直播广场：回娱乐页（tab 页）
    goPlaza() {
      uni.switchTab({ url: '/pages/entertainment/entertainment' })
    },
    onActBanner() {
      uni.showToast({ title: '主播装扮活动进行中，送礼即可解锁专属装扮（演示）', icon: 'none' })
    },
    // 点主持大位：房主是提示，听众直接打开礼物面板
    onHostTap() {
      if (this.isOwner) {
        uni.showToast({ title: '主持位是你的，开始表演吧', icon: 'none' })
      } else {
        this.showGifts = true
      }
    },
    // 点主舞台中间文字列：有歌在放时切换播放/暂停
    onStageLineTap() {
      if (this.music.song) this.toggleMusic()
    }
  }
}
</script>

<style lang="scss" scoped>
.room {
  display: flex;
  flex-direction: column;
  height: 100vh;
  color: #fff;
  position: relative;
  overflow: hidden;
}

/* 三套可切换的房间背景：都是深藏青/深蓝舞台系，靠光束层和色温区分 */
.bg-0 {
  background:
    radial-gradient(ellipse 90% 55% at 18% -8%, rgba(96, 165, 250, 0.32), transparent 55%),
    radial-gradient(ellipse 80% 50% at 88% 108%, rgba(37, 99, 235, 0.28), transparent 55%),
    linear-gradient(180deg, #081236 0%, #0d2156 46%, #081638 100%);
}

.bg-1 {
  background:
    radial-gradient(ellipse 90% 55% at 82% -8%, rgba(45, 212, 191, 0.22), transparent 55%),
    radial-gradient(ellipse 80% 50% at 10% 108%, rgba(56, 130, 246, 0.26), transparent 55%),
    linear-gradient(180deg, #061a30 0%, #0a2c50 48%, #06182e 100%);
}

.bg-2 {
  background:
    radial-gradient(ellipse 90% 55% at 25% -8%, rgba(129, 140, 248, 0.3), transparent 55%),
    radial-gradient(ellipse 80% 50% at 85% 108%, rgba(76, 29, 149, 0.32), transparent 55%),
    linear-gradient(180deg, #0a1030 0%, #17204f 46%, #0a1230 100%);
}

/* 斜射光束层 */
.bg-beams {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 0;
  pointer-events: none;
  background: linear-gradient(
    112deg,
    transparent 34%,
    rgba(125, 180, 255, 0.07) 42%,
    transparent 50%,
    rgba(125, 180, 255, 0.05) 58%,
    transparent 66%,
    rgba(125, 180, 255, 0.06) 78%,
    transparent 86%
  );
}

/* 右下角大音符奖章水印 */
.bg-note {
  position: absolute;
  right: -70rpx;
  bottom: 240rpx;
  z-index: 0;
  width: 360rpx;
  height: 360rpx;
  border-radius: 50%;
  border: 10rpx solid rgba(147, 197, 253, 0.13);
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(-14deg);
  pointer-events: none;
}

.bg-note-text {
  font-size: 190rpx;
  opacity: 0.1;
}

/* 礼物跑道横幅：浮在公屏上方，横向划过（不在页面中段占行） */
.runway {
  width: 560rpx;
  max-width: 76vw;
  margin-bottom: 10rpx;
  overflow: hidden;
  border-radius: 999rpx;
  background: linear-gradient(90deg, rgba(255, 92, 138, 0.92), rgba(255, 170, 60, 0.92));
  padding: 8rpx 0;
  pointer-events: none;
}

.runway-track {
  white-space: nowrap;
  animation: runway-move 3.6s linear forwards;
}

.runway-text {
  font-size: 25rpx;
  font-weight: 800;
  color: #fff;
}

@keyframes runway-move {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(-100%);
  }
}

/* 大礼物全屏特效 */
.big-fx {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 41;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(30, 10, 50, 0.35);
  pointer-events: none;
}

.big-fx-emoji {
  font-size: 220rpx;
  animation: fx-zoom 2.6s ease forwards;
}

.big-fx-text {
  margin-top: 20rpx;
  font-size: 40rpx;
  font-weight: 900;
  color: #ffd76e;
  text-shadow: 0 4rpx 18rpx rgba(0, 0, 0, 0.5);
}

@keyframes fx-zoom {
  0% {
    transform: scale(0.2) translateY(120rpx);
    opacity: 0;
  }
  25% {
    transform: scale(1.15) translateY(0);
    opacity: 1;
  }
  70% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(1.05) translateY(-60rpx);
    opacity: 0;
  }
}

/* 顶部栏一行：左房主头像（头像框）+房名+本场点赞+粉色关注胶囊；右观众头像叠放+在线人数+关闭 */
.topbar {
  padding: calc(env(safe-area-inset-top, 0px) + 8rpx) 20rpx 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  position: relative;
  z-index: 5;
}

.host-info {
  display: flex;
  align-items: center;
  min-width: 0;
}

.room-avatar {
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 215, 110, 0.9);
  box-shadow: 0 0 0 4rpx rgba(56, 182, 255, 0.45), 0 0 18rpx rgba(56, 182, 255, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.room-avatar-emoji {
  font-size: 34rpx;
}

.room-meta {
  margin: 0 14rpx 0 12rpx;
  min-width: 0;
}

.room-name-line {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.room-name {
  font-size: 29rpx;
  font-weight: 800;
  color: #fff;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  max-width: 210rpx;
}

.owner-tag {
  flex-shrink: 0;
  font-size: 19rpx;
  font-weight: 700;
  color: #7a4b00;
  background: linear-gradient(90deg, #ffd76e, #ffb84d);
  border-radius: 999rpx;
  padding: 2rpx 10rpx;
}

.room-likes {
  display: block;
  font-size: 21rpx;
  color: rgba(255, 255, 255, 0.75);
  margin-top: 3rpx;
  white-space: nowrap;
}

.follow-btn {
  flex-shrink: 0;
  font-size: 26rpx;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(90deg, #ff2e68, #ff5c8a);
  border-radius: 999rpx;
  padding: 12rpx 30rpx;
  box-shadow: 0 4rpx 14rpx rgba(255, 46, 104, 0.45);
}

.follow-btn.on {
  color: rgba(255, 255, 255, 0.85);
  background: rgba(255, 255, 255, 0.22);
  box-shadow: none;
  font-size: 23rpx;
  padding: 12rpx 22rpx;
}

.top-right {
  display: flex;
  align-items: center;
  gap: 14rpx;
  flex-shrink: 0;
}

.aud-stack {
  display: flex;
  align-items: center;
}

.aud-dot {
  position: relative;
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  border: 3rpx solid rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: -16rpx;
}

.aud-dot:first-child {
  margin-left: 0;
}

.aud-emoji {
  font-size: 25rpx;
}

.online-num {
  font-size: 27rpx;
  font-weight: 700;
  color: #fff;
}

.close-btn {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-text {
  font-size: 34rpx;
  color: #fff;
  line-height: 1;
}

/* 榜单入口一排小胶囊 */
.rank-row {
  margin-top: 8rpx;
  padding: 0 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 5;
}

.rank-pills {
  display: flex;
  gap: 14rpx;
}

.mini-pill {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.92);
  background: rgba(8, 16, 44, 0.55);
  border-radius: 999rpx;
  padding: 8rpx 22rpx;
}

.mini-pill.plaza {
  font-weight: 700;
}

/* 活动小卡一排：嘉宾榜单 / 心愿展馆 / 活动横幅，同高、深色半透明 */
.act-row {
  margin-top: 10rpx;
  padding: 0 20rpx;
  display: flex;
  gap: 14rpx;
  position: relative;
  z-index: 5;
}

.act-card {
  flex: 1;
  min-width: 0;
  height: 92rpx;
  background: rgba(8, 16, 44, 0.55);
  border-radius: 16rpx;
  padding: 10rpx 14rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.act-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.act-label {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.85);
  white-space: nowrap;
}

.act-avatar {
  width: 42rpx;
  height: 42rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.act-avatar-emoji {
  font-size: 20rpx;
}

.act-emoji {
  font-size: 26rpx;
}

.act-main {
  font-size: 25rpx;
  font-weight: 700;
  color: #fff;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.act-main.gold {
  font-size: 32rpx;
  font-weight: 900;
  color: #ffd76e;
  line-height: 1.1;
}

.act-total {
  font-size: 22rpx;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.65);
}

.act-progress {
  height: 6rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  overflow: hidden;
}

.act-progress-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #ffd76e, #ffb84d);
  transition: width 0.5s ease;
}

.act-banner {
  flex: 1.25;
  min-width: 0;
  height: 92rpx;
  border-radius: 16rpx;
  padding: 10rpx 14rpx;
  background: linear-gradient(120deg, #6d28d9 0%, #c026d3 55%, #ff4d8d 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
}

.act-banner-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.act-banner-title {
  font-size: 27rpx;
  font-weight: 900;
  color: #fff;
  white-space: nowrap;
}

.act-banner-sub {
  margin-top: 4rpx;
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.85);
  white-space: nowrap;
}

.act-banner-emoji {
  font-size: 52rpx;
  flex-shrink: 0;
  margin-left: 8rpx;
}

/* 房间标题：居中一行纯白字 */
.room-slogan {
  display: block;
  margin-top: 14rpx;
  text-align: center;
  font-size: 30rpx;
  font-weight: 700;
  letter-spacing: 2rpx;
  color: #fff;
  text-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.45);
  position: relative;
  z-index: 5;
}

/* 主舞台：左主持大位 + 中间文字列 + 右主咖大位 */
.main-stage {
  margin-top: 10rpx;
  padding: 0 20rpx;
  display: flex;
  align-items: flex-start;
  position: relative;
  z-index: 5;
}

.big-seat {
  width: 196rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.big-avatar-wrap {
  position: relative;
}

.big-avatar {
  width: 168rpx;
  height: 168rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid rgba(255, 255, 255, 0.4);
}

.big-avatar.seat-me {
  border-color: #ffd76e;
}

.big-empty {
  background: rgba(255, 255, 255, 0.1);
  border: 4rpx dashed rgba(255, 255, 255, 0.4);
}

.big-emoji {
  font-size: 70rpx;
  color: #fff;
}

.big-mute {
  right: 2rpx;
  bottom: 6rpx;
}

.big-name-line {
  margin-top: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  max-width: 210rpx;
}

.big-name {
  font-size: 25rpx;
  color: #fff;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  max-width: 140rpx;
}

/* 礼物 chip：深色小胶囊 + 粉色礼物盒 + 数字，主舞台和嘉宾麦共用 */
.gift-chip {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 5rpx;
  background: rgba(5, 10, 30, 0.55);
  border-radius: 999rpx;
  padding: 4rpx 14rpx 4rpx 8rpx;
}

.gift-chip-icon {
  font-size: 22rpx;
  line-height: 1;
}

.gift-chip-num {
  font-size: 22rpx;
  font-weight: 700;
  color: #fff;
  line-height: 1.2;
}

.gift-chip.ghost {
  visibility: hidden;
}

.seat-chip {
  margin-top: 5rpx;
}

/* 主舞台中间文字列 */
.stage-lines {
  flex: 1;
  min-width: 0;
  padding: 16rpx 6rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}

.stage-line {
  font-size: 25rpx;
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.78);
  text-align: center;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stage-line.sl-0 {
  font-size: 29rpx;
  font-weight: 700;
  color: #fff;
}

.stage-line.sl-1 {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.92);
  white-space: nowrap;
}

/* 说话声波光圈（主持大位/嘉宾麦共用）：不用生硬的纯色描边，改成两层柔和涟漪——
   内层是径向渐变的半透明光晕环（中心透明、边缘淡出），外层延迟半拍扩散，两层交替
   扩散+淡出，像声波一圈圈荡开 */
.speak-ring {
  position: absolute;
  left: -12rpx;
  top: -12rpx;
  right: -12rpx;
  bottom: -12rpx;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    transparent 56%,
    rgba(94, 255, 178, 0.45) 74%,
    rgba(94, 255, 178, 0.14) 88%,
    transparent 97%
  );
  box-shadow: 0 0 26rpx rgba(80, 255, 170, 0.35);
  animation: ring-ripple 1.6s ease-out infinite;
  pointer-events: none;
}

.speak-ring.ripple-b {
  animation-delay: 0.8s;
}

.speak-ring.small {
  left: -8rpx;
  top: -8rpx;
  right: -8rpx;
  bottom: -8rpx;
  box-shadow: 0 0 18rpx rgba(80, 255, 170, 0.3);
}

@keyframes ring-ripple {
  0% {
    transform: scale(0.97);
    opacity: 0.9;
  }
  100% {
    transform: scale(1.16);
    opacity: 0;
  }
}

/* 申请中呼吸点（底部连麦钮） */
@keyframes ring-pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.95;
  }
  50% {
    transform: scale(1.35);
    opacity: 0.4;
  }
}

/* 嘉宾麦位：4 列 × 2 行等大宫格，头像/昵称/礼物 chip 对齐统一 */
.seats-grid {
  margin-top: 14rpx;
  padding: 0 16rpx;
  display: flex;
  flex-wrap: wrap;
  position: relative;
  z-index: 5;
}

.seat {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 10rpx;
}

.seat-avatar-wrap {
  position: relative;
}

.seat-avatar {
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3rpx solid rgba(255, 255, 255, 0.3);
}

.seat-avatar.speaking {
  border-color: rgba(80, 255, 170, 0.45);
}

.seat-me {
  border-color: #ffd76e !important;
}

.seat-empty {
  background: rgba(255, 255, 255, 0.1);
  border: 3rpx dashed rgba(255, 255, 255, 0.38);
}

.seat-emoji {
  font-size: 48rpx;
  color: #fff;
}

.seat-plus {
  font-size: 56rpx;
  line-height: 1;
  color: rgba(255, 255, 255, 0.85);
}

.seat-star {
  position: absolute;
  left: -10rpx;
  top: -12rpx;
  font-size: 30rpx;
  color: #b388ff;
  text-shadow: 0 0 10rpx rgba(179, 136, 255, 0.9);
}

.mute-badge {
  position: absolute;
  right: -6rpx;
  bottom: -4rpx;
  font-size: 22rpx;
  background: rgba(0, 0, 0, 0.55);
  border-radius: 50%;
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.seat-name {
  margin-top: 6rpx;
  font-size: 23rpx;
  color: #fff;
  text-align: center;
  max-width: 168rpx;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* 右侧竖版蓝色绶带徽章 */
.city-medal {
  position: absolute;
  right: 8rpx;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 300rpx);
  z-index: 13;
  display: flex;
  flex-direction: column;
  align-items: center;
  filter: drop-shadow(0 4rpx 10rpx rgba(0, 0, 0, 0.4));
}

.medal-top {
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #7dd3fc, #2563eb 70%);
  border: 3rpx solid rgba(255, 215, 110, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}

.medal-note {
  font-size: 34rpx;
}

.medal-ribbon {
  margin-top: -10rpx;
  width: 58rpx;
  padding: 20rpx 0 26rpx;
  background: linear-gradient(180deg, #2f6bff, #1740a8);
  border-radius: 6rpx 6rpx 14rpx 14rpx;
  display: flex;
  justify-content: center;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 92%, 0 100%);
}

.medal-text {
  writing-mode: vertical-rl;
  font-size: 27rpx;
  font-weight: 800;
  letter-spacing: 5rpx;
  color: #fff;
  line-height: 1.15;
  text-align: center;
}

/* 公屏：在流式布局里位于麦位网格下方，flex:1 吃掉剩余高度，min-height:0 保证
   小屏时是公屏自己收缩、而不是溢出压住麦位。内部整体贴底排布（和抖音一致消息从底部往上堆） */
.chat-float {
  position: relative;
  z-index: 11;
  flex: 1;
  min-height: 0;
  width: 566rpx;
  max-width: 75vw;
  margin-left: 20rpx;
  padding-bottom: 8rpx;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.platform-tip {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 21rpx;
  line-height: 1.55;
  color: rgba(147, 197, 253, 0.75);
  margin-bottom: 12rpx;
  text-shadow: 0 1rpx 6rpx rgba(0, 0, 0, 0.4);
}

.motto-bubble {
  display: inline-block;
  max-width: 100%;
  background: rgba(5, 10, 30, 0.55);
  border-radius: 20rpx;
  padding: 12rpx 20rpx;
  margin-bottom: 12rpx;
}

.motto-text {
  font-size: 26rpx;
  line-height: 1.5;
  color: #fff;
}

.chat-scroll {
  flex: 1;
  min-height: 0;
}

.chat-list {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-end;
  min-height: 100%;
  box-sizing: border-box;
  padding-right: 8rpx;
}

.chat-line {
  background: rgba(5, 10, 30, 0.45);
  border-radius: 999rpx;
  padding: 8rpx 18rpx;
  margin-bottom: 9rpx;
  font-size: 25rpx;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.95);
  max-width: 100%;
}

/* 等级徽标：蓝色菱形牌 */
.lv-badge {
  font-size: 19rpx;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(90deg, #38b6ff, #2563eb);
  border-radius: 6rpx;
  padding: 1rpx 8rpx;
  margin-right: 7rpx;
}

/* 管理员徽标：红色「管」 */
.admin-badge {
  font-size: 19rpx;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(90deg, #ff4d6d, #e11d48);
  border-radius: 6rpx;
  padding: 1rpx 7rpx;
  margin-right: 7rpx;
}

/* 粉丝牌 */
.fan-badge {
  font-size: 19rpx;
  font-weight: 700;
  color: #ffe9a8;
  background: linear-gradient(90deg, #b45309, #d97706);
  border-radius: 6rpx;
  padding: 1rpx 8rpx;
  margin-right: 7rpx;
}

.line-name {
  color: #ffd76e;
  font-weight: 600;
}

.at-text {
  color: #6ec3ff;
}

.line-gift {
  color: #ffb84d;
  font-weight: 700;
}

.line-system {
  color: rgba(255, 255, 255, 0.6);
  font-size: 22rpx;
}

.line-welcome {
  color: #7dffcb;
  font-weight: 700;
}

/* 表情面板 */
.emoji-panel {
  display: flex;
  flex-wrap: wrap;
  padding: 14rpx 20rpx 4rpx;
  background: rgba(0, 0, 0, 0.25);
}

.emoji-cell {
  width: 12.5%;
  text-align: center;
  font-size: 44rpx;
  padding: 10rpx 0;
}

/* 底部栏一行：自己头像（等级角标）+ 深色胶囊输入框 + 深色圆钮（表情/连麦/爱心/礼物/分享） */
.bottom-bar {
  display: flex;
  align-items: center;
  gap: 13rpx;
  padding: 12rpx 20rpx calc(env(safe-area-inset-bottom, 0px) + 12rpx);
  position: relative;
  z-index: 5;
}

.my-avatar {
  position: relative;
  flex-shrink: 0;
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  border: 3rpx solid rgba(255, 255, 255, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.my-avatar-emoji {
  font-size: 34rpx;
  line-height: 1;
}

.my-lv {
  position: absolute;
  left: 50%;
  bottom: -9rpx;
  transform: translateX(-50%);
  font-size: 18rpx;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(90deg, #8b5cf6, #6d28d9);
  border-radius: 999rpx;
  padding: 0 9rpx;
  line-height: 1.5;
}

.comment-input {
  flex: 1;
  min-width: 0;
  height: 76rpx;
  background: rgba(5, 10, 30, 0.5);
  border-radius: 999rpx;
  padding: 0 28rpx;
  font-size: 26rpx;
  color: #fff;
}

.round-act {
  position: relative;
  flex-shrink: 0;
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  background: rgba(5, 10, 30, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.round-act-emoji {
  font-size: 36rpx;
  line-height: 1;
}

/* 连麦双环图标：粉蓝两个圆环交叠 */
.rings {
  position: relative;
  width: 46rpx;
  height: 34rpx;
}

.ring {
  position: absolute;
  top: 1rpx;
  width: 30rpx;
  height: 30rpx;
  border-radius: 50%;
  border: 5rpx solid;
}

.ring-a {
  left: 0;
  border-color: #ff5c8a;
}

.ring-b {
  right: 0;
  border-color: #38b6ff;
}

.mini-mute {
  position: absolute;
  right: -4rpx;
  bottom: -4rpx;
  font-size: 20rpx;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 50%;
  width: 34rpx;
  height: 34rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 爱心 + 轨道环 */
.heart-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.25s ease;
}

.heart-wrap.like-pop {
  transform: scale(1.3);
}

.heart-orbit {
  position: absolute;
  width: 62rpx;
  height: 24rpx;
  border: 3rpx solid rgba(125, 211, 252, 0.85);
  border-radius: 50%;
  transform: rotate(-18deg);
  pointer-events: none;
}

.share-arrow {
  font-size: 34rpx;
  color: #fff;
  line-height: 1;
  transform: rotate(-8deg);
}

.gift-act {
  background: linear-gradient(135deg, #ff2e68, #ff7ab6);
  box-shadow: 0 4rpx 16rpx rgba(255, 46, 104, 0.5);
}

.applying-dot {
  position: absolute;
  top: 2rpx;
  right: 2rpx;
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: #ffb84d;
  animation: ring-pulse 1s ease-in-out infinite;
}

/* 底部弹层（礼物/更多/点歌/列表共用） */
.sheet-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(20, 8, 40, 0.55);
  z-index: 60;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.sheet {
  background: #131f42;
  border-radius: 36rpx 36rpx 0 0;
  padding: 28rpx 28rpx calc(env(safe-area-inset-bottom, 0px) + 30rpx);
  max-height: 78vh;
  display: flex;
  flex-direction: column;
}

.sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18rpx;
}

.sheet-title {
  font-size: 31rpx;
  font-weight: 800;
  color: #fff;
}

.sheet-balance {
  font-size: 25rpx;
  color: #ffd76e;
}

.sheet-close {
  font-size: 25rpx;
  color: rgba(255, 255, 255, 0.7);
}

.sheet-scroll {
  max-height: 52vh;
}

.sheet-empty {
  padding: 30rpx 0;
  text-align: center;
}

.sheet-empty-text {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.6);
}

/* 礼物面板 */
.gift-grid {
  display: flex;
  flex-wrap: wrap;
}

.gift-cell {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 0;
  border-radius: 20rpx;
  border: 3rpx solid transparent;
}

.gift-cell.selected {
  background: rgba(255, 215, 110, 0.14);
  border-color: #ffd76e;
}

.gift-emoji {
  font-size: 54rpx;
}

.gift-name {
  margin-top: 8rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #fff;
}

.gift-price {
  margin-top: 2rpx;
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.6);
}

.gift-foot {
  margin-top: 16rpx;
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.count-chips {
  display: flex;
  gap: 10rpx;
}

.count-chip {
  font-size: 23rpx;
  color: rgba(255, 255, 255, 0.75);
  background: rgba(255, 255, 255, 0.12);
  border-radius: 999rpx;
  padding: 8rpx 18rpx;
}

.count-chip.on {
  color: #7a4b00;
  background: linear-gradient(90deg, #ffd76e, #ffb84d);
  font-weight: 800;
}

.gift-total {
  flex: 1;
  text-align: right;
  font-size: 25rpx;
  color: #ffd76e;
  font-weight: 700;
}

.send-gift-btn {
  margin: 0;
  flex-shrink: 0;
  height: 72rpx;
  line-height: 72rpx;
  padding: 0 40rpx;
  font-size: 28rpx;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(90deg, #ff5c8a, #ff6b9d);
  border-radius: 999rpx;
  border: none;
}

.send-gift-btn::after {
  border: none;
}

.gift-hint {
  display: block;
  margin-top: 14rpx;
  font-size: 21rpx;
  color: rgba(255, 255, 255, 0.5);
}

/* 更多面板 */
.more-grid {
  display: flex;
  flex-wrap: wrap;
}

.more-cell {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18rpx 0;
}

.more-emoji {
  font-size: 48rpx;
}

.more-name {
  margin-top: 8rpx;
  font-size: 23rpx;
  color: rgba(255, 255, 255, 0.85);
}

/* 点歌行 */
.song-row {
  display: flex;
  align-items: center;
  padding: 20rpx 4rpx;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.1);
}

.song-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #fff;
}

.song-artist {
  flex: 1;
  margin-left: 14rpx;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.6);
}

.song-act {
  font-size: 24rpx;
  font-weight: 700;
  color: #ff5c8a;
  background: #fff;
  border-radius: 999rpx;
  padding: 6rpx 22rpx;
}

/* 在线/榜单/申请列表行 */
.online-row {
  display: flex;
  align-items: center;
  padding: 16rpx 4rpx;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.08);
}

.online-row.rank-me {
  background: rgba(255, 215, 110, 0.12);
  border-radius: 16rpx;
}

.online-rank {
  width: 52rpx;
  font-size: 26rpx;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
  flex-shrink: 0;
}

.online-rank.top {
  color: #ffd76e;
}

.online-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.online-emoji {
  font-size: 36rpx;
}

.online-main {
  flex: 1;
  margin-left: 16rpx;
  min-width: 0;
}

.online-name-line {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.online-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #fff;
}

.online-sub {
  display: block;
  margin-top: 3rpx;
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.55);
}

.noble-tag {
  font-size: 19rpx;
  font-weight: 700;
  color: #7a4b00;
  background: linear-gradient(90deg, #ffd76e, #ffb84d);
  border-radius: 999rpx;
  padding: 2rpx 10rpx;
}

.rank-crown {
  font-size: 34rpx;
}

.rank-tabs {
  display: flex;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 999rpx;
  padding: 4rpx;
}

.rank-tab {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
  border-radius: 999rpx;
  padding: 8rpx 24rpx;
}

.rank-tab.on {
  color: #7a4b00;
  background: linear-gradient(90deg, #ffd76e, #ffb84d);
  font-weight: 800;
}

.my-rank {
  display: block;
  margin-top: 16rpx;
  text-align: center;
  font-size: 24rpx;
  color: #ffd76e;
}

.apply-agree {
  flex-shrink: 0;
  font-size: 24rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #ff5c8a, #ff6b9d);
  border-radius: 999rpx;
  padding: 10rpx 24rpx;
  margin-left: 10rpx;
}

/* 小高度屏幕：进一步收紧舞台和麦位，公屏提示只留 2 行——宁可缩小，也不许任何重叠 */
@media screen and (max-height: 720px) {
  .big-avatar {
    width: 144rpx;
    height: 144rpx;
  }

  .big-seat {
    width: 176rpx;
  }

  .big-emoji {
    font-size: 60rpx;
  }

  .seat-avatar {
    width: 96rpx;
    height: 96rpx;
  }

  .seat-emoji {
    font-size: 42rpx;
  }

  .act-card,
  .act-banner {
    height: 80rpx;
  }

  .room-slogan {
    margin-top: 8rpx;
    font-size: 27rpx;
  }

  .seats-grid {
    margin-top: 8rpx;
  }

  .platform-tip {
    -webkit-line-clamp: 2;
  }
}

.apply-reject {
  flex-shrink: 0;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.75);
  background: rgba(255, 255, 255, 0.14);
  border-radius: 999rpx;
  padding: 10rpx 24rpx;
  margin-left: 10rpx;
}
</style>
