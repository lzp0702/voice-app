<template>
  <!-- 贵族特权页（照原图）：粉紫星光底，返回 + 右上 ?；五级页签（子爵/伯爵/公爵/国王/皇帝）；
       中央金紫贵族徽章（翅膀+皇冠+宝石圆勋章，中央字随页签变），下紫字「暂时未成为贵族」；
       文件夹风白卡（等级名/经验 0/贵族记录/进度条挂下一级小徽章）；特权宫格 4×10，高等级多点亮 -->
  <view class="page">
    <view class="stars s1" /><view class="stars s2" /><view class="stars s3" />
    <view class="topbar">
      <view class="back-btn" @tap="goBack"><text class="back-text">‹</text></view>
      <view class="top-holder" />
      <view class="help-btn" @tap="showHelp"><text class="help-text">?</text></view>
    </view>

    <scroll-view scroll-y class="body" :show-scrollbar="false">
      <!-- 五级页签 -->
      <view class="level-tabs">
        <view
          v-for="(lv, i) in levels"
          :key="lv.name"
          class="level-tab"
          :class="{ on: active === i }"
          @tap="active = i"
        >
          <text class="level-tab-text">{{ lv.name }}</text>
          <view v-if="active === i" class="level-tab-bar" />
        </view>
      </view>

      <!-- 贵族徽章：翅膀 + 皇冠 + 宝石圆勋章 -->
      <view class="medal-wrap">
        <view class="wing wing-l" />
        <view class="wing wing-r" />
        <text class="crown">👑</text>
        <view class="medal">
          <view class="medal-inner">
            <text class="medal-char">{{ level.char }}</text>
          </view>
          <text class="gem gem-t">◆</text>
          <text class="gem gem-l">◆</text>
          <text class="gem gem-r">◆</text>
        </view>
      </view>
      <text class="not-noble">暂时未成为贵族</text>

      <!-- 经验白卡（文件夹页签风） -->
      <view class="exp-card">
        <view class="exp-head">
          <text class="exp-level">{{ level.name }}</text>
          <text class="exp-record" @tap="showRecord">贵族记录 ›</text>
        </view>
        <text class="exp-sub">本月已累计贵族经验0</text>
        <view class="exp-bar-row">
          <text class="exp-num">0</text>
          <view class="exp-bar">
            <view class="exp-fill" />
            <view class="exp-next">
              <text class="exp-next-char">{{ nextLevel.char }}</text>
            </view>
          </view>
          <text class="exp-num">{{ level.thresholdText }}</text>
        </view>
      </view>

      <!-- 贵族特权宫格 -->
      <view class="perks-title">
        <view class="pt-line" />
        <text class="pt-star">✦</text>
        <text class="pt-text">贵族特权</text>
        <text class="pt-star">✦</text>
        <view class="pt-line" />
      </view>
      <view class="perks-grid">
        <view v-for="(p, i) in perks" :key="p.name" class="perk" :class="{ off: i >= level.lit }">
          <view class="perk-icon" :class="{ off: i >= level.lit }"><text class="perk-emoji">{{ p.icon }}</text></view>
          <text class="perk-name">{{ p.name }}</text>
        </view>
      </view>
      <view class="page-end" />
    </scroll-view>
  </view>
</template>

<script>
import { nobleLevels, noblePerks } from '../../data/users.js'

