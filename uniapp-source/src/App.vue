<script>
export default {
  onLaunch() {
    // 应用启动，无登录流程，直接进首页推荐列表（与录屏一致）
  },
  onShow() {},
  onHide() {}
}
</script>

<style lang="scss">
/* 全局基础样式：全屏、无默认边距，页面自带粉紫蓝渐变背景 */
page {
  margin: 0;
  padding: 0;
  background: linear-gradient(160deg, #f3c6f1 0%, #cdb4f6 45%, #a8d8ff 100%);
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: #22263a;
}

view,
text {
  box-sizing: border-box;
}

/* 全局页面容器：渐变 + 星光点缀（录屏同款背景） */
.page-bg {
  min-height: 100vh;
  background:
    radial-gradient(circle at 12% 8%, rgba(255, 255, 255, 0.9) 0 3rpx, transparent 5rpx),
    radial-gradient(circle at 82% 14%, rgba(255, 255, 255, 0.8) 0 2rpx, transparent 4rpx),
    radial-gradient(circle at 64% 6%, rgba(255, 255, 255, 0.7) 0 2rpx, transparent 4rpx),
    radial-gradient(circle at 30% 22%, rgba(255, 255, 255, 0.6) 0 2rpx, transparent 4rpx),
    linear-gradient(160deg, #f3c6f1 0%, #e3b8f2 22%, #cdb4f6 48%, #a8d8ff 100%);
}

/* 卡片入场：依次从下往上滑入（录屏里的滚动入场效果） */
@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(48rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-in {
  animation: card-in 0.55s ease both;
}
</style>
