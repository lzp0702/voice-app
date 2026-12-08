<template>
  <view class="page-bg detail">
    <view class="topbar">
      <view class="back-btn" @tap="goBack"><text class="back-text">‹</text></view>
      <text class="page-title">{{ title }}</text>
    </view>

    <scroll-view scroll-y class="body" :show-scrollbar="false">
      <!-- 我的动态 -->
      <view v-if="type === 'moments'">
        <view v-for="post in moments" :key="post.id" class="card">
          <view class="moment-head">
            <view class="avatar"><text class="avatar-emoji">{{ me.emoji }}</text></view>
            <view class="moment-meta">
              <text class="moment-name">{{ me.nickname }}</text>
              <text class="moment-time">{{ post.time }}</text>
            </view>
            <text class="moment-emoji">{{ post.emoji }}</text>
          </view>
          <text class="moment-text">{{ post.text }}</text>
          <view class="moment-foot">
            <text class="like-btn" :class="{ liked: likedIds.includes(post.id) }" @tap="toggleLike(post)">
              {{ likedIds.includes(post.id) ? '❤️' : '🤍' }} {{ post.likes + (likedIds.includes(post.id) ? 1 : 0) }}
            </text>
          </view>
        </view>
      </view>

      <!-- 我的收藏 -->
      <view v-else-if="type === 'favorites'">
        <view
          v-for="user in favoriteUsers"
          :key="user.id"
          class="card fav-row"
          @tap="goRoom(user)"
        >
          <view class="avatar" :style="avatarStyle(user)"><text class="avatar-emoji">{{ user.emoji }}</text></view>
          <view class="fav-main">
            <text class="fav-name">{{ user.nickname }}</text>
            <text class="fav-sub">{{ user.sign }}</text>
          </view>
          <text class="fav-act">进厅 ›</text>
        </view>
        <view v-if="!favoriteUsers.length" class="empty"><text class="empty-text">还没有收藏的主播</text></view>
      </view>

      <!-- 钱包 -->
      <view v-else-if="type === 'wallet'">
        <view class="wallet-card">
          <text class="wallet-label">零钱余额（元）</text>
          <text class="wallet-balance">¥{{ balanceText }}</text>
          <text class="wallet-tip">账单收支相加 = 余额，送礼后会实时变化</text>
          <view class="wallet-recharge" @tap="showRecharge = true">
            <text class="wallet-recharge-text">🎁 充值奖励 ›</text>
          </view>
        </view>
        <view class="card">
          <view v-for="bill in wallet.bills" :key="bill.id" class="bill-row">
            <view class="bill-main">
              <text class="bill-title">{{ bill.title }}</text>
              <text class="bill-time">{{ bill.time }}</text>
            </view>
            <text class="bill-amount" :class="bill.amount >= 0 ? 'plus' : 'minus'">
              {{ bill.amount >= 0 ? '+' : '-' }}¥{{ Math.abs(bill.amount).toFixed(2) }}
            </text>
          </view>
        </view>
      </view>

      <!-- 我的礼物 -->
      <view v-else-if="type === 'gifts'">
        <view class="wallet-card">
          <text class="wallet-label">收到礼物总价值</text>
          <text class="wallet-balance">¥{{ giftTotal }}</text>
          <text class="wallet-tip">按礼物单价 × 数量计算</text>
        </view>
        <view class="card gift-grid">
          <view v-for="gift in myGifts" :key="gift.name" class="gift-cell">
            <text class="gift-emoji">{{ gift.emoji }}</text>
            <text class="gift-name">{{ gift.name }} ×{{ gift.count }}</text>
            <text class="gift-from">来自 {{ gift.from }}</text>
          </view>
        </view>
      </view>

      <!-- 等级与勋章 -->
      <view v-else-if="type === 'level'">
        <view class="wallet-card">
          <text class="wallet-label">当前等级</text>
          <text class="wallet-balance">Lv.{{ levelInfo.level }}</text>
          <view class="exp-bar"><view class="exp-fill" :style="{ width: expPercent + '%' }" /></view>
          <text class="wallet-tip">经验 {{ levelInfo.exp }} / {{ levelInfo.nextExp }}，再攒 {{ levelInfo.nextExp - levelInfo.exp }} 升 Lv.{{ levelInfo.level + 1 }}</text>
        </view>
        <view class="card gift-grid">
          <view
            v-for="badge in levelInfo.badges"
            :key="badge.name"
            class="gift-cell"
            :class="{ locked: !badge.got }"
          >
            <text class="gift-emoji">{{ badge.emoji }}</text>
            <text class="gift-name">{{ badge.name }}</text>
            <text class="gift-from">{{ badge.got ? '已获得' : '未解锁' }}</text>
          </view>
        </view>
      </view>

      <!-- 贵族特权 / 我的装扮已拆成独立页（pages/noble、pages/dress），入口在「我的」页 -->

      <!-- 净网行动 -->
      <view v-else-if="type === 'net'">
        <view class="wallet-card">
          <text class="wallet-label">净网行动</text>
          <text class="wallet-balance">共建清朗语音空间</text>
          <text class="wallet-tip">本月你参与的举报已有 3 条被平台处理</text>
        </view>
        <view class="card">
          <text class="net-line">· 禁止未成年人冒充主播开播，一经发现永久封禁</text>
          <text class="net-line">· 禁止私下交易、导流外站和任何形式的诈骗</text>
          <text class="net-line">· 禁止低俗擦边、辱骂引战，公屏发言文明友善</text>
          <text class="net-line">· 发现违规可在房间「更多」里一键举报，平台 24 小时内处理</text>
        </view>
        <button class="logout-btn" style="color: #8a5cf6" @tap="toast('已打开举报通道（演示）')">一键举报违规房间</button>
      </view>

      <!-- 礼物套现治理 -->
      <view v-else-if="type === 'cashout'">
        <view class="wallet-card">
          <text class="wallet-label">收到礼物总价值（与礼物墙一致）</text>
          <text class="wallet-balance">¥{{ giftTotal }}</text>
          <text class="wallet-tip">平台严厉打击礼物套现：自刷自套、折价回收礼物均属违规</text>
        </view>
        <view class="card">
          <text class="net-line">· 礼物只能通过官方渠道提现，私下折价回收将被冻结账户</text>
          <text class="net-line">· 异常大额互刷会被系统标记并人工复核</text>
          <text class="net-line">· 提现需完成实名认证，每月 1 日统一结算</text>
        </view>
        <button class="logout-btn" style="color: #8a5cf6" @tap="toast('暂无套现申请记录')">查看我的申请记录</button>
      </view>

      <!-- 设置 -->
      <view v-else-if="type === 'settings'">
        <view class="card">
          <view class="set-row">
            <text class="set-title">消息免打扰</text>
            <switch :checked="settings.dnd" color="#ff5c8a" @change="settings.dnd = $event.detail.value" />
          </view>
          <view class="set-row">
            <text class="set-title">上线隐身</text>
            <switch :checked="settings.stealth" color="#ff5c8a" @change="settings.stealth = $event.detail.value" />
          </view>
          <view class="set-row">
            <text class="set-title">消息声音提示</text>
            <switch :checked="settings.sound" color="#ff5c8a" @change="settings.sound = $event.detail.value" />
          </view>
          <view class="set-row" @tap="clearCache">
            <text class="set-title">清除缓存</text>
            <text class="set-extra">{{ cacheSize }}</text>
          </view>
          <view class="set-row">
            <text class="set-title">关于</text>
            <text class="set-extra">朵朵兔 预览版 v1.0.0</text>
          </view>
        </view>
        <button class="logout-btn" @tap="onLogout">退出登录</button>
      </view>

      <view class="bottom-pad" />
    </scroll-view>

    <!-- 充值奖励全屏弹窗（钱包页入口，和「我的」页钱包卡同一个弹窗） -->
    <RechargeModal :visible="showRecharge" @close="showRecharge = false" />
  </view>
