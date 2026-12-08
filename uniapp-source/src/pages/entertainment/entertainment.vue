<template>
  <!-- 娱乐页照原 App：标题栏固定 → 蓝色规范 banner（随滚动走）→ 头条/榜单分段卡（随滚动走）
       → 分类导航行（订阅/推荐/女神/交友/点唱/男神/个播，滚动后吸顶在标题栏下方）
       头条/榜单是原地切换：点分段只换选中态和下方播报条内容，点播报条右边的 › 才进榜单页
       → 双列大封面房间卡（👍推荐角标/新厅推荐胶囊/ID+热度/卡下房名） -->
  <view class="page-bg ent">
    <view class="topbar">
      <text class="topbar-title">娱乐</text>
      <view class="search-pill" @tap="goSearch">
        <view class="search-ico" />
        <text class="search-text">搜索</text>
      </view>
    </view>

    <scroll-view scroll-y class="body" :show-scrollbar="false">
      <!-- 大 banner：聊天室主播行为规范（蓝渐变简版，右侧画个文档图形） -->
      <view class="banner card-in">
        <view class="banner-texts">
          <text class="banner-line">聊天室主播</text>
          <text class="banner-line">行为规范</text>
        </view>
        <text class="banner-spark sp1">✦</text>
        <text class="banner-spark sp2">✦</text>
        <view class="banner-doc">
          <view class="doc-line dl1" />
          <view class="doc-line dl2" />
          <view class="doc-line dl3" />
        </view>
      </view>

      <!-- 头条 / 榜单卡：不吸顶，随 banner 一起滚走。照参考图做成一体卡：浅蓝紫卡面，
           顶部是文件夹页签（选中=白色填充+顶部圆角+两侧凹角+比未选中略高，下方一条白带从页签向右延伸到卡边），
           播报条是卡的下半部分。分段原地切换选中态，播报条内容随之换；只有最右边的 › 进榜单页 -->
      <view class="headline card-in" style="animation-delay: 0.06s">
          <view class="seg-wrap">
            <view class="seg-row">
              <text class="seg seg-a" :class="{ 'seg-on': feedTab === 'top' }" @tap="feedTab = 'top'">头条</text>
              <text class="seg seg-b" :class="{ 'seg-on': feedTab === 'rank' }" @tap="feedTab = 'rank'">榜单</text>
            </view>
            <view class="seg-band" :style="{ left: feedTab === 'top' ? '0' : '196rpx' }" />
          </view>
          <!-- 头条态播报：心愿单口径 -->
          <view v-if="feedTab === 'top'" class="hl-row">
            <view class="hl-pair">
              <view class="hl-avatar hl-back" :style="avatarStyle(headline.receiver)"><text class="hl-emoji">{{ headline.receiver.emoji }}</text></view>
              <view class="hl-avatar hl-front" :style="avatarStyle(headline.giver)"><text class="hl-emoji">{{ headline.giver.emoji }}</text></view>
            </view>
            <text class="hl-text"><text class="hl-pink">{{ headline.giver.nickname }}</text> 送给 <text class="hl-pink">{{ headline.receiver.nickname }}</text> 💰<text class="hl-pink">心愿单</text> {{ headline.giftName }}x{{ headline.count }}</text>
            <text class="hl-arrow" @tap="goRank">›</text>
          </view>
          <!-- 榜单态播报：榜单口径（送礼动态），文案和头条那条不同 -->
          <view v-else class="hl-row">
            <view class="hl-pair">
              <view class="hl-avatar hl-back" :style="avatarStyle(rankTicker.receiver)"><text class="hl-emoji">{{ rankTicker.receiver.emoji }}</text></view>
              <view class="hl-avatar hl-front" :style="avatarStyle(rankTicker.giver)"><text class="hl-emoji">{{ rankTicker.giver.emoji }}</text></view>
            </view>
            <text class="hl-text">{{ rankTicker.giver.emoji }}<text class="hl-pink">{{ rankTicker.giver.nickname }}</text> 送给 <text class="hl-pink">{{ rankTicker.receiver.nickname }}</text> {{ rankTicker.suffix }} {{ rankTicker.giftName }}x{{ rankTicker.count }}</text>
            <text class="hl-arrow" @tap="goRank">›</text>
          </view>
        </view>

      <!-- 分类横排：单独吸顶（滚动后贴在标题栏下方），推荐选中带下划线，点了真筛选 -->
      <scroll-view scroll-x class="cats" :show-scrollbar="false">
        <view class="cats-inner">
          <text
            v-for="cat in cats"
            :key="cat"
            class="cat"
            :class="{ active: cat === activeCat }"
            @tap="activeCat = cat"
          >{{ cat }}</text>
        </view>
      </scroll-view>

      <!-- 房间双列大封面卡 -->
      <view class="grid">
        <view
          v-for="(room, index) in filteredRooms"
          :key="room.id"
          class="room-card card-in"
          :style="{ animationDelay: index * 0.07 + 's' }"
          @tap="goRoom(room)"
        >
          <view class="room-cover" :style="coverStyle(room)">
            <text class="cover-word">{{ coverWord(room) }}</text>
            <text class="rec-badge">👍 推荐</text>
            <text v-if="room.hot" class="new-badge">新厅推荐</text>
            <view class="cover-foot">
              <text class="id-chip">ID {{ room.code }}</text>
              <text class="heat">{{ room.heat }} 🔥</text>
            </view>
          </view>
          <text class="room-title">{{ room.title }}</text>
        </view>
      </view>
      <view v-if="!filteredRooms.length" class="empty">
        <text class="empty-text">这个分类暂时没有房间，去看看别的吧</text>
      </view>
      <view class="list-end"><text class="list-end-text">— 已经到底啦 —</text></view>
    </scroll-view>
  </view>
