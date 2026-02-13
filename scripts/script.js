document.addEventListener("DOMContentLoaded", () => {
  // =========================================================
  // 1. ЛОГИКА ИНТРО И ВИДЕО
  // =========================================================
  const introSeenKey = "undertaleIntroSeen";
  const isHomePage =
    window.location.pathname.endsWith("index.html") ||
    window.location.pathname === "/";

  const introContainer = document.getElementById("intro-container");
  const startScreen = document.getElementById("start-screen");
  const introVideo = document.getElementById("intro-video");
  const skipPrompt = document.getElementById("skip-prompt");

  function finishIntro() {
    if (introVideo) introVideo.pause();
    if (introContainer) introContainer.classList.add("hidden");
    document.body.classList.add("intro-finished");
    sessionStorage.setItem(introSeenKey, "true");
  }

  if (isHomePage) {
    // Проверка: видели ли интро в этой сессии
    if (sessionStorage.getItem(introSeenKey) === "true") {
      if (startScreen) startScreen.classList.add("hidden");
      if (introContainer) introContainer.classList.add("hidden");
      document.body.classList.add("intro-finished");
    } else {
      // Запуск интро по клику
      startScreen?.addEventListener("click", () => {
        startScreen.classList.add("hidden");
        introVideo.play().catch((error) => {
          console.error("Ошибка видео:", error);
          finishIntro();
        });
        introContainer?.classList.remove("hidden");
        skipPrompt?.classList.remove("hidden");
      });

      introVideo?.addEventListener("ended", finishIntro);

      // Пропуск по нажатию Enter
      document.addEventListener("keydown", (event) => {
        const isPlaying = !introContainer?.classList.contains("hidden");
        if (isPlaying && event.key === "Enter") {
          finishIntro();
        }
      });
    }

    // Зацикливание видео с концовками (на 67 секунде)
    const endingVideo = document.getElementById("endings-video");
    if (endingVideo) {
      const restartTime = 67;
      endingVideo.addEventListener("timeupdate", () => {
        if (endingVideo.currentTime >= restartTime) {
          endingVideo.currentTime = 0;
        }
      });
    }
  } else {
    // Если мы не на главной, сразу показываем контент
    startScreen?.classList.add("hidden");
    introContainer?.classList.add("hidden");
    document.body.classList.add("intro-finished");
  }

  // =========================================================
  // 2. МОДАЛЬНОЕ ОКНО (КОНЦОВКИ)
  // =========================================================
  const modalOverlay = document.getElementById("modal-overlay");
  const modalText = document.getElementById("modal-text");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const endingLinks = document.querySelectorAll(".endings__link");

  const endingMessages = {
    neutral: "ВЫ УЖЕ НА НЕЙТРАЛЬНОМ ПУТИ",
    genocide: "ПОКА НЕДОСТУПНО",
    pacifist: "ПОКА НЕДОСТУПНО",
  };

  function showAlert(message) {
    if (!modalOverlay || !modalText) return;
    modalText.textContent = message;
    modalOverlay.classList.remove("hidden");
  }

  function hideModal() {
    modalOverlay?.classList.add("hidden");
  }

  // Обработчики для ссылок концовок
  endingLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const endingType = link.getAttribute("href")?.substring(1);
      const message = endingMessages[endingType] || "НЕИЗВЕСТНАЯ КОНЦОВКА";
      showAlert(message);
    });
  });

  // Закрытие модалки
  modalCloseBtn?.addEventListener("click", hideModal);
  modalOverlay?.addEventListener("click", (event) => {
    if (event.target === modalOverlay) hideModal();
  });
});
