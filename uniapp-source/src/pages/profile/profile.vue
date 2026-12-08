<template>
  <view class="page-bg profile">
    <!-- 顶栏 -->
    <view class="topbar">
      <view class="back-btn" @tap="goBack"><text class="back-text">‹</text></view>
      <text class="topbar-title">个人主页</text>
      <text class="topbar-share" @tap="onShare">分享</text>
    </view>

    <scroll-view scroll-y class="scroll" :show-scrollbar="false">
      <!-- 头部资料卡 -->
      <view class="head-card card-in">
        <view class="head-row">
          <view class="avatar" :style="avatarStyle(user.hue)">
            <text class="avatar-emoji">{{ user.emoji }}</text>
            <view v-if="user.online" class="online-dot" />
          </view>
          <view class="head-main">
            <view class="name-line">
              <text class="nickname">{{ user.nickname }}</text>
              <text v-if="user.verified" class="verified-badge">✓ 真人认证</text>
            </view>
            <view class="sub-line">
              <text class="gender-pill" :class="user.gender">{{ user.gender === 'female' ? '♀' : '♂' }}{{ user.age }}</text>
              <text class="meta-text">Lv.{{ user.level }}</text>
              <text class="meta-text">📍{{ user.distance }}</text>
              <text class="meta-text">{{ user.online ? '在线' : '离线' }}</text>
            </view>
            <text class="sign">{{ user.sign }}</text>
            <view class="tags">
              <text v-for="tag in user.tags" :key="tag" class="hash-tag">{{ tag }}</text>
            </view>
          </view>
        </view>
        <view class="stats">
          <view class="stat"><text class="stat-num">{{ stats.fans }}</text><text class="stat-label">粉丝</text></view>
          <view class="stat"><text class="stat-num">{{ stats.follows }}</text><text class="stat-label">关注</text></view>
          <view class="stat"><text class="stat-num">{{ stats.charm }}</text><text class="stat-label">魅力值</text></view>
          <view class="stat"><text class="stat-num">{{ stats.guests }}</text><text class="stat-label">访客</text></view>
        </view>
      </view>

      <!-- 照片墙 -->
      <view class="section card-in" style="animation-delay: 0.06s">
        <text class="section-title">照片墙</text>
        <view class="photos">
          <view
            v-for="(photo, i) in profile.photos"
            :key="i"
            class="photo"
            :style="{ background: `linear-gradient(135deg, hsl(${(user.hue + i * 36) % 360}, 85%, 80%), hsl(${(user.hue + i * 36 + 50) % 360}, 85%, 64%))` }"
            @tap="previewPhoto(i)"
          >
            <text class="photo-emoji">{{ photo }}</text>
          </view>
        </view>
      </view>

      <!-- 动态 -->
      <view class="section card-in" style="animation-delay: 0.12s">
        <text class="section-title">TA的动态</text>
        <view v-for="(moment, i) in profile.moments" :key="i" class="moment">
          <text class="moment-text">{{ moment.text }}</text>
          <view class="moment-foot">
            <text class="moment-time">{{ moment.time }}</text>
            <text class="moment-like" @tap="likeMoment(moment)">❤️ {{ moment.likes }}</text>
          </view>
        </view>
      </view>

      <!-- 礼物墙 -->
      <view class="section card-in" style="animation-delay: 0.18s">
        <text class="section-title">礼物墙</text>
        <view class="gift-wall">
          <view v-for="gift in profile.gifts" :key="gift.name" class="wall-cell">
            <text class="wall-emoji">{{ gift.emoji }}</text>
            <text class="wall-name">{{ gift.name }}</text>
            <text class="wall-count">×{{ gift.count }}</text>
          </view>
        </view>
      </view>

      <view class="scroll-pad" />
    </scroll-view>

    <!-- 底部操作：关注 / 私聊 / 送礼 / 进房 -->
    <view class="action-bar">
      <text class="follow-btn" :class="{ on: following }" @tap="toggleFollow">
        {{ following ? '已关注' : '+ 关注' }}
      </text>
      <view class="act-btn" @tap="goChat"><text class="act-emoji">💬</text><text class="act-text">私聊</text></view>
      <view class="act-btn" @tap="showGifts = true"><text class="act-emoji">🎁</text><text class="act-text">送礼</text></view>
      <text class="room-btn" @tap="goRoom">进TA的房</text>
    </view>

    <!-- 送礼面板：扣共享钱包并记账单，礼物墙计数同步 +1 -->
    <view v-if="showGifts" class="gift-mask" @tap="showGifts = false">
      <view class="gift-panel" @tap.stop>
        <view class="gift-head">
          <text class="gift-title">送礼物给 {{ user.nickname }}</text>
          <text class="gift-balance">余额 ¥{{ wallet.balance.toFixed(2) }}</text>
        </view>
        <view class="gift-grid">
          <view v-for="gift in giftCatalog" :key="gift.name" class="gift-cell" @tap="sendGift(gift)">
            <text class="gift-emoji">{{ gift.emoji }}</text>
            <text class="gift-name">{{ gift.name }}</text>
            <text class="gift-price">¥{{ gift.price }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { recommendUsers, profiles, giftCatalog, wallet, favoriteIds } from '../../data/users.js'

export default {
  data() {
    return {
      wallet,
      giftCatalog,
      user: recommendUsers[0],
      profile: { photos: [], moments: [], gifts: [] },
      following: false,
      showGifts: false
    }
  },
  computed: {
    // 粉丝/关注/魅力/访客：按用户 id 稳定生成，同一个人的主页数字每次进来都一样
    stats() {
      const id = this.user.id || 1
      return {
        fans: ((id * 1234) % 9000 + 800).toLocaleString(),
        follows: (id * 37) % 300 + 20,
        charm: ((id * 987) % 50000 + 3000).toLocaleString(),
        guests: (id * 211) % 2000 + 100
      }
    }
  },
  onLoad(options) {
    const name = options && options.name ? decodeURIComponent(options.name) : ''
    const user = recommendUsers.find((u) => u.nickname === name) || recommendUsers[0]
    this.user = user
    this.following = favoriteIds.includes(user.id)
    // 有专属资料用专属的；没有的按 TA 的标签/签名同风格兜底生成
    const extra = profiles[user.nickname]
    if (extra) {
      this.profile = {
        photos: [...extra.photos],
        moments: extra.moments.map((m) => ({ ...m })),
        gifts: extra.gifts.map((g) => ({ ...g }))
      }
    } else {
      this.profile = {
        photos: [user.emoji, '📸', '🌸', '☕', '🎧', '🌙'],
        moments: [
          { text: user.sign + '，欢迎来我的直播间玩～', time: '今天 20:15', likes: 30 + user.id * 3 },
          { text: '今天心情不错，给大家唱首歌吧。', time: '昨天 21:40', likes: 18 + user.id * 2 }
        ],
        gifts: [
          { name: '玫瑰', emoji: '🌹', count: 40 + user.id * 6 },
          { name: '小花', emoji: '🌸', count: 90 + user.id * 9 },
          { name: '棒棒糖', emoji: '🍭', count: 12 + user.id }
        ]
      }
    }
  },
  methods: {
    avatarStyle(hue) {
      return {
        background: `linear-gradient(135deg, hsl(${hue}, 85%, 78%), hsl(${(hue + 40) % 360}, 85%, 62%))`
      }
    },
    toggleFollow() {
      this.following = !this.following
      // 关注状态和首页收藏共用 favoriteIds，两边保持一致
      const idx = favoriteIds.indexOf(this.user.id)
      if (this.following && idx < 0) favoriteIds.push(this.user.id)
      if (!this.following && idx >= 0) favoriteIds.splice(idx, 1)
      uni.showToast({ title: this.following ? `已关注 ${this.user.nickname}` : '已取消关注', icon: 'none' })
    },
    likeMoment(moment) {
      moment.likes += moment.liked ? -1 : 1
      moment.liked = !moment.liked
    },
    previewPhoto(i) {
      uni.showToast({ title: `照片 ${i + 1} / ${this.profile.photos.length}（占位图，上线替换为真实照片）`, icon: 'none' })
    },
    onShare() {
      uni.showToast({ title: '主页链接已复制（演示）', icon: 'none' })
    },
    sendGift(gift) {
      if (this.wallet.balance < gift.price) {
        uni.showModal({
          title: '余额不足',
          content: `送「${gift.name}」需要 ¥${gift.price}，你的余额是 ¥${this.wallet.balance.toFixed(2)}。`,
          showCancel: false
        })
        return
      }
      this.wallet.balance = Math.round((this.wallet.balance - gift.price) * 100) / 100
      this.wallet.bills.unshift({
        id: Date.now(),
        title: `送给「${this.user.nickname}」· ${gift.name}`,
        amount: -gift.price,
        time: '刚刚'
      })
      const wall = this.profile.gifts.find((g) => g.name === gift.name)
      if (wall) wall.count += 1
      else this.profile.gifts.push({ name: gift.name, emoji: gift.emoji, count: 1 })
      this.showGifts = false
      uni.showToast({ title: `已送出 ${gift.emoji} ${gift.name}`, icon: 'none' })
    },
    goChat() {
      uni.navigateTo({ url: `/pages/chat/chat?name=${encodeURIComponent(this.user.nickname)}` })
    },
    goRoom() {
      uni.navigateTo({
        url: `/pages/room/room?id=${100 + this.user.id}&name=${encodeURIComponent(this.user.nickname)}`
      })
    },
    goBack() {
      uni.navigateBack({ delta: 1 })
    }
  }
}
</script>

<style lang="scss" scoped>
.profile {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.topbar {
  display: flex;
  align-items: center;
  padding: calc(env(safe-area-inset-top, 0px) + 24rpx) 24rpx 16rpx;
  gap: 16rpx;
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

.topbar-title {
  flex: 1;
  font-size: 32rpx;
  font-weight: 800;
  color: #232946;
}

.topbar-share {
  font-size: 26rpx;
  color: #ff5c8a;
  font-weight: 700;
}

.scroll {
  flex: 1;
  padding: 4rpx 24rpx 0;
}

.head-card,
.section {
  background: rgba(255, 255, 255, 0.88);
  border-radius: 32rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 10rpx 28rpx rgba(130, 100, 210, 0.13);
}

.head-row {
  display: flex;
  align-items: flex-start;
}

.avatar {
  position: relative;
  width: 136rpx;
  height: 136rpx;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-emoji {
  font-size: 60rpx;
}

.online-dot {
  position: absolute;
  right: 4rpx;
  bottom: 4rpx;
  width: 26rpx;
  height: 26rpx;
  border-radius: 50%;
  background: #2ecc71;
  border: 4rpx solid #fff;
}

.head-main {
  flex: 1;
  margin-left: 22rpx;
  min-width: 0;
}

.name-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10rpx;
}

.nickname {
  font-size: 38rpx;
  font-weight: 800;
  color: #22263a;
}

.verified-badge {
  font-size: 20rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #4f8cff, #38b6ff);
  border-radius: 999rpx;
  padding: 3rpx 12rpx;
}

.sub-line {
  margin-top: 10rpx;
  display: flex;
  align-items: center;
  gap: 14rpx;
  flex-wrap: wrap;
}

.gender-pill {
  font-size: 21rpx;
  color: #fff;
  background: #ff8fb5;
  border-radius: 999rpx;
  padding: 3rpx 14rpx;
}

.gender-pill.male {
  background: #6db3ff;
}

.meta-text {
  font-size: 23rpx;
  color: #6b7086;
}

.sign {
  display: block;
  margin-top: 12rpx;
  font-size: 27rpx;
  color: #4a4e66;
  line-height: 1.5;
}

.tags {
  margin-top: 12rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.hash-tag {
  font-size: 22rpx;
  color: #8a6fd6;
  background: rgba(177, 140, 255, 0.14);
  border-radius: 999rpx;
  padding: 4rpx 14rpx;
}

.stats {
  margin-top: 26rpx;
  padding-top: 22rpx;
  border-top: 1rpx solid rgba(160, 165, 190, 0.18);
  display: flex;
}

.stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-num {
  font-size: 32rpx;
  font-weight: 800;
  color: #22263a;
}

.stat-label {
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #9a9db0;
}

.section-title {
  font-size: 30rpx;
  font-weight: 800;
  color: #22263a;
  display: block;
  margin-bottom: 20rpx;
}

.photos {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.photo {
  width: calc((100% - 24rpx) / 3);
  aspect-ratio: 1;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.photo-emoji {
  font-size: 56rpx;
}

.moment {
  padding: 16rpx 0;
  border-bottom: 1rpx solid rgba(160, 165, 190, 0.14);
}

.moment:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.moment-text {
  font-size: 28rpx;
  color: #33374f;
  line-height: 1.6;
}

.moment-foot {
  margin-top: 10rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.moment-time {
  font-size: 22rpx;
  color: #9a9db0;
}

.moment-like {
  font-size: 24rpx;
  color: #ff5c8a;
}

.gift-wall {
  display: flex;
  flex-wrap: wrap;
}

.wall-cell {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10rpx 0;
}

.wall-emoji {
  font-size: 48rpx;
}

.wall-name {
  margin-top: 6rpx;
  font-size: 23rpx;
  color: #4a4e66;
}

.wall-count {
  font-size: 21rpx;
  color: #9a9db0;
}

.scroll-pad {
  height: 20rpx;
}

.action-bar {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 14rpx 24rpx calc(env(safe-area-inset-bottom, 0px) + 14rpx);
  background: rgba(255, 255, 255, 0.9);
}

.follow-btn {
  font-size: 26rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #ff5c8a, #ff6b9d);
  border-radius: 999rpx;
  padding: 14rpx 28rpx;
}

.follow-btn.on {
  color: #6b7086;
  background: rgba(160, 165, 190, 0.16);
}

.act-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 10rpx;
}

.act-emoji {
  font-size: 36rpx;
  line-height: 1.1;
}

.act-text {
  font-size: 20rpx;
  color: #6b7086;
}

.room-btn {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(90deg, #8a6fd6, #ff5c8a);
  border-radius: 999rpx;
  padding: 16rpx 0;
}

.gift-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(35, 41, 70, 0.45);
  z-index: 60;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.gift-panel {
  background: #fdf7ff;
  border-radius: 36rpx 36rpx 0 0;
  padding: 28rpx 28rpx calc(env(safe-area-inset-bottom, 0px) + 34rpx);
}

.gift-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.gift-title {
  font-size: 31rpx;
  font-weight: 800;
  color: #232946;
}

.gift-balance {
  font-size: 25rpx;
  color: #ff5c8a;
}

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
}

.gift-emoji {
  font-size: 54rpx;
}

.gift-name {
  margin-top: 8rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #22263a;
}

.gift-price {
  margin-top: 2rpx;
  font-size: 22rpx;
  color: #9a9db0;
}
</style>
