<template>
  <div class="memory-page">
    <div class="memory-header">
      <h2>📖 纪念册导出</h2>
      <p>选择你想珍藏的回忆，生成专属的时光纪念册</p>
    </div>

    <div v-if="!hasAnyContent" class="empty-state">
      <div class="icon">📭</div>
      <h3>还没有可导出的内容</h3>
      <p>先去上传短信、浏览情书墙或参与匿名猜测，积累回忆后再来制作纪念册吧</p>
      <router-link to="/" class="btn btn-primary">去上传</router-link>
    </div>

    <div v-else class="memory-layout">
      <div class="config-panel">
        <div class="config-section card">
          <h3>📔 纪念册设置</h3>
          
          <div class="form-group">
            <label>标题</label>
            <input 
              type="text" 
              v-model="store.memoryAlbum.title" 
              placeholder="给纪念册起个名字"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label>副标题</label>
            <input 
              type="text" 
              v-model="store.memoryAlbum.subtitle" 
              placeholder="写一句想说的话"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label>主题风格</label>
            <div class="theme-options">
              <button 
                v-for="t in themes" 
                :key="t.value"
                class="theme-btn"
                :class="{ active: store.memoryAlbum.theme === t.value }"
                @click="store.memoryAlbum.theme = t.value"
              >
                <span class="theme-preview" :class="'theme-' + t.value"></span>
                {{ t.label }}
              </button>
            </div>
          </div>
        </div>

        <div class="config-section card">
          <h3>✅ 选择内容</h3>

          <div class="content-toggle" v-if="store.loveLetters.length > 0">
            <label class="toggle-label">
              <input type="checkbox" v-model="store.memoryAlbum.includeConversations" />
              <span class="toggle-icon">💬</span>
              <span>动人对话</span>
              <span class="count-badge">{{ store.loveLetters.length }} 段</span>
            </label>
            <div v-if="store.memoryAlbum.includeConversations" class="sub-select">
              <div class="sub-select-actions">
                <button class="link-btn" @click="store.selectAllConversations()">全选</button>
                <button class="link-btn" @click="store.deselectAllConversations()">取消全选</button>
              </div>
              <div 
                v-for="letter in store.loveLetters" 
                :key="letter.conversation.id"
                class="sub-select-item"
                :class="{ selected: store.memoryAlbum.selectedConversationIds.includes(letter.conversation.id) }"
                @click="store.toggleMemoryConversation(letter.conversation.id)"
              >
                <span class="check-icon">{{ store.memoryAlbum.selectedConversationIds.includes(letter.conversation.id) ? '☑️' : '⬜' }}</span>
                <span class="item-name">{{ letter.conversation.name }}</span>
                <span class="item-score">指数 {{ letter.loveScore }}</span>
              </div>
            </div>
          </div>

          <div class="content-toggle" v-if="store.loveLetters.length > 0">
            <label class="toggle-label">
              <input type="checkbox" v-model="store.memoryAlbum.includeWall" />
              <span class="toggle-icon">🎨</span>
              <span>情书墙精选</span>
              <span class="count-badge">{{ wallHighlights.length }} 条</span>
            </label>
          </div>

          <div class="content-toggle" v-if="allGuessPosts.length > 0">
            <label class="toggle-label">
              <input type="checkbox" v-model="store.memoryAlbum.includeGuesses" />
              <span class="toggle-icon">🤔</span>
              <span>匿名猜测</span>
              <span class="count-badge">{{ allGuessPosts.length }} 条</span>
            </label>
            <div v-if="store.memoryAlbum.includeGuesses" class="sub-select">
              <div class="sub-select-actions">
                <button class="link-btn" @click="store.selectAllPosts()">全选</button>
                <button class="link-btn" @click="store.deselectAllPosts()">取消全选</button>
              </div>
              <div 
                v-for="post in allGuessPosts" 
                :key="post.id"
                class="sub-select-item"
                :class="{ selected: store.memoryAlbum.selectedPostIds.includes(post.id) }"
                @click="store.toggleMemoryPost(post.id)"
              >
                <span class="check-icon">{{ store.memoryAlbum.selectedPostIds.includes(post.id) ? '☑️' : '⬜' }}</span>
                <span class="item-name">{{ post.message.slice(0, 20) }}{{ post.message.length > 20 ? '...' : '' }}</span>
                <span class="item-score">💭 {{ post.guesses.length }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="config-actions">
          <button class="btn btn-primary btn-lg" @click="generatePreview">
            👁️ 预览纪念册
          </button>
          <button class="btn btn-secondary btn-lg" @click="exportAlbum" v-if="showPreview">
            📥 导出 / 打印
          </button>
        </div>
      </div>

      <div class="preview-panel" v-if="showPreview">
        <div class="preview-header">
          <h3>📱 纪念册预览</h3>
          <button class="btn btn-secondary btn-sm" @click="showPreview = false">关闭预览</button>
        </div>
        
        <div class="album-container" ref="albumRef" :class="'theme-' + store.memoryAlbum.theme">
          <div class="album-cover">
            <div class="cover-decoration">
              <div class="cover-heart">💕</div>
            </div>
            <h1 class="cover-title">{{ store.memoryAlbum.title }}</h1>
            <p class="cover-subtitle">{{ store.memoryAlbum.subtitle }}</p>
            <p class="cover-date">{{ coverDate }}</p>
          </div>

          <div class="album-content">
            <section v-if="store.memoryAlbum.includeConversations && selectedLetters.length > 0" class="album-section">
              <div class="section-divider">
                <span class="divider-icon">💬</span>
                <h2>动人对话</h2>
              </div>
              
              <div v-for="letter in selectedLetters" :key="letter.conversation.id" class="album-conversation">
                <div class="conv-info">
                  <h3>{{ letter.conversation.name }}</h3>
                  <div class="conv-tags">
                    <span v-for="tag in letter.tags.slice(0, 4)" :key="tag" class="album-tag">{{ tag }}</span>
                  </div>
                  <div class="conv-score">情书指数 {{ letter.loveScore }}</div>
                </div>
                
                <div class="album-messages">
                  <div 
                    v-for="msg in letter.highlightedMessages" 
                    :key="msg.id"
                    class="album-msg"
                    :class="{ sent: msg.isSent, received: msg.isReceived }"
                  >
                    <div class="msg-avatar">{{ msg.isSent ? '👤' : '💑' }}</div>
                    <div class="msg-body">
                      <div class="msg-text">{{ msg.body }}</div>
                      <div class="msg-time">{{ formatDate(msg.date) }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section v-if="store.memoryAlbum.includeWall && wallHighlights.length > 0" class="album-section">
              <div class="section-divider">
                <span class="divider-icon">🎨</span>
                <h2>情书墙精选</h2>
              </div>
              
              <div class="wall-grid">
                <div 
                  v-for="item in wallHighlights" 
                  :key="item.id"
                  class="wall-card"
                >
                  <div class="wall-card-quote">"</div>
                  <div class="wall-card-body">{{ item.body }}</div>
                  <div class="wall-card-meta">
                    <span>{{ item.isSent ? '📤 发送' : '📥 接收' }}</span>
                    <span>{{ formatDate(item.date) }}</span>
                  </div>
                  <div class="wall-card-tags" v-if="item.highlights && item.highlights.length > 0">
                    <span v-for="hl in item.highlights.slice(0, 3)" :key="hl.type" class="album-tag">{{ hl.text }}</span>
                  </div>
                </div>
              </div>
            </section>

            <section v-if="store.memoryAlbum.includeGuesses && selectedPosts.length > 0" class="album-section">
              <div class="section-divider">
                <span class="divider-icon">🤔</span>
                <h2>匿名猜测</h2>
              </div>

              <div class="guess-cards">
                <div v-for="post in selectedPosts" :key="post.id" class="guess-card">
                  <div class="guess-message">"{{ post.message }}"</div>
                  <div class="guess-meta">
                    <span>{{ post.isSent ? '📤' : '📥' }}</span>
                    <span>{{ formatDate(post.date) }}</span>
                  </div>
                  
                  <div class="guess-list" v-if="post.guesses.length > 0">
                    <h4>💭 精彩猜测</h4>
                    <div v-for="guess in post.guesses.slice(0, 3)" :key="guess.id" class="guess-item-album">
                      <span class="guess-emoji">{{ getAvatarEmoji(guess.id) }}</span>
                      <span class="guess-text-album">{{ guess.text }}</span>
                      <span class="guess-likes">👍 {{ guess.likes }}</span>
                    </div>
                  </div>
                  
                  <div class="guess-answer" v-if="post.context">
                    <div class="answer-label">🎉 揭晓</div>
                    <div class="answer-content" v-if="post.context.prev">
                      <span class="answer-direction">👆</span> {{ post.context.prev }}
                    </div>
                    <div class="answer-content" v-if="post.context.next">
                      <span class="answer-direction">👇</span> {{ post.context.next }}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div class="album-footer">
            <div class="footer-decoration">✉️</div>
            <p>每一条旧短信，都是时光里的情书</p>
            <p class="footer-date">生成于 {{ fullDate }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { store } from '@/store'

const showPreview = ref(false)
const albumRef = ref(null)

const themes = [
  { value: 'warm', label: '暖阳' },
  { value: 'starry', label: '星空' },
  { value: 'sakura', label: '樱花' },
  { value: 'vintage', label: '复古' }
]

const hasAnyContent = computed(() => {
  return store.loveLetters.length > 0 || allGuessPosts.value.length > 0
})

const allGuessPosts = computed(() => {
  const demoPosts = [
    {
      id: 'demo1',
      message: '想你了，真的好想好想',
      date: Date.now() - 86400000,
      isSent: false,
      context: null,
      tags: [{ type: 'miss', text: '思念' }],
      guesses: [
        { id: 'g1', text: '应该是异地恋，好久没见了吧？', likes: 12 },
        { id: 'g2', text: '会不会是刚吵架和好？', likes: 8 }
      ],
      anonymous: true,
      originalConversation: null
    },
    {
      id: 'demo2',
      message: '晚安，梦里见 🌙',
      date: Date.now() - 86400000 * 2,
      isSent: true,
      context: {
        prev: '今天好累啊，先睡了',
        next: '晚安呀，明天见 ❤️'
      },
      tags: [{ type: 'night', text: '晚安' }],
      guesses: [
        { id: 'g3', text: '好甜！应该是热恋期吧', likes: 25 }
      ],
      anonymous: true,
      originalConversation: null
    },
    {
      id: 'demo3',
      message: '对不起，我错了还不行吗 😢',
      date: Date.now() - 86400000 * 3,
      isSent: true,
      context: null,
      tags: [{ type: 'sorry', text: '道歉' }],
      guesses: [
        { id: 'g4', text: '是不是又忘了什么纪念日？', likes: 32 },
        { id: 'g5', text: '我猜是打游戏忘了回消息', likes: 28 },
        { id: 'g6', text: '感觉是惹女朋友生气了哈哈哈', likes: 19 }
      ],
      anonymous: true,
      originalConversation: null
    }
  ]
  return [...store.anonymousPosts, ...demoPosts].sort((a, b) => b.date - a.date)
})

const selectedLetters = computed(() => {
  const ids = store.memoryAlbum.selectedConversationIds
  if (ids.length === 0) return store.loveLetters.slice(0, 3)
  return store.loveLetters.filter(l => ids.includes(l.conversation.id))
})

const selectedPosts = computed(() => {
  const ids = store.memoryAlbum.selectedPostIds
  if (ids.length === 0) return allGuessPosts.value.slice(0, 3)
  return allGuessPosts.value.filter(p => ids.includes(p.id))
})

const wallHighlights = computed(() => {
  const messages = []
  store.loveLetters.forEach(letter => {
    letter.highlightedMessages.forEach(msg => {
      if (msg.highlights && msg.highlights.length > 0) {
        messages.push(msg)
      }
    })
  })
  return messages.slice(0, 12)
})

const coverDate = computed(() => {
  const now = new Date()
  return `${now.getFullYear()} 年 ${now.getMonth() + 1} 月`
})

const fullDate = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
})

function generatePreview() {
  showPreview.value = true
}

function exportAlbum() {
  window.print()
}

function formatDate(timestamp) {
  const d = new Date(timestamp)
  const month = d.getMonth() + 1
  const day = d.getDate()
  const hour = d.getHours().toString().padStart(2, '0')
  const minute = d.getMinutes().toString().padStart(2, '0')
  return `${month}/${day} ${hour}:${minute}`
}

function getAvatarEmoji(id) {
  const emojis = ['😊', '😎', '🤔', '😄', '🥰', '😏', '🤗', '😌', '🙃', '😋']
  const idx = id.charCodeAt(id.length - 1) % emojis.length
  return emojis[idx]
}
</script>

<style scoped>
.memory-page {
  max-width: 1200px;
  margin: 0 auto;
}

.memory-header {
  text-align: center;
  margin-bottom: 2rem;
}

.memory-header h2 {
  font-size: 2rem;
  color: var(--love-red);
  margin-bottom: 0.5rem;
}

.memory-header p {
  color: var(--text-light);
}

.memory-layout {
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 2rem;
  align-items: start;
}

.config-panel {
  position: sticky;
  top: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.config-section h3 {
  color: var(--love-red);
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  font-size: 0.9rem;
  color: var(--text-dark);
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.form-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid var(--border);
  border-radius: 12px;
  font-size: 1rem;
  font-family: inherit;
  transition: border-color 0.3s;
  background: white;
}

.form-input:focus {
  outline: none;
  border-color: var(--love-pink);
}

.theme-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.theme-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border: 2px solid var(--border);
  background: white;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.9rem;
}

.theme-btn:hover {
  border-color: var(--love-pink);
}

.theme-btn.active {
  border-color: var(--love-red);
  background: #fff5f5;
}

.theme-preview {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  flex-shrink: 0;
}

.theme-warm { background: linear-gradient(135deg, #ffa94d, #ff8787); }
.theme-starry { background: linear-gradient(135deg, #4a69bd, #6c5ce7); }
.theme-sakura { background: linear-gradient(135deg, #fd79a8, #fab1a0); }
.theme-vintage { background: linear-gradient(135deg, #b8a99a, #8e7c6a); }

.content-toggle {
  margin-bottom: 1.25rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--border);
}

.content-toggle:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-weight: 500;
}

.toggle-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  accent-color: var(--love-red);
  cursor: pointer;
}

.toggle-icon {
  font-size: 1.2rem;
}

.count-badge {
  font-size: 0.8rem;
  color: var(--love-red);
  background: #ffe5e5;
  padding: 0.15rem 0.5rem;
  border-radius: 10px;
  margin-left: auto;
}

.sub-select {
  margin-top: 0.75rem;
  padding-left: 2rem;
}

.sub-select-actions {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.link-btn {
  background: none;
  border: none;
  color: var(--love-red);
  cursor: pointer;
  font-size: 0.85rem;
  padding: 0;
}

.link-btn:hover {
  text-decoration: underline;
}

.sub-select-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  margin-bottom: 0.25rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 0.9rem;
}

.sub-select-item:hover {
  background: var(--bg-light);
}

.sub-select-item.selected {
  background: #fff5f5;
}

.check-icon {
  font-size: 1rem;
}

.item-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-score {
  font-size: 0.8rem;
  color: var(--text-light);
}

.config-actions {
  display: flex;
  gap: 1rem;
}

.btn-lg {
  flex: 1;
  text-align: center;
  padding: 0.9rem 1.5rem;
}

.preview-panel {
  background: var(--bg-medium);
  border-radius: 16px;
  padding: 1.5rem;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.preview-header h3 {
  color: var(--text-dark);
}

.btn-sm {
  padding: 0.4rem 1rem;
  font-size: 0.85rem;
}

.album-container {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.12);
  max-width: 600px;
  margin: 0 auto;
}

.album-cover {
  text-align: center;
  padding: 4rem 2rem 3rem;
  position: relative;
  overflow: hidden;
}

.theme-warm .album-cover {
  background: linear-gradient(135deg, #fff5f5, #ffe8d6);
}

.theme-starry .album-cover {
  background: linear-gradient(135deg, #1a1a4e, #2d2d7f);
  color: white;
}

.theme-sakura .album-cover {
  background: linear-gradient(135deg, #fce4ec, #f8bbd0);
}

.theme-vintage .album-cover {
  background: linear-gradient(135deg, #f5ebe0, #d5c4a1);
}

.cover-decoration {
  margin-bottom: 1rem;
}

.cover-heart {
  font-size: 3rem;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.15); }
}

.cover-title {
  font-size: 2rem;
  margin-bottom: 0.75rem;
  line-height: 1.3;
}

.theme-starry .cover-title {
  color: #ffd700;
}

.cover-subtitle {
  font-size: 1.1rem;
  opacity: 0.8;
  margin-bottom: 1.5rem;
}

.cover-date {
  font-size: 0.9rem;
  opacity: 0.6;
}

.album-content {
  padding: 2rem;
}

.album-section {
  margin-bottom: 3rem;
}

.album-section:last-child {
  margin-bottom: 0;
}

.section-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px dashed var(--border);
}

.divider-icon {
  font-size: 1.5rem;
}

.section-divider h2 {
  font-size: 1.3rem;
  color: var(--text-dark);
}

.album-conversation {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: var(--bg-light);
  border-radius: 12px;
}

.conv-info {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.conv-info h3 {
  font-size: 1.1rem;
}

.conv-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.album-tag {
  display: inline-block;
  padding: 0.15rem 0.6rem;
  border-radius: 10px;
  font-size: 0.75rem;
  background: #ffe5e5;
  color: var(--love-red);
}

.conv-score {
  font-size: 0.85rem;
  color: var(--love-red);
  font-weight: 600;
  white-space: nowrap;
}

.album-messages {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.album-msg {
  display: flex;
  gap: 0.5rem;
  max-width: 85%;
}

.album-msg.sent {
  flex-direction: row-reverse;
  margin-left: auto;
}

.msg-avatar {
  width: 32px;
  height: 32px;
  background: var(--bg-medium);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  flex-shrink: 0;
}

.msg-body {
  max-width: calc(100% - 40px);
}

.msg-text {
  padding: 0.6rem 1rem;
  border-radius: 14px;
  font-size: 0.9rem;
  line-height: 1.5;
  background: white;
  border: 1px solid var(--border);
}

.album-msg.sent .msg-text {
  background: linear-gradient(135deg, var(--love-red), var(--love-pink));
  color: white;
  border: none;
  border-bottom-right-radius: 4px;
}

.album-msg.received .msg-text {
  border-bottom-left-radius: 4px;
}

.msg-time {
  font-size: 0.7rem;
  color: var(--text-light);
  margin-top: 0.2rem;
  padding: 0 0.25rem;
}

.album-msg.sent .msg-time {
  text-align: right;
}

.wall-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.wall-card {
  padding: 1.25rem;
  background: var(--bg-light);
  border-radius: 12px;
  position: relative;
  border-left: 3px solid var(--love-pink);
}

.wall-card-quote {
  position: absolute;
  top: 0.5rem;
  left: 0.75rem;
  font-size: 2rem;
  color: var(--love-pink);
  opacity: 0.3;
  line-height: 1;
}

.wall-card-body {
  font-style: italic;
  line-height: 1.6;
  color: var(--text-dark);
  margin-bottom: 0.75rem;
  padding-top: 0.5rem;
}

.wall-card-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: var(--text-light);
  margin-bottom: 0.5rem;
}

.wall-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.guess-cards {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.guess-card {
  padding: 1.25rem;
  background: var(--bg-light);
  border-radius: 12px;
  border: 1px solid var(--border);
}

.guess-message {
  font-size: 1.1rem;
  font-style: italic;
  color: var(--text-dark);
  line-height: 1.6;
  margin-bottom: 0.75rem;
}

.guess-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.8rem;
  color: var(--text-light);
  margin-bottom: 1rem;
}

.guess-list {
  padding-top: 1rem;
  border-top: 1px dashed var(--border);
  margin-bottom: 1rem;
}

.guess-list h4 {
  font-size: 0.9rem;
  color: var(--text-dark);
  margin-bottom: 0.75rem;
}

.guess-item-album {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0;
  font-size: 0.85rem;
}

.guess-emoji {
  font-size: 1rem;
}

.guess-text-album {
  flex: 1;
  color: var(--text-dark);
}

.guess-likes {
  font-size: 0.8rem;
  color: var(--text-light);
}

.guess-answer {
  padding-top: 1rem;
  border-top: 1px dashed var(--border);
}

.answer-label {
  font-size: 0.85rem;
  color: var(--love-red);
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.answer-content {
  padding: 0.5rem 0.75rem;
  background: white;
  border-radius: 8px;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
  line-height: 1.5;
}

.answer-direction {
  font-size: 0.85rem;
}

.album-footer {
  text-align: center;
  padding: 2rem;
  border-top: 2px dashed var(--border);
}

.footer-decoration {
  font-size: 2rem;
  margin-bottom: 0.75rem;
}

.album-footer p {
  color: var(--text-light);
  font-size: 0.9rem;
}

.footer-date {
  font-size: 0.8rem !important;
  margin-top: 0.5rem;
  opacity: 0.6;
}

@media (max-width: 900px) {
  .memory-layout {
    grid-template-columns: 1fr;
  }

  .config-panel {
    position: static;
  }

  .wall-grid {
    grid-template-columns: 1fr;
  }
}

@media print {
  .memory-page {
    max-width: none;
  }

  .memory-header,
  .config-panel,
  .preview-header,
  .site-header,
  .site-footer {
    display: none !important;
  }

  .preview-panel {
    background: none;
    padding: 0;
  }

  .album-container {
    box-shadow: none;
    max-width: none;
    border-radius: 0;
  }

  .album-cover {
    page-break-after: always;
  }

  .album-section {
    page-break-inside: avoid;
  }
}
</style>
