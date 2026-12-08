<template>
  <!-- 充值奖励全屏弹窗（照原图）：深紫星光风；顶部箭头缎带双页签 首充大礼/福利周卡；
       首充页：大标题 + 规则胶囊 + 五选一副标题 + 首充1元三格奖励 + 第二/三日紫卡 +
       3×2 充值档位 + 渐变大按钮 + 未成年提示 + 协议勾选。
       充值真入账钱包（余额+账单同一份口径）；首充奖励领取后进装扮页已拥有列表 -->
  <view v-if="visible" class="mask" @tap="onMaskTap">
    <view class="panel" @tap.stop>
      <!-- 缎带页签 -->
      <view class="ribbon-tabs">
        <view class="ribbon gold" :class="{ on: tab === 'first' }" @tap="tab = 'first'">
          <text class="ribbon-text">✦ 首充大礼</text>
        </view>
        <view class="ribbon blue" :class="{ on: tab === 'week' }" @tap="tab = 'week'">
          <text class="ribbon-text">✦ 福利周卡</text>
        </view>
      </view>

      <!-- 规则胶囊：贴面板右缘，放在滚动区外避免被裁 -->
      <text class="rules-pill" @tap="showRules = true">规则</text>

      <scroll-view scroll-y class="panel-scroll" :show-scrollbar="false">
        <!-- ============ 首充大礼 ============ -->
        <template v-if="tab === 'first'">
          <view class="title-row">
            <text class="big-title">新人首充大礼</text>
          </view>
          <view class="subtitle-ribbon">
            <text class="subtitle-text">新人专享五选一 超值好礼连拿三日</text>
            <text class="subtitle-star">★</text>
          </view>

          <view class="first-label">
            <view class="fl-line" /><text class="fl-text">首充1元</text><view class="fl-line" />
          </view>
          <view class="reward-row">
            <view v-for="r in firstRewards" :key="r.key" class="reward-cell">
              <view class="reward-box">
                <view v-if="r.key === 'frame'" class="reward-ring"><text class="reward-emoji">🐰</text></view>
                <view v-else-if="r.key === 'seat'" class="reward-ring seat"><text class="reward-emoji">🐰</text></view>
                <text v-else class="reward-star">⭐</text>
              </view>
              <text class="reward-name">{{ r.nameA }}</text>
              <text class="reward-name">{{ r.nameB }}</text>
              <view
                v-if="rechargeState.firstCharged"
                class="claim-btn"
                :class="{ done: rechargeState.claimed[r.key] }"
                @tap="claimReward(r.key)"
              >
                <text class="claim-text">{{ rechargeState.claimed[r.key] ? '已领取' : '领取' }}</text>
              </view>
            </view>
          </view>

          <text class="yellow-line">充值任意金额后可持续领取</text>
          <view class="day-row">
            <view class="day-card">
              <text class="day-chip">第二日可领</text>
              <view class="day-main">
                <view class="day-box"><text class="day-emoji">🎙️</text></view>
                <view class="day-texts">
                  <text class="day-name">新手村大佬</text>
                  <text class="day-name">麦克风*3天</text>
                </view>
              </view>
              <text v-if="rechargeState.firstCharged" class="day-status">距可领取 {{ countdown }}</text>
            </view>
            <view class="day-card">
              <text class="day-chip">第三日可领</text>
              <view class="day-main">
                <view class="day-box"><text class="day-emoji">🏮</text></view>
                <view class="day-texts">
                  <text class="day-name">新手村大佬</text>
                  <text class="day-name">昵称尾灯*3天</text>
                </view>
              </view>
              <text v-if="rechargeState.firstCharged" class="day-status">未到领取时间</text>
            </view>
          </view>
        </template>

        <!-- ============ 福利周卡 ============ -->
        <template v-else>
          <view class="title-row">
            <text class="big-title blue-title">福利周卡</text>
          </view>
          <view class="subtitle-ribbon blue-ribbon">
            <text class="subtitle-text">开通周卡 每日好礼领不停</text>
            <text class="subtitle-star">★</text>
          </view>
          <view class="week-card">
            <view class="week-price-row">
              <text class="week-price">18元</text>
              <text class="week-per">/周</text>
              <text class="week-tag">超值</text>
            </view>
            <view v-for="(w, i) in weekRewards" :key="i" class="week-row">
              <text class="week-ico">{{ w.icon }}</text>
              <text class="week-name">{{ w.name }}</text>
              <text class="week-val">{{ w.val }}</text>
            </view>
            <view class="week-btn" @tap="buyWeek">
              <text class="week-btn-text">{{ weekBtnText }}</text>
            </view>
          </view>
        </template>

        <!-- ============ 档位 + 按钮 + 协议（首充页签） ============ -->
        <template v-if="tab === 'first'">
          <view class="tier-grid">
            <view
              v-for="(t, i) in tiers"
              :key="t.yuan"
              class="tier"
              :class="{ on: tierIdx === i }"
              @tap="tierIdx = i"
            >
              <text class="tier-radish">💰 {{ t.radish }}萝卜</text>
              <text class="tier-yuan">{{ t.yuan }}元</text>
            </view>
          </view>
          <view class="pay-btn" @tap="payFirst">
            <text class="pay-text">去充值{{ tiers[tierIdx].yuan }}元</text>
          </view>
        </template>

        <text class="warn-line">禁止未成年人充值消费，适度娱乐，合理消费，理性打赏</text>
        <view class="agree-row">
          <view class="agree-circle" :class="{ on: agreed }" @tap="agreed = !agreed">
            <text v-if="agreed" class="agree-check">✓</text>
          </view>
          <text class="agree-text" @tap="agreed = !agreed">我已阅读并同意</text>
          <text class="agree-link" @tap="showAgreement = true">充值协议</text>
        </view>
        <view class="panel-end" />
      </scroll-view>

      <!-- 规则浮层 -->
      <view v-if="showRules" class="inner-mask" @tap="showRules = false">
        <view class="inner-card" @tap.stop>
          <text class="inner-title">活动规则</text>
          <text class="inner-body">1. 新人首次充值任意金额，即可在「小兔子头像框*3天、小兔子座位框*3天、星星*1个」中领取首充好礼（五选一活动奖励以首充礼包为准）。\n2. 首充后第二日可领取「新手村大佬麦克风*3天」，第三日可领取「新手村大佬昵称尾灯*3天」，好礼连拿三日。\n3. 奖励领取后实时发放到装扮中心/背包，过期未领取视为放弃。</text>
          <view class="inner-btn" @tap="showRules = false"><text class="inner-btn-text">知道了</text></view>
        </view>
      </view>

      <!-- 充值协议浮层 -->
      <view v-if="showAgreement" class="inner-mask" @tap="showAgreement = false">
        <view class="inner-card" @tap.stop>
          <text class="inner-title">充值协议</text>
          <text class="inner-body">1. 萝卜为本平台虚拟道具，充值后不可提现、不可转让。\n2. 未成年人禁止充值消费，请监护人妥善保管支付密码。\n3. 请适度娱乐、理性打赏；如遇充值未到账，请联系客服处理。\n4. 本协议解释权归朵朵兔所有。</text>
          <view class="inner-btn" @tap="showAgreement = false"><text class="inner-btn-text">知道了</text></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { wallet, rechargeTiers, rechargeState, findDressItem } from '../data/users.js'

