const QUICK_QUESTIONS = [
  "오늘 뭐부터 공부할까?",
  "등기 용어 알려줘",
  "계약 전 체크하기",
  "퀴즈 힌트 줘",
];

const START_MESSAGE =
  "안녕하세요! 저는 전•월세 체크메이트 ⌜체키⌟예요. 등기사항증명서 용어 풀이, 계약 전 체크리스트, 퀴즈 힌트를 도와드릴게요.";

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalize(text) {
  return text.trim().toLowerCase();
}

function getBotResponse(input) {
  const text = normalize(input);

  if (["오늘", "다음", "공부", "진도"].some((word) => text.includes(word))) {
    return "현재 진도율은 60%예요. 다음 학습은 ‘3-2. 임대차 계약 전 체크리스트’입니다. 오늘은 계약 전 꼭 확인해야 할 항목을 먼저 정리해보면 좋아요.";
  }

  if (text.includes("표제부") || text.includes("용어")) {
    return "표제부는 부동산의 기본 정보를 확인하는 영역이에요. 주소, 건물 구조, 면적처럼 계약하려는 집이 어떤 부동산인지 먼저 확인할 때 봅니다.";
  }

  if (text.includes("갑구")) {
    return "갑구는 소유권에 관한 사항을 확인하는 영역이에요. 계약 전에는 실제 소유자와 계약자가 일치하는지 차분히 확인해보는 것이 좋아요.";
  }

  if (text.includes("을구")) {
    return "을구는 소유권 이외의 권리를 확인하는 영역이에요. 근저당권, 전세권 같은 권리관계가 표시될 수 있어서 계약 전 체크가 필요합니다.";
  }

  if (["근저당", "대출", "담보"].some((word) => text.includes(word))) {
    return "근저당권은 해당 부동산이 대출 담보로 잡혀 있을 때 표시될 수 있어요. 보증금보다 선순위 권리 금액이 큰 경우에는 위험 신호일 수 있으니 추가 확인이 필요합니다.";
  }

  if (["계약", "체크", "위험"].some((word) => text.includes(word))) {
    return [
      "계약 전에는 아래 항목을 체크해보세요.",
      "- 등기사항증명서 발급일이 최근인지 확인",
      "- 소유자와 계약자가 일치하는지 확인",
      "- 을구에 근저당권 등 권리관계가 있는지 확인",
      "- 보증금과 선순위 권리 금액을 함께 확인",
      "- 전입신고와 확정일자 계획 확인",
      "학습용 안내이며 실제 계약 전에는 전문가 또는 공인중개사와 함께 확인하는 것이 좋습니다.",
    ].join("\n");
  }

  if (["퀴즈", "힌트", "문제"].some((word) => text.includes(word))) {
    return "힌트예요! 소유권은 갑구, 소유권 이외의 권리는 을구에서 확인해요. 근저당권은 어느 영역에 표시될까요?";
  }

  if (["공지", "일정", "마감"].some((word) => text.includes(word))) {
    return "다가오는 LMS 일정을 함께 확인해볼게요. 과제 2차 제출 마감, 라이브 Q&A 세션, 3모듈 퀴즈 응시 마감이 있는지 공지사항과 학습 일정을 확인해보세요.";
  }

  return "좋은 질문이에요. 제가 아직은 등기사항증명서 학습과 계약 전 체크리스트 중심으로 도와드리고 있어요. ‘갑구’, ‘을구’, ‘근저당권’, ‘계약 전 체크’처럼 물어봐 주세요.";
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatMessage(text) {
  let isListOpen = false;

  return text.split("\n").reduce((html, rawLine) => {
    const line = escapeHtml(rawLine);

    if (line.startsWith("- ")) {
      if (!isListOpen) {
        isListOpen = true;
        html += "<ul>";
      }
      return `${html}<li>${line.slice(2)}</li>`;
    }

    if (isListOpen) {
      isListOpen = false;
      html += "</ul>";
    }

    return `${html}<p>${line}</p>`;
  }, "") + (isListOpen ? "</ul>" : "");
}

class LearningChatbot {
  constructor(options = {}) {
    this.embedded = Boolean(options.embedded);
    this.isOpen = this.embedded;
    this.isTyping = false;
    this.messages = [{ id: createId("bot"), role: "bot", text: START_MESSAGE }];
    this.root = document.createElement("section");
    this.root.className = this.embedded ? "learning-chatbot is-embedded" : "learning-chatbot";
    this.root.setAttribute("aria-label", "전•월세 체크메이트 체키");
  }

  mount(target) {
    target.appendChild(this.root);
    this.render();
  }

  render() {
    this.root.innerHTML = `
      ${
        this.embedded
          ? ""
          : `<button
              class="chatbot-launcher"
              type="button"
              aria-label="전월세 체크메이트 체키 열기"
              aria-expanded="${this.isOpen}"
            >
              <span class="launcher-badge" aria-hidden="true"></span>
              <span class="launcher-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-8 8H7l-4 3v-7a8 8 0 1 1 18-4Z"/><path d="M8 11h8M8 15h5"/></svg>
              </span>
              <span>체키에게 물어보기</span>
            </button>`
      }
      <div class="chatbot-panel ${this.isOpen ? "is-open" : ""}" role="dialog" aria-modal="false" aria-label="전월세 체크메이트 체키 채팅창">
        <header class="chatbot-header">
          <div>
            <strong class="chatbot-title">
              <span>전•월세 체크메이트</span>
              <em>⌜체키⌟</em>
            </strong>
            <span>용어 풀이부터 다음 학습까지 함께 확인해요</span>
          </div>
          ${
            this.embedded
              ? `<span class="chatbot-live" aria-label="온라인 상태">온라인</span>`
              : `<button class="chatbot-close" type="button" aria-label="전월세 체크메이트 체키 닫기">×</button>`
          }
        </header>
        <div class="chatbot-messages" aria-live="polite">
          ${this.messages.map((message) => this.messageTemplate(message)).join("")}
          ${this.isTyping ? this.typingTemplate() : ""}
        </div>
        <div class="quick-questions" aria-label="빠른 질문">
          ${QUICK_QUESTIONS.map((question) => `<button type="button" data-question="${question}">${question}</button>`).join("")}
        </div>
        <p class="chatbot-disclaimer">본 챗봇은 학습용 안내를 제공하며, 법률 자문을 대체하지 않습니다.</p>
        <form class="chatbot-form">
          <label class="sr-only" for="chatbot-input">전월세 체크메이트 체키에게 질문하기</label>
          <input id="chatbot-input" type="text" autocomplete="off" placeholder="갑구가 뭐야? 근저당권 있으면 위험해?" />
          <button type="submit" aria-label="메시지 전송">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
          </button>
        </form>
      </div>
    `;

    this.bindEvents();
    this.scrollToBottom();
  }

  bindEvents() {
    this.root.querySelector(".chatbot-launcher")?.addEventListener("click", () => {
        this.isOpen = true;
        this.render();
        this.root.querySelector("#chatbot-input")?.focus();
      });

    this.root.querySelector(".chatbot-close")?.addEventListener("click", () => {
      this.isOpen = false;
      this.render();
    });

    const form = this.root.querySelector(".chatbot-form");
    const input = this.root.querySelector("#chatbot-input");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.sendMessage(input.value);
      input.value = "";
    });

    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || event.shiftKey) return;
      event.preventDefault();
      this.sendMessage(input.value);
      input.value = "";
    });

    this.root.querySelectorAll("[data-question]").forEach((button) => {
      button.addEventListener("click", () => this.sendMessage(button.dataset.question));
    });
  }

  messageTemplate(message) {
    return `
      <div class="message-row ${message.role === "user" ? "from-user" : "from-bot"}">
        <div class="message-bubble">${formatMessage(message.text)}</div>
      </div>
    `;
  }

  typingTemplate() {
    return `
      <div class="message-row from-bot">
        <div class="message-bubble typing" aria-label="전월세 체크메이트 체키가 답변을 작성 중입니다">
          <span></span><span></span><span></span>
        </div>
      </div>
    `;
  }

  sendMessage(rawText) {
    const text = rawText.trim();
    if (!text || this.isTyping) return;

    this.messages.push({ id: createId("user"), role: "user", text });
    this.isTyping = true;
    this.render();

    window.setTimeout(() => {
      this.messages.push({ id: createId("bot"), role: "bot", text: getBotResponse(text) });
      this.isTyping = false;
      this.render();
    }, 620);
  }

  scrollToBottom() {
    window.requestAnimationFrame(() => {
      const list = this.root.querySelector(".chatbot-messages");
      if (list) list.scrollTop = list.scrollHeight;
    });
  }
}

window.LearningChatbot = LearningChatbot;
