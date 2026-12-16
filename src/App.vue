<script setup>
const navLinks = [
  { label: '首页', href: '#home' },
  { label: '特性', href: '#features' },
  { label: '关于', href: '#about' },
  { label: '联系', href: '#contact' },
]

const features = [
  {
    icon: '⚡',
    title: '极速体验',
    desc: '基于 Vite 构建，开发热更新毫秒级响应，构建产物极致优化。',
  },
  {
    icon: '🎨',
    title: '优雅设计',
    desc: '简约现代的视觉风格，响应式布局适配各种屏幕尺寸。',
  },
  {
    icon: '🔧',
    title: '开箱即用',
    desc: '预置 Vue 3 + Router 架构，无需繁琐配置即可快速开发。',
  },
  {
    icon: '📦',
    title: '轻量高效',
    desc: '简洁的代码结构，最小化依赖，让应用保持轻量。',
  },
]
</script>

<template>
  <div class="app">
    <header class="navbar">
      <div class="nav-inner">
        <a href="#home" class="logo">🚀 MySite</a>
        <nav class="nav-links">
          <a
            v-for="link in navLinks"
            :key="link.href"
            :href="link.href"
            class="nav-link"
          >{{ link.label }}</a>
        </nav>
      </div>
    </header>

    <main>
      <section id="home" class="hero">
        <div class="hero-content">
          <h1>欢迎来到我的静态前端</h1>
          <p class="hero-subtitle">
            使用 Vue 3 + Vite 打造的简洁、现代的单页应用
          </p>
          <div class="hero-buttons">
            <a href="#features" class="btn btn-primary">开始探索</a>
            <a href="#about" class="btn btn-secondary">了解更多</a>
          </div>
        </div>
      </section>

      <section id="features" class="features">
        <div class="container">
          <h2 class="section-title">核心特性</h2>
          <p class="section-desc">我们为你提供了构建优秀应用所需的一切</p>
          <div class="feature-grid">
            <div v-for="f in features" :key="f.title" class="feature-card">
              <div class="feature-icon">{{ f.icon }}</div>
              <h3>{{ f.title }}</h3>
              <p>{{ f.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="about" class="about">
        <div class="container about-inner">
          <div class="about-text">
            <h2>关于这个项目</h2>
            <p>
              这是一个基于 Vue 3 Composition API 和 Vite 构建的静态前端示例。
              项目结构清晰，开箱即用，适合作为学习和开发的起点。
            </p>
            <ul class="about-list">
              <li>✅ Vue 3 响应式组合式 API</li>
              <li>✅ Vite 极速开发服务器</li>
              <li>✅ Vue Router 路由管理</li>
              <li>✅ 纯 CSS 无第三方样式依赖</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="contact" class="contact">
        <div class="container">
          <h2 class="section-title">联系我们</h2>
          <p class="section-desc">有任何问题或建议？欢迎留言</p>
          <form class="contact-form" @submit.prevent>
            <div class="form-row">
              <input type="text" placeholder="你的名字" />
              <input type="email" placeholder="你的邮箱" />
            </div>
            <textarea placeholder="留言内容" rows="5"></textarea>
            <button type="submit" class="btn btn-primary">发送消息</button>
          </form>
        </div>
      </section>
    </main>

    <footer class="footer">
      <div class="container">
        <p>© 2026 MySite. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
    Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  color: #333;
  line-height: 1.6;
}

.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 20px;
}

.navbar {
  position: sticky;
  top: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #eee;
  z-index: 100;
}

.nav-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
}

.logo {
  font-size: 1.25rem;
  font-weight: 700;
  color: #4f46e5;
  text-decoration: none;
}

.nav-links {
  display: flex;
  gap: 28px;
}

.nav-link {
  text-decoration: none;
  color: #555;
  font-size: 0.95rem;
  transition: color 0.2s;
}

.nav-link:hover {
  color: #4f46e5;
}

.hero {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 120px 20px;
  text-align: center;
}

.hero-content h1 {
  font-size: 2.8rem;
  margin: 0 0 16px;
  font-weight: 800;
}

.hero-subtitle {
  font-size: 1.15rem;
  opacity: 0.9;
  margin: 0 0 32px;
}

.hero-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
}

.btn {
  display: inline-block;
  padding: 12px 28px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
  transition: transform 0.15s, box-shadow 0.15s;
  border: none;
  cursor: pointer;
}

.btn:hover {
  transform: translateY(-2px);
}

.btn-primary {
  background: #fff;
  color: #4f46e5;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.4);
}

.features {
  padding: 80px 0;
  background: #fafafa;
}

.section-title {
  font-size: 2rem;
  text-align: center;
  margin: 0 0 8px;
}

.section-desc {
  text-align: center;
  color: #777;
  margin: 0 0 48px;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
}

.feature-card {
  background: #fff;
  padding: 32px 24px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: box-shadow 0.2s, transform 0.2s;
}

.feature-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  transform: translateY(-4px);
}

.feature-icon {
  font-size: 2.5rem;
  margin-bottom: 12px;
}

.feature-card h3 {
  margin: 0 0 8px;
  font-size: 1.15rem;
}

.feature-card p {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.about {
  padding: 80px 0;
}

.about-inner {
  display: flex;
  justify-content: center;
}

.about-text {
  max-width: 640px;
}

.about-text h2 {
  font-size: 1.75rem;
  margin: 0 0 16px;
}

.about-text p {
  color: #555;
  margin: 0 0 20px;
}

.about-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.about-list li {
  padding: 6px 0;
  color: #444;
}

.contact {
  padding: 80px 0;
  background: #fafafa;
}

.contact-form {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-row input,
.contact-form textarea {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.95rem;
  font-family: inherit;
  transition: border-color 0.2s;
}

.form-row input:focus,
.contact-form textarea:focus {
  outline: none;
  border-color: #4f46e5;
}

.footer {
  background: #1f2937;
  color: #ccc;
  padding: 24px 0;
  text-align: center;
  font-size: 0.9rem;
}

@media (max-width: 600px) {
  .hero-content h1 {
    font-size: 2rem;
  }

  .nav-links {
    gap: 16px;
  }

  .form-row {
    flex-direction: column;
  }

  .hero-buttons {
    flex-direction: column;
    align-items: center;
  }
}
</style>