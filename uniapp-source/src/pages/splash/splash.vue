<template>
  <!-- 启动页：照原 App「朵朵兔」启动图——粉蓝 pastel 渐变、薄荷绿星球（带光环）、
       四只探头的兔子（蓝/白/粉/黄，纯 CSS 画的简版）、散落的音符和爱心，
       底部兔子图标 +「朵朵兔」。约 1.8 秒后自动进首页，点任意处可跳过。
       实现方式：独立 pages/splash 页面并放在 pages.json 第一位作启动页（H5 下最稳，
       它不是 tab 页所以不会带出底部 tabBar），到时用 switchTab 进首页。 -->
  <view class="splash" @tap="enter">
    <view class="blob blob-pink" />
    <view class="blob blob-blue" />

    <!-- 散落装饰：音符 / 爱心 / 小气泡 / 闪光 -->
    <text class="deco note n1">♪</text>
    <text class="deco note n2">♫</text>
    <text class="deco heart">❤</text>
    <text class="deco spark s1">✦</text>
    <text class="deco spark s2">✦</text>
    <view class="bubble bub1" />
    <view class="bubble bub2" />
    <view class="bubble bub3" />

    <!-- 星球舞台 -->
    <view class="stage">
      <!-- 光环后半圈（在星球后面） -->
      <view class="ring ring-back" />
      <!-- 探头的兔子们（在星球后面，只露上半截） -->
      <view class="bunny bun-blue">
        <view class="ear ear-l" /><view class="ear ear-r" />
        <view class="bhead"><view class="eye eye-l" /><view class="eye eye-r" /><text class="bmouth">ω</text></view>
      </view>
      <view class="bunny bun-white">
        <view class="ear ear-l" /><view class="ear ear-r" />
        <view class="bhead"><view class="eye eye-l" /><view class="eye eye-r" /><text class="bmouth">ω</text></view>
      </view>
      <view class="bunny bun-pink">
        <view class="ear ear-l" /><view class="ear ear-r" />
        <view class="bhead"><view class="eye eye-l" /><view class="eye eye-r" /><text class="bmouth">ω</text></view>
      </view>
      <view class="bunny bun-yellow-side">
        <view class="ear ear-l" /><view class="ear ear-r" />
        <view class="bhead"><view class="eye eye-l" /><view class="eye eye-r" /><text class="bmouth">ω</text></view>
      </view>
      <!-- 薄荷绿星球本体 -->
      <view class="planet">
        <view class="crater cr1" />
        <view class="crater cr2" />
        <view class="crater cr3" />
      </view>
      <!-- 光环前半圈（裁剪容器只露下半部分，压在星球前面） -->
      <view class="ring-clip"><view class="ring ring-front" /></view>
      <!-- 蓝色聊天气泡 -->
      <view class="chat-bub">
        <view class="cdot" /><view class="cdot" /><view class="cdot" />
      </view>
      <!-- 趴在光环上的黄兔（最前面） -->
      <view class="bunny bun-yellow-front">
        <view class="ear ear-l" /><view class="ear ear-r" />
        <view class="bhead"><view class="eye eye-l" /><view class="eye eye-r" /><text class="bmouth">ω</text></view>
      </view>
    </view>

    <!-- 底部品牌 -->
    <view class="logo-row">
      <view class="logo-badge"><text class="logo-emoji">🐰</text></view>
      <text class="logo-text">朵朵兔</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return { entered: false, timer: null }
  },
  onLoad() {
    // 约 1.8 秒后自动进首页
    this.timer = setTimeout(() => this.enter(), 1800)
  },
  onUnload() {
    if (this.timer) clearTimeout(this.timer)
  },
  methods: {
    enter() {
      if (this.entered) return
      this.entered = true
      if (this.timer) clearTimeout(this.timer)
      uni.switchTab({ url: '/pages/index/index' })
    }
  }
}
</script>

<style lang="scss" scoped>
.splash {
  position: relative;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(165deg, #fdeef8 0%, #eef3ff 48%, #e6faf1 100%);
  animation: splash-in 0.5s ease both;
}

@keyframes splash-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(10rpx);
}

.blob-pink {
  width: 480rpx;
  height: 480rpx;
  left: -160rpx;
  top: -120rpx;
  background: radial-gradient(circle, rgba(255, 182, 224, 0.55), transparent 70%);
}

.blob-blue {
  width: 520rpx;
  height: 520rpx;
  right: -180rpx;
  top: 240rpx;
  background: radial-gradient(circle, rgba(168, 216, 255, 0.55), transparent 70%);
}

/* ---------- 装饰 ---------- */
.deco {
  position: absolute;
  z-index: 6;
}

.note {
  color: #ffd94d;
  font-weight: 900;
}

.n1 {
  left: 130rpx;
  top: 56vh;
  font-size: 64rpx;
  transform: rotate(-12deg);
}

.n2 {
  right: 90rpx;
  top: 20vh;
  font-size: 40rpx;
  color: #ffb8dd;
  transform: rotate(10deg);
}

.heart {
  right: 110rpx;
  top: 52vh;
  font-size: 52rpx;
  color: #f78fd0;
}

.spark {
  color: #fff;
  text-shadow: 0 0 12rpx rgba(255, 190, 230, 0.9);
}

.s1 {
  left: 90rpx;
  top: 18vh;
  font-size: 30rpx;
}

.s2 {
  right: 170rpx;
  top: 62vh;
  font-size: 24rpx;
}

.bubble {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.75);
  border: 2rpx solid rgba(168, 216, 255, 0.6);
  z-index: 6;
}

.bub1 {
  width: 26rpx;
  height: 26rpx;
  left: 150rpx;
  top: 47vh;
}