</template>

<script>
import {
  me,
  myMoments,
  favoriteIds,
  recommendUsers,
  wallet,
  myGifts,
  giftCatalog,
  levelInfo
} from '../../data/users.js'
import RechargeModal from '../../components/RechargeModal.vue'

const TITLES = {
  moments: '我的动态',
  favorites: '我的收藏',
  wallet: '钱包',
  gifts: '礼物墙',
  level: 'VIP等级',
  settings: '设置',
  net: '净网行动',
  cashout: '礼物套现治理'
}

export default {
  components: { RechargeModal },
  data() {
    return {
      type: 'moments',
      me,
      wallet,
      myGifts,
      levelInfo,
      showRecharge: false,
      moments: myMoments.map((m) => ({ ...m })),
      likedIds: [],
      settings: { dnd: false, stealth: false, sound: true },
      cacheSize: '12.6 MB'
    }
  },
  computed: {
    title() {
      return TITLES[this.type] || '详情'
    },
    favoriteUsers() {
      return recommendUsers.filter((u) => favoriteIds.includes(u.id))
    },
    // 钱包余额直接读共享 wallet（房间里送礼扣了钱，这里立刻变）
    balanceText() {
      return this.wallet.balance.toFixed(2)
    },
    giftTotal() {
      return this.myGifts.reduce((sum, g) => {
        const cat = giftCatalog.find((c) => c.name === g.name)
        return sum + (cat ? cat.price * g.count : 0)
      }, 0)
    },
    expPercent() {
      return Math.round((this.levelInfo.exp / this.levelInfo.nextExp) * 100)
    }
  },
  onLoad(options) {
    if (options && options.type && TITLES[options.type]) this.type = options.type
  },
  methods: {
    avatarStyle(user) {
      return {
        background: `linear-gradient(135deg, hsl(${user.hue}, 85%, 78%), hsl(${(user.hue + 40) % 360}, 85%, 62%))`
      }
    },
    toggleLike(post) {
      const i = this.likedIds.indexOf(post.id)
      if (i >= 0) this.likedIds.splice(i, 1)
      else this.likedIds.push(post.id)
    },
    goRoom(user) {
      uni.navigateTo({
        url: `/pages/room/room?id=${100 + user.id}&name=${encodeURIComponent(user.nickname)}`
      })
    },
    toast(text) {
      uni.showToast({ title: text, icon: 'none' })
    },
    clearCache() {
      if (this.cacheSize === '0 MB') {
        uni.showToast({ title: '已经很干净啦', icon: 'none' })
        return
      }
      this.cacheSize = '0 MB'
      uni.showToast({ title: '缓存已清除', icon: 'success' })
    },
    onLogout() {
      uni.showModal({
        title: '退出登录',
        content: '这是预览版，没有真实账号，退出后会回到首页。',        success: (res) => {
          if (res.confirm) uni.switchTab({ url: '/pages/index/index' })
        }
      })
    },
    goBack() {
      uni.navigateBack({ delta: 1 })
    }
  }
}
</script>

