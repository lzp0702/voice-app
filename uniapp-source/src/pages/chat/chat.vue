<template>
  <!-- 私聊页（照原版截图重做）：顶栏昵称+♀年龄胶囊+等级胶囊+在麦上状态行，右侧关注/进房/安全三图标；
       消息区预置照婉婉那组（时间/金色装扮气泡/居中语音/防诈骗卡）；
       底部两种模式：语音模式「按住 说话」大胶囊（按住录音浮层、上滑取消），
       文字模式输入框 + 表情面板（7/行）+ 图片消息；礼物面板照图这批萝卜礼物 -->
  <view class="page-bg chat">
    <!-- 顶栏 -->
    <view class="topbar">
      <view class="back-btn" @tap="goBack"><text class="back-text">‹</text></view>
      <view class="peer-main">
        <view class="peer-line1">
          <text class="peer-name">{{ peerName }}{{ meta.suffix || '' }}</text>
          <text class="ga-pill" :class="meta.gender === 'male' ? 'male' : 'female'">{{ meta.gender === 'male' ? '♂' : '♀' }}{{ meta.age }}</text>
          <text class="lv-pill">{{ meta.lvIcon }}{{ meta.lvNum }}</text>
        </view>
        <view v-if="meta.onMic" class="peer-line2">
          <view class="mic-wave"><view class="mw mw1" /><view class="mw mw2" /><view class="mw mw3" /><view class="mw mw4" /></view>
          <text class="onmic-text">在麦上</text>
        </view>
      </view>
      <view class="top-icons">
        <view class="top-ico" @tap="toggleFollow">
          <text class="top-ico-text">{{ followed ? '❤️' : '🤍' }}</text>
          <text class="top-ico-plus">+</text>
        </view>
        <view class="top-ico" @tap="goRoom"><text class="top-ico-text">🏠</text></view>
        <view class="top-ico" @tap="openSafety"><text class="top-ico-text">🛡️</text></view>
      </view>
    </view>

    <!-- 聊天记录 -->
    <scroll-view
      scroll-y
      class="chat-scroll"
      :show-scrollbar="false"
      :scroll-top="scrollTop"
      scroll-with-animation
    >
      <template v-for="(line, index) in lines" :key="index">
        <!-- 居中时间 -->
        <view v-if="line.type === 'time'" class="sys-time"><text class="sys-time-text">{{ line.text }}</text></view>
        <!-- 防诈骗系统卡 -->
        <view v-else-if="line.type === 'antifraud'" class="antifraud">
          <text class="antifraud-text">谨防诱导打赏和网络诈骗，注意隐私和财产安全；一切以投资、理财、炒币等赚钱理由，要求加微信或下载其他软件，涉嫌诈骗，请<text class="antifraud-link" @tap="openSafety">立即举报</text>！</text>
        </view>
        <!-- 居中语音（婉婉那条 00:03 就是这种） -->
        <view v-else-if="line.type === 'voice' && line.center" class="voice-center" @tap="playVoice(index)">
          <view class="mic-wave pink"><view class="mw mw1" /><view class="mw mw2" /><view class="mw mw3" /><view class="mw mw4" /></view>
          <text class="voice-center-text">{{ mmss(line.seconds) }}</text>
        </view>
        <!-- 普通消息行 -->
        <view v-else class="bubble-row" :class="line.from === 'me' ? 'mine' : 'theirs'">
          <view v-if="line.from !== 'me'" class="avatar avatar-sm" :style="avatarStyle(peerHue)">
            <text class="avatar-emoji-sm">{{ peerEmoji }}</text>
          </view>
          <view
            v-if="line.type === 'voice'"
            class="bubble voice-bubble"
            :class="line.from === 'me' ? 'bubble-me' : 'bubble-them'"
            @tap="playVoice(index)"
          >
            <text class="voice-icon">{{ playingIndex === index ? '🔊' : '🔈' }}</text>
            <view class="voice-bars">
              <view v-for="n in 5" :key="n" class="voice-bar" :class="{ playing: playingIndex === index }" :style="{ animationDelay: n * 0.12 + 's' }" />
            </view>
            <text class="voice-sec">{{ line.seconds }}″</text>
          </view>
          <view v-else-if="line.type === 'gift'" class="gift-card">
            <text class="gift-card-emoji">{{ line.giftEmoji }}</text>
            <view class="gift-card-main">
              <text class="gift-card-title">{{ line.from === 'me' ? '我送出' : 'TA送出' }} {{ line.giftName }} ×{{ line.count }}</text>
              <text class="gift-card-sub">价值 🥕{{ line.price * line.count }} · 已送出</text>
            </view>
            <text class="gift-card-tag">礼物</text>
          </view>
          <view v-else-if="line.type === 'image'" class="img-msg" :class="line.from === 'me' ? 'img-me' : ''">
            <text class="img-emoji">🌄</text>
            <text class="img-label">图片</text>
          </view>
          <view v-else class="bubble" :class="[line.from === 'me' ? 'bubble-me' : 'bubble-them', line.type === 'dress' ? 'bubble-dress' : '']">
            <text class="bubble-text">{{ line.text }}</text>
          </view>
          <view v-if="line.from === 'me'" class="avatar avatar-sm avatar-me">
            <text class="avatar-emoji-sm">{{ me.emoji }}</text>
          </view>
        </view>
      </template>
      <view class="chat-bottom-pad" />
    </scroll-view>

    <!-- 录音浮层：按住时出现在屏幕中央 -->
    <view v-if="recording" class="rec-overlay">
      <view class="rec-card" :class="{ cancel: cancelArmed }">
        <text v-if="cancelArmed" class="rec-big-ico">↩️</text>
        <view v-else class="rec-mic"><text class="rec-mic-ico">🎙️</text></view>
        <text class="rec-time">{{ mmss(recSeconds) }}</text>
        <text class="rec-tip">{{ cancelArmed ? '松开手指，取消录音' : '松开发送，上滑取消' }}</text>
      </view>
    </view>

    <!-- 表情面板 -->
    <view v-if="showEmoji" class="emoji-panel">
      <view class="emoji-grid">
        <text v-for="(e, i) in chatEmojis" :key="i" class="emoji-cell" @tap="insertEmoji(e)">{{ e }}</text>
      </view>
      <view class="emoji-foot">
        <view class="emoji-del" @tap="deleteDraftChar"><text class="emoji-del-text">⌫</text></view>
        <view class="emoji-send" @tap="send"><text class="emoji-send-text">发送</text></view>
      </view>
    </view>

    <!-- 底部栏：语音模式 -->
    <view v-if="mode === 'voice'" class="input-bar">
      <view class="bar-icon" @tap="openGifts"><text class="bar-icon-text">🎁</text></view>
      <view
        class="press-btn"
        :class="{ pressing: recording }"
        @touchstart="pressStart"
        @touchmove="pressMove"
        @touchend="pressEnd"
        @touchcancel="pressEnd"
        @mousedown="pressStart"
        @mousemove="pressMove"
        @mouseup="pressEnd"
      >
        <text class="press-text">{{ recording ? (cancelArmed ? '松开 取消发送' : '松开 发送') : '按住 说话' }}</text>
      </view>
      <view class="bar-icon" @tap="switchMode('text')"><text class="bar-icon-text">⌨️</text></view>
    </view>

    <!-- 底部栏：文字模式 -->
    <view v-else class="input-bar">
      <view class="bar-icon" @tap="openGifts"><text class="bar-icon-text">🎁</text></view>
      <input
        class="input"
        v-model="draft"
        placeholder="请输入新消息"
        confirm-type="send"
        @confirm="send"
        @focus="showEmoji = false"
      />
      <view class="bar-icon" @tap="toggleEmoji"><text class="bar-icon-text">😊</text></view>
      <view class="bar-icon" @tap="sendImage"><text class="bar-icon-text">🖼️</text></view>
      <view class="bar-icon" @tap="switchMode('voice')">
        <view class="mic-wave dark"><view class="mw mw1" /><view class="mw mw2" /><view class="mw mw3" /><view class="mw mw4" /></view>
      </view>
    </view>

    <!-- 礼物面板（照图）：普通分类、4 个一行、萝卜价、底部余额 + 数量 + 送出 -->
    <view v-if="showGifts" class="gift-mask" @tap="showGifts = false">
      <view class="gift-panel" @tap.stop>
        <view class="gift-head">
          <text class="gift-cat">普通</text>
          <text class="gift-close" @tap="showGifts = false">✕</text>
        </view>
        <view class="gift-grid">
          <view
            v-for="g in chatGifts"
            :key="g.name"
            class="gift-cell"
            :class="{ selected: selectedGift && selectedGift.name === g.name }"
            @tap="selectedGift = g"
          >
            <text class="gift-emoji">{{ g.emoji }}</text>
            <text class="gift-name">{{ g.name }}</text>
            <text class="gift-price">🥕{{ g.price }}</text>
          </view>
        </view>
        <view class="gift-foot">
          <view class="gift-balance" @tap="goWallet">
            <text class="gift-balance-text">🥕{{ balanceText }} ›</text>
          </view>
          <view class="gift-qty" @tap="chooseQty"><text class="gift-qty-text">{{ qty }}个 ▲</text></view>
          <view class="gift-send" @tap="sendGift"><text class="gift-send-text">送出</text></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import {
  messages,
  chatSeeds,
  replyPool,
  recommendUsers,
  me,
  wallet,
  peerMeta,
  chatGifts,
  chatEmojis,
  syncTabBadge
} from '../../data/users.js'

