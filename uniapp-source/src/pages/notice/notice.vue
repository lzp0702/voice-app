<template>
  <view class="page-bg notice">
    <view class="topbar">
      <view class="back-btn" @tap="goBack"><text class="back-text">‹</text></view>
      <text class="page-title">系统通知</text>
    </view>

    <scroll-view scroll-y class="list" :show-scrollbar="false">
      <view
        v-for="(item, index) in notices"
        :key="item.id"
        class="notice-card card-in"
        :style="{ animationDelay: index * 0.06 + 's' }"
        @tap="toggle(item)"
      >
        <view class="notice-head">
          <text class="notice-icon">🔔</text>
          <text class="notice-title">{{ item.title }}</text>
          <text class="notice-time">{{ item.time }}</text>
        </view>
        <text class="notice-content" :class="{ clamp: expandedId !== item.id }">{{ item.content }}</text>
        <text v-if="item.roomHost" class="notice-action">点开本条进「{{ item.roomHost }}」的直播间 ›</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { notices } from '../../data/users.js'

export default {
  data() {
    return {
      notices,
      expandedId: null
    }
  },
  methods: {
    toggle(item) {
      // 带房间的通知点开直接进房；其余通知点开/收起全文
      if (item.roomHost) {
        uni.navigateTo({
          url: `/pages/room/room?name=${encodeURIComponent(item.roomHost)}`
        })
        return
      }
      this.expandedId = this.expandedId === item.id ? null : item.id
    },
    goBack() {
      uni.navigateBack({ delta: 1 })
    }
  }
}
</script>

<style lang="scss" scoped>
.notice {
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

.list {
  flex: 1;
  padding: 8rpx 24rpx 0;
}

.notice-card {
  background: rgba(255, 255, 255, 0.86);
  border-radius: 28rpx;
  padding: 24rpx 26rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 8rpx 24rpx rgba(130, 100, 210, 0.12);
}

.notice-head {
  display: flex;
  align-items: center;
}

.notice-icon {
  font-size: 32rpx;
  margin-right: 12rpx;
}

.notice-title {
  flex: 1;
  font-size: 29rpx;
  font-weight: 700;
  color: #22263a;
}

.notice-time {
  font-size: 22rpx;
  color: #9a9db0;
}

.notice-content {
  display: block;
  margin-top: 12rpx;
  font-size: 26rpx;
  line-height: 1.6;
  color: #6b7086;
}

.notice-content.clamp {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.notice-action {
  display: block;
  margin-top: 12rpx;
  font-size: 25rpx;
  font-weight: 600;
  color: #ff5c8a;
}
</style>
