<template>
  <!-- 我的页照原 App：头像+昵称+ID（复制）+右箭头 → 五列统计 →「我的钱包」粉渐变头卡
       （左萝卜余额、右查看余额/我的资产）→「常用功能」4×2 图标格，每个入口都有真实内容页 -->
  <view class="page-bg my">
    <!-- 固定资料区：头部 + 五列统计不随下方滚动（原 App 顶部栏固定） -->
    <view class="my-head">
      <!-- 头部 -->
      <view class="header card-in" @tap="goMyProfile">
        <!-- 头像外圈是装扮页当前装备的头像框（dressState.frameId 同步） -->
        <view class="avatar-frame" :style="frameRingStyle">
          <view class="avatar"><text class="avatar-emoji">🐰</text></view>
        </view>
        <view class="header-main">
          <text class="nickname">{{ me.nickname }}</text>
          <view class="uid-row">
            <text class="uid">ID:{{ me.uid }}</text>
            <text class="copy-ico" @tap.stop="copyId">⧉</text>
          </view>
        </view>
        <text class="header-arrow">›</text>
      </view>

      <!-- 五列统计 -->
      <view class="stats card-in" style="animation-delay: 0.05s">
        <view v-for="s in stats" :key="s.label" class="stat">
          <text class="stat-num">{{ s.num }}</text>
          <text class="stat-label">{{ s.label }}</text>
        </view>
      </view>
    </view>

    <!-- 独立滚动区：钱包 + 常用功能 -->
    <scroll-view scroll-y class="my-body" :show-scrollbar="false">
      <!-- 我的钱包：粉渐变头 + 白体（左萝卜余额，右查看余额/我的资产） -->
      <view class="wallet card-in" style="animation-delay: 0.1s">
      <view class="wallet-head">
        <text class="wallet-title">我的钱包</text>
        <view class="recharge-pill" @tap="showRecharge = true">
          <text class="recharge-text">🎁 充值奖励 ›</text>
        </view>
      </view>
      <view class="wallet-body">
        <view class="w-cell" @tap="openDetail('wallet')">
          <text class="w-emoji">🥕</text>
          <view class="w-texts">
            <text class="w-num">{{ balanceText }}</text>
            <text class="w-label">萝卜余额</text>
          </view>
          <text class="w-arrow">›</text>
        </view>
        <view class="w-divider" />
        <view class="w-cell" @tap="openDetail('wallet')">
          <view class="w-icon-box"><text class="w-emoji-sm">👛</text></view>
          <view class="w-texts">
            <text class="w-main">查看余额</text>
            <text class="w-label">我的资产</text>
          </view>
          <text class="w-arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 常用功能 4×2 -->
    <view class="func-card card-in" style="animation-delay: 0.15s">
      <text class="func-title">常用功能</text>
      <view class="func-grid">
        <view v-for="item in funcs" :key="item.title" class="func-item" @tap="onFunc(item)">
          <view class="func-icon" :style="{ background: item.bg }"><text class="func-emoji">{{ item.icon }}</text></view>
          <text class="func-name">{{ item.title }}</text>
        </view>
      </view>
    </view>

      <view class="version"><text class="version-text">朵朵兔 预览版 v1.0.0</text></view>
    </scroll-view>

    <!-- 充值奖励全屏弹窗（首充大礼/福利周卡） -->
    <RechargeModal :visible="showRecharge" @close="showRecharge = false" />
  </view>
</template>

<script>
import { me, wallet, dressState, findDressItem } from '../../data/users.js'
import RechargeModal from '../../components/RechargeModal.vue'

