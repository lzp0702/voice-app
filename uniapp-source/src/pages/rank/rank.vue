<template>
  <!-- 榜单页：从娱乐页的头条/榜单进来。照原 App：返回箭头 + 全部/荣耀/VIP/告白 标签页，
       feed 是桃粉渐变告白卡（LOVE 水印 + 右上角色标），中间穿插蓝色榜单公告卡。
       标签页真筛选：全部=所有，荣耀=榜单公告，VIP=VIP 卡，告白=告白卡。 -->
  <view class="page-bg rank">
    <view class="topbar">
      <view class="back-btn" @tap="goBack"><text class="back-text">‹</text></view>
      <view class="tabs">
        <text
          v-for="tab in tabs"
          :key="tab"
          class="tab"
          :class="{ active: tab === activeTab }"
          @tap="activeTab = tab"
        >{{ tab }}</text>
      </view>
    </view>

    <scroll-view scroll-y class="list" :show-scrollbar="false">
      <view v-for="(item, index) in filtered" :key="item.id">
        <!-- 榜单公告卡（蓝渐变）：某房间在某榜单拿到名次 -->
        <view v-if="item.kind === 'rank'" class="feed-card rank-card card-in" :style="{ animationDelay: index * 0.06 + 's' }">
          <text class="corner-tag tag-blue">榜单</text>
          <text class="watermark wm-rank">RANK</text>
          <view class="rank-avatar" :style="avatarStyle(item)"><text class="rank-avatar-emoji">{{ item.emoji }}</text></view>
          <view class="rank-main">
            <text class="rank-name">{{ item.roomName }}</text>
            <text class="rank-sub">恭喜在 <text class="hl">{{ item.rankText }}</text> 中获得 <text class="hl">{{ item.rankNo }}</text></text>
          </view>
        </view>

        <!-- 告白 / VIP 送礼卡（桃粉渐变） -->
        <view v-else class="feed-card gift-card card-in" :style="{ animationDelay: index * 0.06 + 's' }">
          <text class="corner-tag" :class="item.kind === 'vip' ? 'tag-vip' : 'tag-confess'">{{ item.kind === 'vip' ? 'VIP' : '告白' }}</text>
          <text class="watermark">LOVE</text>
          <view class="pair">
            <view class="p-avatar p-back" :style="avatarStyle(item.receiver)"><text class="p-emoji">{{ item.receiver.emoji }}</text></view>
            <view class="p-avatar p-front" :style="avatarStyle(item.giver)"><text class="p-emoji">{{ item.giver.emoji }}</text></view>
          </view>
          <view class="names">
            <text class="g-name">{{ item.giver.nickname }}</text>
            <text class="r-name">{{ item.receiver.nickname }}</text>
          </view>
          <text class="give-text">{{ item.wish ? '送给 · 心愿单' : '送给' }}</text>
          <text class="gift-emoji">{{ item.giftEmoji }}</text>
          <text class="gift-count">x{{ item.count }}</text>
        </view>
      </view>
      <view v-if="!filtered.length" class="empty"><text class="empty-text">这个分类暂时没有动态</text></view>
      <view class="list-end"><text class="list-end-text">— 已经到底啦 —</text></view>
    </scroll-view>
  </view>
</template>

<script>
import { rankFeed } from '../../data/users.js'

export default {
  data() {
    return {
      feed: rankFeed,
      tabs: ['全部', '荣耀', 'VIP', '告白'],
      activeTab: '全部'
    }
  },
  computed: {
    filtered() {
      if (this.activeTab === '全部') return this.feed
      if (this.activeTab === '荣耀') return this.feed.filter((i) => i.kind === 'rank')
      if (this.activeTab === 'VIP') return this.feed.filter((i) => i.kind === 'vip')
      return this.feed.filter((i) => i.kind === 'confess')
    }
  },
  methods: {
    avatarStyle(p) {
      return {
        background: `linear-gradient(135deg, hsl(${p.hue}, 85%, 78%), hsl(${(p.hue + 40) % 360}, 85%, 62%))`
      }
    },
    goBack() {
      uni.navigateBack({ delta: 1 })
    }
  }
}
</script>