.bub2 {
  width: 18rpx;
  height: 18rpx;
  right: 130rpx;
  top: 34vh;
}

.bub3 {
  width: 14rpx;
  height: 14rpx;
  right: 190rpx;
  top: 48vh;
}

/* ---------- 星球舞台 ---------- */
.stage {
  position: relative;
  width: 640rpx;
  height: 560rpx;
  margin: 14vh auto 0;
}

.planet {
  position: absolute;
  left: 90rpx;
  top: 60rpx;
  width: 460rpx;
  height: 460rpx;
  border-radius: 50%;
  background: linear-gradient(150deg, #c9f7dd 0%, #a5ecd2 45%, #8fd8f2 100%);
  box-shadow: inset -30rpx -36rpx 60rpx rgba(87, 168, 255, 0.18), 0 24rpx 48rpx rgba(120, 180, 220, 0.25);
  z-index: 3;
}

.crater {
  position: absolute;
  border-radius: 50%;
  background: rgba(87, 199, 178, 0.35);
}

.cr1 {
  width: 52rpx;
  height: 52rpx;
  right: 120rpx;
  top: 84rpx;
}

.cr2 {
  width: 38rpx;
  height: 38rpx;
  left: 110rpx;
  top: 190rpx;
}

.cr3 {
  width: 26rpx;
  height: 26rpx;
  right: 150rpx;
  bottom: 70rpx;
  background: rgba(87, 168, 255, 0.28);
}

/* 光环：同一个椭圆画两遍，后半圈在星球下层，前半圈用裁剪容器只露下半段压在星球上 */
.ring {
  position: absolute;
  width: 620rpx;
  height: 168rpx;
  border: 26rpx solid rgba(178, 224, 252, 0.9);
  border-radius: 50%;
  transform: rotate(-14deg);
  box-sizing: border-box;
}

.ring-back {
  left: 10rpx;
  top: 216rpx;
  z-index: 1;
}

.ring-clip {
  position: absolute;
  left: 10rpx;
  top: 302rpx;
  width: 620rpx;
  height: 110rpx;
  overflow: hidden;
  z-index: 4;
}

.ring-front {
  left: 0;
  top: -86rpx;
}

/* ---------- 兔子（纯 CSS 简版：两只长耳 + 圆头 + 眼睛 + ω 嘴） ---------- */
.bunny {
  position: absolute;
  width: 110rpx;
  height: 132rpx;
  z-index: 2;
}

.ear {
  position: absolute;
  top: 0;
  width: 24rpx;
  height: 60rpx;
  border-radius: 999rpx;
  z-index: 1;
}

.ear-l {
  left: 24rpx;
  transform: rotate(-13deg);
}

.ear-r {
  right: 24rpx;
  transform: rotate(13deg);
}

.bhead {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 110rpx;
  height: 92rpx;
  border-radius: 50%;
  z-index: 2;
}

.eye {
  position: absolute;
  top: 38rpx;
  width: 9rpx;
  height: 15rpx;
  border-radius: 999rpx;
  background: #2b2b3a;
}

.eye-l {
  left: 33rpx;
}

.eye-r {
  right: 33rpx;
}

.bmouth {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 16rpx;
  text-align: center;
  font-size: 17rpx;
  color: #2b2b3a;
  line-height: 1;
}

.bun-blue {
  left: 56rpx;
  top: 2rpx;
}

.bun-blue .ear,
.bun-blue .bhead {
  background: #7db4ff;
}

.bun-white {
  left: 356rpx;
  top: -16rpx;
  transform: scale(1.18);
}

.bun-white .ear,
.bun-white .bhead {
  background: #ffffff;
  box-shadow: 0 4rpx 14rpx rgba(150, 160, 220, 0.25);
}

.bun-pink {
  left: 492rpx;
  top: 52rpx;
}

.bun-pink .ear,
.bun-pink .bhead {
  background: #f28fd8;
}

.bun-yellow-side {
  left: -14rpx;
  top: 196rpx;
  transform: scale(0.82) rotate(-10deg);
}

.bun-yellow-side .ear,
.bun-yellow-side .bhead {
  background: #ffd94d;
}

.bun-yellow-front {
  left: 408rpx;
  top: 252rpx;
  z-index: 5;
  transform: scale(1.05);
}

.bun-yellow-front .ear,
.bun-yellow-front .bhead {
  background: #ffd94d;
}

/* 蓝色聊天气泡（星球右前方，原图里黄兔旁边那个） */
.chat-bub {
  position: absolute;
  left: 318rpx;
  top: 238rpx;
  z-index: 5;
  width: 68rpx;
  height: 46rpx;
  border-radius: 24rpx;
  background: #6a7cff;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7rpx;
}

.chat-bub::after {
  content: '';
  position: absolute;
  left: 14rpx;
  bottom: -7rpx;
  width: 16rpx;
  height: 16rpx;
  background: #6a7cff;
  transform: rotate(45deg);
  border-radius: 3rpx;
}

.cdot {
  width: 9rpx;
  height: 9rpx;
  border-radius: 50%;
  background: #fff;
}

/* ---------- 底部品牌 ---------- */
.logo-row {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 11vh;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22rpx;
}

.logo-badge {
  width: 98rpx;
  height: 98rpx;
  border-radius: 28rpx;
  background: linear-gradient(135deg, #ff9ecf, #b18cff);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12rpx 28rpx rgba(255, 120, 190, 0.35);
}

.logo-emoji {
  font-size: 58rpx;
}

.logo-text {
  font-size: 70rpx;
  font-weight: 900;
  color: #3a3f5c;
  letter-spacing: 8rpx;
}
</style>
