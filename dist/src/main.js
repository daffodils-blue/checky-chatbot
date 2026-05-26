function renderApp() {
  const app = document.querySelector("#app");
  app.innerHTML = `
    <main class="phone-stage" aria-label="등기 코치봇 모바일 미리보기">
      <section class="iphone-frame">
        <div class="phone-glow" aria-hidden="true"></div>
        <div class="iphone-screen">
          <div class="phone-status" aria-hidden="true">
            <span>9:41</span>
            <div>
              <i></i>
              <i></i>
              <i></i>
            </div>
          </div>
          <div id="chatbot-app"></div>
          <div class="home-indicator" aria-hidden="true"></div>
        </div>
      </section>
    </main>
  `;

  new window.LearningChatbot({ embedded: true }).mount(document.querySelector("#chatbot-app"));
}

renderApp();