<style lang="scss" scoped>
.rank {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.topbar {
  display: flex;
  align-items: center;
  padding: calc(env(safe-area-inset-top, 0px) + 24rpx) 24rpx 14rpx;
  gap: 10rpx;
}

.back-btn {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.back-text {
  font-size: 46rpx;
  color: #232946;
  line-height: 1;
}

.tabs {
  display: flex;
  gap: 44rpx;
  margin-left: 18rpx;
}

.tab {
  position: relative;
  font-size: 34rpx;
  color: #6b7086;
  padding-bottom: 10rpx;
}

.tab.active {
  color: #232946;
  font-weight: 900;
}

.tab.active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 44rpx;
  height: 7rpx;
  margin-left: -22rpx;
  border-radius: 999rpx;
  background: #232946;
}

.list {
  flex: 1;
  padding: 10rpx 24rpx 0;
}

.feed-card {
  position: relative;
  display: flex;
  align-items: center;
  border-radius: 32rpx;
  padding: 30rpx 28rpx;
  margin-bottom: 22rpx;
  overflow: hidden;
  box-shadow: 0 10rpx 26rpx rgba(200, 120, 170, 0.16);
}

.gift-card {
  background: linear-gradient(115deg, #fff3d1 0%, #ffe7d9 38%, #ffd9e8 100%);
}

.rank-card {
  background: linear-gradient(115deg, #d8f2ff 0%, #e2e6ff 60%, #ead9ff 100%);
  box-shadow: 0 10rpx 26rpx rgba(120, 140, 230, 0.18);
}

/* 右上角标：贴着卡片右上角的小标签（告白粉 / VIP 紫 / 榜单蓝） */
.corner-tag {
  position: absolute;
  right: 0;
  top: 0;
  z-index: 3;
  font-size: 23rpx;
  font-weight: 800;
  color: #fff;
  padding: 8rpx 26rpx 10rpx 30rpx;
  border-radius: 0 0 0 28rpx;
}

.tag-confess {
  background: linear-gradient(90deg, #ff8fb8, #ff6b9d);
}

.tag-vip {
  background: linear-gradient(90deg, #b18cff, #8a5cf6);
}

.tag-blue {
  background: linear-gradient(90deg, #57a8ff, #38b6ff);
}

/* 水印大字（LOVE / RANK），压在卡面右下，半透明白 */
.watermark {
  position: absolute;
  right: 6rpx;
  bottom: -18rpx;
  font-size: 92rpx;
  font-weight: 900;
  font-style: italic;
  color: rgba(255, 255, 255, 0.38);
  letter-spacing: 4rpx;
  pointer-events: none;
}

.wm-rank {
  color: rgba(255, 255, 255, 0.45);
}

/* 双头像叠放：收礼人在后（右偏、略小），送礼人在前 */
.pair {
  position: relative;
  width: 148rpx;
  height: 104rpx;
  flex-shrink: 0;
}

.p-avatar {
  position: absolute;
  top: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid rgba(255, 255, 255, 0.9);
}

.p-front {
  left: 0;
  width: 104rpx;
  height: 104rpx;
  z-index: 2;
}

.p-back {
  left: 58rpx;
  width: 88rpx;
  height: 88rpx;
  top: 8rpx;
  z-index: 1;
  opacity: 0.92;
}

.p-emoji {
  font-size: 44rpx;
}

.p-back .p-emoji {
  font-size: 38rpx;
}

.names {
  margin-left: 18rpx;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  /* 昵称列独占剩余空间并可收缩，长昵称在这里被省略号截断，不许挤得其他元素换行 */
  flex: 1;
  min-width: 0;
}

.g-name {
  font-size: 31rpx;
  font-weight: 800;
  color: #ff5c8a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.r-name {
  font-size: 29rpx;
  font-weight: 700;
  color: #c86bff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.give-text {
  margin-left: 16rpx;
  font-size: 27rpx;
  font-weight: 700;
  color: #5b4a8a;
  flex-shrink: 0;
  white-space: nowrap;
}

.gift-emoji {
  margin-left: 20rpx;
  font-size: 76rpx;
  flex-shrink: 0;
}

.gift-count {
  margin-left: auto;
  font-size: 36rpx;
  font-weight: 900;
  color: #7a4fd0;
  flex-shrink: 0;
}

/* 榜单公告卡内容 */
.rank-avatar {
  width: 104rpx;
  height: 104rpx;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid rgba(255, 255, 255, 0.9);
}

.rank-avatar-emoji {
  font-size: 46rpx;
}

.rank-main {
  margin-left: 20rpx;
  flex: 1;
  min-width: 0;
}

.rank-name {
  display: block;
  font-size: 31rpx;
  font-weight: 800;
  color: #232946;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rank-sub {
  display: block;
  margin-top: 10rpx;
  font-size: 26rpx;
  color: #4a5070;
  /* 整句只许一行：放不下省略号截断，不许折到第二行 */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rank-sub .hl {
  color: #3d7bff;
  font-weight: 700;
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
  padding: 10rpx 0 36rpx;
  text-align: center;
}

.list-end-text {
  font-size: 22rpx;
  color: rgba(90, 95, 130, 0.55);
}
</style>
