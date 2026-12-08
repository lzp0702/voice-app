<template>
  <!-- 我的装扮页（照原图）：返回 + 分类页签（头像框/座位框/进场动画/徽章/主题）；
       中间大预览（当前装备实时套上）；下面白卡带文件夹双页签 VIP专属/活动专属，
       3 列装扮网格：彩色光环框 + 名称 + VIP 门槛 + 未解锁小锁，点已拥有的装备 -->
  <view class="page">
    <view class="topbar">
      <view class="back-btn" @tap="goBack"><text class="back-text">‹</text></view>
      <scroll-view scroll-x class="cat-scroll" :show-scrollbar="false">
        <view class="cat-row">
          <view
            v-for="c in cats"
            :key="c.key"
            class="cat-tab"
            :class="{ on: cat === c.key }"
            @tap="switchCat(c.key)"
          >
            <text class="cat-text">{{ c.label }}</text>
            <view v-if="cat === c.key" class="cat-bar" />
          </view>
        </view>
      </scroll-view>
    </view>

    <scroll-view scroll-y class="body" :show-scrollbar="false">
      <!-- 大预览区：装备实时套上 -->
      <view class="preview">
        <text class="preview-spark ps1">✦</text>
        <text class="preview-spark ps2">✦</text>
        <!-- 头像框分类：兔子头像 + 当前框 -->
        <view v-if="cat === 'frame'" class="preview-frame" :style="ringStyle(equippedFrame)">
          <view class="preview-avatar"><text class="preview-emoji">🐰</text></view>
          <text class="preview-star">✦</text>
        </view>
        <!-- 座位框分类：麦位圆座 + 当前座位框 -->
        <view v-else-if="cat === 'seat'" class="preview-seat" :style="ringStyle(equippedSeat)">
          <view class="preview-seat-in"><text class="preview-emoji">🎙️</text></view>
          <text class="preview-star">✦</text>
        </view>
        <!-- 其他分类：当前装备的大图标 -->
        <view v-else class="preview-tile" :style="tileStyle(equippedTile)">
          <text class="preview-tile-emoji">{{ equippedTile ? equippedTile.icon : '✨' }}</text>
        </view>
        <text class="preview-name">{{ previewName }}</text>
      </view>

      <!-- 白卡：文件夹双页签（仅头像框/座位框有）+ 网格 -->
      <view class="card">
        <view v-if="hasSub" class="sub-tabs">
          <view class="sub-tab" :class="{ on: sub === 'vip' }" @tap="sub = 'vip'">
            <text class="sub-text">VIP专属</text>
          </view>
          <view class="sub-tab act" :class="{ on: sub === 'act' }" @tap="sub = 'act'">
            <text class="sub-text">活动专属</text>
          </view>
        </view>
        <view class="grid">
          <view v-for="item in currentItems" :key="item.id" class="cell" @tap="tapItem(item)">
            <view class="cell-visual">
              <view v-if="kind === 'tile'" class="cell-tile" :style="tileStyle(item)">
                <text class="cell-tile-emoji">{{ item.icon }}</text>
              </view>
              <view v-else class="cell-ring" :class="{ seat: kind === 'seat' }" :style="ringStyle(item)">
                <view class="cell-ring-in"><text class="cell-ring-emoji">{{ kind === 'seat' ? '🎙️' : '🐰' }}</text></view>
                <text class="cell-ring-star">✦</text>
              </view>
              <text v-if="!item.owned" class="cell-lock">🔒</text>
              <text v-if="isEquipped(item)" class="cell-using">使用中</text>
            </view>
            <text class="cell-name">{{ item.name }}</text>
            <text class="cell-tag">{{ item.tag }}</text>
          </view>
        </view>
      </view>
      <view class="page-end" />
    </scroll-view>
  </view>
</template>

<script>
import { dressCatalog, dressState, findDressItem } from '../../data/users.js'