export default {
  props: {
    visible: { type: Boolean, default: false }
  },
  data() {
    return {
      wallet,
      rechargeState,
      tiers: rechargeTiers,
      tab: 'first',
      tierIdx: 0,
      agreed: false,
      showRules: false,
      showAgreement: false,
      nowTs: Date.now(),
      firstRewards: [
        { key: 'frame', nameA: '小兔子', nameB: '头像框*3天' },
        { key: 'seat', nameA: '小兔子', nameB: '座位框*3天' },
        { key: 'star', nameA: '星星', nameB: '*1个' }
      ],
      weekRewards: [
        { icon: '🥕', name: '每日登录领取萝卜', val: '×100' },
        { icon: '⭐', name: '每日登录领取星星', val: '×1' },
        { icon: '🏮', name: '周卡专属昵称尾灯', val: '7天' }
      ]
    }
  },
  computed: {
    // 第二日奖励倒计时：距明天 0 点（打开弹窗时算一次即可）
    countdown() {
      const end = new Date()
      end.setHours(24, 0, 0, 0)
      let s = Math.max(0, Math.floor((end.getTime() - this.nowTs) / 1000))
      const h = String(Math.floor(s / 3600)).padStart(2, '0')
      const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
      const sec = String(s % 60).padStart(2, '0')
      return `${h}:${m}:${sec}`
    },
    weekBtnText() {
      if (!this.rechargeState.weekCard) return '立即开通 18元'
      if (!this.rechargeState.weekClaimedToday) return '领取今日奖励 🥕100'
      return '今日已领取'
    }
  },
  watch: {
    visible(v) {
      if (v) this.nowTs = Date.now()
    }
  },
  methods: {
    onMaskTap() {
      this.$emit('close')
    },
    requireAgree() {
      if (this.agreed) return true
      uni.showToast({ title: '请先阅读并同意充值协议', icon: 'none' })
      return false
    },
    payFirst() {
      if (!this.requireAgree()) return
      const t = this.tiers[this.tierIdx]
      this.wallet.balance = Math.round((this.wallet.balance + t.radish) * 100) / 100
      this.wallet.bills.unshift({
        id: Date.now(),
        title: `充值 ${t.yuan}元 · ${t.radish}萝卜`,
        amount: t.radish,
        time: '刚刚'
      })
      this.rechargeState.firstCharged = true
      uni.showToast({ title: '充值成功，首充奖励可领取啦', icon: 'none' })
    },
    claimReward(key) {
      if (!this.rechargeState.firstCharged || this.rechargeState.claimed[key]) return
      this.rechargeState.claimed[key] = true
      // 头像框/座位框真的进装扮页已拥有列表（同一份 dressCatalog）
      if (key === 'frame') {
        const item = findDressItem('bunny-frame')
        if (item) item.owned = true
      } else if (key === 'seat') {
        const item = findDressItem('bunny-seat')
        if (item) item.owned = true
      } else if (key === 'star') {
        this.rechargeState.stars += 1
      }
      uni.showToast({ title: '领取成功', icon: 'success' })
    },
    buyWeek() {
      if (!this.rechargeState.weekCard) {
        if (!this.requireAgree()) return
        this.rechargeState.weekCard = true
        uni.showToast({ title: '周卡开通成功', icon: 'success' })
        return
      }
      if (this.rechargeState.weekClaimedToday) return
      this.rechargeState.weekClaimedToday = true
      this.wallet.balance = Math.round((this.wallet.balance + 100) * 100) / 100
      this.wallet.bills.unshift({
        id: Date.now(),
        title: '福利周卡每日奖励',
        amount: 100,
        time: '刚刚'
      })
      uni.showToast({ title: '已领取 🥕100', icon: 'success' })
    }
  }
}
</script>