<style lang="scss" scoped>
.detail {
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
}

.back-text {
  font-size: 46rpx;
  color: #232946;
  line-height: 1;
}

.page-title {
  font-size: 36rpx;
  font-weight: 900;
  font-style: italic;
  color: #232946;
}

.body {
  flex: 1;
  padding: 8rpx 24rpx 0;
}

.card {
  background: rgba(255, 255, 255, 0.86);
  border-radius: 28rpx;
  padding: 26rpx;
  margin-bottom: 22rpx;
  box-shadow: 0 8rpx 24rpx rgba(130, 100, 210, 0.12);
}

.avatar {
  width: 84rpx;
  height: 84rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #ffd3e8, #ff6b9d);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar-emoji {
  font-size: 38rpx;
}

/* 动态 */
.moment-head {
  display: flex;
  align-items: center;
}

.moment-meta {
  flex: 1;
  margin-left: 16rpx;
}

.moment-name {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  color: #22263a;
}

.moment-time {
  display: block;
  margin-top: 2rpx;
  font-size: 22rpx;
  color: #9a9db0;
}

.moment-emoji {
  font-size: 40rpx;
}

.moment-text {
  display: block;
  margin-top: 18rpx;
  font-size: 28rpx;
  line-height: 1.6;
  color: #22263a;
}

.moment-foot {
  margin-top: 16rpx;
  display: flex;
  justify-content: flex-end;
}

.like-btn {
  font-size: 25rpx;
  color: #6b7086;
  background: rgba(160, 165, 190, 0.14);
  border-radius: 999rpx;
  padding: 8rpx 22rpx;
}

.like-btn.liked {
  color: #ff5c8a;
  background: #ffe4ee;
}

/* 收藏 */
.fav-row {
  display: flex;
  align-items: center;
}

.fav-main {
  flex: 1;
  margin-left: 18rpx;
  min-width: 0;
}

.fav-name {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  color: #22263a;
}

