<template>
  <view class="page-bg home">
    <!-- 顶部栏：左「推荐」大字，右三个圆图标。
         不画假状态栏、也不给状态栏留占位：custom 导航下页面从最顶上开始，
         顶部只留刘海屏安全区（env(safe-area-inset-top)，无刘海时为 0）+ 正常间距，
         状态栏由手机系统自带显示（H5 运行时在浏览器/系统层） -->
    <view class="topbar">
      <text class="topbar-title">推荐</text>
      <view class="topbar-icons">
        <view class="icon-btn icon-star" @tap="openFavorites"><text class="icon-text">★</text></view>
        <view class="icon-btn icon-bell" @tap="openNotices"><text class="icon-text">🔔</text></view>
        <view class="icon-btn icon-search" @tap="openSearch"><view class="search-ico" /></view>
      </view>
    </view>

    <!-- 收藏面板：我收藏的主播，点任意一行进房 -->
    <view v-if="showFavorites" class="panel-mask" @tap="closePanels">
      <view class="panel" @tap.stop>
        <view class="panel-head">
          <text class="panel-title">我的收藏</text>
          <text class="panel-cancel" @tap="closePanels">关闭</text>
        </view>
        <scroll-view scroll-y class="panel-list" :show-scrollbar="false">
          <view
            v-for="user in favoriteUsers"
            :key="user.id"
            class="panel-row"
            @tap="goRoom(user)"
          >
            <view class="avatar avatar-sm" :style="avatarStyle(user)">
              <text class="avatar-emoji avatar-emoji-sm">{{ user.emoji }}</text>
            </view>
            <view class="panel-main">
              <text class="panel-name">{{ user.nickname }}</text>
              <text class="panel-sub">{{ user.sign }}</text>
            </view>
            <text class="panel-act">进厅 ›</text>
          </view>
          <view v-if="!favoriteUsers.length" class="panel-empty">
            <text class="panel-empty-text">还没有收藏的主播</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 推荐列表
      注意：首页没有「推荐/在播/新人」之类的筛选标签行——导航栏下面直接就是列表，和录屏一致，不要加回来。
      直播遮罩（动态流光边框 + 声波 + 跟随进厅 + 小星球）不是固定套在某张卡上：
      它永远套在「当前视口内从上往数第 3 张可见卡片」上（activeIndex）。
      卡片高度由内容决定、紧贴内容排布，没有写死高度、排完最后一行就结束：
      卡内有两个等高交换区——交换区 1 普通态是签名行、被套时换成标签行（标签上移）；
      交换区 2（底部行）普通态是标签行、被套时换成声波 + 跟随进厅。
      两个交换区在两种状态下高度都一样，所以被套卡的尺寸和普通卡一像素不差；
      CD/星球是浮在卡外的装饰，同样不影响卡片尺寸。
      滚动过程中遮罩淡出；滚动停止后先做吸附校正（顶部卡滑出不到一半弹回、
      过半滑到下一张对齐），吸附完成后再重新计算第 3 张并淡入，逻辑见 script。 -->
    <scroll-view
      scroll-y
      class="list"
      :show-scrollbar="false"
      :scroll-top="scrollTop"
      :scroll-with-animation="scrollAnim"
      @scroll="onScroll"
    >
      <view
        v-for="(user, index) in users"
        :key="user.id"
        class="card card-in"
        :class="{ 'card-active': index === activeIndex }"
        :style="{ animationDelay: index * 0.08 + 's' }"
        @tap="onCardTap(user, index)"
      >
        <!-- 卡片主体（所有卡都是普通卡，结构相同） -->
        <view class="card-row">
          <!-- 点头像进个人主页（@tap.stop，不触发卡片本身的进厅逻辑）。原 App 首页卡没有在线绿点，不画 -->
          <view class="avatar" :style="avatarStyle(user)" @tap.stop="goProfile(user)">
            <text class="avatar-emoji">{{ user.emoji }}</text>
          </view>
          <view class="card-main">
            <!-- 第一行：只有昵称 + 交友/个播标签 + 性别年龄胶囊（原 App 首页卡就这三样，
                 没有距离、没有真人认证）；普通卡和被套卡这一行结构完全一致，不许被交换区挤压 -->
            <view class="line1">
              <text class="nickname">{{ user.nickname }}</text>
              <text class="kind-tag" :class="user.kind === '个播' ? 'solo' : 'friend'">{{ user.kind }}</text>
              <view class="spacer" />
              <view class="gender-pill" :class="user.gender">
                <text class="gender-text">{{ user.gender === 'female' ? '♀' : '♂' }} {{ user.age }}</text>
              </view>
            </view>
            <!-- 交换区 1（等高 46rpx）：普通态签名行；被套遮罩时换成话题标签行，
                 标签行右端是原 App 那颗白色暂停圆钮——原版被套卡没有人数显示，不要加 -->
            <view class="meta-swap">
              <text v-if="index !== activeIndex" class="sign">{{ user.sign }}</text>
              <view v-else class="tags mask" :class="{ 'mask-off': scrolling }">
                <text v-for="tag in user.tags" :key="tag" class="hash-tag">{{ tag }}</text>
                <view class="spacer" />
                <view class="pause-btn"><view class="pause-bar" /><view class="pause-bar" /></view>
              </view>
            </view>
            <!-- 交换区 2（底部行，等高 64rpx）：普通态话题标签行；被套遮罩时换成声波 + 跟随进厅。
                 这是卡片的最后一行，它排完卡片就结束，卡底不留空白带 -->
            <view class="foot">
              <view v-if="index !== activeIndex" class="tags">
                <text v-for="tag in user.tags" :key="tag" class="hash-tag">{{ tag }}</text>
              </view>
              <view v-else class="foot-live mask" :class="{ 'mask-off': scrolling }">
                <!-- 声波动画条 -->
                <view class="wave">
                  <view
                    v-for="n in 14"
                    :key="n"
                    class="wave-bar"
                    :style="{ animationDelay: n * 0.09 + 's', height: waveHeight(n) }"
                  />
                </view>
                <button class="follow-btn" @tap.stop="goRoom(user)">跟随进厅</button>
              </view>
            </view>
          </view>
        </view>

        <!-- 左侧探出的小粉紫星球（缓慢漂浮，和流光同色系） -->
        <view v-if="index === activeIndex" class="planet mask" :class="{ 'mask-off': scrolling }" />
        <!-- 遮罩流光：彩色渐变光流持续沿卡片边缘流动 + 光泽周期性扫过卡面。
             两者都是贴着卡片的绝对定位层（pointer-events 不拦截点击），不占布局、不改尺寸。
             原来右侧那个独立静态大光盘已删除——流光本身就是动态的，不需要孤零零的光圈。 -->
        <view v-if="index === activeIndex" class="flow mask" :class="{ 'mask-off': scrolling }">
          <view class="flow-spin" />
        </view>
        <view v-if="index === activeIndex" class="sheen mask" :class="{ 'mask-off': scrolling }" />
      </view>

      <view class="list-end"><text class="list-end-text">— 已经到底啦 —</text></view>
    </scroll-view>
  </view>