export default {
  data() {
    return {
      me,
      wallet,
      chatGifts,
      chatEmojis,
      peerName: '',
      peerEmoji: '⭐',
      peerHue: 200,
      meta: { gender: 'female', age: 22, lvIcon: '👑', lvNum: 1, onMic: false, suffix: '' },
      followed: false,
      lines: [],
      draft: '',
      mode: 'voice',
      showEmoji: false,
      showGifts: false,
      selectedGift: null,
      qty: 1,
      scrollTop: 0,
      replyTimer: null,
      playingIndex: -1,
      voiceTimer: null,
      // 录音状态机
      recording: false,
      cancelArmed: false,
      recSeconds: 0,
      recTimer: null,
      pressStartY: 0,
      pressUsingMouse: false
    }
  },
  computed: {
    peerUser() {
      return recommendUsers.find((u) => u.nickname === this.peerName) || null
    },
    balanceText() {
      const b = this.wallet.balance
      return Number.isInteger(b) ? String(b) : b.toFixed(2)
    }
  },
  onLoad(options) {
    this.peerName = options && options.name ? decodeURIComponent(options.name) : '对方'
    const user = this.peerUser
    const entry = messages.find((m) => m.nickname === this.peerName)
    if (user) {
      this.peerEmoji = user.emoji
      this.peerHue = user.hue
    } else if (entry) {
      this.peerEmoji = entry.emoji
      this.peerHue = entry.hue
    }
    // 顶栏资料：peerMeta 优先，没有的按推荐/会话数据拼
    const pm = peerMeta[this.peerName]
    if (pm) {
      this.meta = { suffix: '', ...pm }
    } else if (user) {
      this.meta = {
        gender: user.gender,
        age: user.age,
        lvIcon: entry && entry.lv ? entry.lv.icon : '👑',
        lvNum: entry && entry.lv ? entry.lv.num : 30,
        onMic: false,
        suffix: ''
      }
    } else if (entry && entry.lv) {
      this.meta = { gender: 'female', age: 22, lvIcon: entry.lv.icon, lvNum: entry.lv.num, onMic: false, suffix: '' }
    }
    if (this.peerName === '婉婉') this.meta.suffix = '🍧'
    this.selectedGift = this.chatGifts[0]
    const seed = chatSeeds[this.peerName]
    this.lines = seed
      ? seed.map((l) => ({ ...l }))
      : [{ from: 'them', text: `哈喽，我是${this.peerName}，找我聊天吗？` }]
    this.markRead()
    this.scrollToBottom()
  },
  onUnload() {
    if (this.replyTimer) clearTimeout(this.replyTimer)
    if (this.voiceTimer) clearTimeout(this.voiceTimer)
    if (this.recTimer) clearInterval(this.recTimer)
  },
  methods: {
    avatarStyle(hue) {
      return {
        background: `linear-gradient(135deg, hsl(${hue}, 85%, 78%), hsl(${(hue + 40) % 360}, 85%, 62%))`
      }
    },
    mmss(sec) {
      const s = Math.max(0, Math.floor(sec || 0))
      return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
    },
    markRead() {
      const entry = messages.find((m) => m.nickname === this.peerName)
      if (entry && entry.unread) {
        entry.unread = 0
        syncTabBadge()
      }
    },
    syncListPreview(text) {
      let entry = messages.find((m) => m.nickname === this.peerName)
      if (!entry) {
        const user = this.peerUser
        entry = {
          id: Math.max(...messages.map((m) => m.id)) + 1,
          nickname: this.peerName,
          last: '',
          time: '刚刚',
          unread: 0,
          emoji: user ? user.emoji : '⭐',
          hue: user ? user.hue : 200,
          days: 0
        }
        messages.unshift(entry)
      }
      entry.last = text
      entry.time = '刚刚'
      entry.days = 0
    },
    scrollToBottom() {
      this.$nextTick(() => {
        this.scrollTop = 999999
      })
    },
    peerReply(delay = 900) {
      if (this.replyTimer) clearTimeout(this.replyTimer)
      this.replyTimer = setTimeout(() => {
        const pool = replyPool[this.peerName] || replyPool.default
        const reply = pool[Math.floor(Math.random() * pool.length)]
        this.lines.push({ from: 'them', text: reply })
        this.syncListPreview(reply)
        this.scrollToBottom()
      }, delay)
    },
    toggleFollow() {
      this.followed = !this.followed
      uni.showToast({ title: this.followed ? `已关注 ${this.peerName}` : '已取消关注', icon: 'none' })
    },
    openSafety() {
      uni.showActionSheet({
        itemList: ['举报', '拉黑', '消息免打扰'],
        success: (res) => {
          if (res.tapIndex === 0) {
            uni.showActionSheet({
              itemList: ['诈骗诱导', '色情低俗', '骚扰谩骂', '其他'],
              success: () => uni.showToast({ title: '举报已提交，我们会尽快核实', icon: 'none' })
            })
          } else if (res.tapIndex === 1) {
            uni.showModal({
              title: '拉黑',
              content: `拉黑后将不再收到 ${this.peerName} 的消息`,
              success: (r) => {
                if (r.confirm) uni.showToast({ title: '已拉黑', icon: 'none' })
              }
            })
          } else {
            uni.showToast({ title: '已开启消息免打扰', icon: 'none' })
          }
        }
      })
    },
    switchMode(m) {
      this.mode = m
      if (m === 'voice') this.showEmoji = false
    },
    send() {
      const text = this.draft.trim()
      if (!text) return
      this.lines.push({ from: 'me', text })
      this.draft = ''
      this.showEmoji = false
      this.syncListPreview(text)
      this.scrollToBottom()
      this.peerReply(900)
    },
    toggleEmoji() {
      this.showEmoji = !this.showEmoji
      this.scrollToBottom()
    },
    insertEmoji(e) {
      this.draft += e
    },
    deleteDraftChar() {
      // 按字符删（emoji 是代理对，用 Array.from 按码点切）
      const chars = Array.from(this.draft)
      chars.pop()
      this.draft = chars.join('')
    },
    sendImage() {
      this.lines.push({ from: 'me', type: 'image', text: '[图片]' })
      this.syncListPreview('[图片]')
      this.scrollToBottom()
      this.peerReply(1100)
    },
    playVoice(index) {
      this.playingIndex = index
      if (this.voiceTimer) clearTimeout(this.voiceTimer)
      const line = this.lines[index]
      const ms = Math.min((line && line.seconds ? line.seconds : 3) * 300, 3000)
      this.voiceTimer = setTimeout(() => {
        this.playingIndex = -1
      }, ms)
    },
    /* ---------- 按住录音状态机 ---------- */
    pressPointY(e) {
      if (e && e.touches && e.touches[0]) return e.touches[0].clientY
      if (e && e.changedTouches && e.changedTouches[0]) return e.changedTouches[0].clientY
      if (e && typeof e.clientY === 'number') return e.clientY
      return 0
    },
    pressStart(e) {
      if (this.recording) return
      const isMouse = !!(e && e.type && e.type.indexOf('mouse') === 0)
      // 真机 touch 后浏览器会补发模拟 mouse 事件，600ms 内的 mouse 按下直接忽略
      if (isMouse && this._lastTouchStart && Date.now() - this._lastTouchStart < 600) return
      if (!isMouse) this._lastTouchStart = Date.now()
      this.recording = true
      this.cancelArmed = false
      this.recSeconds = 0
      this.pressStartY = this.pressPointY(e)
      const startedAt = Date.now()
      if (this.recTimer) clearInterval(this.recTimer)
      this.recTimer = setInterval(() => {
        this.recSeconds = Math.floor((Date.now() - startedAt) / 1000)
      }, 200)
    },
    pressMove(e) {
      if (!this.recording) return
      const y = this.pressPointY(e)
      if (!y || !this.pressStartY) return
      // 上滑超过 60px 进入取消态，滑回来恢复
      this.cancelArmed = this.pressStartY - y > 60
    },
    pressEnd() {
      if (!this.recording) return
      this.recording = false
      if (this.recTimer) clearInterval(this.recTimer)
      const seconds = Math.max(1, this.recSeconds)
      if (this.cancelArmed) {
        this.cancelArmed = false
        uni.showToast({ title: '已取消录音', icon: 'none' })
        return
      }
      this.lines.push({ from: 'me', type: 'voice', seconds, text: `[语音消息] ${seconds}秒` })
      this.syncListPreview(`[语音消息] ${seconds}秒`)
      this.scrollToBottom()
      this.peerReply(1100)
    },
    /* ---------- 礼物面板 ---------- */
    openGifts() {
      this.showEmoji = false
      this.showGifts = true
    },
    chooseQty() {
      uni.showActionSheet({
        itemList: ['1个', '10个', '99个'],
        success: (res) => {
          this.qty = [1, 10, 99][res.tapIndex] || 1
        }
      })
    },
    goWallet() {
      this.showGifts = false
      uni.navigateTo({ url: '/pages/detail/detail?type=wallet' })
    },
    sendGift() {
      const g = this.selectedGift
      if (!g) return
      const total = g.price * this.qty
      if (this.wallet.balance < total) {
        uni.showModal({
          title: '余额不足',
          content: `送「${g.name}」×${this.qty} 需要 🥕${total}，你的萝卜余额是 ${this.balanceText}。`,
          cancelText: '取消',
          confirmText: '去钱包',
          success: (r) => {
            if (r.confirm) this.goWallet()
          }
        })
        return
      }
      this.wallet.balance = Math.round((this.wallet.balance - total) * 100) / 100
      this.wallet.bills.unshift({
        id: Date.now(),
        title: `送给「${this.peerName}」· ${g.name} ×${this.qty}`,
        amount: -total,
        time: '刚刚'
      })
      this.lines.push({
        from: 'me',
        type: 'gift',
        giftName: g.name,
        giftEmoji: g.emoji,
        count: this.qty,
        price: g.price,
        text: `[礼物] ${g.name} ×${this.qty}`
      })
      this.showGifts = false
      this.syncListPreview(`[礼物] ${g.name}`)
      this.scrollToBottom()
      this.peerReply(1000)
    },
    goRoom() {
      const id = this.peerUser ? 100 + this.peerUser.id : 110
      uni.navigateTo({
        url: `/pages/room/room?id=${id}&name=${encodeURIComponent(this.peerName)}`
      })
    },
    goBack() {
      uni.navigateBack({ delta: 1 })
    }
  }
}
</script>

