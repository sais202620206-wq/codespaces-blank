(() => {
  "use strict";

  const videos = {
    first: { id: "w94I6eEWDgY", url: "https://youtu.be/w94I6eEWDgY", title: "창의력 문제 참고 영상", index: "01" },
    second: { id: "fO7ECKL8N5E", url: "https://youtu.be/fO7ECKL8N5E", title: "창의적 사고 문제 모음", index: "02" },
    third: { id: "YZMruevT7MU", url: "https://youtu.be/YZMruevT7MU", title: "수학 사고력 문제 모음", index: "03" },
  };

  const questions = [
    {
      type: "수열 추리",
      prompt: "수열의 규칙을 찾아 다음에 올 수를 고르세요. 2, 5, 10, 17, 26, ?",
      hint: "이웃한 수끼리의 차이를 먼저 살펴보세요.",
      options: ["37", "35", "36", "39"],
      answer: 0,
      explanation: "차이가 3, 5, 7, 9로 홀수씩 2 커져요. 다음 차이는 11이므로 26 + 11 = 37입니다.",
    },
    {
      type: "논리 추론",
      prompt: "세 자리 자물쇠 번호를 찾으세요. 682에서는 한 숫자만 맞고 자리도 맞아요. 614에서는 한 숫자만 맞지만 자리는 틀려요. 206에서는 두 숫자가 맞지만 둘 다 자리는 틀려요. 738은 모두 틀리고, 780은 한 숫자만 맞지만 자리는 틀려요.",
      hint: "먼저 738에서 후보 숫자를 지우고, 682와 780을 비교해보세요.",
      options: ["042", "024", "204", "420"],
      answer: 0,
      explanation: "738로 7, 3, 8은 제외돼요. 780에서 0은 포함되지만 세 번째 자리는 아니고, 682에서 맞는 숫자는 세 번째 자리의 2예요. 남은 조건까지 적용하면 0은 첫째, 4는 둘째 자리인 042입니다.",
    },
    {
      type: "공간 추론",
      prompt: "정육면체의 겉면 전체를 칠한 뒤, 각 모서리를 3등분해 작은 정육면체 27개로 잘랐어요. 정확히 두 면에 색이 칠해진 작은 정육면체는 몇 개일까요?",
      hint: "모서리마다 끝 조각은 세 면이 칠해지고, 가운데 조각은 두 면이 칠해져요.",
      options: ["12개", "8개", "6개", "18개"],
      answer: 0,
      explanation: "정육면체에는 모서리가 12개 있고, 각 모서리의 가운데 조각 하나씩 정확히 두 면이 칠해져요. 따라서 12개입니다.",
    },
    {
      type: "전략 사고",
      prompt: "동전 9개 중 하나만 더 무거워요. 양팔저울을 두 번만 써서 무거운 동전을 찾으려면 첫 번째로 어떻게 재야 할까요?",
      hint: "한 번의 저울질 결과가 균형이면 후보를 크게 줄일 수 있도록 나눠보세요.",
      options: ["동전 3개씩 두 무더기로 나눈다.", "동전 4개씩 두 무더기로 나눈다.", "동전 1개씩 차례로 잰다.", "동전 2개와 3개를 잰다."],
      answer: 0,
      explanation: "3개 대 3개를 재면 무거운 쪽에 있거나, 균형일 때 남은 3개에 있어요. 후보 3개 중 1개 대 1개를 재면 두 번째 저울질로 찾을 수 있습니다.",
    },
    {
      type: "수리 사고",
      prompt: "시계가 3시 15분을 가리킬 때, 시침과 분침 사이의 작은 각도는 몇 도일까요?",
      hint: "시침은 3시 위치에 그대로 있지 않고, 15분 동안 조금 이동해요.",
      options: ["7.5도", "0도", "15도", "22.5도"],
      answer: 0,
      explanation: "분침은 15분에 90도에 있어요. 시침은 3시에서 15분 동안 7.5도 더 움직여 97.5도가 됩니다. 두 침의 각도 차이는 7.5도예요.",
    },
    {
      type: "순서 추론",
      prompt: "달리기에서 2등으로 달리던 사람을 추월했어요. 지금 내 순위는 몇 등일까요?",
      hint: "추월한 사람의 순위가 내 순위가 됩니다.",
      options: ["2등", "1등", "3등", "정할 수 없음"],
      answer: 0,
      explanation: "2등을 추월하면 그 사람의 자리를 차지하므로 내 순위는 2등이에요. 1등을 추월한 것은 아닙니다.",
    },
    {
      type: "관계 추론",
      prompt: "할아버지, 아버지, 아들이 낚시를 가서 물고기를 한 마리씩 잡았어요. 잡은 물고기는 모두 세 마리였어요. ‘두 아버지와 두 아들’이 맞는 이유는?",
      hint: "사람은 네 명이 아니라 세 세대일 수 있어요.",
      options: ["할아버지·아버지·아들, 세 사람이라서", "한 사람이 두 마리를 잡아서", "아버지가 두 명 더 와서", "물고기 한 마리는 잡은 것으로 세지 않아서"],
      answer: 0,
      explanation: "할아버지는 아버지이면서 아버지의 아들이고, 아버지는 아들이면서 아들의 아버지예요. 세 사람 안에 아버지 두 명과 아들 두 명이 있습니다.",
    },
    {
      type: "경우의 수",
      prompt: "격자에서 오른쪽으로 두 칸, 위쪽으로 두 칸만 움직여 출발점에서 도착점까지 가요. 최단 경로는 모두 몇 가지일까요?",
      hint: "네 번의 이동 중 오른쪽 이동 두 번의 자리를 고르는 방법을 세어보세요.",
      options: ["6가지", "4가지", "8가지", "12가지"],
      answer: 0,
      explanation: "이동 순서는 오른쪽 2번과 위쪽 2번, 총 네 자리의 배열이에요. 오른쪽 두 번이 들어갈 위치를 고르면 되므로 4개 중 2개를 선택하는 6가지입니다.",
    },
    {
      type: "확률 감각",
      prompt: "어두운 서랍에 빨간 양말 5개와 파란 양말 5개가 섞여 있어요. 같은 색 한 쌍을 반드시 만들려면 최소 몇 개를 꺼내야 할까요?",
      hint: "첫 두 개가 서로 다른 색일 때를 생각해보세요.",
      options: ["3개", "2개", "4개", "5개"],
      answer: 0,
      explanation: "처음 두 개는 빨강과 파랑으로 다를 수 있어요. 세 번째 양말은 둘 중 한 색이므로 반드시 같은 색 한 쌍이 생깁니다.",
    },
    {
      type: "조건 추론",
      prompt: "네 권의 책 Z, X, Y, W를 한 줄로 세워요. Z는 X보다 왼쪽이고, X는 Y보다 왼쪽이며, W는 Z보다 오른쪽이에요. 반드시 가장 왼쪽에 놓이는 책은?",
      hint: "왼쪽·오른쪽 조건을 화살표로 이어보세요.",
      options: ["Z", "X", "Y", "W"],
      answer: 0,
      explanation: "Z는 X보다 왼쪽이고 X는 Y보다 왼쪽이므로 Z는 X와 Y보다 왼쪽이에요. W도 Z보다 오른쪽이어야 하니 가장 왼쪽은 반드시 Z입니다.",
    },
  ];

  let questionIndex = 0;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let correctCount = 0;
  let answered = false;
  let currentChoices = [];

  const questionArea = document.querySelector("#question-area");
  const scoreElement = document.querySelector("#score");
  const questionCount = document.querySelector("#question-count");
  const streakLabel = document.querySelector("#streak-label");
  const progressBar = document.querySelector("#progress-bar");

  function renderQuestion() {
    answered = false;
    const question = questions[questionIndex];
    currentChoices = question.options.map((text, index) => ({ text, correct: index === question.answer }));
    for (let index = currentChoices.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [currentChoices[index], currentChoices[swapIndex]] = [currentChoices[swapIndex], currentChoices[index]];
    }
    questionCount.textContent = `문제 ${questionIndex + 1} / ${questions.length}`;
    streakLabel.textContent = `연속 정답 ${streak}`;
    progressBar.style.width = `${(questionIndex / questions.length) * 100}%`;
    questionArea.innerHTML = `
      <div class="question-label">${question.type} · ${String(questionIndex + 1).padStart(2, "0")}</div>
      <h3 class="question-text">${question.prompt}</h3>
      <p class="question-hint">✦ ${question.hint}</p>
      <div class="answers">${currentChoices.map((choice, index) => `
        <button class="answer-option" type="button" data-choice="${index}">
          <span class="choice-key">${String.fromCharCode(65 + index)}</span><span>${choice.text}</span>
        </button>`).join("")}</div>
      <p class="keyboard-tip">보기 버튼 또는 키보드 1–4로 답을 선택하세요</p>`;
  }

  function chooseAnswer(choice) {
    if (answered) return;
    answered = true;
    const question = questions[questionIndex];
    const isCorrect = currentChoices[choice]?.correct === true;
    const options = [...questionArea.querySelectorAll(".answer-option")];
    options.forEach((option, index) => {
      option.disabled = true;
      if (currentChoices[index].correct) option.classList.add("correct");
      else if (index === choice) option.classList.add("incorrect");
    });

    if (isCorrect) {
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      correctCount += 1;
      score += 100 + (streak - 1) * 20;
      scoreElement.textContent = score;
      streakLabel.textContent = `연속 정답 ${streak}`;
    } else {
      streak = 0;
      streakLabel.textContent = "다시 생각해봐요";
    }

    const feedback = document.createElement("div");
    feedback.className = `feedback ${isCorrect ? "correct-feedback" : "wrong-feedback"}`;
    feedback.innerHTML = `<div class="feedback-title">${isCorrect ? "정답이에요! ✨" : "아쉽지만 정답은 따로 있어요"}</div><p>${question.explanation}</p>`;
    questionArea.append(feedback);
    const next = document.createElement("button");
    next.type = "button";
    next.className = "next-button";
    next.innerHTML = questionIndex === questions.length - 1 ? "결과 보기 <span>→</span>" : "다음 문제 <span>→</span>";
    next.addEventListener("click", nextQuestion);
    questionArea.append(next);
  }

  function nextQuestion() {
    questionIndex += 1;
    if (questionIndex >= questions.length) {
      renderResult();
      return;
    }
    renderQuestion();
  }

  function renderResult() {
    questionCount.textContent = "챌린지 완료";
    streakLabel.textContent = `최고 연속 정답 ${bestStreak}`;
    progressBar.style.width = "100%";
    const gameIq = 70 + correctCount * 8;
    const message = correctCount === questions.length ? "완벽한 추리력이에요!" : correctCount >= 7 ? "논리력이 빛났어요!" : correctCount >= 4 ? "좋은 출발이에요!" : "다시 도전해볼까요?";
    questionArea.innerHTML = `
      <div class="challenge-result">
        <div class="result-medal iq-medal">${correctCount === questions.length ? "✦" : "✧"}</div>
        <div class="result-kicker">BRAIN CHALLENGE COMPLETE</div>
        <h3>${message}</h3>
        <p>열 문제를 끝까지 풀었어요. 다음 도전에서 기록을 높여보세요.</p>
        <div class="iq-score-label">게임 IQ 점수</div>
        <div class="iq-score">${gameIq}<small>점</small></div>
        <div class="brain-result-stats"><span>정답 ${correctCount} / ${questions.length}</span><span>획득 점수 ${score}</span><span>연속 정답 최고 ${bestStreak}</span></div>
        <p class="iq-result-disclaimer">놀이용 점수로, 표준화된 IQ 검사나 실제 지능 측정 결과가 아닙니다.</p>
        <button class="restart-quiz-button brain-restart" type="button">다시 도전하기 ↻</button>
      </div>`;
    questionArea.querySelector(".brain-restart").addEventListener("click", restart);
  }

  function restart() {
    questionIndex = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    scoreElement.textContent = "0";
    renderQuestion();
  }

  document.querySelector(".video-tabs").addEventListener("click", (event) => {
    const tab = event.target.closest("[data-video]");
    if (!tab) return;
    const video = videos[tab.dataset.video];
    document.querySelectorAll(".video-tab").forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-selected", String(selected));
    });
    document.querySelector("#video-player").src = `https://www.youtube-nocookie.com/embed/${video.id}?rel=0`;
    document.querySelector("#video-player").title = video.title;
    document.querySelector("#youtube-link").href = video.url;
    document.querySelector("#video-index").textContent = video.index;
  });

  questionArea.addEventListener("click", (event) => {
    const option = event.target.closest("[data-choice]");
    if (option) chooseAnswer(Number(option.dataset.choice));
  });

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!answered && /^[1-4]$/.test(event.key)) chooseAnswer(Number(event.key) - 1);
    else if (answered && event.key === "Enter") questionArea.querySelector(".next-button")?.click();
  });

  renderQuestion();
})();