<style lang="scss" scoped>
.mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  /* 必须盖住 uni H5 的 tabbar（z-index 999），否则弹窗底部协议行会被底部栏遮住 */
  z-index: 9999;
  background: rgba(24, 12, 54, 0.55);
}

.panel {
  position: absolute;
  left: 0;
  right: 0;
  top: 7%;
  bottom: 0;
  border-radius: 40rpx 40rpx 0 0;
  background:
    radial-gradient(circle at 12% 16%, rgba(255, 255, 255, 0.55) 0 4rpx, transparent 7rpx),
    radial-gradient(circle at 86% 9%, rgba(255, 255, 255, 0.5) 0 5rpx, transparent 8rpx),
    radial-gradient(circle at 72% 30%, rgba(255, 255, 255, 0.35) 0 3rpx, transparent 6rpx),
    radial-gradient(circle at 24% 44%, rgba(255, 255, 255, 0.3) 0 3rpx, transparent 6rpx),
    linear-gradient(175deg, #8a6cf0 0%, #6a3df0 34%, #4b2bb8 100%);
  box-shadow: 0 -12rpx 44rpx rgba(40, 16, 110, 0.45);
  display: flex;
  flex-direction: column;
}

/* 缎带页签：箭头形（clip-path），选中金色，未选中蓝色 */
.ribbon-tabs {
  display: flex;
  justify-content: center;
  gap: 18rpx;
  padding: 26rpx 40rpx 4rpx;
}

.ribbon {
  flex: 1;
  max-width: 300rpx;
  padding: 18rpx 10rpx;
  text-align: center;
  clip-path: polygon(10% 0, 90% 0, 100% 50%, 90% 100%, 10% 100%, 0 50%);
  background: linear-gradient(90deg, #7fb2ff, #a8c8ff);
  opacity: 0.75;
}

.ribbon.gold.on {
  background: linear-gradient(90deg, #ffd76e, #ffb340);
  opacity: 1;
}

.ribbon.blue.on {
  background: linear-gradient(90deg, #7fb2ff, #a8c8ff);
  opacity: 1;
}

.ribbon-text {
  font-size: 29rpx;
  font-weight: 800;
  color: #4a2b80;
}

.ribbon.gold.on .ribbon-text {
  color: #7a4a00;
}

.panel-scroll {
  flex: 1;
  min-height: 0;
  padding: 0 30rpx;
  box-sizing: border-box;
}

.title-row {
  margin-top: 18rpx;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.big-title {
  font-size: 64rpx;
  font-weight: 900;
  font-style: italic;
  letter-spacing: 4rpx;
  background: linear-gradient(180deg, #fff 10%, #ffd7f2 55%, #c99aff);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-shadow: none;
}

.rules-pill {
  position: absolute;
  right: 0;
  top: 118rpx;
  z-index: 3;
  font-size: 25rpx;
  color: #fff;
  background: linear-gradient(90deg, #8a5cf6, #6a3df0);
  border-radius: 999rpx 0 0 999rpx;
  padding: 10rpx 18rpx 10rpx 26rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.5);
  border-right: none;
}

.subtitle-ribbon {
  margin: 20rpx auto 0;
  width: fit-content;
  max-width: 92%;
  background: linear-gradient(90deg, #ffb8dd, #ffd7a8);
  border-radius: 10rpx;
  padding: 12rpx 34rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.subtitle-text {
  font-size: 27rpx;
  font-weight: 800;
  color: #8a2b5a;
  white-space: nowrap;
}

.subtitle-star {
  color: #ffb340;
  font-size: 30rpx;
}

.first-label {
  margin-top: 36rpx;
  display: flex;
  align-items: center;
  gap: 18rpx;
  justify-content: center;
}

.fl-line {
  width: 120rpx;
  height: 2rpx;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.7));
}

.fl-line:last-child {
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.7), transparent);
}

.fl-text {
  font-size: 36rpx;
  font-weight: 900;
  color: #ffd7f2;
  letter-spacing: 3rpx;
}

/* 首充三格奖励 */
.reward-row {
  margin-top: 24rpx;
  display: flex;
  gap: 20rpx;
}

.reward-cell {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.reward-box {
  width: 100%;
  height: 168rpx;
  border: 3rpx dashed rgba(200, 220, 255, 0.85);
  border-radius: 22rpx;
  background: linear-gradient(160deg, rgba(190, 225, 255, 0.35), rgba(140, 160, 255, 0.25));
  display: flex;
  align-items: center;
  justify-content: center;
}

.reward-ring {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: conic-gradient(from 45deg, #ffd1e8, #ff8fc7, #ffd1e8);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6rpx;
  box-sizing: border-box;
}

.reward-ring.seat {
  border-radius: 28rpx;
}

.reward-emoji {
  font-size: 52rpx;
  background: #eaf6ff;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 84rpx;
}

.reward-star {
  font-size: 84rpx;
}

.reward-name {
  margin-top: 10rpx;
  font-size: 26rpx;
  color: #fff;
  line-height: 1.25;
  text-align: center;
}

.claim-btn {
  margin-top: 12rpx;
  background: linear-gradient(90deg, #ff5c8a, #ff7eb0);
  border-radius: 999rpx;
  padding: 8rpx 34rpx;
}

.claim-btn.done {
  background: rgba(255, 255, 255, 0.25);
}

.claim-text {
  font-size: 25rpx;
  font-weight: 700;
  color: #fff;
}

.yellow-line {
  display: block;
  margin-top: 34rpx;
  text-align: center;
  font-size: 31rpx;
  font-weight: 800;
  color: #ffe066;
  letter-spacing: 2rpx;
}

/* 第二/三日紫卡 */
.day-row {
  margin-top: 22rpx;
  display: flex;
  gap: 18rpx;
}

.day-card {
  flex: 1;
  background: linear-gradient(150deg, #9a7bff, #7b4dff);
  border-radius: 22rpx;
  padding: 18rpx 18rpx 20rpx;
  position: relative;
  overflow: hidden;
}

.day-chip {
  display: inline-block;
  font-size: 22rpx;
  font-weight: 700;
  color: #4b2bb8;
  background: rgba(255, 255, 255, 0.75);
  border-radius: 0 0 14rpx 0;
  padding: 4rpx 16rpx;
  margin: -18rpx 0 12rpx -18rpx;
}

.day-main {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.day-box {
  width: 84rpx;
  height: 84rpx;
  border-radius: 16rpx;
  border: 3rpx dashed rgba(200, 220, 255, 0.8);
  background: rgba(190, 225, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.day-emoji {
  font-size: 42rpx;
}

.day-texts {
  display: flex;
  flex-direction: column;
}

.day-name {
  font-size: 25rpx;
  color: #fff;
  line-height: 1.35;
  white-space: nowrap;
}

.day-status {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: #ffd7f2;
}

/* 周卡 */
.week-card {
  margin-top: 34rpx;
  background: rgba(255, 255, 255, 0.14);
  border: 2rpx solid rgba(255, 255, 255, 0.35);
  border-radius: 26rpx;
  padding: 30rpx 30rpx 34rpx;
}

.week-price-row {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.week-price {
  font-size: 54rpx;
  font-weight: 900;
  color: #ffe066;
}

.week-per {
  font-size: 27rpx;
  color: #fff;
}

.week-tag {
  margin-left: 12rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: #7a4a00;
  background: linear-gradient(90deg, #ffd76e, #ffb340);
  border-radius: 999rpx;
  padding: 4rpx 16rpx;
}

.week-row {
  margin-top: 22rpx;
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.week-ico {
  font-size: 34rpx;
}

.week-name {
  flex: 1;
  font-size: 28rpx;
  color: #fff;
}

.week-val {
  font-size: 28rpx;
  font-weight: 800;
  color: #ffd7f2;
}

.week-btn {
  margin-top: 32rpx;
  background: linear-gradient(90deg, #ff8fb8, #ffb340);
  border-radius: 999rpx;
  padding: 22rpx 0;
  text-align: center;
}

.week-btn-text {
  font-size: 31rpx;
  font-weight: 900;
  color: #7a2b00;
}

/* 档位 */
.tier-grid {
  margin-top: 30rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.tier {
  width: calc(33.33% - 11rpx);
  box-sizing: border-box;
  background: linear-gradient(160deg, #7b5cff, #5a34d8);
  border: 3rpx solid rgba(255, 255, 255, 0.25);
  border-radius: 20rpx;
  padding: 22rpx 6rpx 18rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}

.tier.on {
  border-color: #ffd76e;
  background: linear-gradient(160deg, #9a7bff, #6a3df0);
  box-shadow: 0 10rpx 24rpx rgba(255, 183, 64, 0.35);
}

.tier-radish {
  font-size: 28rpx;
  font-weight: 800;
  color: #fff;
  white-space: nowrap;
}

.tier-yuan {
  font-size: 25rpx;
  color: rgba(255, 255, 255, 0.85);
}

.pay-btn {
  margin-top: 28rpx;
  background: linear-gradient(90deg, #ff9a5c, #ff5c8a);
  border-radius: 999rpx;
  padding: 26rpx 0;
  text-align: center;
  box-shadow: 0 14rpx 32rpx rgba(255, 92, 138, 0.45);
}

.pay-text {
  font-size: 36rpx;
  font-weight: 900;
  color: #fff;
  letter-spacing: 3rpx;
}

.warn-line {
  display: block;
  margin-top: 30rpx;
  text-align: center;
  font-size: 23rpx;
  color: rgba(230, 225, 255, 0.75);
}

.agree-row {
  margin-top: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
}

.agree-circle {
  width: 34rpx;
  height: 34rpx;
  border-radius: 50%;
  border: 3rpx solid rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
}

.agree-circle.on {
  background: #ff5c8a;
  border-color: #ff5c8a;
}

.agree-check {
  font-size: 22rpx;
  color: #fff;
  font-weight: 900;
}

.agree-text {
  font-size: 25rpx;
  color: rgba(255, 255, 255, 0.9);
}

.agree-link {
  font-size: 25rpx;
  color: #ff5c6e;
  font-weight: 700;
  text-decoration: underline;
}

.panel-end {
  height: 44rpx;
}

/* 规则/协议浮层 */
.inner-mask {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(24, 12, 54, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
}

.inner-card {
  width: 82%;
  background: #fff;
  border-radius: 28rpx;
  padding: 36rpx 34rpx 30rpx;
}

.inner-title {
  display: block;
  text-align: center;
  font-size: 33rpx;
  font-weight: 900;
  color: #232946;
}

.inner-body {
  display: block;
  margin-top: 20rpx;
  font-size: 26rpx;
  line-height: 1.7;
  color: #4a5070;
  white-space: pre-line;
}

.inner-btn {
  margin-top: 28rpx;
  background: linear-gradient(90deg, #8a5cf6, #6a3df0);
  border-radius: 999rpx;
  padding: 18rpx 0;
  text-align: center;
}

.inner-btn-text {
  font-size: 29rpx;
  font-weight: 800;
  color: #fff;
}
</style>