</template>

<script>
import { rooms, rankFeed, rankTicker, favoriteIds, recommendUsers } from '../../data/users.js'

export default {
  data() {
    return {
      rooms,
      headline: rankFeed[0],
      rankTicker,
      // 头条/榜单分段：'top' 头条 | 'rank' 榜单，原地切换，不跳页
      feedTab: 'top',
      cats: ['订阅', '推荐', '女神', '交友', '点唱', '男神', '个播'],
      activeCat: '推荐'
    }
  },
  computed: {
    // 我订阅（收藏）的主播昵称集合，「订阅」分类按它过滤
    subHosts() {
      return recommendUsers.filter((u) => favoriteIds.includes(u.id)).map((u) => u.nickname)
    },
    filteredRooms() {
      let list = this.rooms
      if (this.activeCat === '订阅') list = list.filter((r) => this.subHosts.includes(r.host))
      else if (this.activeCat !== '推荐') list = list.filter((r) => r.cats && r.cats.includes(this.activeCat))
      return list
    }
  },
  methods: {
    avatarStyle(p) {
      return {
        background: `linear-gradient(135deg, hsl(${p.hue}, 85%, 78%), hsl(${(p.hue + 40) % 360}, 85%, 62%))`
      }
    },
    coverStyle(room) {
      return {
        background: `linear-gradient(150deg, hsl(${room.hue}, 80%, 72%), hsl(${(room.hue + 50) % 360}, 82%, 52%))`
      }
    },
    // 封面大字：房名「·」前面的部分（原 App 封面就是房名大字压图）
    coverWord(room) {
      return room.title.split('·')[0].trim()
    },
    // 搜索胶囊进独立搜索页（和消息页添加好友、首页搜索图标同一个页面）
    goSearch() {
      uni.navigateTo({ url: '/pages/search/search' })
    },
    goRank() {
      uni.navigateTo({ url: '/pages/rank/rank' })
    },
    goRoom(room) {
      uni.navigateTo({
        url: `/pages/room/room?id=${room.id}&name=${encodeURIComponent(room.host)}`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.ent {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.topbar {
  /* 顶部不留状态栏占位：只叠加刘海安全区 + 24rpx 正常间距 */
  padding: calc(env(safe-area-inset-top, 0px) + 24rpx) 32rpx 10rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.topbar-title {
  font-size: 52rpx;
  font-weight: 900;
  font-style: italic;
  color: #232946;
}

/* 右上搜索胶囊（原 App 是浅色胶囊带放大镜+「搜索」） */
.search-pill {
  display: flex;
  align-items: center;
  gap: 12rpx;
  background: rgba(255, 255, 255, 0.75);
  border-radius: 999rpx;
  padding: 14rpx 34rpx;
  box-shadow: 0 6rpx 16rpx rgba(120, 90, 200, 0.14);
}

.search-ico {
  position: relative;
  width: 22rpx;
  height: 22rpx;
  border: 4rpx solid #8a8fa3;
  border-radius: 50%;
  box-sizing: border-box;
}

.search-ico::after {
  content: '';
  position: absolute;
  right: -11rpx;
  bottom: -7rpx;
  width: 13rpx;
  height: 4rpx;
  border-radius: 999rpx;
  background: #8a8fa3;
  transform: rotate(45deg);
}

.search-text {
  font-size: 27rpx;
  color: #8a8fa3;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 10rpx 32rpx 4rpx;
}

.search-input {
  flex: 1;
  height: 68rpx;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 999rpx;
  padding: 0 28rpx;
  font-size: 27rpx;
  color: #22263a;
}

.search-cancel {
  font-size: 27rpx;
  color: #ff5c8a;
  font-weight: 600;
}

.body {
  flex: 1;
  /* flex 子项必须显式 min-height:0，否则会被内容撑高、变成整页滚动，顶部栏就固定不住 */
  min-height: 0;
  /* 顶部内边距移到 banner 的 margin 上：分类行 sticky top:0 时才能严丝合缝贴住滚动区顶部 */
  padding: 0 24rpx;
}

/* ---------- banner ---------- */
.banner {
  position: relative;
  margin-top: 14rpx;
  height: 236rpx;
  border-radius: 28rpx;
  overflow: hidden;
  background: linear-gradient(120deg, #6f7bff 0%, #4f8cff 45%, #38c6ff 100%);
  box-shadow: 0 12rpx 30rpx rgba(79, 140, 255, 0.35);
  display: flex;
  align-items: center;
  padding: 0 40rpx;
}

.banner-texts {
  display: flex;
  flex-direction: column;
}

.banner-line {
  font-size: 54rpx;
  font-weight: 900;
  font-style: italic;
  color: #fff;
  line-height: 1.25;
  text-shadow: 0 4rpx 0 rgba(58, 63, 220, 0.45), 0 8rpx 22rpx rgba(40, 60, 200, 0.35);
  letter-spacing: 2rpx;
}

.banner-spark {
  position: absolute;
  color: #ffe95c;
  font-size: 34rpx;
}

.sp1 {
  left: 36rpx;
  top: 26rpx;
}

.sp2 {
  left: 330rpx;
  bottom: 30rpx;
  font-size: 26rpx;
}

/* 右侧文档图形简版：白色圆角纸 + 三条黄线 */
.banner-doc {
  position: absolute;
  right: 64rpx;
  top: 44rpx;
  width: 128rpx;
  height: 148rpx;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 18rpx;
  transform: rotate(8deg);
  box-shadow: 0 10rpx 24rpx rgba(40, 60, 200, 0.3);
  padding: 26rpx 20rpx;
}

.doc-line {
  height: 14rpx;
  border-radius: 999rpx;
  background: #ffc93c;
  margin-bottom: 16rpx;
}

.dl1 {
  width: 88%;
}

.dl2 {
  width: 70%;
}

.dl3 {
  width: 80%;
  margin-bottom: 0;
}

/* ---------- 头条 / 榜单卡（照参考图：一体卡 + 文件夹页签） ---------- */
.headline {
  margin-top: 22rpx;
  /* 浅蓝紫卡面，左上带一点粉，和参考图同色系 */
  background: linear-gradient(135deg, #f2e2f8 0%, #dde4fb 34%, #e6ebfd 100%);
  border-radius: 32rpx;
  padding: 16rpx 20rpx 20rpx;
  box-shadow: 0 10rpx 26rpx rgba(130, 100, 210, 0.13);
}

.seg-wrap {
  position: relative;
}

.seg-row {
  display: flex;
  align-items: flex-end;
}

/* 文件夹页签：固定宽、底部对齐；未选中是浅紫灰字直接坐在卡面上、略矮 */
.seg {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 196rpx;
  box-sizing: border-box;
  font-size: 33rpx;
  font-weight: 900;
  font-style: italic;
  color: #a79bd8;
  padding: 14rpx 0 20rpx;
}

/* 选中：白色填充、顶部圆角、比未选中略高，底部与下方白带无缝衔接 */
.seg-on {
  color: #232946;
  background: #fff;
  border-radius: 30rpx 30rpx 0 0;
  padding: 24rpx 0 22rpx;
  z-index: 1;
}

/* 页签两侧底部的文件夹凹角（白色外翻圆弧）：只出现在两页签交界一侧——
   头条选中露右耳，榜单选中露左耳；贴卡边的一侧不露，和参考图一致 */
.seg-on::before,
.seg-on::after {
  content: '';
  position: absolute;
  bottom: 0;
  width: 30rpx;
  height: 30rpx;
}

.seg-on::before {
  left: -30rpx;
  background: radial-gradient(circle at 0 0, transparent 29rpx, #fff 30rpx);
}

.seg-on::after {
  right: -30rpx;
  background: radial-gradient(circle at 100% 0, transparent 29rpx, #fff 30rpx);
}

.seg-a.seg-on::before {
  display: none;
}

.seg-b.seg-on::after {
  display: none;
}

/* 选中页签下方的一条白带：从页签左端向右延伸到卡片右边缘，紧贴播报条上方 */
.seg-band {
  position: absolute;
  bottom: 0;
  right: -4rpx;
  height: 20rpx;
  background: #fff;
}

/* 播报条：卡的下半部分，浅蓝白圆角条（不是独立胶囊） */
.hl-row {
  margin-top: 14rpx;
  background: linear-gradient(90deg, #e9f5ff 0%, #f4f8ff 100%);
  border-radius: 26rpx;
  padding: 14rpx 22rpx 14rpx 16rpx;
  display: flex;
  align-items: center;
}

.hl-pair {
  position: relative;
  width: 106rpx;
  height: 64rpx;
  flex-shrink: 0;
}

.hl-avatar {
  position: absolute;
  top: 0;
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3rpx solid #fff;
}

.hl-front {
  left: 0;
  z-index: 2;
}

.hl-back {
  left: 44rpx;
  z-index: 1;
}

.hl-emoji {
  font-size: 26rpx;
}

.hl-text {
  flex: 1;
  margin-left: 14rpx;
  font-size: 25rpx;
  color: #4a5070;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hl-pink {
  color: #ff5c8a;
  font-weight: 700;
}

.hl-arrow {
  font-size: 38rpx;
  color: #9a9db0;
  /* › 是播报条里唯一进榜单页的入口，热区放大一点好点 */
  padding: 10rpx 6rpx 10rpx 18rpx;
}

/* ---------- 分类横排：单独吸顶 ---------- */
/* 只有这一行吸顶：banner 和头条/榜单卡都随滚动走开，滚到标题栏下方后它贴住不动 */
.cats {
  position: sticky;
  top: 0;
  z-index: 30;
  margin-top: 24rpx;
  white-space: nowrap;
  /* 底下滚过的房间卡不能透出来：用与页面渐变相近的粉紫不透明底 + 毛玻璃兜底，横向通栏 */
  background: linear-gradient(180deg, rgba(233, 199, 244, 0.97), rgba(214, 186, 247, 0.97));
  backdrop-filter: blur(14rpx);
  margin-left: -24rpx;
  margin-right: -24rpx;
  padding: 14rpx 24rpx 2rpx;
}

.cats-inner {
  display: inline-flex;
  gap: 46rpx;
  padding: 0 6rpx;
}

.cat {
  position: relative;
  font-size: 31rpx;
  color: #6b7086;
  padding-bottom: 12rpx;
}

.cat.active {
  color: #232946;
  font-weight: 900;
}

.cat.active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 40rpx;
  height: 7rpx;
  margin-left: -20rpx;
  border-radius: 999rpx;
  background: #232946;
}

/* ---------- 房间双列卡 ---------- */
.grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 18rpx;
}

.room-card {
  width: 48.5%;
  margin-bottom: 26rpx;
}

.room-cover {
  position: relative;
  height: 300rpx;
  border-radius: 24rpx;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 26rpx rgba(130, 100, 210, 0.2);
}

.cover-word {
  font-size: 56rpx;
  font-weight: 900;
  font-style: italic;
  color: rgba(255, 255, 255, 0.92);
  text-shadow: 0 6rpx 18rpx rgba(60, 40, 140, 0.35);
  letter-spacing: 2rpx;
  padding: 0 16rpx;
  text-align: center;
}

.rec-badge {
  position: absolute;
  left: 14rpx;
  top: 14rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #ff8fb8, #57a8ff);
  border-radius: 12rpx;
  padding: 5rpx 16rpx;
}

.new-badge {
  position: absolute;
  right: 14rpx;
  top: 14rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #ff6b9d, #b18cff);
  border-radius: 999rpx;
  padding: 5rpx 18rpx;
}

.cover-foot {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 26rpx 16rpx 12rpx;
  background: linear-gradient(180deg, transparent, rgba(30, 25, 60, 0.45));
}

.id-chip {
  font-size: 22rpx;
  color: #fff;
  background: rgba(35, 41, 70, 0.45);
  border-radius: 8rpx;
  padding: 3rpx 12rpx;
}

.heat {
  font-size: 24rpx;
  font-weight: 700;
  color: #fff;
}

.room-title {
  display: block;
  margin-top: 12rpx;
  font-size: 27rpx;
  font-weight: 600;
  color: #22263a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty {
  padding: 60rpx 0;
  text-align: center;
}

.empty-text {
  font-size: 26rpx;
  color: #9a9db0;
}

.list-end {
  padding: 6rpx 0 36rpx;
  text-align: center;
}

.list-end-text {
  font-size: 22rpx;
  color: rgba(90, 95, 130, 0.55);
}
</style>
