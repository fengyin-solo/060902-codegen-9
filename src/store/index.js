import { reactive } from 'vue'

export const store = reactive({
  conversations: [],
  selectedConversation: null,
  loveLetters: [],
  anonymousPosts: [],
  processing: false,
  error: null,
  memoryAlbum: {
    includeConversations: true,
    includeWall: true,
    includeGuesses: true,
    title: '时光纪念册',
    subtitle: '那些年，我们一起走过的日子',
    theme: 'warm',
    selectedConversationIds: [],
    selectedPostIds: []
  },

  setConversations(convs) {
    this.conversations = convs
  },

  setLoveLetters(letters) {
    this.loveLetters = letters
  },

  setSelectedConversation(conv) {
    this.selectedConversation = conv
  },

  addAnonymousPost(post) {
    this.anonymousPosts.unshift(post)
  },

  setProcessing(val) {
    this.processing = val
  },

  setError(err) {
    this.error = err
  },

  updateMemoryAlbum(updates) {
    Object.assign(this.memoryAlbum, updates)
  },

  toggleMemoryConversation(id) {
    const idx = this.memoryAlbum.selectedConversationIds.indexOf(id)
    if (idx >= 0) {
      this.memoryAlbum.selectedConversationIds.splice(idx, 1)
    } else {
      this.memoryAlbum.selectedConversationIds.push(id)
    }
  },

  toggleMemoryPost(id) {
    const idx = this.memoryAlbum.selectedPostIds.indexOf(id)
    if (idx >= 0) {
      this.memoryAlbum.selectedPostIds.splice(idx, 1)
    } else {
      this.memoryAlbum.selectedPostIds.push(id)
    }
  },

  selectAllConversations() {
    this.memoryAlbum.selectedConversationIds = this.loveLetters.map(l => l.conversation.id)
  },

  deselectAllConversations() {
    this.memoryAlbum.selectedConversationIds = []
  },

  selectAllPosts() {
    this.memoryAlbum.selectedPostIds = this.anonymousPosts.map(p => p.id)
  },

  deselectAllPosts() {
    this.memoryAlbum.selectedPostIds = []
  },

  clearAll() {
    this.conversations = []
    this.selectedConversation = null
    this.loveLetters = []
    this.error = null
  }
})