<style lang="scss" scoped>
.chat {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

/* ---------- 顶栏 ---------- */
.topbar {
  display: flex;
  align-items: flex-start;
  padding: calc(env(safe-area-inset-top, 0px) + 20rpx) 24rpx 14rpx;
  gap: 14rpx;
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
  font-size: 50rpx;
  color: #232946;
  line-height: 1;
}

.peer-main {
  flex: 1;
  min-width: 0;
}

.peer-line1 {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.peer-name {
  font-size: 35rpx;
  font-weight: 800;
  color: #232946;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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

.lv-pill {
  font-size: 21rpx;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(90deg, #8a5cf6, #4d7bff);
  border-radius: 999rpx;
  padding: 3rpx 14rpx;
  flex-shrink: 0;
}

.peer-line2 {
  margin-top: 6rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.onmic-text {
  font-size: 23rpx;
  color: #ff5c8a;
  font-weight: 600;
}

/* 声浪小图标（粉/深两色） */
.mic-wave {
  display: flex;
  align-items: center;
  gap: 3rpx;
  height: 26rpx;
}

.mic-wave .mw {
  width: 4rpx;
  border-radius: 999rpx;
  background: #ff5c8a;
}

.mic-wave.dark .mw {
  background: #4a5070;
}

.mw1 { height: 10rpx; }
.mw2 { height: 20rpx; }
.mw3 { height: 14rpx; }
.mw4 { height: 24rpx; }

.top-icons {
  display: flex;
  align-items: center;
  gap: 6rpx;
  flex-shrink: 0;
}

.top-ico {
  position: relative;
  width: 62rpx;
  height: 62rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.top-ico-text {
  font-size: 36rpx;
  line-height: 1;
}

.top-ico-plus {
  position: absolute;
  right: 2rpx;
  bottom: 6rpx;
  font-size: 24rpx;
  font-weight: 900;
  color: #ff5c8a;
  line-height: 1;
}

/* ---------- 消息区 ---------- */
.chat-scroll {
  flex: 1;
  min-height: 0;
  padding: 10rpx 24rpx 0;
  box-sizing: border-box;
}

.sys-time {
  text-align: center;
  margin: 10rpx 0 26rpx;
}

.sys-time-text {
  font-size: 24rpx;
  color: #9a9db0;
}

.antifraud {
  margin: 6rpx 30rpx 30rpx;
  background: rgba(255, 255, 255, 0.75);
  border-radius: 20rpx;
  padding: 22rpx 26rpx;
}

.antifraud-text {
  font-size: 25rpx;
  line-height: 1.6;
  color: #8a8fa3;
}

.antifraud-link {
  color: #ff5c8a;
  font-weight: 700;
}

.voice-center {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  margin-bottom: 30rpx;
}

.voice-center-text {
  font-size: 30rpx;
  font-weight: 700;
  color: #232946;
}

.bubble-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 26rpx;
}

.bubble-row.mine {
  justify-content: flex-end;
}

.avatar {
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-me {
  background: linear-gradient(135deg, #ffd3e8, #ff6b9d);
}

.avatar-emoji-sm {
  font-size: 34rpx;
}

.bubble {
  max-width: 62%;
  border-radius: 26rpx;
  padding: 18rpx 24rpx;
  margin: 0 16rpx;
}

.bubble-them {
  background: rgba(255, 255, 255, 0.92);
  border-top-left-radius: 8rpx;
}

.bubble-me {
  background: linear-gradient(90deg, #ff5c8a, #ff6b9d);
  border-top-right-radius: 8rpx;
}

/* 金色花边装扮气泡：浅金底 + 双层花纹感边框（CSS 近似原图的装扮气泡） */
.bubble-dress {
  background: linear-gradient(135deg, #fff6d8, #ffeec0);
  border: 3rpx solid #f2c14e;
  outline: 2rpx dashed rgba(242, 193, 78, 0.55);
  outline-offset: 5rpx;
  border-top-left-radius: 8rpx;
  box-shadow: 0 6rpx 18rpx rgba(242, 193, 78, 0.35);
}

.bubble-dress .bubble-text {
  color: #7a5a12;
  font-weight: 600;
}

.bubble-text {
  font-size: 28rpx;
  line-height: 1.5;
  color: #22263a;
  word-break: break-all;
}

.bubble-me .bubble-text {
  color: #fff;
}

.chat-bottom-pad {
  height: 10rpx;
}

/* 语音气泡 */
.voice-bubble {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 190rpx;
}

.voice-icon {
  font-size: 30rpx;
  line-height: 1;
}

.voice-bars {
  display: flex;
  align-items: center;
  gap: 5rpx;
  height: 36rpx;
}

.voice-bar {
  width: 6rpx;
  height: 22rpx;
  border-radius: 999rpx;
  background: #ff5c8a;
}

.bubble-me .voice-bar {
  background: #fff;
}

.voice-bar:nth-child(2) { height: 32rpx; }
.voice-bar:nth-child(3) { height: 16rpx; }
.voice-bar:nth-child(4) { height: 28rpx; }
.voice-bar:nth-child(5) { height: 20rpx; }

.voice-bar.playing {
  animation: voice-wave 0.7s ease-in-out infinite alternate;
}

@keyframes voice-wave {
  from { transform: scaleY(0.4); }
  to { transform: scaleY(1.15); }
}

.voice-sec {
  font-size: 25rpx;
  color: #6b7086;
}

.bubble-me .voice-sec {
  color: #fff;
}

/* 礼物卡片 */
.gift-card {
  flex: 1;
  max-width: 68%;
  margin: 0 16rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
  background: linear-gradient(120deg, #ff9a5c, #ff5c8a);
  border-radius: 26rpx;
  padding: 20rpx 24rpx;
  box-shadow: 0 8rpx 22rpx rgba(255, 110, 120, 0.35);
}

.gift-card-emoji {
  font-size: 56rpx;
}

.gift-card-main {
  flex: 1;
  min-width: 0;
}

.gift-card-title {
  display: block;
  font-size: 28rpx;
  font-weight: 800;
  color: #fff;
}

.gift-card-sub {
  display: block;
  margin-top: 4rpx;
  font-size: 21rpx;
  color: rgba(255, 255, 255, 0.85);
}

.gift-card-tag {
  flex-shrink: 0;
  font-size: 20rpx;
  font-weight: 700;
  color: #ff5c8a;
  background: #fff;
  border-radius: 999rpx;
  padding: 4rpx 14rpx;
}

/* 图片消息：渐变占位图 */
.img-msg {
  width: 300rpx;
  height: 300rpx;
  margin: 0 16rpx;
  border-radius: 24rpx;
  background: linear-gradient(150deg, #a8e063, #56ab2f 55%, #2f80ed);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
}

.img-emoji {
  font-size: 72rpx;
}

.img-label {
  font-size: 23rpx;
  color: rgba(255, 255, 255, 0.9);
}

/* ---------- 录音浮层 ---------- */
.rec-overlay {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 90;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.rec-card {
  width: 380rpx;
  background: rgba(255, 255, 255, 0.97);
  border-radius: 32rpx;
  box-shadow: 0 24rpx 60rpx rgba(35, 41, 70, 0.3);
  padding: 44rpx 30rpx 38rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.rec-mic {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff8fb8, #ff5c8a);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12rpx 30rpx rgba(255, 92, 138, 0.45);
}

.rec-mic-ico {
  font-size: 54rpx;
}

.rec-big-ico {
  font-size: 84rpx;
  line-height: 120rpx;
}

.rec-time {
  margin-top: 24rpx;
  font-size: 40rpx;
  font-weight: 800;
  color: #232946;
}

.rec-tip {
  margin-top: 10rpx;
  font-size: 25rpx;
  color: #8a8fa3;
}

.rec-card.cancel .rec-tip {
  color: #ff5c8a;
  font-weight: 700;
}

/* ---------- 表情面板 ---------- */
.emoji-panel {
  background: rgba(255, 255, 255, 0.96);
  padding: 20rpx 18rpx calc(env(safe-area-inset-bottom, 0px) + 18rpx);
  border-top: 1rpx solid rgba(160, 165, 190, 0.15);
}

.emoji-grid {
  display: flex;
  flex-wrap: wrap;
}

.emoji-cell {
  width: 14.28%;
  text-align: center;
  font-size: 52rpx;
  padding: 14rpx 0;
  line-height: 1.2;
}

.emoji-foot {
  margin-top: 10rpx;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 18rpx;
}

.emoji-del {
  width: 96rpx;
  height: 68rpx;
  border-radius: 16rpx;
  background: #f1f0f6;
  display: flex;
  align-items: center;
  justify-content: center;
}

.emoji-del-text {
  font-size: 34rpx;
  color: #4a5070;
}

.emoji-send {
  height: 68rpx;
  padding: 0 44rpx;
  border-radius: 16rpx;
  background: linear-gradient(90deg, #ff5c8a, #ff6b9d);
  display: flex;
  align-items: center;
  justify-content: center;
}

.emoji-send-text {
  font-size: 28rpx;
  font-weight: 700;
  color: #fff;
}

/* ---------- 底部栏 ---------- */
.input-bar {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 24rpx calc(env(safe-area-inset-bottom, 0px) + 16rpx);
  background: rgba(255, 255, 255, 0.65);
}

.bar-icon {
  flex-shrink: 0;
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bar-icon-text {
  font-size: 36rpx;
  line-height: 1;
}

.press-btn {
  flex: 1;
  height: 84rpx;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #ff5c8a, #ff7eb0);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 26rpx rgba(255, 92, 138, 0.4);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

.press-btn.pressing {
  background: linear-gradient(90deg, #e04a77, #ff5c8a);
  transform: scale(0.99);
}

.press-text {
  font-size: 31rpx;
  font-weight: 800;
  color: #fff;
  letter-spacing: 2rpx;
}

.input {
  flex: 1;
  height: 76rpx;
  background: #fff;
  border-radius: 999rpx;
  padding: 0 30rpx;
  font-size: 28rpx;
  color: #22263a;
}

/* ---------- 礼物面板 ---------- */
.gift-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(35, 41, 70, 0.45);
  z-index: 60;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.gift-panel {
  background: #fff;
  border-radius: 36rpx 36rpx 0 0;
  padding: 26rpx 28rpx calc(env(safe-area-inset-bottom, 0px) + 30rpx);
}

.gift-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.gift-cat {
  font-size: 30rpx;
  font-weight: 800;
  color: #ff5c8a;
}

.gift-close {
  font-size: 28rpx;
  color: #9a9db0;
  padding: 6rpx 10rpx;
}

.gift-grid {
  display: flex;
  flex-wrap: wrap;
  margin-top: 10rpx;
}

.gift-cell {
  width: 25%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx 0 16rpx;
  border: 3rpx solid transparent;
  border-radius: 20rpx;
}

.gift-cell.selected {
  border-color: #ff5c8a;
  background: #fff5f8;
}

.gift-emoji {
  font-size: 56rpx;
}

.gift-name {
  margin-top: 8rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #22263a;
  white-space: nowrap;
}

.gift-price {
  margin-top: 2rpx;
  font-size: 22rpx;
  color: #9a9db0;
}

.gift-foot {
  margin-top: 18rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.gift-balance {
  background: #fff4e0;
  border-radius: 999rpx;
  padding: 14rpx 24rpx;
}

.gift-balance-text {
  font-size: 27rpx;
  font-weight: 700;
  color: #b97a1e;
}

.gift-qty {
  margin-left: auto;
  background: #f1f0f6;
  border-radius: 999rpx;
  padding: 14rpx 24rpx;
}

.gift-qty-text {
  font-size: 27rpx;
  color: #4a5070;
}

.gift-send {
  background: linear-gradient(90deg, #ff5c8a, #ff6b9d);
  border-radius: 999rpx;
  padding: 14rpx 46rpx;
}

.gift-send-text {
  font-size: 28rpx;
  font-weight: 800;
  color: #fff;
}
</style>
