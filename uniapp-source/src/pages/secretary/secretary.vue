<template>
  <!-- 朵朵兔小秘书独立页（照原图）：白/浅灰底，返回 + 居中标题，
       每条通知 = 居中时间戳 + 白色圆角卡（粗体标题 + 灰字内容）。没有输入框。
       进页即清掉小秘书会话的未读（消息页那条红点 1）并同步底部角标 -->
  <view class="page">
    <view class="topbar">
      <view class="back-btn" @tap="goBack"><text class="back-text">‹</text></view>
      <text class="topbar-title">朵朵兔小秘书</text>
      <view class="topbar-holder" />
    </view>

    <scroll-view scroll-y class="list" :show-scrollbar="false">
      <view v-for="n in notices" :key="n.id" class="notice-block">
        <text class="notice-time">{{ n.time }}</text>
        <view class="notice-card">
          <text class="notice-title">{{ n.title }}</text>
          <text class="notice-content">{{ n.content }}</text>
        </view>
      </view>
      <view class="list-end"><text class="list-end-text">— 没有更多啦 —</text></view>
    </scroll-view>
  </view>
</template>

<script>
import { messages, secretaryNotices, syncTabBadge } from '../../data/users.js'

export default {
  data() {
    return { notices: secretaryNotices }
  },
  onLoad() {
    // 进小秘书页 = 已读：清掉小秘书会话的未读并同步底部角标
    const entry = messages.find((m) => m.secretary)
    if (entry && entry.unread) {
      entry.unread = 0
      syncTabBadge()
    }
  },
  methods: {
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
  background: #f6f6f8;
}

.topbar {
  padding: calc(env(safe-area-inset-top, 0px) + 20rpx) 24rpx 16rpx;
  display: flex;
  align-items: center;
  background: #fff;
}

.back-btn {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.back-text {
  font-size: 52rpx;
  color: #232946;
  line-height: 1;
}

.topbar-title {
  flex: 1;
  text-align: center;
  font-size: 34rpx;
  font-weight: 700;
  color: #232946;
}

.topbar-holder {
  width: 64rpx;
  flex-shrink: 0;
}

.list {
  flex: 1;
  min-height: 0;
  padding: 8rpx 28rpx 0;
  box-sizing: border-box;
}

.notice-block {
  margin-top: 26rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.notice-time {
  font-size: 24rpx;
  color: #9a9db0;
}

.notice-card {
  margin-top: 18rpx;
  width: 100%;
  box-sizing: border-box;
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx 32rpx;
  box-shadow: 0 6rpx 18rpx rgba(90, 95, 130, 0.06);
}

.notice-title {
  display: block;
  font-size: 32rpx;
  font-weight: 800;
  color: #22263a;
}

.notice-content {
  display: block;
  margin-top: 12rpx;
  font-size: 27rpx;
  line-height: 1.55;
  color: #8a8fa3;
}

.list-end {
  padding: 34rpx 0 40rpx;
  text-align: center;
}

.list-end-text {
  font-size: 22rpx;
  color: rgba(90, 95, 130, 0.5);
}
</style>
