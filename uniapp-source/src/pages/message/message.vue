<template>
  <!-- 消息页照原 App：标题+客服胶囊+••• → 通知开启横条（可关）→ 一排圆形头像（粉圈+交友胶囊，可横滑）
       → 白色会话列表：第一条朵朵兔小秘书，其余带等级胶囊徽标，个别头像有紫色声浪/在线绿点 -->
  <view class="page-bg msg">
    <view class="topbar">
      <text class="topbar-title">消息</text>
      <view class="top-actions">
        <view class="service-pill" @tap="openService">
          <text class="service-emoji">🐰</text>
          <text class="service-text">客服</text>
        </view>
        <text class="more-btn" @tap="showMenu = !showMenu">•••</text>
      </view>
    </view>

    <!-- ••• 菜单（照原版）：右上白色圆角下拉卡，三项带线条图标，全是真功能 -->
    <view v-if="showMenu" class="menu-mask" @tap="showMenu = false">
      <view class="menu-card" @tap.stop>
        <view class="menu-item" @tap="menuAddFriend">
          <text class="menu-ico">👤</text>
          <text class="menu-label">添加好友</text>
        </view>
        <view class="menu-item" @tap="menuClearOld">
          <text class="menu-ico">🗑</text>
          <text class="menu-label">清除30天未联系消息</text>
        </view>
        <view class="menu-item last" @tap="menuReadAll">
          <text class="menu-ico">✓</text>
          <text class="menu-label">一键已读</text>
        </view>
      </view>
    </view>

    <!-- 通知开启横条：× 可关；去开启点了给反馈并收起 -->
    <view v-if="showNotify" class="notify-bar">
      <text class="notify-text">打开App通知，别错过好友的消息</text>
      <text class="notify-btn" @tap="enableNotify">去开启</text>
      <text class="notify-close" @tap="showNotify = false">✕</text>
    </view>

    <!-- 一排圆形头像：粉圈 + 交友小胶囊压在头像底部 + 昵称，可横滑，点头像进主页 -->
    <scroll-view scroll-x class="strip" :show-scrollbar="false">
      <view class="strip-inner">
        <view v-for="user in stripUsers" :key="user.id" class="strip-item" @tap="goProfile(user)">
          <view class="strip-avatar" :style="avatarStyle(user)">
            <text class="strip-emoji">{{ user.emoji }}</text>
            <text class="strip-tag">{{ user.kind }}</text>
          </view>
          <text class="strip-name">{{ user.nickname }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- 会话列表（白色大圆角容器，行是平的，不再一张张卡片） -->
    <scroll-view scroll-y class="list" :show-scrollbar="false">
      <view class="list-card">
        <view
          v-for="item in messages"
          :key="item.id"
          class="msg-row"
          @tap="openChat(item)"
        >
          <view class="avatar" :class="{ secretary: item.secretary }" :style="avatarStyle(item)">
            <text class="avatar-emoji">{{ item.emoji }}</text>
            <view v-if="item.unread" class="badge">
              <text class="badge-text">{{ item.unread }}</text>
            </view>
            <view v-if="item.voice" class="voice-dot">
              <view class="vbar vb1" /><view class="vbar vb2" /><view class="vbar vb3" />
            </view>
            <view v-else-if="item.online" class="online-dot" />
          </view>
          <view class="msg-main">
            <view class="line1">
              <text class="nickname">{{ item.nickname }}</text>
              <text v-if="item.lv" class="lv-badge">{{ item.lv.icon }} {{ item.lv.num }}</text>
              <view class="spacer" />
              <text class="time">{{ item.time }}</text>
            </view>
            <text class="last">{{ item.last }}</text>
          </view>
        </view>
      </view>
      <view class="list-end"><text class="list-end-text">— 已经到底啦 —</text></view>
    </scroll-view>
  </view>
</template>

<script>
import { messages, recommendUsers, syncTabBadge } from '../../data/users.js'

export default {
  data() {
    return {
      // 与聊天页共用同一份数组：聊天页里清未读、更新最后一条，回到本页就是新状态
      messages,
      showNotify: true,
      showMenu: false
    }
  },
  computed: {
    // 顶部头像条：推荐列表前 6 个人（和首页同一批人）
    stripUsers() {
      return recommendUsers.slice(0, 6)
    }
  },
  onShow() {
    // 底部 Tab 红色角标：未读总数（初始 68，读一条少一条）
    syncTabBadge()
  },
  methods: {
    avatarStyle(item) {
      return {
        background: `linear-gradient(135deg, hsl(${item.hue}, 85%, 78%), hsl(${(item.hue + 40) % 360}, 85%, 62%))`
      }
    },
    openService() {
      uni.showToast({ title: '朵朵兔客服马上就来啦（演示）', icon: 'none' })
    },
    // ••• 菜单三项（照原版）：添加好友 / 清除30天未联系消息 / 一键已读
    menuAddFriend() {
      this.showMenu = false
      uni.navigateTo({ url: '/pages/search/search' })
    },
    menuClearOld() {
      this.showMenu = false
      // 按会话 days 口径真删：原地 splice 共享数组，其他页面看到的是同一份
      let removed = 0
      for (let i = this.messages.length - 1; i >= 0; i--) {
        if ((this.messages[i].days || 0) > 30) {
          this.messages.splice(i, 1)
          removed++
        }
      }
      syncTabBadge()
      uni.showToast({
        title: removed ? `已清除 ${removed} 条30天未联系消息` : '没有30天未联系的消息',
        icon: 'none'
      })
    },
    menuReadAll() {
      this.showMenu = false
      this.messages.forEach((m) => (m.unread = 0))
      syncTabBadge()
      uni.showToast({ title: '已全部标为已读', icon: 'success' })
    },
    enableNotify() {
      this.showNotify = false
      uni.showToast({ title: '通知已开启', icon: 'success' })
    },
    goProfile(user) {
      uni.navigateTo({
        url: `/pages/profile/profile?name=${encodeURIComponent(user.nickname)}`
      })
    },
    openChat(item) {
      // 进会话即已读：先清这条的未读并同步角标，再跳页
      if (item.unread) {
        item.unread = 0
        syncTabBadge()
      }
      // 小秘书进它自己的独立页；系统通知进通知页
      if (item.secretary) {
        uni.navigateTo({ url: '/pages/secretary/secretary' })
        return
      }
      if (item.nickname === '系统通知') {
        uni.navigateTo({ url: '/pages/notice/notice' })
        return
      }
      uni.navigateTo({
        url: `/pages/chat/chat?id=${item.id}&name=${encodeURIComponent(item.nickname)}`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.msg {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.topbar {
  /* 顶部不留状态栏占位：只叠加刘海安全区 + 24rpx 正常间距 */
  padding: calc(env(safe-area-inset-top, 0px) + 24rpx) 32rpx 14rpx;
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

.top-actions {
  display: flex;
  align-items: center;
  gap: 22rpx;
}

.service-pill {
  display: flex;
  align-items: center;
  gap: 8rpx;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 999rpx;
  padding: 10rpx 26rpx;
  box-shadow: 0 6rpx 16rpx rgba(120, 90, 200, 0.15);
}

.service-emoji {
  font-size: 30rpx;
}

.service-text {
  font-size: 27rpx;
  font-weight: 600;
  color: #4a5070;
}

.more-btn {
  font-size: 30rpx;
  font-weight: 900;
  color: #232946;
  letter-spacing: 2rpx;
  padding: 8rpx 4rpx;
}

/* ---------- ••• 下拉菜单 ---------- */
.menu-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 80;
}

.menu-card {
  position: absolute;
  right: 24rpx;
  top: calc(env(safe-area-inset-top, 0px) + 108rpx);
  width: 430rpx;
  background: #fff;
  border-radius: 24rpx;
  box-shadow: 0 18rpx 48rpx rgba(35, 41, 70, 0.22);
  padding: 10rpx 0;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 26rpx 30rpx;
  border-bottom: 1rpx solid rgba(160, 165, 190, 0.14);
}

.menu-item.last {
  border-bottom: none;
}

.menu-ico {
  width: 44rpx;
  text-align: center;
  font-size: 30rpx;
  color: #4a5070;
  flex-shrink: 0;
}

.menu-label {
  font-size: 29rpx;
  color: #232946;
  white-space: nowrap;
}

/* ---------- 通知横条 ---------- */
.notify-bar {
  margin: 6rpx 24rpx 0;
  background: rgba(255, 255, 255, 0.65);
  border-radius: 999rpx;
  padding: 16rpx 14rpx 16rpx 30rpx;
  display: flex;
  align-items: center;
}

.notify-text {
  flex: 1;
  font-size: 26rpx;
  color: #4a5070;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.notify-btn {
  flex-shrink: 0;
  font-size: 26rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #ff5c8a, #ff6b9d);
  border-radius: 999rpx;
  padding: 10rpx 30rpx;
  margin-left: 14rpx;
}

.notify-close {
  flex-shrink: 0;
  width: 44rpx;
  height: 44rpx;
  margin-left: 12rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: #ff8fb8;
  font-size: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ---------- 头像条 ---------- */
.strip {
  margin-top: 22rpx;
  white-space: nowrap;
}

.strip-inner {
  display: inline-flex;
  gap: 30rpx;
  padding: 4rpx 28rpx 6rpx;
}

.strip-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 124rpx;
}

.strip-avatar {
  position: relative;
  width: 116rpx;
  height: 116rpx;
  border-radius: 50%;
  border: 4rpx solid #ff8fc7;
  display: flex;
  align-items: center;
  justify-content: center;
}

.strip-emoji {
  font-size: 48rpx;
}

/* 交友小胶囊：压在头像底部中央（原 App 头像条的标志） */
.strip-tag {
  position: absolute;
  left: 50%;
  bottom: -12rpx;
  transform: translateX(-50%);
  font-size: 21rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #c86bff, #ff6b9d);
  border-radius: 999rpx;
  padding: 3rpx 18rpx;
  white-space: nowrap;
}

.strip-name {
  margin-top: 22rpx;
  font-size: 24rpx;
  color: #4a5070;
  max-width: 124rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ---------- 会话列表 ---------- */
.list {
  flex: 1;
  /* flex 子项必须显式 min-height:0，否则会被内容撑高、变成整页滚动，「消息」栏就固定不住 */
  min-height: 0;
  margin-top: 16rpx;
}

.list-card {
  background: rgba(255, 255, 255, 0.94);
  border-radius: 36rpx 36rpx 0 0;
  padding: 14rpx 28rpx 10rpx;
  min-height: 100%;
}

.msg-row {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid rgba(160, 165, 190, 0.12);
}

.msg-row:last-child {
  border-bottom: none;
}

.avatar {
  position: relative;
  width: 102rpx;
  height: 102rpx;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar.secretary {
  box-shadow: 0 0 0 4rpx rgba(255, 143, 199, 0.45);
}

.avatar-emoji {
  font-size: 44rpx;
}

.badge {
  position: absolute;
  right: -4rpx;
  top: -4rpx;
  min-width: 38rpx;
  height: 38rpx;
  border-radius: 999rpx;
  background: #ff3b30;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 9rpx;
  border: 3rpx solid #fff;
  z-index: 3;
}

.badge-text {
  color: #fff;
  font-size: 22rpx;
  font-weight: 700;
}

/* 紫色声浪小图标：头像右下角紫圆 + 三根声浪条 */
.voice-dot {
  position: absolute;
  right: -2rpx;
  bottom: -2rpx;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #c86bff, #8a5cf6);
  border: 3rpx solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3rpx;
  z-index: 2;
}

.vbar {
  width: 4rpx;
  border-radius: 999rpx;
  background: #fff;
}

.vb1 {
  height: 10rpx;
}

.vb2 {
  height: 18rpx;
}

.vb3 {
  height: 12rpx;
}

.online-dot {
  position: absolute;
  right: 2rpx;
  bottom: 2rpx;
  width: 24rpx;
  height: 24rpx;
  border-radius: 50%;
  background: #2ecc71;
  border: 4rpx solid #fff;
  z-index: 2;
}

.msg-main {
  flex: 1;
  margin-left: 20rpx;
  min-width: 0;
}

.line1 {
  display: flex;
  align-items: center;
}

.nickname {
  font-size: 31rpx;
  font-weight: 700;
  color: #22263a;
  white-space: nowrap;
}

/* 等级胶囊徽标（👑93 那种，粉渐变小胶囊） */
.lv-badge {
  margin-left: 12rpx;
  font-size: 21rpx;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(90deg, #ff8fb8, #c86bff);
  border-radius: 999rpx;
  padding: 3rpx 14rpx;
  flex-shrink: 0;
  white-space: nowrap;
}

.spacer {
  flex: 1;
}

.time {
  font-size: 23rpx;
  color: #9a9db0;
  flex-shrink: 0;
}

.last {
  display: block;
  margin-top: 8rpx;
  font-size: 26rpx;
  color: #6b7086;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.list-end {
  padding: 22rpx 0 36rpx;
  text-align: center;
}

.list-end-text {
  font-size: 22rpx;
  color: rgba(90, 95, 130, 0.55);
}
</style>
