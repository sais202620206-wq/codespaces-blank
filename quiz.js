(() => {
  "use strict";

  const videos = {
    first: {
      id: "w94I6eEWDgY",
      url: "https://youtu.be/w94I6eEWDgY",
      title: "창의력 문제 참고 영상",
      index: "01",
    },
    second: {
      id: "fO7ECKL8N5E",
      url: "https://youtu.be/fO7ECKL8N5E",
      title: "창의적으로 접근하는 문제 모음",
      index: "02",
    },
  };

  const questions = [
    {
      prompt: "두 개의 밧줄은 각각 다 타는 데 정확히 60분이 걸리지만, 타는 속도는 구간마다 일정하지 않아요. 45분을 재려면?",
      hint: "밧줄을 양쪽에서 태우면 걸리는 시간이 어떻게 될까요?",
      options: ["첫 밧줄 양 끝과 둘째 밧줄 한쪽 끝을 함께 태운다. 첫 밧줄이 다 타면 둘째 밧줄의 반대쪽도 태운다.", "한 밧줄을 45분 태운 뒤 끈다.", "두 밧줄을 한쪽씩 태워 다 타는 시간을 비교한다.", "첫 밧줄을 반으로 잘라 한쪽씩 태운다."],
      answer: 0,
      explanation: "첫 밧줄은 양 끝에서 타므로 30분 만에 끝나요. 그때 둘째 밧줄의 반대쪽도 태우면, 남은 부분은 양쪽에서 타서 15분 뒤 끝나요. 합하면 45분입니다.",
    },
    {
      prompt: "방 밖에 스위치 3개가 있고 방 안에는 전구 1개가 있어요. 전구에 연결된 스위치를 찾으려면, 방에 한 번만 들어갈 수 있을 때 어떻게 할까요?",
      hint: "전구가 켜져 있을 때와 꺼진 뒤에도 남는 흔적을 생각해보세요.",
      options: ["첫 번째 스위치를 잠깐 켰다 끄고, 두 번째 스위치를 켠 뒤 방에 들어간다.", "세 스위치를 모두 켠 뒤 하나씩 끈다.", "첫 번째 스위치를 켜고 방에 들어가 전구를 흔든다.", "스위치를 동시에 모두 눌러본다."],
      answer: 0,
      explanation: "첫 번째 스위치를 몇 분 켰다가 끄고, 두 번째를 켠 채 들어가요. 켜진 전구는 두 번째, 꺼졌지만 따뜻한 전구는 첫 번째, 차가운 전구는 세 번째 스위치에 연결돼 있습니다.",
    },
    {
      prompt: "겉보기에 똑같은 공 8개 중 하나만 더 무거워요. 양팔저울을 두 번만 써서 무거운 공을 찾는 가장 좋은 방법은?",
      hint: "한 번의 저울질 결과는 왼쪽이 무거움·오른쪽이 무거움·균형, 세 가지예요.",
      options: ["공 3개와 3개를 비교하고, 균형이면 남은 2개를 비교한다.", "공 4개와 4개를 비교하고, 무거운 쪽 4개를 한 번 더 잰다.", "공 하나씩 2개를 비교하고 무거운 쪽을 고른다.", "공 2개와 2개를 비교한 뒤 남은 공을 하나씩 비교한다."],
      answer: 0,
      explanation: "3개 대 3개를 재요. 균형이면 남은 2개 중 하나이고, 기울면 무거운 쪽 3개 중 하나예요. 두 번째 저울질로 각각 찾을 수 있습니다.",
    },
    {
      prompt: "다리 하나를 건너는 데 네 사람은 각각 1분, 2분, 7분, 10분이 걸려요. 손전등은 하나뿐이고 한 번에 최대 두 명만 건널 수 있어요. 모두 건너는 최소 시간은?",
      hint: "느린 두 사람이 함께 건널 때, 빠른 사람 둘을 어떻게 왕복에 활용할까요?",
      options: ["17분", "18분", "19분", "20분"],
      answer: 0,
      explanation: "1·2분 사람이 건너고(2), 1분 사람이 돌아와요(1). 7·10분 사람이 건너고(10), 2분 사람이 돌아온 뒤(2), 1·2분 사람이 함께 건너면(2) 총 17분입니다.",
    },
    {
      prompt: "시계가 6번 울리는 데 5초가 걸려요. 12번 울리는 데는 몇 초가 걸릴까요?",
      hint: "종이 울리는 횟수가 아니라, 첫 종과 마지막 종 사이의 간격 수를 세어보세요.",
      options: ["11초", "10초", "12초", "15초"],
      answer: 0,
      explanation: "6번 울릴 때 간격은 5개이고, 이 간격들이 5초이므로 간격 하나는 1초예요. 12번 울릴 때는 간격이 11개라서 11초입니다.",
    },
    {
      prompt: "기계 5대가 똑같은 물건 5개를 만드는 데 5분 걸려요. 같은 속도의 기계 100대가 물건 100개를 만들려면?",
      hint: "기계 한 대가 물건 하나를 만드는 시간부터 구해보세요.",
      options: ["5분", "20분", "100분", "500분"],
      answer: 0,
      explanation: "기계 5대가 5분 동안 각각 물건 하나씩 만들면 5개가 됩니다. 따라서 기계 한 대가 하나를 만드는 데 5분이고, 기계 100대는 동시에 100개를 5분 만에 만들어요.",
    },
    {
      prompt: "사과 상자, 배 상자, 사과와 배가 섞인 상자가 있어요. 상자 라벨은 모두 틀렸고, 과일 하나만 꺼내 볼 수 있어요. 어느 라벨의 상자에서 꺼내야 할까요?",
      hint: "라벨이 ‘사과와 배’라고 적힌 상자는 실제로 혼합 상자일 수 없어요.",
      options: ["‘사과와 배’ 라벨이 붙은 상자", "‘사과’ 라벨이 붙은 상자", "‘배’ 라벨이 붙은 상자", "어느 상자든 상관없다"],
      answer: 0,
      explanation: "모든 라벨이 틀렸으므로 ‘사과와 배’ 상자는 사과만 있거나 배만 있어요. 하나를 꺼내면 그 상자를 확정할 수 있고, 남은 두 상자도 라벨이 모두 틀렸다는 조건으로 구분됩니다.",
    },
    {
      prompt: "3리터와 5리터짜리 물통만 있어요. 눈금은 없을 때 물을 정확히 4리터 만들려면?",
      hint: "5리터 물통에 남은 물을, 3리터 물통의 빈 공간만큼 옮겨보세요.",
      options: ["5리터를 채워 3리터에 붓고, 3리터를 비운 뒤 남은 2리터를 옮기고 다시 5리터를 채운다.", "3리터 물통을 두 번 가득 채워 5리터에 붓는다.", "5리터를 가득 채운 다음 반을 버린다.", "두 물통을 번갈아 가득 채우고 비운다."],
      answer: 0,
      explanation: "5리터를 채워 3리터에 부으면 5리터 통에 2리터가 남아요. 이 2리터를 3리터 통에 옮기고, 5리터 통을 다시 가득 채워 3리터 통이 찰 때까지 1리터를 부으면 5리터 통에 정확히 4리터가 남습니다.",
    },
  ];

  let questionIndex = 0;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let correctCount = 0;
  let answered = false;

  const questionArea = document.querySelector("#question-area");
  const scoreElement = document.querySelector("#score");
  const questionCount = document.querySelector("#question-count");
  const streakLabel = document.querySelector("#streak-label");
  const progressBar = document.querySelector("#progress-bar");

  function renderQuestion() {
    answered = false;
    const question = questions[questionIndex];
    questionCount.textContent = `문제 ${questionIndex + 1} / ${questions.length}`;
    streakLabel.textContent = `연속 정답 ${streak}`;
    progressBar.style.width = `${(questionIndex / questions.length) * 100}%`;
    questionArea.innerHTML = `
      <div class="question-label">QUESTION ${String(questionIndex + 1).padStart(2, "0")} · 창의적 사고</div>
      <h3 class="question-text">${question.prompt}</h3>
      <p class="question-hint">✦ ${question.hint}</p>
      <div class="answers">${question.options.map((option, index) => `
        <button class="answer-option" type="button" data-choice="${index}">
          <span class="choice-key">${String.fromCharCode(65 + index)}</span><span>${option}</span>
        </button>`).join("")}</div>
      <p class="keyboard-tip">보기 버튼을 누르거나 키보드 1–4를 눌러 답을 선택하세요</p>`;
  }

  function chooseAnswer(choice) {
    if (answered) return;
    answered = true;
    const question = questions[questionIndex];
    const isCorrect = choice === question.answer;
    const options = [...questionArea.querySelectorAll(".answer-option")];
    options.forEach((option, index) => {
      option.disabled = true;
      if (index === question.answer) option.classList.add("correct");
      else if (index === choice) option.classList.add("incorrect");
    });

    if (isCorrect) {
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      correctCount += 1;
      score += 100 + Math.max(0, streak - 1) * 25;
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
    questionCount.textContent = "퀴즈 완료";
    streakLabel.textContent = "잘했어요!";
    progressBar.style.width = "100%";
    const message = correctCount === questions.length ? "완벽해요, 두뇌 천재!" : correctCount >= 5 ? "멋져요, 발상이 빛나요!" : "생각의 틀을 한 번 더 깨봐요!";
    questionArea.innerHTML = `
      <div class="result-view">
        <div class="result-medal">${correctCount === questions.length ? "✦" : "✧"}</div>
        <div class="result-kicker">CHALLENGE COMPLETE</div>
        <h3>${message}</h3>
        <p>정답을 맞히는 과정에서 새로운 관점을 연습했어요.</p>
        <div class="result-score">${score}<span>점</span></div>
        <div class="result-details"><span>정답 ${correctCount} / ${questions.length}</span><span>최고 연속 정답 ${bestStreak}</span></div>
        <button class="restart-quiz-button" type="button">다시 도전하기 ↻</button>
      </div>`;
    questionArea.querySelector(".restart-quiz-button").addEventListener("click", restart);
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