export default {
  data() {
    return {
      levels: nobleLevels,
      perks: noblePerks,
      // 默认停在「皇帝」页签，和原版截图一致
      active: 4
    }
  },
  computed: {
    level() {
      return this.levels[this.active]
    },
    nextLevel() {
      return this.levels[Math.min(this.active + 1, this.levels.length - 1)]
    }
  },
  methods: {
    showHelp() {
      uni.showModal({
        title: '贵族说明',
        content: '消费萝卜可积累贵族经验，经验达到门槛即可开通对应贵族等级，解锁专属特权。',
        showCancel: false
      })
    },
    showRecord() {
      uni.showToast({ title: '暂无贵族记录', icon: 'none' })
    },
    goBack() {
      uni.navigateBack({ delta: 1 })
    }
  }
}
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background:
    radial-gradient(circle at 15% 20%, rgba(255, 255, 255, 0.5) 0 6rpx, transparent 8rpx),
    radial-gradient(circle at 82% 12%, rgba(255, 255, 255, 0.45) 0 5rpx, transparent 7rpx),
    radial-gradient(circle at 70% 34%, rgba(255, 255, 255, 0.35) 0 4rpx, transparent 6rpx),
    linear-gradient(170deg, #f3c6f1 0%, #d9b8ff 45%, #b8c8ff 100%);
  position: relative;
  overflow: hidden;
}

.stars {
  position: absolute;
  color: rgba(255, 255, 255, 0.8);
  font-size: 30rpx;
  pointer-events: none;
}

.stars::before {
  content: '✦';
}

.s1 { left: 60rpx; top: 300rpx; }
.s2 { right: 80rpx; top: 420rpx; font-size: 22rpx; }
.s3 { left: 120rpx; top: 560rpx; font-size: 20rpx; }

.topbar {
  padding: calc(env(safe-area-inset-top, 0px) + 20rpx) 28rpx 8rpx;
  display: flex;
  align-items: center;
}

