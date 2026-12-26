window.ThmTasks = (function () {
  const solvedTasks = new Set();
  let operatorXp = 50;
  let streak = 1;
  const ranks = ["RECRUIT", "FIELD ANALYST", "TACTICAL OPERATOR", "CYBER SENTINEL", "ELITE COMMANDER"];

  function updateGamificationHud() {
    const totalTasks = Object.keys(window.LabData.SCENARIOS || {}).length || 11;
    const lvl = Math.min(5, Math.floor(operatorXp / 250) + 1);
    const nextCap = lvl * 250;
    const pct = Math.min(100, Math.round((operatorXp / nextCap) * 100));

    const elLvl = document.getElementById("hudLevel");
    const elXpVal = document.getElementById("hudXpVal");
    const elXpFill = document.getElementById("hudXpFill");
    const elStreak = document.getElementById("hudStreak");
    const elBadges = document.getElementById("hudBadges");
    const elRank = document.getElementById("operatorRank");

    if (elLvl) elLvl.textContent = String(lvl).padStart(2, "0");
    if (elXpVal) elXpVal.textContent = `${operatorXp} / ${nextCap} XP`;
    if (elXpFill) elXpFill.style.width = `${pct}%`;
    if (elStreak) elStreak.textContent = String(streak);
    if (elBadges) elBadges.textContent = `${ Math.max(1, solvedTasks.size)}/${totalTasks}`;
    if (elRank) elRank.textContent = `RANK: ${ranks[lvl - 1]}`;
  }

  function buildTaskQaHtml(sc) {
    if (!sc.question) return "";
    return `
      <div class="thm-qa-box" data-task="${sc.id}">
        <div class="thm-question">🎯 MISSION OBJECTIVE (+150 XP): ${sc.question}</div>
        <div class="thm-input-row">
          <input
            type="text"
            class="thm-ans-input"
            id="ans-${sc.id}"
            placeholder="${sc.placeholder || "Answer..."}"
            autocomplete="off"
          />
          <button class="btn btn-thm-submit" data-submit="${sc.id}">Verify</button>
          <button class="btn btn-thm-hint" data-hint="${sc.id}" title="Xem gợi ý chiến thuật">💡</button>
        </div>
        <div class="thm-feedback hidden" id="fb-${sc.id}"></div>
      </div>
    `;
  }

  function handleContainerClick(e, onProgressUpdate) {
    const submitBtn = e.target.closest(".btn-thm-submit");
    if (submitBtn) {
      checkAnswer(submitBtn.getAttribute("data-submit"), onProgressUpdate);
      return true;
    }
    const hintBtn = e.target.closest(".btn-thm-hint");
    if (hintBtn) {
      showHint(hintBtn.getAttribute("data-hint"));
      return true;
    }
    return false;
  }

  function handleContainerKeydown(e, onProgressUpdate) {
    if (e.key === "Enter" && e.target.classList.contains("thm-ans-input")) {
      const box = e.target.closest(".thm-qa-box");
      if (box) checkAnswer(box.getAttribute("data-task"), onProgressUpdate);
    }
  }

  function checkAnswer(taskId, onProgressUpdate) {
    const sc = window.LabData.SCENARIOS[taskId];
    const input = document.getElementById(`ans-${taskId}`);
    const fb = document.getElementById(`fb-${taskId}`);
    const card = document.getElementById(`card-${taskId}`);
    if (!sc || !input || !fb) return;

    const val = input.value.trim().toLowerCase();
    const isCorrect = sc.answers.some((a) => a.toLowerCase() === val);

    fb.classList.remove("hidden", "thm-hint-text", "thm-wrong", "thm-correct");
    if (isCorrect) {
      if (!solvedTasks.has(taskId)) {
        solvedTasks.add(taskId);
        operatorXp += 150;
        streak += 1;
        updateGamificationHud();
      }
      fb.classList.add("thm-correct");
      fb.textContent = `✓ MISSION ACCOMPLISHED! +150 XP (🔥 Streak x${streak})`;
      input.disabled = true;
      if (card) card.classList.add("task-solved");
      window.LabAudio.playAlertBeep("info");
      if (onProgressUpdate) {
        onProgressUpdate(solvedTasks.size, Object.keys(window.LabData.SCENARIOS).length);
      }
    } else {
      streak = 1;
      updateGamificationHud();
      fb.classList.add("thm-wrong");
      fb.textContent = "✕ Chưa chính xác. Chuỗi Streak đã reset về 1.";
    }
  }

  function showHint(taskId) {
    const sc = window.LabData.SCENARIOS[taskId];
    const fb = document.getElementById(`fb-${taskId}`);
    if (!sc || !fb) return;

    fb.classList.remove("hidden", "thm-wrong", "thm-correct");
    fb.classList.add("thm-hint-text");
    fb.textContent = `💡 Tactical Intel: ${sc.hint}`;
  }

  function resetAll() {
    solvedTasks.clear();
    operatorXp = 50;
    streak = 1;
    updateGamificationHud();
    document.querySelectorAll(".thm-ans-input").forEach((inp) => {
      inp.value = "";
      inp.disabled = false;
    });
    document.querySelectorAll(".thm-feedback").forEach((fb) => {
      fb.className = "thm-feedback hidden";
      fb.textContent = "";
    });
    document.querySelectorAll(".scenario-card.task-solved").forEach((c) => {
      c.classList.remove("task-solved");
    });
  }

  return { buildTaskQaHtml, handleContainerClick, handleContainerKeydown, resetAll, updateGamificationHud };
})();