export default {
  components: { RechargeModal },
  data() {
    return {
      me,
      wallet,
      dressState,
      showRecharge: false,
      // 五列统计：关注/粉丝沿用原有口径，挚友/守护/来访同风格补齐
      stats: [
        { num: '128', label: '关注' },
        { num: '3.6万', label: '粉丝' },
        { num: '12', label: '挚友' },
        { num: '5', label: '守护' },
        { num: '56', label: '来访' }
      ],
      funcs: [
        { icon: '🎙️', title: '主播中心', bg: 'linear-gradient(135deg,#ffd3e8,#ff9ecf)', type: 'live' },
        { icon: '💎', title: 'VIP等级', bg: 'linear-gradient(135deg,#ffe3a3,#ffb8dd)', type: 'level' },
        { icon: '👑', title: '贵族特权', bg: 'linear-gradient(135deg,#d9c6ff,#b18cff)', type: 'noble' },
        { icon: '🌟', title: '我的装扮', bg: 'linear-gradient(135deg,#b8e6ff,#8fd8f2)', type: 'dress' },
        { icon: '🛡️', title: '净网行动', bg: 'linear-gradient(135deg,#c9b8ff,#a78bff)', type: 'net' },
        { icon: '🎁', title: '礼物墙', bg: 'linear-gradient(135deg,#ffd3e8,#ff8fb8)', type: 'gifts' },
        { icon: '📄', title: '礼物套现治理', bg: 'linear-gradient(135deg,#a8d8ff,#57a8ff)', type: 'cashout' },
        { icon: '⚙️', title: '设置', bg: 'linear-gradient(135deg,#ffc2dd,#ff8fc7)', type: 'settings' }
      ]
    }
  },
  computed: {
    // 萝卜余额就是钱包余额换个叫法，数值和钱包页账单同一份（整数时不带小数尾巴）
    balanceText() {
      const b = this.wallet.balance
      return Number.isInteger(b) ? String(b) : b.toFixed(2)
    },
    // 头像框光环：读装扮页当前装备的框配色
    frameRingStyle() {
      const item = findDressItem(this.dressState.frameId)
      if (!item) return {}
      return {
        background: `conic-gradient(from 45deg, ${item.colors[0]}, ${item.colors[1]}, ${item.colors[0]}, ${item.colors[1]}, ${item.colors[0]})`
      }
    }
  },
  methods: {
    copyId() {
      uni.setClipboardData({
        data: String(this.me.uid),
        success: () => uni.showToast({ title: 'ID 已复制', icon: 'success' })
      })
    },
    goMyProfile() {
      uni.navigateTo({
        url: `/pages/profile/profile?name=${encodeURIComponent(this.me.nickname)}`
      })
    },
    onFunc(item) {
      // 主播中心：以房主身份进自己的语音房（房间页切房主视角，可抱人上麦/审批申请）
      if (item.type === 'live') {
        uni.navigateTo({ url: '/pages/room/room?id=900&name=' + encodeURIComponent(this.me.nickname) })
        return
      }
      // 贵族特权 / 我的装扮是独立新页（照原版截图做的），不再走 detail 通用页
      if (item.type === 'noble') {
        uni.navigateTo({ url: '/pages/noble/noble' })
        return
      }
      if (item.type === 'dress') {
        uni.navigateTo({ url: '/pages/dress/dress' })
        return
      }
      this.openDetail(item.type)
    },
    openDetail(type) {
      uni.navigateTo({ url: `/pages/detail/detail?type=${type}` })
    }
  }
}
</script>

<style lang="scss" scoped>
.my {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

/* 固定资料区：不参与滚动，顶部只叠加刘海安全区 + 36rpx 正常间距 */
.my-head {
  flex-shrink: 0;
  padding: calc(env(safe-area-inset-top, 0px) + 36rpx) 28rpx 0;
}

/* 独立滚动区：钱包、常用功能、版本号 */
.my-body {
  flex: 1;
  /* flex 子项必须显式 min-height:0，否则会被内容撑高、变成整页滚动，资料区就固定不住 */
  min-height: 0;
  padding: 0 28rpx;
}

.header {
  display: flex;
  align-items: center;
}

/* 头像框光环：装扮页装备哪个框，这里就套哪个（conic 渐变环） */
.avatar-frame {
  width: 148rpx;
  height: 148rpx;
  border-radius: 50%;
  padding: 6rpx;
  box-sizing: border-box;
  flex-shrink: 0;
  box-shadow: 0 10rpx 24rpx rgba(255, 120, 190, 0.3);
}

.avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff9ecf, #b18cff);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-emoji {
  font-size: 68rpx;
}