.fav-sub {
  display: block;
  margin-top: 4rpx;
  font-size: 23rpx;
  color: #9a9db0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.fav-act {
  font-size: 26rpx;
  font-weight: 600;
  color: #ff5c8a;
  flex-shrink: 0;
}

.empty {
  padding: 60rpx 0;
  text-align: center;
}

.empty-text {
  font-size: 26rpx;
  color: #9a9db0;
}

/* 钱包 / 礼物 / 等级 共用大卡片 */
.wallet-card {
  background: linear-gradient(135deg, #ff5c8a, #b18cff);
  border-radius: 28rpx;
  padding: 34rpx 30rpx;
  margin-bottom: 22rpx;
  box-shadow: 0 12rpx 30rpx rgba(255, 92, 138, 0.3);
}

.wallet-label {
  display: block;
  font-size: 25rpx;
  color: rgba(255, 255, 255, 0.85);
}

.wallet-balance {
  display: block;
  margin-top: 10rpx;
  font-size: 56rpx;
  font-weight: 900;
  color: #fff;
}

.wallet-tip {
  display: block;
  margin-top: 10rpx;
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.75);
}

.wallet-recharge {
  display: inline-block;
  margin-top: 18rpx;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 999rpx;
  padding: 10rpx 24rpx;
}

.wallet-recharge-text {
  font-size: 25rpx;
  font-weight: 700;
  color: #ff5c8a;
}

.bill-row {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid rgba(160, 165, 190, 0.16);
}

.bill-row:last-child {
  border-bottom: none;
  padding-bottom: 4rpx;
}

.bill-main {
  flex: 1;
  min-width: 0;
}

.bill-title {
  display: block;
  font-size: 27rpx;
  color: #22263a;
}

.bill-time {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #9a9db0;
}

.bill-amount {
  font-size: 29rpx;
  font-weight: 800;
  flex-shrink: 0;
}

.bill-amount.plus {
  color: #2fbf71;
}

.bill-amount.minus {
  color: #22263a;
}

/* 礼物 / 勋章网格 */
.gift-grid {
  display: flex;
  flex-wrap: wrap;
}

.gift-cell {
  width: 33.33%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18rpx 0;
}

.gift-cell.locked {
  opacity: 0.38;
  filter: grayscale(1);
}

.gift-emoji {
  font-size: 56rpx;
}

.gift-name {
  margin-top: 10rpx;
  font-size: 25rpx;
  font-weight: 600;
  color: #22263a;
  text-align: center;
}

.gift-from {
  margin-top: 4rpx;
  font-size: 21rpx;
  color: #9a9db0;
  text-align: center;
}

/* 等级经验条 */
.exp-bar {
  margin-top: 18rpx;
  height: 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.35);
  overflow: hidden;
}

.exp-fill {
  height: 100%;
  border-radius: 999rpx;
  background: #fff;
}

/* 设置 */
.set-row {
  display: flex;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid rgba(160, 165, 190, 0.16);
}

.set-row:last-child {
  border-bottom: none;
}

.set-title {
  flex: 1;
  font-size: 29rpx;
  color: #22263a;
}

.set-extra {
  font-size: 25rpx;
  color: #9a9db0;
}

.logout-btn {
  margin: 10rpx 0 0;
  height: 84rpx;
  line-height: 84rpx;
  font-size: 29rpx;
  color: #ff3b30;
  background: rgba(255, 255, 255, 0.86);
  border-radius: 28rpx;
  border: none;
}

.logout-btn::after {
  border: none;
}

/* 装扮 / 净网 / 套现治理 */
.dress-btn {
  flex-shrink: 0;
  font-size: 25rpx;
  font-weight: 700;
  color: #ff5c8a;
  background: #ffe4ee;
  border-radius: 999rpx;
  padding: 10rpx 28rpx;
}

.dress-btn.using {
  color: #fff;
  background: linear-gradient(90deg, #ff5c8a, #ff6b9d);
}

.dress-btn.locked {
  color: #9a9db0;
  background: rgba(160, 165, 190, 0.14);
}

.net-line {
  display: block;
  font-size: 27rpx;
  line-height: 1.7;
  color: #4a5070;
  margin-bottom: 12rpx;
}

.net-line:last-child {
  margin-bottom: 0;
}

.page-tip {
  display: block;
  text-align: center;
  font-size: 23rpx;
  color: #9a9db0;
  margin-top: 6rpx;
}

.bottom-pad {
  height: 30rpx;
}
</style>
