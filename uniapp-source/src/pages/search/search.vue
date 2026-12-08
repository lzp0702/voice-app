<template>
  <!-- 添加好友 / 搜索页（照原图）：顶部搜索框 + 取消；未搜索时是历史搜索（灰圆角词片 + 清空）；
       搜索后出结果：综合/用户/聊天室/个人厅 四个标签，综合分相关用户/相关聊天室/相关个人厅，
       房间双列卡（封面 + ID + 热度 + 卡下房名），命中的关键词在 ID/名字里粉色高亮 -->
  <view class="page">
    <!-- 顶部搜索行 -->
    <view class="search-bar">
      <view class="search-box">
        <view class="search-ico" />
        <input
          class="search-input"
          v-model="query"
          placeholder="搜索用户，房间"
          confirm-type="search"
          :focus="true"
          @confirm="doSearch(query)"
        />
        <text v-if="query" class="clear-input" @tap="resetSearch">✕</text>
      </view>
      <text class="cancel" @tap="goBack">取消</text>
    </view>

    <!-- 历史搜索（未出结果时） -->
    <view v-if="!searched" class="history">
      <view class="history-head">
        <text class="history-title">历史搜索</text>
        <text class="history-clear" @tap="clearHistory">清空</text>
      </view>
      <view v-if="history.length" class="chips">
        <text v-for="(word, i) in history" :key="i" class="chip" @tap="searchWord(word)">{{ word }}</text>
      </view>
      <text v-else class="history-empty">暂无历史搜索</text>
    </view>

    <!-- 搜索结果 -->
    <view v-else class="results">
      <view class="tabs">
        <text
          v-for="t in tabs"
          :key="t.key"
          class="tab"
          :class="{ on: tab === t.key }"
          @tap="tab = t.key"
        >{{ t.label }}</text>
      </view>

      <scroll-view scroll-y class="result-scroll" :show-scrollbar="false">
        <!-- 综合：相关用户 + 相关聊天室 + 相关个人厅 -->
        <template v-if="tab === 'all'">
          <view v-if="matchedUsers.length" class="section">
            <view class="section-head">
              <text class="section-title">相关用户</text>
              <text class="section-more" @tap="tab = 'user'">查看全部 ›</text>
            </view>
            <view v-for="u in matchedUsers.slice(0, 3)" :key="u.id" class="user-row" @tap="goProfile(u)">
              <view class="avatar" :style="avatarStyle(u)"><text class="avatar-emoji">{{ u.emoji }}</text></view>
              <view class="user-main">
                <view class="user-line">
                  <text class="user-name"><text v-for="(p, pi) in hlParts(u.nickname)" :key="pi" :class="{ hl: p.hit }">{{ p.t }}</text></text>
                  <text class="kind-tag" :class="u.kind === '个播' ? 'solo' : 'friend'">{{ u.kind }}</text>
                  <text class="ga-pill" :class="u.gender === 'male' ? 'male' : 'female'">{{ u.gender === 'male' ? '♂' : '♀' }}{{ u.age }}</text>
                </view>
                <text class="user-sign">{{ u.sign }}</text>
              </view>
            </view>
          </view>

          <view v-if="matchedChatRooms.length" class="section">
            <view class="section-head">
              <text class="section-title">相关聊天室</text>
              <text class="section-more" @tap="tab = 'chat'">查看全部 ›</text>
            </view>
            <view class="room-grid">
              <view v-for="r in matchedChatRooms.slice(0, 2)" :key="r.id" class="room-cell" @tap="goRoom(r)">
                <view class="room-cover" :style="coverStyle(r)">
                  <text class="room-cover-word">{{ coverWord(r) }}</text>
                  <view class="room-id-chip"><text>ID:<text v-for="(p, pi) in hlParts(r.code)" :key="pi" :class="{ hl: p.hit }">{{ p.t }}</text></text></view>
                  <text class="room-heat">🔥{{ r.heat }}</text>
                </view>
                <text class="room-name"><text v-for="(p, pi) in hlParts(r.title)" :key="pi" :class="{ hl: p.hit }">{{ p.t }}</text></text>
              </view>
            </view>
          </view>

          <view v-if="matchedHalls.length" class="section">
            <view class="section-head">
              <text class="section-title">相关个人厅</text>
              <text class="section-more" @tap="tab = 'hall'">查看全部 ›</text>
            </view>
            <view class="room-grid">
              <view v-for="r in matchedHalls.slice(0, 2)" :key="r.id" class="room-cell" @tap="goRoom(r)">
                <view class="room-cover" :style="coverStyle(r)">
                  <text class="room-cover-word">{{ coverWord(r) }}</text>
                  <view class="room-id-chip"><text>ID:<text v-for="(p, pi) in hlParts(r.code)" :key="pi" :class="{ hl: p.hit }">{{ p.t }}</text></text></view>
                  <text class="room-heat">🔥{{ r.heat }}</text>
                </view>
                <text class="room-name"><text v-for="(p, pi) in hlParts(r.title)" :key="pi" :class="{ hl: p.hit }">{{ p.t }}</text></text>
              </view>
            </view>
          </view>

          <view v-if="!matchedUsers.length && !matchedChatRooms.length && !matchedHalls.length" class="no-result">
            <text class="no-result-text">没有找到「{{ keyword }}」相关的用户或房间</text>
          </view>
        </template>

        <!-- 用户标签 -->
        <template v-else-if="tab === 'user'">
          <view v-for="u in matchedUsers" :key="u.id" class="user-row" @tap="goProfile(u)">
            <view class="avatar" :style="avatarStyle(u)"><text class="avatar-emoji">{{ u.emoji }}</text></view>
            <view class="user-main">
              <view class="user-line">
                <text class="user-name"><text v-for="(p, pi) in hlParts(u.nickname)" :key="pi" :class="{ hl: p.hit }">{{ p.t }}</text></text>
                <text class="kind-tag" :class="u.kind === '个播' ? 'solo' : 'friend'">{{ u.kind }}</text>
                <text class="ga-pill" :class="u.gender === 'male' ? 'male' : 'female'">{{ u.gender === 'male' ? '♂' : '♀' }}{{ u.age }}</text>
              </view>
              <text class="user-sign">{{ u.sign }}</text>
            </view>
            <text class="follow-hint">主页 ›</text>
          </view>
          <view v-if="!matchedUsers.length" class="no-result"><text class="no-result-text">没有找到相关用户</text></view>
        </template>

        <!-- 聊天室标签 -->
        <template v-else-if="tab === 'chat'">
          <view class="room-grid pad">
            <view v-for="r in matchedChatRooms" :key="r.id" class="room-cell" @tap="goRoom(r)">
              <view class="room-cover" :style="coverStyle(r)">
                <text class="room-cover-word">{{ coverWord(r) }}</text>
                <view class="room-id-chip"><text>ID:<text v-for="(p, pi) in hlParts(r.code)" :key="pi" :class="{ hl: p.hit }">{{ p.t }}</text></text></view>
                <text class="room-heat">🔥{{ r.heat }}</text>
              </view>
              <text class="room-name"><text v-for="(p, pi) in hlParts(r.title)" :key="pi" :class="{ hl: p.hit }">{{ p.t }}</text></text>
            </view>
          </view>
          <view v-if="!matchedChatRooms.length" class="no-result"><text class="no-result-text">没有找到相关聊天室</text></view>
        </template>

        <!-- 个人厅标签 -->
        <template v-else>
          <view class="room-grid pad">
            <view v-for="r in matchedHalls" :key="r.id" class="room-cell" @tap="goRoom(r)">
              <view class="room-cover" :style="coverStyle(r)">
                <text class="room-cover-word">{{ coverWord(r) }}</text>
                <view class="room-id-chip"><text>ID:<text v-for="(p, pi) in hlParts(r.code)" :key="pi" :class="{ hl: p.hit }">{{ p.t }}</text></text></view>
                <text class="room-heat">🔥{{ r.heat }}</text>
              </view>
              <text class="room-name"><text v-for="(p, pi) in hlParts(r.title)" :key="pi" :class="{ hl: p.hit }">{{ p.t }}</text></text>
            </view>
          </view>
          <view v-if="!matchedHalls.length" class="no-result"><text class="no-result-text">没有找到相关个人厅</text></view>
        </template>
      </scroll-view>
    </view>
  </view>