.header-main {
  flex: 1;
  margin-left: 26rpx;
}

.nickname {
  font-size: 40rpx;
  font-weight: 800;
  color: #22263a;
}

.uid-row {
  display: flex;
  align-items: center;
  margin-top: 8rpx;
  gap: 10rpx;
}

.uid {
  font-size: 26rpx;
  color: #9a9db0;
}

.copy-ico {
  font-size: 26rpx;
  color: #9a9db0;
  padding: 4rpx 8rpx;
}

.header-arrow {
  font-size: 48rpx;
  color: #c3c6d4;
}

/* 五列统计 */
.stats {
  margin-top: 34rpx;
  display: flex;
}

.stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-num {
  font-size: 38rpx;
  font-weight: 800;
  color: #22263a;
}

.stat-label {
  margin-top: 6rpx;
  font-size: 25rpx;
  color: #9a9db0;
}

/* 钱包卡 */
.wallet {
  margin-top: 36rpx;
  border-radius: 32rpx;
  overflow: hidden;
  box-shadow: 0 14rpx 32rpx rgba(255, 92, 138, 0.22);
}

.wallet-head {
  background: linear-gradient(90deg, #ff7eb0, #ff9ecf 55%, #a8c8ff);
  padding: 24rpx 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.wallet-title {
  font-size: 40rpx;
  font-weight: 900;
  font-style: italic;
  color: #fff;
  letter-spacing: 2rpx;
}

.recharge-pill {
  background: rgba(255, 255, 255, 0.92);
  border-radius: 999rpx;
  padding: 9rpx 22rpx;
}

.recharge-text {
  font-size: 25rpx;
  font-weight: 700;
  color: #ff5c8a;
}

.wallet-body {
  background: rgba(255, 255, 255, 0.96);
  display: flex;
  align-items: center;
  padding: 28rpx;
}

.w-cell {
  flex: 1;
  display: flex;
  align-items: center;
}

.w-emoji {
  font-size: 62rpx;
}

.w-icon-box {
  width: 76rpx;
  height: 76rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, #ffb86b, #ff8a3c);
  display: flex;
  align-items: center;
  justify-content: center;
}

.w-emoji-sm {
  font-size: 40rpx;
}

.w-texts {
  margin-left: 18rpx;
  display: flex;
  flex-direction: column;
}

.w-num {
  font-size: 38rpx;
  font-weight: 800;
  color: #22263a;
  line-height: 1.2;
}

.w-main {
  font-size: 32rpx;
  font-weight: 700;
  color: #22263a;
  line-height: 1.2;
}

.w-label {
  margin-top: 4rpx;
  font-size: 24rpx;
  color: #9a9db0;
}

.w-arrow {
  margin-left: auto;
  font-size: 38rpx;
  color: #4a5070;
  font-weight: 700;
}

.w-divider {
  width: 1rpx;
  height: 72rpx;
  background: rgba(160, 165, 190, 0.25);
  margin: 0 26rpx;
}

/* 常用功能 */
.func-card {
  margin-top: 28rpx;
  background: rgba(255, 255, 255, 0.94);
  border-radius: 32rpx;
  padding: 30rpx 18rpx 12rpx;
  box-shadow: 0 10rpx 28rpx rgba(130, 100, 210, 0.12);
}

.func-title {
  font-size: 33rpx;
  font-weight: 800;
  color: #22263a;
  margin-left: 12rpx;
}

.func-grid {
  display: flex;
  flex-wrap: wrap;
  margin-top: 14rpx;
}

.func-item {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx 0 22rpx;
}

.func-icon {
  width: 92rpx;
  height: 92rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.func-emoji {
  font-size: 44rpx;
}

.func-name {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #4a5070;
  white-space: nowrap;
}

.version {
  margin-top: 48rpx;
  text-align: center;
}

.version-text {
  font-size: 22rpx;
  color: rgba(90, 95, 130, 0.55);
}
</style>