.back-btn {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-text {
  font-size: 52rpx;
  color: #5a3d99;
  line-height: 1;
}

.top-holder {
  flex: 1;
}

.help-btn {
  width: 52rpx;
  height: 52rpx;
  border-radius: 50%;
  border: 3rpx solid rgba(90, 61, 153, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}

.help-text {
  font-size: 30rpx;
  font-weight: 800;
  color: #5a3d99;
}

.body {
  flex: 1;
  min-height: 0;
}

/* 五级页签 */
.level-tabs {
  display: flex;
  padding: 18rpx 30rpx 0;
}

.level-tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.level-tab-text {
  font-size: 30rpx;
  color: rgba(70, 45, 130, 0.55);
  font-weight: 600;
}

.level-tab.on .level-tab-text {
  color: #7b2ff7;
  font-weight: 900;
}

.level-tab-bar {
  width: 44rpx;
  height: 6rpx;
  border-radius: 999rpx;
  background: #7b2ff7;
}

/* 徽章 */
.medal-wrap {
  margin-top: 44rpx;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 340rpx;
}

.wing {
  position: absolute;
  top: 96rpx;
  width: 190rpx;
  height: 110rpx;
  background: linear-gradient(135deg, #ffe9a8, #f2c14e);
  opacity: 0.9;
}

.wing-l {
  left: calc(50% - 250rpx);
  border-radius: 100% 8rpx 100% 8rpx;
  transform: rotate(-18deg);
}

.wing-r {
  right: calc(50% - 250rpx);
  border-radius: 8rpx 100% 8rpx 100%;
  transform: rotate(18deg);
}

.crown {
  position: absolute;
  top: -6rpx;
  left: 50%;
  transform: translateX(-50%);
  font-size: 74rpx;
  z-index: 3;
  filter: drop-shadow(0 6rpx 10rpx rgba(180, 130, 20, 0.45));
}

.medal {
  position: relative;
  width: 272rpx;
  height: 272rpx;
  border-radius: 50%;
  background: conic-gradient(from 210deg, #f7d774, #b18cff, #f7d774, #8a5cf6, #f7d774);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 22rpx 48rpx rgba(90, 50, 180, 0.4), inset 0 0 0 6rpx rgba(255, 255, 255, 0.35);
  z-index: 2;
}

.medal-inner {
  width: 208rpx;
  height: 208rpx;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #a678ff, #6a2ff7 70%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 0 0 4rpx rgba(247, 215, 116, 0.8);
}

.medal-char {
  font-size: 104rpx;
  font-weight: 900;
  color: #ffe9a8;
  text-shadow: 0 4rpx 0 #b8860b, 0 10rpx 22rpx rgba(0, 0, 0, 0.3);
}

.gem {
  position: absolute;
  color: #7fe3ff;
  font-size: 26rpx;
  text-shadow: 0 0 10rpx rgba(127, 227, 255, 0.9);
}

.gem-t { top: 10rpx; left: 50%; transform: translateX(-50%); }
.gem-l { left: 14rpx; top: 55%; }
.gem-r { right: 14rpx; top: 55%; }

.not-noble {
  display: block;
  text-align: center;
  margin-top: 6rpx;
  font-size: 29rpx;
  font-weight: 700;
  color: #7b2ff7;
}

/* 经验白卡 */
.exp-card {
  margin: 40rpx 30rpx 0;
  background: #fff;
  border-radius: 28rpx;
  padding: 30rpx 32rpx 34rpx;
  box-shadow: 0 16rpx 36rpx rgba(90, 50, 180, 0.18);
}

.exp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.exp-level {
  font-size: 33rpx;
  font-weight: 900;
  color: #232946;
}

.exp-record {
  font-size: 26rpx;
  color: #9a9db0;
}

.exp-sub {
  display: block;
  margin-top: 12rpx;
  font-size: 26rpx;
  color: #8a8fa3;
}

.exp-bar-row {
  margin-top: 30rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.exp-num {
  font-size: 25rpx;
  color: #8a8fa3;
  flex-shrink: 0;
}

.exp-bar {
  flex: 1;
  height: 22rpx;
  border-radius: 999rpx;
  background: #efe9fb;
  position: relative;
}

.exp-fill {
  width: 0;
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #c86bff, #7b2ff7);
}

.exp-next {
  position: absolute;
  right: -14rpx;
  top: 50%;
  transform: translateY(-50%);
  width: 52rpx;
  height: 52rpx;
  border-radius: 50%;
  background: conic-gradient(from 210deg, #f7d774, #b18cff, #f7d774);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6rpx 14rpx rgba(90, 50, 180, 0.35);
}

.exp-next-char {
  font-size: 24rpx;
  font-weight: 900;
  color: #5a3d99;
}

/* 特权宫格 */
.perks-title {
  margin: 46rpx 60rpx 0;
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.pt-line {
  flex: 1;
  height: 2rpx;
  background: linear-gradient(90deg, transparent, rgba(123, 47, 247, 0.5), transparent);
}

.pt-star {
  color: #7b2ff7;
  font-size: 24rpx;
}

.pt-text {
  font-size: 34rpx;
  font-weight: 900;
  letter-spacing: 6rpx;
  color: #5a3d99;
}

.perks-grid {
  margin: 26rpx 30rpx 0;
  background: rgba(255, 255, 255, 0.55);
  border-radius: 28rpx;
  padding: 26rpx 10rpx 10rpx;
  display: flex;
  flex-wrap: wrap;
}

.perk {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 26rpx;
}

.perk-icon {
  width: 88rpx;
  height: 88rpx;
  border-radius: 26rpx;
  background: linear-gradient(135deg, #ffd3e8, #b18cff);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 18rpx rgba(120, 80, 220, 0.25);
}

.perk-icon.off {
  background: linear-gradient(135deg, #e3e1ec, #c9c6d8);
  box-shadow: none;
}

.perk-emoji {
  font-size: 42rpx;
}

.perk.off .perk-emoji {
  filter: grayscale(1);
  opacity: 0.55;
}

.perk-name {
  margin-top: 12rpx;
  font-size: 23rpx;
  color: #4a3d70;
  text-align: center;
  line-height: 1.3;
  padding: 0 6rpx;
}

.perk.off .perk-name {
  color: rgba(90, 80, 120, 0.45);
}

.page-end {
  height: 50rpx;
}
</style>