</template>

<script>
import { recommendUsers, rooms, searchHistory } from '../../data/users.js'

export default {
  data() {
    return {
      query: '',
      keyword: '',
      searched: false,
      tab: 'all',
      history: searchHistory,
      tabs: [
        { key: 'all', label: '综合' },
        { key: 'user', label: '用户' },
        { key: 'chat', label: '聊天室' },
        { key: 'hall', label: '个人厅' }
      ]
    }
  },
  computed: {
    matchedUsers() {
      const q = this.keyword.toLowerCase()
      if (!q) return []
      return recommendUsers.filter((u) =>
        u.nickname.toLowerCase().includes(q) ||
        u.sign.toLowerCase().includes(q) ||
        u.tags.some((t) => t.toLowerCase().replace(/^#/, '').includes(q))
      )
    },
    matchedRooms() {
      const q = this.keyword.toLowerCase()
      if (!q) return []
      return rooms.filter((r) =>
        r.code.includes(this.keyword) ||
        r.title.toLowerCase().includes(q) ||
        r.host.toLowerCase().includes(q)
      )
    },
    // 聊天室 = 点歌/游戏类房间；个人厅 = 交友/情感类房间（按 rooms.cat 口径分）
    matchedChatRooms() {
      return this.matchedRooms.filter((r) => r.cat === '点歌' || r.cat === '游戏')
    },
    matchedHalls() {
      return this.matchedRooms.filter((r) => r.cat === '交友' || r.cat === '情感')
    }
  },
  methods: {
    avatarStyle(u) {
      return { background: `linear-gradient(135deg, hsl(${u.hue}, 85%, 78%), hsl(${(u.hue + 40) % 360}, 85%, 62%))` }
    },
    coverStyle(r) {
      return { background: `linear-gradient(150deg, hsl(${r.hue}, 80%, 72%), hsl(${(r.hue + 50) % 360}, 82%, 52%))` }
    },
    coverWord(r) {
      return r.title.split('·')[0].trim()
    },
    // 关键词高亮：把文本按关键词切成段，命中段加 .hl 粉色
    hlParts(text) {
      const kw = this.keyword
      if (!kw) return [{ t: String(text), hit: false }]
      const s = String(text)
      const lower = s.toLowerCase()
      const k = kw.toLowerCase()
      const parts = []
      let i = 0
      while (i < s.length) {
        const idx = lower.indexOf(k, i)
        if (idx === -1) {
          parts.push({ t: s.slice(i), hit: false })
          break
        }
        if (idx > i) parts.push({ t: s.slice(i, idx), hit: false })
        parts.push({ t: s.slice(idx, idx + k.length), hit: true })
        i = idx + k.length
      }
      return parts.length ? parts : [{ t: s, hit: false }]
    },
    doSearch(word) {
      const w = (word || '').trim()
      if (!w) return
      this.keyword = w
      this.searched = true
      this.tab = 'all'
      // 记历史：去重后放最前（改共享数组，其他入口进来也是这份）
      const idx = this.history.indexOf(w)
      if (idx !== -1) this.history.splice(idx, 1)
      this.history.unshift(w)
    },
    searchWord(word) {
      this.query = word
      this.doSearch(word)
    },
    resetSearch() {
      this.query = ''
      this.keyword = ''
      this.searched = false
    },
    clearHistory() {
      this.history.splice(0, this.history.length)
      uni.showToast({ title: '历史搜索已清空', icon: 'none' })
    },
    goProfile(u) {
      uni.navigateTo({ url: `/pages/profile/profile?name=${encodeURIComponent(u.nickname)}` })
    },
    goRoom(r) {
      uni.navigateTo({ url: `/pages/room/room?id=${r.id}&name=${encodeURIComponent(r.host)}` })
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
  background: #f7f5fb;
}

.search-bar {
  padding: calc(env(safe-area-inset-top, 0px) + 20rpx) 28rpx 16rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  background: #fff;
}

.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  background: #f1f0f6;
  border-radius: 999rpx;
  padding: 0 24rpx;
  height: 72rpx;
}

.search-ico {
  width: 26rpx;
  height: 26rpx;
  border: 4rpx solid #9a9db0;
  border-radius: 50%;
  position: relative;
  flex-shrink: 0;
}

.search-ico::after {
  content: '';
  position: absolute;
  right: -11rpx;
  bottom: -8rpx;
  width: 14rpx;
  height: 4rpx;
  border-radius: 999rpx;
  background: #9a9db0;
  transform: rotate(45deg);
}

.search-input {
  flex: 1;
  margin-left: 16rpx;
  font-size: 28rpx;
  color: #22263a;
  height: 72rpx;
}

.clear-input {
  flex-shrink: 0;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: #c9ccda;
  color: #fff;
  font-size: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cancel {
  font-size: 30rpx;
  color: #4a5070;
  flex-shrink: 0;
}

/* ---------- 历史搜索 ---------- */
.history {
  padding: 30rpx 32rpx;
}

.history-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.history-title {
  font-size: 30rpx;
  font-weight: 800;
  color: #22263a;
}

.history-clear {
  font-size: 26rpx;
  color: #9a9db0;
}

.chips {
  margin-top: 24rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 18rpx;
}

.chip {
  font-size: 26rpx;
  color: #4a5070;
  background: #eceaf2;
  border-radius: 999rpx;
  padding: 12rpx 30rpx;
}

.history-empty {
  display: block;
  margin-top: 24rpx;
  font-size: 26rpx;
  color: #b6b9c9;
}

/* ---------- 结果 ---------- */
.results {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.tabs {
  display: flex;
  background: #fff;
  padding: 6rpx 20rpx 0;
  gap: 12rpx;
}

.tab {
  font-size: 29rpx;
  color: #6b7086;
  padding: 14rpx 22rpx 16rpx;
  position: relative;
}

.tab.on {
  color: #22263a;
  font-weight: 800;
}

.tab.on::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 4rpx;
  transform: translateX(-50%);
  width: 44rpx;
  height: 6rpx;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #ff5c8a, #c86bff);
}

.result-scroll {
  flex: 1;
  min-height: 0;
}

.section {
  margin-top: 26rpx;
  padding: 0 28rpx;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18rpx;
}

.section-title {
  font-size: 29rpx;
  font-weight: 800;
  color: #22263a;
}

.section-more {
  font-size: 25rpx;
  color: #9a9db0;
}

.hl {
  color: #ff5c8a;
  font-weight: 800;
}

/* 用户行 */
.user-row {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 24rpx;
  padding: 20rpx 24rpx;
  margin: 0 28rpx 16rpx;
}

.section .user-row {
  margin: 0 0 16rpx;
}

.avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-emoji {
  font-size: 42rpx;
}

.user-main {
  flex: 1;
  margin-left: 20rpx;
  min-width: 0;
}

.user-line {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.user-name {
  font-size: 30rpx;
  font-weight: 700;
  color: #22263a;
  white-space: nowrap;
}

.kind-tag {
  font-size: 21rpx;
  font-weight: 700;
  color: #fff;
  border-radius: 8rpx;
  padding: 3rpx 12rpx;
  flex-shrink: 0;
}

.kind-tag.friend {
  background: linear-gradient(90deg, #c86bff, #ff6b9d);
}

.kind-tag.solo {
  background: linear-gradient(90deg, #4d9bff, #37b6ff);
}

.ga-pill {
  font-size: 21rpx;
  font-weight: 700;
  color: #fff;
  border-radius: 999rpx;
  padding: 3rpx 14rpx;
  flex-shrink: 0;
}

.ga-pill.female {
  background: linear-gradient(90deg, #ff8fb8, #ff5c8a);
}

.ga-pill.male {
  background: linear-gradient(90deg, #6ab8ff, #4d7bff);
}

.user-sign {
  display: block;
  margin-top: 8rpx;
  font-size: 25rpx;
  color: #8a8fa3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.follow-hint {
  font-size: 25rpx;
  color: #c3c6d4;
  flex-shrink: 0;
}

/* 房间双列卡 */
.room-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.room-grid.pad {
  padding: 26rpx 28rpx 0;
}

.room-cell {
  width: calc(50% - 10rpx);
}

.room-cover {
  position: relative;
  height: 240rpx;
  border-radius: 24rpx;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.room-cover-word {
  font-size: 44rpx;
  font-weight: 900;
  font-style: italic;
  color: rgba(255, 255, 255, 0.92);
  text-shadow: 0 4rpx 14rpx rgba(60, 30, 120, 0.35);
  padding: 0 16rpx;
  text-align: center;
}

.room-id-chip {
  position: absolute;
  left: 14rpx;
  bottom: 14rpx;
  background: rgba(30, 25, 60, 0.55);
  border-radius: 999rpx;
  padding: 5rpx 16rpx;
  font-size: 22rpx;
  color: #fff;
}

.room-heat {
  position: absolute;
  right: 14rpx;
  bottom: 14rpx;
  font-size: 22rpx;
  color: #fff;
  text-shadow: 0 2rpx 6rpx rgba(60, 30, 120, 0.5);
}

.room-name {
  display: block;
  margin-top: 12rpx;
  font-size: 27rpx;
  font-weight: 600;
  color: #22263a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.no-result {
  padding: 90rpx 40rpx;
  text-align: center;
}

.no-result-text {
  font-size: 27rpx;
  color: #9a9db0;
}
</style>
