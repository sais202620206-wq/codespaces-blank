const STORAGE_KEY = "odapnote.entries.v1";
const SETTINGS_KEY = "odapnote.settings.v1";
const DAY = 24 * 60 * 60 * 1000;
const intervals = [1, 3, 7, 14];

const sampleEntries = [
  {
    id: "sample-1",
    question: "데이터베이스 정규화의 목적과 제1정규형의 조건은 무엇인가요?",
    answer: "정규화는 데이터 중복을 줄이고 삽입·삭제·갱신 이상을 방지하기 위한 과정입니다. 제1정규형은 각 속성의 값이 원자값(더 이상 나눌 수 없는 값)으로 구성되어야 합니다.",
    category: "정보처리기사",
    keyword: "데이터베이스",
    memo: "속성에는 하나의 값만 들어간다는 점 기억하기",
    createdAt: new Date(Date.now() - 2 * DAY).toISOString(),
    nextReview: new Date(Date.now() - DAY).toISOString(),
    box: 0,
    reviews: 0,
  },
  {
    id: "sample-2",
    question: "스프레드시트에서 절대 참조와 상대 참조의 차이를 설명해보세요.",
    answer: "상대 참조는 수식을 복사할 때 셀 주소가 이동한 만큼 바뀝니다. 절대 참조는 $A$1처럼 행과 열 앞에 $를 붙여 셀 주소를 고정합니다.",
    category: "컴퓨터활용능력",
    keyword: "셀 참조",
    memo: "F4 키로 참조 유형을 바꿀 수 있어요.",
    createdAt: new Date(Date.now() - DAY).toISOString(),
    nextReview: new Date(Date.now() + DAY).toISOString(),
    box: 1,
    reviews: 1,
  },
  {
    id: "sample-3",
    question: "조선 시대 훈민정음이 반포된 해와 창제 목적을 말해보세요.",
    answer: "1446년(세종 28년)에 반포되었습니다. 백성이 쉽게 익혀 일상에서 편하게 쓸 수 있도록 우리말에 맞는 문자를 만들었습니다.",
    category: "한국사",
    keyword: "조선 전기",
    memo: "",
    createdAt: new Date(Date.now() - 3 * DAY).toISOString(),
    nextReview: new Date(Date.now() - DAY).toISOString(),
    box: 0,
    reviews: 0,
  },
];

function readEntries() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) return sampleEntries;
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error("오답 데이터 형식이 올바르지 않습니다.");
    return parsed.filter((entry) => entry && typeof entry.id === "string" && typeof entry.question === "string");
  } catch (error) {
    console.error("오답노트 데이터를 불러오지 못했습니다.", error);
    showToast("저장된 데이터를 불러오지 못했어요.");
    return sampleEntries;
  }
}

let entries = readEntries();
let activeView = "dashboard";
let activeFilter = "all";
let editingId = null;
let reviewQueue = [];
let reviewIndex = 0;
let answerVisible = false;
let toastTimer;
let settings = readSettings();

function readSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
  } catch (error) {
    console.error("학습 설정을 불러오지 못했습니다.", error);
    return {};
  }
}

function persistEntries() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (error) {
    console.error("오답노트를 저장하지 못했습니다.", error);
    showToast("저장에 실패했어요. 브라우저 저장 공간을 확인해주세요.");
  }
}

function persistSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error("학습 설정을 저장하지 못했습니다.", error);
  }
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function todayStart() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function isDue(entry) {
  return !entry.mastered && new Date(entry.nextReview).getTime() <= todayStart().getTime();
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric" }).format(date);
}