export default {
  data() {
    return {
      dressState,
      cat: 'frame',
      sub: 'vip',
      cats: [
        { key: 'frame', label: '头像框', vipList: 'framesVip', actList: 'framesAct', stateKey: 'frameId', kind: 'ring' },
        { key: 'seat', label: '座位框', vipList: 'seatsVip', actList: 'seatsAct', stateKey: 'seatId', kind: 'seat' },
        { key: 'entry', label: '进场动画', list: 'entries', stateKey: 'entryId', kind: 'tile' },
        { key: 'badge', label: '徽章', list: 'badges', stateKey: 'badgeId', kind: 'tile' },
        { key: 'theme', label: '主题', list: 'themes', stateKey: 'themeId', kind: 'tile' }
      ]
    }
  },
  computed: {
    catCfg() {
      return this.cats.find((c) => c.key === this.cat)
    },
    hasSub() {
      return !!this.catCfg.vipList
    },
    kind() {
      return this.catCfg.kind
    },
    currentItems() {
      if (this.hasSub) return dressCatalog[this.sub === 'vip' ? this.catCfg.vipList : this.catCfg.actList]
      return dressCatalog[this.catCfg.list]
    },
    equippedFrame() {
      return findDressItem(this.dressState.frameId)
    },
    equippedSeat() {
      return findDressItem(this.dressState.seatId)
    },
    equippedTile() {
      if (this.kind !== 'tile') return null
      return findDressItem(this.dressState[this.catCfg.stateKey])
    },
    previewName() {
      const item = this.cat === 'frame' ? this.equippedFrame : this.cat === 'seat' ? this.equippedSeat : this.equippedTile
      return item ? `${item.name} · ${item.tag}` : ''
    }
  },
  methods: {
    ringStyle(item) {
      const c = item ? item.colors : ['#e3e1ec', '#c9c6d8']
      return { background: `conic-gradient(from 45deg, ${c[0]}, ${c[1]}, ${c[0]}, ${c[1]}, ${c[0]})` }
    },
    tileStyle(item) {
      const c = item ? item.colors : ['#e3e1ec', '#c9c6d8']
      return { background: `linear-gradient(135deg, ${c[0]}, ${c[1]})` }
    },
    switchCat(key) {
      this.cat = key
      this.sub = 'vip'
    },
    isEquipped(item) {
      return this.dressState[this.catCfg.stateKey] === item.id
    },
    tapItem(item) {
      if (!item.owned) {
        let msg = '该装扮尚未解锁'
        if (item.tag.indexOf('VIP') === 0) msg = `需要达到 ${item.tag} 才能使用`
        else if (item.tag === '首充奖励') msg = '参与首充活动领取后可用'
        else if (item.tag === '活动获取') msg = '参与活动获取后可用'
        uni.showToast({ title: msg, icon: 'none' })
        return
      }
      this.dressState[this.catCfg.stateKey] = item.id
      uni.showToast({ title: '已装备', icon: 'success' })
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
  background: linear-gradient(180deg, #fdf3fb 0%, #eef3ff 100%);
}

.topbar {
  padding: calc(env(safe-area-inset-top, 0px) + 18rpx) 16rpx 6rpx;
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.85);
}

.back-btn {
  width: 60rpx;
  height: 60rpx;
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

.cat-scroll {
  flex: 1;
  white-space: nowrap;
}

.cat-row {
  display: inline-flex;
  gap: 8rpx;
  padding-right: 16rpx;
}

.cat-tab {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 10rpx 18rpx 8rpx;
  gap: 6rpx;
}

.cat-text {
  font-size: 29rpx;
  color: #6b7086;
  white-space: nowrap;
}

.cat-tab.on .cat-text {
  color: #232946;
  font-weight: 800;
}

.cat-bar {
  width: 40rpx;
  height: 6rpx;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #ff5c8a, #c86bff);
}

.body {
  flex: 1;
  min-height: 0;
}

/* ---------- 预览区 ---------- */
.preview {
  position: relative;
  padding: 54rpx 0 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.preview-spark {
  position: absolute;
  color: #ffb8dd;
  font-size: 30rpx;
}

.ps1 { left: 18%; top: 60rpx; }
.ps2 { right: 16%; top: 150rpx; font-size: 22rpx; color: #b8c8ff; }

.preview-frame {
  position: relative;
  width: 240rpx;
  height: 240rpx;
  border-radius: 50%;
  padding: 14rpx;
  box-sizing: border-box;
  box-shadow: 0 16rpx 36rpx rgba(140, 110, 220, 0.3);
}

.preview-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff9ecf, #b18cff);
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-emoji {
  font-size: 104rpx;
}

.preview-star {
  position: absolute;
  right: 6rpx;
  top: 22rpx;
  color: #fff;
  font-size: 30rpx;
  text-shadow: 0 0 10rpx rgba(255, 200, 60, 0.95);
}

.preview-seat {
  position: relative;
  width: 240rpx;
  height: 240rpx;
  border-radius: 64rpx;
  padding: 14rpx;
  box-sizing: border-box;
  box-shadow: 0 16rpx 36rpx rgba(140, 110, 220, 0.3);
}

.preview-seat-in {
  width: 100%;
  height: 100%;
  border-radius: 52rpx;
  background: linear-gradient(135deg, #8fd8f2, #4d9bff);
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-tile {
  width: 200rpx;
  height: 200rpx;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 16rpx 36rpx rgba(140, 110, 220, 0.3);
}

.preview-tile-emoji {
  font-size: 96rpx;
}

.preview-name {
  margin-top: 24rpx;
  font-size: 27rpx;
  color: #6b7086;
}

/* ---------- 白卡 ---------- */
.card {
  margin: 6rpx 24rpx 0;
  background: #fff;
  border-radius: 30rpx;
  box-shadow: 0 12rpx 30rpx rgba(130, 100, 210, 0.12);
  padding: 0 10rpx 18rpx;
  overflow: hidden;
}

.sub-tabs {
  display: flex;
  margin: 0 -10rpx;
}

.sub-tab {
  flex: 1;
  text-align: center;
  padding: 24rpx 0 20rpx;
  background: linear-gradient(180deg, #ffd7ea, #ffc2dd);
  border-radius: 0 0 0 26rpx;
}

.sub-tab:first-child {
  border-radius: 0 0 26rpx 0;
}

.sub-tab.on {
  background: #fff;
}

.sub-text {
  font-size: 29rpx;
  font-weight: 700;
  color: #c2547e;
}

.sub-tab.on .sub-text {
  color: #232946;
  font-weight: 900;
}

.grid {
  display: flex;
  flex-wrap: wrap;
  padding-top: 14rpx;
}

.cell {
  width: 33.33%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx 0 14rpx;
}

.cell-visual {
  position: relative;
  width: 148rpx;
  height: 148rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cell-ring {
  position: relative;
  width: 132rpx;
  height: 132rpx;
  border-radius: 50%;
  padding: 8rpx;
  box-sizing: border-box;
}

.cell-ring.seat {
  border-radius: 38rpx;
}

.cell-ring-in {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(135deg, #ffe9f4, #e6dcff);
  display: flex;
  align-items: center;
  justify-content: center;
}

.cell-ring.seat .cell-ring-in {
  border-radius: 30rpx;
}

.cell-ring-emoji {
  font-size: 52rpx;
}

.cell-ring-star {
  position: absolute;
  right: 2rpx;
  top: 10rpx;
  color: #fff;
  font-size: 20rpx;
  text-shadow: 0 0 8rpx rgba(255, 200, 60, 0.95);
}

.cell-tile {
  width: 120rpx;
  height: 120rpx;
  border-radius: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cell-tile-emoji {
  font-size: 56rpx;
}

.cell-lock {
  position: absolute;
  left: 2rpx;
  bottom: 6rpx;
  font-size: 26rpx;
}

.cell-using {
  position: absolute;
  top: -8rpx;
  left: 50%;
  transform: translateX(-50%);
  font-size: 20rpx;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(90deg, #ff5c8a, #ff6b9d);
  border-radius: 999rpx;
  padding: 3rpx 14rpx;
  white-space: nowrap;
  z-index: 2;
}

.cell-name {
  margin-top: 10rpx;
  font-size: 25rpx;
  color: #4a5070;
  white-space: nowrap;
}

.cell-tag {
  margin-top: 3rpx;
  font-size: 22rpx;
  color: #b0855b;
}

.page-end {
  height: 44rpx;
}
</style>