</template>

<script>
import { recommendUsers, favoriteIds, syncTabBadge } from '../../data/users.js'

export default {
  data() {
    return {
      users: recommendUsers,
      // 收藏面板（搜索已拆成独立搜索页，首页搜索图标直接跳页）
      showFavorites: false,
      // 当前被遮罩套住的卡片下标：页面刚打开未滚动时默认第 3 张（下标 2），与录屏开头一致
      activeIndex: 2,
      // 滚动中为 true，遮罩淡出/弱化；停下、吸附完成并重新算出第 3 张后恢复
      scrolling: false,
      // 绑定给 scroll-view 的 scroll-top，只在吸附校正时赋值，驱动列表滚到对齐位置
      scrollTop: 0,
      // 吸附滚动是否带动画，吸附时打开
      scrollAnim: false,
      // scroll 事件实时上报的当前滚动位置（px），吸附计算的目标值以它为准
      currentScrollTop: 0,
      // 吸附动画进行中为 true：这段时间 @scroll 事件是程序触发的，onScroll 直接忽略，
      // 防止吸附和遮罩重测互相打架
      snapping: false,
      stopTimer: null,
      snapTimer: null
    }
  },
  computed: {
    // 收藏的主播（与「我 - 我的收藏」同一份 favoriteIds）
    favoriteUsers() {
      return recommendUsers.filter((u) => favoriteIds.includes(u.id))
    },
  },
  onShow() {
    // 底部消息 Tab 角标：未读总数与消息页数据（各条未读之和）保持一致
    syncTabBadge()
  },
  onReady() {
    // 首屏渲染完后按实际布局复核一次第 3 张（正常情况下仍是下标 2）
    this.measureActive()
  },
  onUnload() {
    if (this.stopTimer) clearTimeout(this.stopTimer)
    if (this.snapTimer) clearTimeout(this.snapTimer)
  },
  methods: {
    // 占位头像：按 hue 生成渐变底色 + emoji，真图上线后替换为 image
    avatarStyle(user) {
      return {
        background: `linear-gradient(135deg, hsl(${user.hue}, 85%, 78%), hsl(${(user.hue + 40) % 360}, 85%, 62%))`
      }
    },
    waveHeight(n) {
      const heights = [18, 30, 44, 26, 52, 36, 20, 46, 30, 56, 24, 40, 18, 48, 32, 54, 22, 38]
      return heights[n % heights.length] + 'rpx'
    },
    // 滚动中：遮罩淡出，记录实时位置，并不断重置「停止」定时器。
    // 吸附动画期间的 scroll 事件是程序触发的，直接忽略，不重置定时器、不重复触发吸附。
    onScroll(e) {
      if (this.snapping) return
      this.scrolling = true
      if (e && e.detail && typeof e.detail.scrollTop === 'number') {
        this.currentScrollTop = e.detail.scrollTop
      }
      if (this.stopTimer) clearTimeout(this.stopTimer)
      // scroll 事件停止约 200ms 视为滚动结束（uni scroll-view 无 scrollend 事件，用定时器兜底判断）
      this.stopTimer = setTimeout(() => this.onScrollStop(), 200)
    },
    // 滚动停止：先吸附校正，再按校正后的位置算第 3 张可见卡套遮罩。
    // 吸附规则（和原版一致）：停下时最上面那张卡如果只被滑出去一点点（不到一半），
    // 列表弹回原位、把这张卡完整露回来；滑出一半以上，就顺势滚到下一张卡对齐的位置停住。
    onScrollStop() {
      this.queryRects((view, rects) => {
        if (!view || !rects) {
          this.measureActive()
          return
        }
        const target = this.snapTarget(view, rects)
        if (target === null) {
          // 已经对齐，不用吸附，直接用这次实测结果算第 3 张
          this.applyActive(view, rects)
          return
        }
        // 做吸附：带动画滚到对齐位置。先把绑定值同步到当前实际位置，
        // 避免目标值与上次吸附的绑定值相同、scroll-view 不响应。
        this.snapping = true
        this.scrollAnim = true
        this.scrollTop = this.currentScrollTop
        this.$nextTick(() => {
          this.scrollTop = target
        })
        // 吸附动画约 300ms，留足时间后只重测一次第 3 张，期间 onScroll 被 snapping 拦住
        if (this.snapTimer) clearTimeout(this.snapTimer)
        this.snapTimer = setTimeout(() => {
          this.snapping = false
          this.scrollAnim = false
          this.currentScrollTop = target
          this.measureActive()
        }, 380)
      })
    },
    // 算吸附目标 scrollTop（px）；已对齐或算不出时返回 null。
    // 实测依据：视口矩形 + 每张卡矩形（boundingClientRect 均为 px，与 scrollTop 同单位）。
    snapTarget(view, rects) {
      // 卡片对齐位置 = 视口顶部 + 列表上内边距（.list 的 padding-top: 8rpx）
      const alignedTop = view.top + uni.upx2px(8)
      for (let i = 0; i < rects.length; i++) {
        const rect = rects[i]
        if (!rect || !rect.height) continue
        // 只看最上面那张被切住的卡：上沿在对齐线之上、下沿还在对齐线之下
        if (rect.top < alignedTop - 2 && rect.bottom > alignedTop) {
          const out = alignedTop - rect.top // 这张卡被滑出视口的高度
          const ratio = out / rect.height
          if (ratio < 0.5) {
            // 没滑满一半：弹回这张卡对齐的位置
            return Math.max(0, this.currentScrollTop - out)
          }
          // 滑过半：滚到下一张卡对齐的位置；没有下一张就维持这张卡对齐
          const next = rects[i + 1]
          if (next) return this.currentScrollTop + (next.top - alignedTop)
          return Math.max(0, this.currentScrollTop - out)
        }
        // 第一张碰到的卡已经在对齐线之下，说明顶部没有被切住的卡，不用继续找
        if (rect.top >= alignedTop - 2) break
      }
      return null
    },
    // 实测 scroll-view 与每张卡在视口中的矩形，回调 (viewRect, cardRects)，失败时传 null
    queryRects(cb) {
      const query = uni.createSelectorQuery()
      query.select('.list').boundingClientRect()
      query.selectAll('.card').boundingClientRect()
      query.exec((res) => {
        if (!res || !res[0] || !Array.isArray(res[1])) {
          cb(null, null)
          return
        }
        cb(res[0], res[1])
      })
    },
    // 计算当前视口内第 3 张可见卡片并设为 activeIndex。
    // 不用「卡片高度×序号」的公式估算，实测矩形对不同屏幕高度都成立；
    // 遮罩不改变卡片尺寸，所以测一次就准，不需要再做二次校正。
    measureActive() {
      this.queryRects((view, rects) => {
        this.scrolling = false
        if (!view || !rects) return
        this.applyActive(view, rects)
      })
    },
    // 按实测矩形把遮罩套到第 3 张可见卡上
    applyActive(view, rects) {
      this.scrolling = false
      const visible = []
      rects.forEach((rect, i) => {
        // 与视口相交（留 8px 容差，刚露个边的卡不算可见）
        if (rect && rect.bottom > view.top + 8 && rect.top < view.bottom - 8) visible.push(i)
      })
      if (!visible.length) return
      // 第 3 张可见卡；不足 3 张时套在最后一张可见卡上
      this.activeIndex = visible.length >= 3 ? visible[2] : visible[visible.length - 1]
    },
    onCardTap(user, index) {
      // 点被套住的那张卡（或它的「跟随进厅」按钮）进直播间，主持人就是这张卡的人
      if (index === this.activeIndex) this.goRoom(user)
    },
    goRoom(user) {
      this.closePanels()
      uni.navigateTo({
        url: `/pages/room/room?id=${100 + user.id}&name=${encodeURIComponent(user.nickname)}`
      })
    },
    // 顶部三图标：星=我的收藏，铃铛=消息页的系统通知，搜索=独立搜索页（和消息页添加好友同一个）
    openSearch() {
      uni.navigateTo({ url: '/pages/search/search' })
    },
    openFavorites() {
      this.showFavorites = true
    },
    openNotices() {
      uni.switchTab({ url: '/pages/message/message' })
    },
    closePanels() {
      this.showFavorites = false
    },
    // 点头像进个人主页（照片墙 / 动态 / 礼物墙 / 关注·私聊·送礼）
    goProfile(user) {
      this.closePanels()
      uni.navigateTo({
        url: `/pages/profile/profile?name=${encodeURIComponent(user.nickname)}`
      })
    },
    // 搜索结果里点「私聊」：进和这个人的私聊页（对方不在消息列表里时聊天页会自动补一条会话）
    goChat(user) {
      this.closePanels()
      uni.navigateTo({
        url: `/pages/chat/chat?name=${encodeURIComponent(user.nickname)}`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.home {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

/* ---------- 顶部栏 ---------- */
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* 顶部不留状态栏占位：只叠加刘海安全区 + 24rpx 正常间距，导航栏紧贴页面顶部 */
  padding: calc(env(safe-area-inset-top, 0px) + 24rpx) 32rpx 16rpx;
}

.topbar-title {
  font-size: 56rpx;
  font-weight: 900;
  font-style: italic;
  color: #232946;
  letter-spacing: 2rpx;
}

.topbar-icons {
  display: flex;
  gap: 18rpx;
}

.icon-btn {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6rpx 16rpx rgba(120, 90, 200, 0.18);
}

.icon-text {
  font-size: 36rpx;
  line-height: 1;
}

.icon-star .icon-text {
  color: #4f8cff;
}

/* 搜索图标：用 CSS 画一个正经放大镜（圆圈 + 斜柄），不用 ⌕ 字符——它在很多字体里渲染成圆圈加个点 */
.icon-search {
  background: rgba(255, 255, 255, 0.85);
}

.search-ico {
  position: relative;
  width: 24rpx;
  height: 24rpx;
  border: 5rpx solid #232946;
  border-radius: 50%;
  box-sizing: border-box;
}

.search-ico::after {
  content: '';
  position: absolute;
  right: -13rpx;
  bottom: -8rpx;
  width: 16rpx;
  height: 5rpx;
  border-radius: 999rpx;
  background: #232946;
  transform: rotate(45deg);
}

/* ---------- 列表与卡片 ---------- */
.list {
  flex: 1;
  /* flex 子项必须显式 min-height:0，否则会被内容撑高、变成整页滚动，「推荐」栏就固定不住 */
  min-height: 0;
  padding: 8rpx 24rpx 0;
}

.card {
  position: relative;
  background: rgba(255, 255, 255, 0.86);
  border-radius: 32rpx;
  /* 高度由内容决定：上下内边距收紧到 22rpx，最后一行（交换区 2）排完卡片就结束，不留空白带 */
  padding: 22rpx 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 10rpx 28rpx rgba(130, 100, 210, 0.14);
  transition: box-shadow 0.3s ease, background 0.3s ease;
}

/* 被遮罩套住的卡：尺寸、边距、占位和普通卡完全一致，一像素都不变；
   只有背景提亮 + 一层柔和的粉色投影（真正的“光”在 .flow 流光边框上） */
.card-active {
  background: rgba(255, 255, 255, 0.97);
  box-shadow: 0 18rpx 44rpx rgba(255, 92, 138, 0.28);
  z-index: 2;
}

.card-row {
  display: flex;
  align-items: flex-start;
}

.avatar {
  position: relative;
  width: 104rpx;
  height: 104rpx;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid rgba(255, 255, 255, 0.9);
}

.avatar-emoji {
  font-size: 46rpx;
}

.card-main {
  flex: 1;
  margin-left: 18rpx;
  min-width: 0;
}

/* 第一行：普通卡和被套卡布局完全一致——所有元素 flex-shrink:0 + nowrap，
   谁也不许挤压谁；昵称优先完整显示，不截断 */
.line1 {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
}

.nickname {
  font-size: 36rpx;
  font-weight: 800;
  color: #22263a;
  flex-shrink: 0;
  white-space: nowrap;
}

.kind-tag {
  margin-left: 10rpx;
  font-size: 22rpx;
  color: #ff5c8a;
  background: #ffe4ee;
  border-radius: 999rpx;
  padding: 4rpx 12rpx;
  line-height: 1.5;
  flex-shrink: 0;
  white-space: nowrap;
}

/* 个播标签是紫的（原 App：交友粉、个播紫） */
.kind-tag.solo {
  color: #8a5cf6;
  background: #ece4ff;
}

.spacer {
  flex: 1;
  min-width: 0;
}

.gender-pill {
  border-radius: 999rpx;
  padding: 0 16rpx;
  height: 40rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.gender-pill.female {
  background: #ff6b9d;
}

.gender-pill.male {
  background: #57a8ff;
}

.gender-text {
  color: #fff;
  font-size: 24rpx;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

/* 交换区 1：固定 46rpx 等高，签名行与标签行互换，谁出现都占同样高度 */
.meta-swap {
  height: 46rpx;
  margin-top: 8rpx;
}

.sign {
  display: block;
  height: 46rpx;
  line-height: 46rpx;
  font-size: 27rpx;
  color: #6b7086;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 交换区 2（卡片底部行）：固定 64rpx 等高，标签行与「声波 + 跟随进厅」行互换 */
.foot {
  height: 64rpx;
  margin-top: 10rpx;
}

.foot-live {
  display: flex;
  align-items: center;
  height: 100%;
}

/* 标签行：在两个交换区里都撑满交换区高度、垂直居中，单行不换行 */
.tags {
  height: 100%;
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 12rpx;
  overflow: hidden;
}

.hash-tag {
  flex-shrink: 0;
  height: 38rpx;
  line-height: 38rpx;
  font-size: 22rpx;
  color: #9a9db0;
  background: rgba(160, 165, 190, 0.14);
  border-radius: 999rpx;
  padding: 0 16rpx;
}

/* ---------- 直播遮罩（只在第 3 张可见卡上）：声波/按钮是交换区里的等高替换内容，
   发光描边只是 box-shadow，CD/星球是浮在卡外的装饰——都不改变卡片尺寸 ---------- */
/* 遮罩各部件统一挂 .mask：出现时淡入，滚动时加 .mask-off 淡出 */
.mask {
  transition: opacity 0.25s ease;
  animation: mask-in 0.3s ease both;
}

.mask-off {
  opacity: 0;
}

@keyframes mask-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 被套卡标签行右端的白色暂停圆钮（原 App 被套卡的标志元素之一） */
.pause-btn {
  flex-shrink: 0;
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 4rpx 12rpx rgba(120, 90, 200, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
}

.pause-bar {
  width: 6rpx;
  height: 20rpx;
  border-radius: 999rpx;
  background: #8a5cf6;
}

.wave {
  flex: 1;
  height: 64rpx;
  display: flex;
  align-items: center;
  gap: 6rpx;
  overflow: hidden;
}

.wave-bar {
  width: 7rpx;
  border-radius: 999rpx;
  background: linear-gradient(180deg, #ff6b9d, #b18cff);
  animation: wave-bounce 0.9s ease-in-out infinite alternate;
}

@keyframes wave-bounce {
  from {
    transform: scaleY(0.45);
  }
  to {
    transform: scaleY(1);
  }
}

.follow-btn {
  margin: 0;
  flex-shrink: 0;
  font-size: 27rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #ff5c8a, #ff6b9d);
  border-radius: 999rpx;
  padding: 0 40rpx;
  height: 64rpx;
  line-height: 64rpx;
  border: none;
}

.follow-btn::after {
  border: none;
}

/* 左侧探出的小粉紫星球：缓慢上下漂浮，和流光同色系 */
.planet {
  position: absolute;
  left: -20rpx;
  bottom: 40rpx;
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 30%, #ffd3e8, #ff6b9d 55%, #b18cff);
  box-shadow: 0 0 20rpx rgba(255, 107, 157, 0.7);
  z-index: 3;
  animation: planet-float 3.2s ease-in-out infinite;
}

.planet::after {
  content: '';
  position: absolute;
  left: -14rpx;
  right: -14rpx;
  top: 50%;
  height: 16rpx;
  margin-top: -8rpx;
  border: 3rpx solid rgba(255, 182, 213, 0.9);
  border-radius: 50%;
  transform: rotate(-18deg);
}

@keyframes planet-float {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-8rpx) rotate(10deg);
  }
}

/* ---------- 遮罩流光（替代原来的静态大光盘） ----------
   .flow 是一圈“光带”：外层用 mask 只露出 6rpx 宽的边框环，里层的 conic-gradient
   彩虹盘持续旋转，视觉上就是彩色光流沿卡片边缘一圈圈流动，和卡片融为一体。
   .sheen 是一道白色光泽，每隔几秒从卡面斜扫过去。两者都是绝对定位装饰层，
   不参与布局，卡片尺寸一像素不变。 */
.flow {
  position: absolute;
  inset: -5rpx;
  border-radius: 37rpx;
  padding: 6rpx;
  overflow: hidden;
  pointer-events: none;
  z-index: 3;
  /* 只保留边框环：content-box 挖空中间 */
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
}

.flow-spin {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 220%;
  aspect-ratio: 1 / 1;
  transform: translate(-50%, -50%);
  background: conic-gradient(
    from 0deg,
    #ff5c8a,
    #ffb86b,
    #fff36b,
    #7dffcb,
    #57a8ff,
    #b18cff,
    #ff5c8a,
    #ffb86b,
    #fff36b,
    #7dffcb,
    #57a8ff,
    #b18cff,
    #ff5c8a
  );
  animation: flow-spin 3.6s linear infinite;
}

@keyframes flow-spin {
  from {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  to {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}

.sheen {
  position: absolute;
  inset: 0;
  border-radius: 32rpx;
  overflow: hidden;
  pointer-events: none;
  z-index: 2;
}

.sheen::before {
  content: '';
  position: absolute;
  top: -25%;
  bottom: -25%;
  left: -60%;
  width: 38%;
  background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.55), transparent);
  transform: skewX(-18deg);
  animation: sheen-sweep 3.4s ease-in-out infinite;
}

@keyframes sheen-sweep {
  0% {
    left: -60%;
  }
  45%,
  100% {
    left: 165%;
  }
}

.list-end {
  padding: 12rpx 0 36rpx;
  text-align: center;
}

.list-end-text {
  font-size: 22rpx;
  color: rgba(90, 95, 130, 0.55);
}

/* ---------- 搜索 / 收藏面板 ---------- */
.panel-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(35, 41, 70, 0.45);
  z-index: 50;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.panel {
  background: #fdf7ff;
  border-radius: 36rpx 36rpx 0 0;
  padding: 28rpx 28rpx 40rpx;
  max-height: 78vh;
  display: flex;
  flex-direction: column;
}

.panel-head {
  display: flex;
  align-items: center;
  gap: 18rpx;
  margin-bottom: 18rpx;
}

.panel-title {
  flex: 1;
  font-size: 34rpx;
  font-weight: 800;
  color: #232946;
}

.search-input {
  flex: 1;
  height: 72rpx;
  background: rgba(160, 165, 190, 0.14);
  border-radius: 999rpx;
  padding: 0 28rpx;
  font-size: 28rpx;
  color: #22263a;
}

.panel-cancel {
  font-size: 28rpx;
  color: #ff5c8a;
  font-weight: 600;
  flex-shrink: 0;
}

.panel-list {
  max-height: 56vh;
}

.panel-row {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 24rpx;
  padding: 18rpx 20rpx;
  margin-bottom: 16rpx;
}

.avatar-sm {
  width: 76rpx;
  height: 76rpx;
}

.avatar-emoji-sm {
  font-size: 34rpx;
}

.panel-main {
  flex: 1;
  margin-left: 18rpx;
  min-width: 0;
}

.panel-name {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  color: #22263a;
}

.panel-sub {
  display: block;
  margin-top: 4rpx;
  font-size: 23rpx;
  color: #9a9db0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.panel-act {
  flex-shrink: 0;
  font-size: 25rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #ff5c8a, #ff6b9d);
  border-radius: 999rpx;
  padding: 10rpx 24rpx;
  margin-left: 12rpx;
}

.panel-act.act-chat {
  color: #ff5c8a;
  background: #ffe4ee;
}

.panel-empty {
  padding: 40rpx 0;
  text-align: center;
}

.panel-empty-text {
  font-size: 26rpx;
  color: #9a9db0;
}
</style>