function relativeDate(value) {
  const date = new Date(value);
  const diff = Math.floor((todayStart() - new Date(date.getFullYear(), date.getMonth(), date.getDate())) / DAY);
  if (diff <= 0) return "오늘";
  if (diff === 1) return "어제";
  return `${diff}일 전`;
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function render() {
  renderDashboard();
  renderLibrary();
  renderReview();
  document.querySelector("#nav-count").textContent = entries.length;
  const dueCount = entries.filter(isDue).length;
  document.querySelector("#review-count").textContent = dueCount;
  const completed = settings.completedToday === todayStart().toISOString().slice(0, 10) ? settings.reviewedToday || 0 : 0;
  document.querySelector("#tip-caption").textContent = `오늘의 복습 ${completed}개 완료`;
  document.querySelector("#tip-progress").style.width = `${Math.min(100, dueCount ? (completed / (completed + dueCount)) * 100 : completed ? 100 : 0)}%`;
}

function renderDashboard() {
  const dueEntries = entries.filter(isDue);
  const categories = [...new Set(entries.map((entry) => entry.category || "미분류"))];
  document.querySelector("#stat-total").innerHTML = `${entries.length}<span>개</span>`;
  document.querySelector("#stat-due").innerHTML = `${dueEntries.length}<span>개</span>`;
  document.querySelector("#stat-mastered").innerHTML = `${entries.filter((entry) => entry.mastered || entry.box >= 3).length}<span>개</span>`;
  const todayKey = todayStart().toISOString().slice(0, 10);
  const streak = settings.lastStudyDate === todayKey || settings.lastStudyDate === new Date(todayStart().getTime() - DAY).toISOString().slice(0, 10) ? (settings.streak || 1) : 0;
  document.querySelector("#stat-streak").innerHTML = `${streak}<span>일</span>`;
  document.querySelector("#dashboard-due-count").textContent = dueEntries.length;

  const preview = document.querySelector("#review-preview");
  const empty = document.querySelector("#review-empty");
  empty.hidden = dueEntries.length > 0;
  preview.innerHTML = dueEntries.slice(0, 2).map((entry) => `
    <div class="preview-item"><span class="preview-dot"></span><span class="preview-text">${escapeHtml(entry.question)}</span><span class="preview-meta">${escapeHtml(entry.category || "미분류")}</span></div>
  `).join("");

  const categoryList = document.querySelector("#category-list");
  if (!categories.length) {
    categoryList.innerHTML = '<div class="category-empty">오답을 기록하면 과목별 현황을 볼 수 있어요.</div>';
  } else {
    categoryList.innerHTML = categories.slice(0, 5).map((category) => {
      const count = entries.filter((entry) => (entry.category || "미분류") === category).length;
      const progress = Math.round((entries.filter((entry) => (entry.category || "미분류") === category && (entry.mastered || entry.box >= 3)).length / count) * 100);
      return `<div class="category-row"><span class="category-name">${escapeHtml(category)}</span><span class="category-track"><span style="width:${progress}%"></span></span><span class="category-number">${count}개</span></div>`;
    }).join("");
  }

  const recent = [...entries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);
  document.querySelector("#recent-list").innerHTML = recent.length ? recent.map((entry, index) => `
    <div class="recent-row"><span class="recent-number">${String(index + 1).padStart(2, "0")}</span><div><div class="recent-question">${escapeHtml(entry.question)}</div><div class="recent-tags"><span class="tag">${escapeHtml(entry.category || "미분류")}</span>${entry.keyword ? `<span class="tag neutral">${escapeHtml(entry.keyword)}</span>` : ""}</div></div><span class="recent-time">${relativeDate(entry.createdAt)}</span></div>
  `).join("") : '<div class="category-empty">아직 기록한 오답이 없어요. 첫 오답을 기록해볼까요?</div>';
}

function renderLibrary() {
  const query = document.querySelector("#search-input").value.trim().toLocaleLowerCase();
  const category = document.querySelector("#category-filter").value;
  const allCount = entries.length;
  document.querySelector("#library-total").textContent = allCount;
  document.querySelector("#filter-all-count").textContent = allCount;
  const filtered = [...entries]
    .filter((entry) => {
      const matchesQuery = !query || [entry.question, entry.answer, entry.category, entry.keyword, entry.memo].some((value) => String(value || "").toLocaleLowerCase().includes(query));
      const matchesCategory = category === "all" || (entry.category || "미분류") === category;
      const matchesFilter = activeFilter === "all" || (activeFilter === "due" && isDue(entry)) || (activeFilter === "mastered" && (entry.mastered || entry.box >= 3));
      return matchesQuery && matchesCategory && matchesFilter;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const options = [...new Set(entries.map((entry) => entry.category || "미분류"))];
  const categorySelect = document.querySelector("#category-filter");
  const currentValue = categorySelect.value;
  categorySelect.innerHTML = '<option value="all">모든 과목</option>' + options.map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`).join("");
  categorySelect.value = options.includes(currentValue) ? currentValue : "all";

  const list = document.querySelector("#library-list");
  if (!filtered.length) {
    const message = entries.length ? "검색 결과가 없어요" : "아직 기록한 오답이 없어요";
    const detail = entries.length ? "검색어나 필터를 바꿔 다시 찾아보세요." : "헷갈렸던 문제를 적고, 나만의 해설을 남겨보세요.";
    list.innerHTML = `<div class="empty-state"><div class="empty-illustration">${entries.length ? "🔎" : "📝"}</div><strong>${message}</strong><p>${detail}</p>${entries.length ? "" : '<button class="primary-button" data-action="add">첫 오답 기록하기</button>'}</div>`;
    return;
  }
  list.innerHTML = filtered.map((entry, index) => {
    const status = entry.mastered || entry.box >= 3 ? '<span class="review-status done">● 익숙해요</span>' : isDue(entry) ? '<span class="review-status ready">● 복습 예정</span>' : `<span class="review-status">● ${formatDate(entry.nextReview)} 복습</span>`;
    return `<article class="note-card"><span class="note-number">${String(index + 1).padStart(2, "0")}</span><div class="note-content"><div class="note-question">${escapeHtml(entry.question)}</div><div class="note-answer">${escapeHtml(entry.answer)}</div>${entry.memo ? `<div class="note-memo">✎ ${escapeHtml(entry.memo)}</div>` : ""}<div class="note-meta"><span class="tag">${escapeHtml(entry.category || "미분류")}</span>${entry.keyword ? `<span class="tag neutral">${escapeHtml(entry.keyword)}</span>` : ""}<span class="review-status">${relativeDate(entry.createdAt)} 기록</span>${status}</div></div><div class="note-side"><button class="icon-action" data-action="edit" data-id="${escapeHtml(entry.id)}" aria-label="수정" title="수정">✎</button><button class="icon-action delete" data-action="delete" data-id="${escapeHtml(entry.id)}" aria-label="삭제" title="삭제">×</button></div></article>`;
  }).join("");
}

function renderReview() {
  const container = document.querySelector("#study-wrap");
  if (!reviewQueue.length || reviewIndex >= reviewQueue.length) {
    const hasReview = reviewQueue.length > 0;
    container.innerHTML = `<div class="study-complete"><div class="complete-icon">${hasReview ? "✓" : "☀️"}</div><h2>${hasReview ? "오늘 복습을 모두 마쳤어요!" : "복습할 오답이 없어요"}</h2><p>${hasReview ? `${reviewQueue.length}개의 문제를 다시 살펴봤어요. 꾸준히 복습하는 습관이 합격을 만들어요.` : "새로운 오답을 기록하거나, 복습 예정일이 되면 다시 찾아와 주세요."}</p><button class="primary-button" data-action="${hasReview ? "dashboard" : "add"}">${hasReview ? "대시보드로 돌아가기" : "오답 기록하기"} <span>→</span></button></div>`;
    return;
  }
  const entry = entries.find((item) => item.id === reviewQueue[reviewIndex]);
  if (!entry) {
    reviewIndex += 1;
    renderReview();
    return;
  }
  const progress = Math.round((reviewIndex / reviewQueue.length) * 100);
  container.innerHTML = `
    <div class="study-progress"><span>복습 진행률</span><strong>${reviewIndex + 1} / ${reviewQueue.length}</strong></div>
    <div class="study-track"><span style="width:${progress}%"></span></div>
    <article class="study-card">
      <div class="study-card-top"><span class="study-question-label">QUESTION ${String(reviewIndex + 1).padStart(2, "0")}</span><span class="tag">${escapeHtml(entry.category || "미분류")}</span></div>
      <h2>${escapeHtml(entry.question)}</h2>
      ${entry.keyword ? `<div class="study-hint"><span>✦</span><div>키워드: ${escapeHtml(entry.keyword)}<br/>정답을 떠올려본 다음 확인해보세요.</div></div>` : '<div class="study-hint"><span>✦</span><div>정답을 떠올려본 다음 확인해보세요.</div></div>'}
      ${answerVisible ? `<div class="study-answer"><div class="study-answer-label">ANSWER · 정답 및 해설</div><p>${escapeHtml(entry.answer)}</p>${entry.memo ? `<div class="study-memo">✎ 나의 메모: ${escapeHtml(entry.memo)}</div>` : ""}</div><div class="study-actions"><button class="primary-button wrong-button" data-action="review-wrong">아직 헷갈려요</button><button class="primary-button" data-action="review-correct">기억났어요 <span>→</span></button></div>` : `<div class="study-actions"><button class="primary-button" data-action="show-answer">정답 확인하기 <span>→</span></button></div>`}
    </article>`;
}

function openEntryDialog(entry = null) {
  editingId = entry?.id || null;
  const form = document.querySelector("#entry-form");
  form.reset();
  document.querySelector("#dialog-title").textContent = editingId ? "오답 수정하기" : "새 오답 기록";
  if (entry) {
    form.elements.question.value = entry.question;
    form.elements.answer.value = entry.answer;
    form.elements.category.value = entry.category || "";
    form.elements.keyword.value = entry.keyword || "";
    form.elements.memo.value = entry.memo || "";
  }
  document.querySelector("#entry-dialog").showModal();
  document.querySelector("#entry-question").focus();
}

function setView(view) {
  activeView = view;
  document.querySelectorAll(".view").forEach((section) => section.classList.toggle("active", section.id === `${view}-view`));
  document.querySelectorAll(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  document.querySelector("#page-label").textContent = ({ dashboard: "대시보드", library: "내 오답노트", review: "오늘의 복습" })[view];
  if (view === "review") {
    reviewQueue = entries.filter(isDue).sort((a, b) => new Date(a.nextReview) - new Date(b.nextReview)).map((entry) => entry.id);
    reviewIndex = 0;
    answerVisible = false;
    renderReview();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function markReviewed(correct) {
  const entry = entries.find((item) => item.id === reviewQueue[reviewIndex]);
  if (!entry) return;
  if (correct) {
    entry.box = Math.min(intervals.length - 1, (entry.box || 0) + 1);
    entry.reviews = (entry.reviews || 0) + 1;
    entry.mastered = entry.box >= intervals.length - 1;
    entry.nextReview = new Date(todayStart().getTime() + intervals[entry.box] * DAY).toISOString();
    showToast(entry.mastered ? "완벽해요! 익숙한 문제로 표시했어요." : "좋아요! 다음 복습 일정을 잡았어요.");
  } else {
    entry.box = 0;
    entry.mastered = false;
    entry.nextReview = new Date(todayStart().getTime() + DAY).toISOString();
    showToast("괜찮아요. 내일 다시 만나면 돼요!");
  }
  entry.lastReviewed = new Date().toISOString();
  updateStudyStreak();
  persistEntries();
  reviewIndex += 1;
  answerVisible = false;
  render();
}

function updateStudyStreak() {
  const todayKey = todayStart().toISOString().slice(0, 10);
  const yesterdayKey = new Date(todayStart().getTime() - DAY).toISOString().slice(0, 10);
  if (settings.lastStudyDate !== todayKey) {
    settings.streak = settings.lastStudyDate === yesterdayKey ? (settings.streak || 0) + 1 : 1;
    settings.reviewedToday = 0;
    settings.completedToday = todayKey;
    settings.lastStudyDate = todayKey;
  }
  settings.reviewedToday = (settings.reviewedToday || 0) + 1;
  persistSettings();
}

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "short" }).format(new Date());
document.querySelectorAll(".nav-item").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
document.querySelectorAll("[data-go]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.go)));
["#quick-add", "#add-first", "#empty-add", "#library-add"].forEach((selector) => document.querySelector(selector).addEventListener("click", () => openEntryDialog()));
document.querySelector("#close-dialog").addEventListener("click", () => document.querySelector("#entry-dialog").close());
document.querySelector("#cancel-dialog").addEventListener("click", () => document.querySelector("#entry-dialog").close());
document.querySelector("#entry-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const values = {
    question: String(data.get("question")).trim(),
    answer: String(data.get("answer")).trim(),
    category: String(data.get("category")).trim(),
    keyword: String(data.get("keyword")).trim(),
    memo: String(data.get("memo")).trim(),
  };
  if (!values.question || !values.answer) return;
  if (editingId) {
    const existing = entries.find((entry) => entry.id === editingId);
    if (existing) Object.assign(existing, values);
    showToast("오답을 수정했어요.");
  } else {
    entries.unshift({ id: crypto.randomUUID(), ...values, createdAt: new Date().toISOString(), nextReview: new Date(todayStart().getTime() + DAY).toISOString(), box: 0, reviews: 0, mastered: false });
    showToast("오답을 기록했어요. 내일 복습해봐요!");
  }
  persistEntries();
  document.querySelector("#entry-dialog").close();
  render();
});
document.querySelector("#search-input").addEventListener("input", renderLibrary);
document.querySelector("#category-filter").addEventListener("change", renderLibrary);
document.querySelector("#filter-group").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip === button));
  renderLibrary();
});
document.querySelector("#library-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const entry = entries.find((item) => item.id === button.dataset.id);
  if (button.dataset.action === "add") openEntryDialog();
  if (button.dataset.action === "edit" && entry) openEntryDialog(entry);
  if (button.dataset.action === "delete" && entry && window.confirm("이 오답을 삭제할까요?")) {
    entries = entries.filter((item) => item.id !== entry.id);
    persistEntries();
    render();
    showToast("오답을 삭제했어요.");
  }
});
document.querySelector("#study-wrap").addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "show-answer") { answerVisible = true; renderReview(); }
  if (action === "review-correct") markReviewed(true);
  if (action === "review-wrong") markReviewed(false);
  if (action === "add") openEntryDialog();
  if (action === "dashboard") setView("dashboard");
});
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    setView("library");
    document.querySelector("#search-input").focus();
  }
});

render();
setView("dashboard");
