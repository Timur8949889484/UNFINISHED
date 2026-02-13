import { CHARACTER_DATA } from "./characterData.js";

document.addEventListener("DOMContentLoaded", () => {
  const battleBarsContainer = document.querySelector(".battle-bars-container");

  const modalOverlay = document.getElementById("modal-overlay");
  const modalText = document.getElementById("modal-text");
  let modalCloseBtn = document.getElementById("modal-close-btn");
  const friskCard = document.querySelector(
    '.character-card[data-character-name="Фриск"]',
  );
  const endingLinks = document.querySelectorAll(".endings__link");
  const battleTabButton = document.querySelector(
    '.tab-button[data-tab="battle"]',
  );
  const charModal = document.getElementById("character-modal");
  const charModalOverlay = document.getElementById("character-modal-overlay");

  const charModalCloseBtn = document.getElementById("character-modal-close");
  const tabButtons = document.querySelectorAll(
    "#character-modal .modal-tabs .tab-button",
  );
  const tabContents = document.querySelectorAll(
    "#character-modal .modal-content-wrapper .tab-content",
  );

  const modalTitle = document.getElementById("character-modal-name");
  const descText = document.getElementById("tab-description-text");
  const descImageMain = document.getElementById("desc-image-main");

  const historyText = document.getElementById("tab-history-text");

  const battleSprite = document.getElementById("battle-sprite");

  const playerHpDisplay = document.getElementById("player-hp-display");
  const playerHpFill = document.getElementById("player-hp-fill");
  const playerNameDisplay = document.getElementById("player-name-display");
  const playerHpCounter = document.getElementById("player-hp-counter");
  const playerUrDisplay = document.getElementById("player-ur-display");

  const INITIAL_STATS = CHARACTER_DATA.PLAYER_STATS;

  let player = {
    hp: INITIAL_STATS.initialHP,
    maxHp: INITIAL_STATS.maxHP,
    UR: INITIAL_STATS.UR,
    name: INITIAL_STATS.name,
  };

  let currentHP = 100;
  let currentMercy = 0;

  const MAX_LEVEL = 100;
  const MIN_LEVEL = 0;

  const attackButton = document.querySelector(".battle-option-image.fight");
  const mercyButton = document.querySelector(".battle-option-image.mercy");
  const battleUI = document.querySelector(".battle-ui");
  let damageStep = 20;
  let mercyStep = 20;

  const heartSprite = document.getElementById("heart-sprite");

  const HEART_SPEED = 5;
  let isBattleActive = false;
  let isMettatonPhaseTransition = false;
  let waitingForFinalAction = false;
  let sansAttackIntervals = [];

  const battleButtons = [attackButton, mercyButton].filter(
    (btn) => btn !== null,
  );

  const KEY_MAP = {
    a: "left",
    ф: "left",
    arrowleft: "left",
    d: "right",
    в: "right",
    arrowright: "right",
    z: "action",
    я: "action",
    enter: "action",
  };

  const keysPressed = {
    left: false,
    right: false,
    action: false,
  };

  let activeAttacks = [];

  let animationFrameId = null;
  let playerIsMoving = false;

  let currentEnemyDamage = 0;

  let fireballs = [];

  let attackIntervalId = null;
  let aimingAttackIntervalId = null;
  let soulPhaseIntervalId = null;

  let isTabActive = true;

  let isInvulnerable = false;
  const INVULNERABILITY_DURATION = 3000;

  const gameOverVideoContainer = document.getElementById(
    "game-over-video-container",
  );
  const gameOverVideoElement = document.getElementById("game-over-video");
  const DEATH_VIDEO_URL = "../videos/Death.mp4";

  const slashGifContainer = document.getElementById("slash-gif-container");
  const SLASH_GIF_URL = "../videos/slash.gif";

  let isTorielMercyMode = false;

  const monsterDialogContainer = document.getElementById(
    "monster-dialog-container",
  );
  const monsterDialogText = document.getElementById("monster-dialog-text");

  let currentMercyPresses = 0;
  let isFloweyDialogueActive = false;
  let currentMonsterName = "";
  let isFloweyAngryAndStatic = false;

  function getSavedProgress() {
    return {
      defeated: JSON.parse(localStorage.getItem("defeatedMonsters") || "[]"),
      spared: JSON.parse(localStorage.getItem("sparedMonsters") || "[]"),
    };
  }

  let isTyping = false;
  let currentDialogueIndex = 0;
  let currentBattleData = null;

  const floweyDeathVideoContainer = document.getElementById(
    "floweyDeathVideoContainer",
  );
  const floweyDeathVideo = document.getElementById("floweyDeathVideo");

  const BASE_OPACITY = 0.1;
  const OPACITY_STEP = 0.05;

  let battleAnimationInterval = null;
  let currentFrameIndex = 0;
  let animationDirection = 1;

  let GLOBAL_VOLUME = 0.4;
  const audioToggle = document.getElementById("modal-audio-toggle");
  let isMuted = false;
  let currentAudio = new Audio();
  currentAudio.loop = true;
  const finalBattleBtn = document.getElementById("final-battle-btn");
  const finalIntroOverlay = document.getElementById("final-intro-overlay");
  const finalIntroVideo = document.getElementById("final-intro-video");
  const finalVideos = [
    "../videos/флауиомегаинтро.mp4",
    "../videos/флауиомегаинтро1.mp4",
  ];
  let currentVideoIdx = 0;
  const omegaVideoElement = document.createElement("video");
  omegaVideoElement.className = "omega-sprite-video hidden";
  omegaVideoElement.loop = true;
  omegaVideoElement.muted = true;

  const bossVideo = document.getElementById("boss-video-element");
  let omegaHits = 0;
  let currentOmegaPhase = 0;
  let isSoulSavingPhase = false;
  const SOUL_COLORS = [
    { main: "#00ffff", glow: "rgba(0, 255, 255, 0.2)" },
    { main: "#ff8c00", glow: "rgba(255, 140, 0, 0.6)" },
    { main: "#0000ff", glow: "rgba(0, 0, 255, 0.6)" },
    { main: "#ff00ff", glow: "rgba(255, 0, 255, 0.6)" },
    { main: "#00ff00", glow: "rgba(0, 255, 0, 0.6)" },
    { main: "#ffff00", glow: "rgba(255, 255, 0, 0.6)" },
  ];
  let soulTimerValue = 5;
  let isHelpActive = false;
  let isActReady = false;
  let isActCaught = false;
  let isOmega = false;

  let currentTypewriterTimeout = null;
  let omegaBombIntervalId = null;
  let omegaUndyneIntervalId = null;

  let purpleNotebookInterval = null;

  const purpleDamageWords = [
    "TRAPPED",
    "NO HOPE",
    "PAIN",
    "STRUGGLE",
    "SADNESS",
  ];
  const purpleHealWords = ["HOPE", "DREAM", "FAITH", "LOVE", "STAY DETERMINED"];
  let greenPanInterval = null;
  let yellowGunInterval = null;
  let yellowGunTracker = null;

  let isFinalBossStage = false;
  let finalFloweyHP = 20;
  let finalPhaseTimers = [];

  let finaleHealCycleInterval = null;

  function switchToTab(tabName) {
    tabButtons.forEach((btn) => {
      const isActive = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("active", isActive);
    });

    tabContents.forEach((content) => {
      const isActive = content.id === `tab-${tabName}`;
      content.classList.toggle("hidden", !isActive);
    });

    if (tabName === "battle") {
      const charData = CHARACTER_DATA[modalTitle.textContent];
      if (charData && charData.battle) {
        if (charData.battle.battleSprites) {
          startBattleAnimation(charData.battle.battleSprites);
        } else if (
          modalTitle.textContent === "Меттатон" &&
          currentBattleData.phase === 2 &&
          currentBattleData.secondPhaseBattleSprites
        ) {
          startBattleAnimation(currentBattleData.secondPhaseBattleSprites);
        }
      }
    } else {
      stopBattleAnimation();
    }
  }

  function hideModal() {
    if (!modalOverlay || !modalCloseBtn) return;

    modalOverlay.classList.add("hidden");

    const modalYesBtn = document.getElementById("modal-yes-btn");
    if (modalYesBtn) modalYesBtn.remove();

    modalCloseBtn.textContent = "ОК";

    const newModalCloseBtn = modalCloseBtn.cloneNode(true);
    modalCloseBtn.replaceWith(newModalCloseBtn);
    modalCloseBtn = newModalCloseBtn;

    modalCloseBtn.addEventListener("click", hideModal);

    document.body.style.overflow = "";

    stopBattleAnimation();
  }

  function showConfirmation(message, onConfirm, options = {}) {
    const defaultOptions = {
      showCancel: true,
      confirmText: "ДА",
      cancelText: "НЕТ",
    };
    const finalOptions = { ...defaultOptions, ...options };

    if (!modalOverlay || !modalText || !modalCloseBtn) return;

    modalText.textContent = message;
    let buttonGroup = document.getElementById("modal-button-group");

    let oldModalYesBtn = document.getElementById("modal-yes-btn");
    let oldModalCloseBtn = document.getElementById("modal-close-btn");
    if (oldModalYesBtn) oldModalYesBtn.remove();
    if (oldModalCloseBtn) oldModalCloseBtn.remove();

    let modalCancelBtn = document.createElement("button");
    modalCancelBtn.id = "modal-close-btn";
    modalCancelBtn.textContent = finalOptions.cancelText;
    modalCancelBtn.className = "modal-btn";

    modalCancelBtn.style.display = finalOptions.showCancel ? "" : "none";

    modalCancelBtn.addEventListener("click", hideModal);

    let modalConfirmBtn = document.createElement("button");
    modalConfirmBtn.id = "modal-yes-btn";
    modalConfirmBtn.textContent = finalOptions.confirmText;
    modalConfirmBtn.className = "modal-btn";

    modalConfirmBtn.addEventListener("click", () => {
      hideModal();
      onConfirm();
    });

    buttonGroup.appendChild(modalConfirmBtn);

    buttonGroup.appendChild(modalCancelBtn);

    modalOverlay.classList.remove("hidden");
  }

  function showSimpleModal(message) {
    hideModal();

    if (!modalText) return;
    modalText.textContent = message;

    modalCloseBtn.textContent = "ОК";

    document.body.style.overflow = "hidden";

    modalOverlay.classList.remove("hidden");
  }

  if (friskCard) {
    friskCard.addEventListener("click", (event) => {
      event.stopPropagation();

      showSimpleModal("это вы");
    });
  }
  function checkFinalUnlock() {
    if (!finalBattleBtn) return;

    if (localStorage.getItem("game_final_completed") === "true") {
      finalBattleBtn.classList.add("completed-btn");
      finalBattleBtn.style.filter = "grayscale(100%)";
      return;
    }

    const progress = getSavedProgress();
    const totalCompleted = progress.defeated.length + progress.spared.length;

    if (totalCompleted >= 6) {
      finalBattleBtn.classList.remove("locked");
      finalBattleBtn.classList.add("unlocked");
    }
  }

  function startFinalSequence() {
    currentVideoIdx = 0;

    if (finalIntroOverlay && finalIntroVideo) {
      finalIntroVideo.controls = false;

      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";

      finalIntroOverlay.classList.remove("hidden");
      playNextFinalVideo();
    }
  }

  function playNextFinalVideo() {
    if (currentVideoIdx < finalVideos.length) {
      finalIntroVideo.src = finalVideos[currentVideoIdx];

      finalIntroVideo.play().catch((error) => {
        console.error("Ошибка видео:", error);
        endFinalIntro();
      });

      finalIntroVideo.onended = () => {
        currentVideoIdx++;
        playNextFinalVideo();
      };
    } else {
      endFinalIntro();
    }
  }

  function endFinalIntro() {
    if (finalIntroVideo) finalIntroVideo.pause();
    if (finalIntroOverlay) {
      finalIntroOverlay.classList.add("hidden");
    }

    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";

    console.log("Интро завершено. Открываем окно боя...");

    openCharacterModal("ОмегаФлауи");

    setTimeout(() => {
      switchToTab("battle");
    }, 100);
  }

  function handleGameOver() {
    forceStopAllLogic();
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    isBattleActive = false;
    stopGameLoop();
    stopEnemyAttack();

    const monsterName = modalTitle.textContent.trim();
    const isOmega = CHARACTER_DATA[monsterName]?.isOmega || false;

    if (isOmega) {
      localStorage.setItem("omegaContinuePhase", currentOmegaPhase);
      localStorage.setItem("isOmegaDeath", "true");
      localStorage.setItem(
        "isOmegaFinale",
        isFinalBossStage ? "true" : "false",
      );
      battleUI?.style.setProperty("display", "none", "important");
      heartSprite?.style.setProperty("display", "none", "important");
      charModalOverlay?.classList.add("hidden");

      playFloweyDefeatSequence(gameOverVideoContainer, gameOverVideoElement);
      return;
    }

    battleUI?.style.setProperty("display", "none", "important");
    heartSprite?.style.setProperty("display", "none", "important");
    charModalOverlay?.classList.add("hidden");

    if (!gameOverVideoContainer || !gameOverVideoElement) {
      setTimeout(() => window.location.reload(), 2000);
      return;
    }

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    gameOverVideoElement.removeAttribute("controls");
    gameOverVideoElement.src = DEATH_VIDEO_URL;
    gameOverVideoContainer.classList.remove("hidden");
    gameOverVideoElement.load();
    gameOverVideoElement.play();

    const videoEndListener = () => {
      gameOverVideoElement.removeEventListener("ended", videoEndListener);
      localStorage.setItem("hasGameReloadedAfterDeath", "true");
      window.location.reload();
    };
    gameOverVideoElement.addEventListener("ended", videoEndListener);
  }

  function takeDamage(damage) {
    if (player.hp <= 0 || isInvulnerable) {
      return;
    }

    player.hp -= damage;
    if (player.hp < 0) {
      player.hp = 0;
    }

    updatePlayerHpDisplay(player.hp, player.maxHp);

    const monsterName = modalTitle.textContent;
    if (monsterName === "Ториэль" && player.hp === 1) {
      if (!isTorielMercyMode) {
        isTorielMercyMode = true;

        const torielData = CHARACTER_DATA[monsterName].battle;
        if (torielData && torielData.lowHPSprite) {
          battleSprite.src = torielData.lowHPSprite;
        }
        console.log("Ториэль: Активация режима пощады. HP равно 1.");
      }
    }
    isInvulnerable = true;

    startInvulnerabilityBlink();

    setTimeout(() => {
      isInvulnerable = false;
      stopInvulnerabilityBlink();

      checkCollisions();

      console.log("Неуязвимость завершена.");
    }, INVULNERABILITY_DURATION);
    if (player.hp === 0) {
      handleGameOver();
    }
  }

  let blinkIntervalId = null;

  function startInvulnerabilityBlink() {
    if (!heartSprite) return;

    blinkIntervalId = setInterval(() => {
      if (heartSprite.style.visibility === "hidden") {
        heartSprite.style.visibility = "visible";
      } else {
        heartSprite.style.visibility = "hidden";
      }
    }, 100);
  }

  function stopInvulnerabilityBlink() {
    if (blinkIntervalId !== null) {
      clearInterval(blinkIntervalId);
      blinkIntervalId = null;
    }
    if (heartSprite) {
      heartSprite.style.visibility = "visible";
    }
  }

  function torielFallingFireballs(damage, spriteUrl, attackData) {
    const battleViewContainer = document.getElementById("tab-battle");
    const monsterName = modalTitle.textContent.trim();

    const activeTab = document
      .querySelector(".tab-button.active")
      ?.getAttribute("data-tab");
    if (!isBattleActive || !battleViewContainer || activeTab !== "battle")
      return;

    const isSoulPhaseActive = isSoulSavingPhase || isHelpActive;
    const isActItem = isSoulPhaseActive && isActReady && !isHelpActive;
    const isHealingPhase = isSoulPhaseActive && isHelpActive;
    const omegaCheck = CHARACTER_DATA[monsterName]?.isOmega || false;
    const isAsgore = monsterName === "Азгор";

    const fireball = document.createElement("img");
    fireball.className = "fireball-attack-sprite";
    fireball.style.position = "absolute";
    fireball.style.opacity = "0";

    if (isHealingPhase) {
      fireball.src =
        currentOmegaPhase === 2
          ? "../images/туфлихилка.png"
          : "../images/перчатка1.png";
      fireball.classList.add(
        currentOmegaPhase === 2 ? "omega-blue-heal" : "omega-orange-heal",
      );
    } else if (isActItem) {
      fireball.src = "../images/act.jpg";
      fireball.style.width = "100px";
      fireball.style.height = "240px";
      fireball.style.zIndex = "10002";
    } else if (isSoulPhaseActive) {
      if (currentOmegaPhase === 2) {
        fireball.src = "../images/туфля.png";

        fireball.classList.add("omega-blue-fire");
      } else {
        fireball.src = "../images/перчатка.png";

        fireball.classList.add("omega-orange-fire");
      }
    } else {
      fireball.src = spriteUrl;
      if (omegaCheck) fireball.classList.add("omega-fireball");

      if (monsterName === "Папирус")
        fireball.classList.add("bone-attack-sprite");
      if (monsterName === "Андайн")
        fireball.classList.add("spear-attack-sprite");
    }

    const startY =
      isActItem || isHealingPhase
        ? -100
        : attackData?.startY !== undefined
          ? attackData.startY
          : 10;
    const randomX = Math.random() * (battleViewContainer.offsetWidth - 100);
    fireball.style.left = `${randomX}px`;
    fireball.style.top = `${startY}px`;

    battleViewContainer.appendChild(fireball);
    fireballs.push(fireball);

    const chargeTime = omegaCheck && !isSoulPhaseActive ? 200 : 1000;
    fireball.style.transition = `opacity ${chargeTime / 1000}s ease-in`;

    let currentY = startY;
    let isCharging = true;
    let isFading = false;

    const handleActPress = (e) => {
      const key = e.key.toLowerCase();
      if ((key === "я" || key === "z" || e.key === "Enter") && isActItem) {
        const heartRect = heartSprite.getBoundingClientRect();
        const fireRect = fireball.getBoundingClientRect();
        if (
          heartRect.left < fireRect.right &&
          heartRect.right > fireRect.left &&
          heartRect.top < fireRect.bottom &&
          heartRect.bottom > fireRect.top
        ) {
          if (!isActCaught) {
            isActCaught = true;
            document.removeEventListener("keydown", handleActPress);
            fireball.remove();
            triggerHelpSequence();
          }
        }
      }
    };
    if (isActItem) document.addEventListener("keydown", handleActPress);

    function animateFireball() {
      const currentTab = document
        .querySelector(".tab-button.active")
        ?.getAttribute("data-tab");

      if (
        !isBattleActive ||
        currentTab !== "battle" ||
        (!omegaCheck && !isAsgore && isFloweyDialogueActive)
      ) {
        if (isActItem) document.removeEventListener("keydown", handleActPress);
        fireball.remove();
        fireballs = fireballs.filter((f) => f !== fireball);
        return;
      }

      if (!isCharging && !isFading) {
        const speed = isHealingPhase
          ? 4
          : isActItem
            ? 3
            : attackData.speed || 10;
        currentY += speed;
        fireball.style.top = `${currentY}px`;
      }

      const heartRect = heartSprite?.getBoundingClientRect();
      const fireballRect = fireball.getBoundingClientRect();

      if (
        heartRect &&
        heartSprite.style.visibility !== "hidden" &&
        fireballRect.right > heartRect.left &&
        fireballRect.left < heartRect.right &&
        fireballRect.bottom > heartRect.top &&
        fireballRect.top < heartRect.bottom
      ) {
        if (isHealingPhase) {
          healPlayer(10);
          isFading = true;
        } else if (isActItem) {
          if (!fireball.src.includes("actactive.jpg"))
            fireball.src = "../images/actactive.jpg";
        } else {
          if (
            monsterName === "Ториэль" &&
            typeof isTorielMercyMode !== "undefined" &&
            isTorielMercyMode
          ) {
            isFading = true;
            fireball.style.transition = "opacity 0.5s ease-out";
            fireball.style.opacity = "0";
          } else {
            takeDamage(damage);
            isFading = true;
          }
        }

        if (isFading && !isTorielMercyMode) {
          fireball.remove();
          fireballs = fireballs.filter((f) => f !== fireball);
          return;
        }
      } else {
        if (isActItem && fireball.src.includes("actactive.jpg"))
          fireball.src = "../images/act.jpg";
      }

      const containerHeight = battleViewContainer.offsetHeight;
      const removalLimit = isActItem
        ? containerHeight + 100
        : omegaCheck
          ? 889
          : attackData?.endY || 750;

      if (currentY > removalLimit) {
        if (isActItem && !isActCaught) {
          document.removeEventListener("keydown", handleActPress);
          console.log("[СИСТЕМА] ACT пропущен! Перезапуск фазы...");

          setTimeout(() => {
            if (isSoulSavingPhase && !isHelpActive) {
              startSoulPhaseAttack(false);
            }
          }, 500);
        }
        fireball.remove();
        fireballs = fireballs.filter((f) => f !== fireball);
        return;
      }

      if (isFading && isTorielMercyMode) {
        setTimeout(() => {
          fireball.remove();
          fireballs = fireballs.filter((f) => f !== fireball);
        }, 500);
        return;
      }

      requestAnimationFrame(animateFireball);
    }

    setTimeout(() => {
      fireball.style.opacity = "1";
    }, 10);
    setTimeout(() => {
      isCharging = false;
      fireball.style.transition = "none";
    }, chargeTime);

    animateFireball();
  }

  function undyneAimingSpears(
    damage,
    spriteUrl,
    attackData,
    isOmegaBossAttack = false,
  ) {
    const battleViewContainer = document.getElementById("tab-battle");
    if (!battleViewContainer || !isBattleActive) return;

    const isOmegaPhase = isSoulSavingPhase || isHelpActive;
    const isHealingPhase = isOmegaPhase && isHelpActive;

    const spear = document.createElement("img");
    spear.style.position = "absolute";
    spear.style.opacity = "0";
    spear.style.transition = "opacity 0.8s ease-in, filter 0.3s ease-in-out";
    spear.classList.add("undyne-spear-projectile");

    if (isHealingPhase) {
      spear.src =
        currentOmegaPhase === 2
          ? "../images/туфлихилка.png"
          : "../images/хилка1.png";
      spear.style.width = "50px";
    } else if (isOmegaBossAttack) {
      spear.src = spriteUrl;
      spear.style.width = "40px";
      spear.style.filter = "drop-shadow(0 0 15px lime) brightness(1.2)";
    } else if (isOmegaPhase) {
      spear.src =
        currentOmegaPhase === 2
          ? "../images/туфля1.png"
          : "../images/ножик.png";
      spear.style.width = currentOmegaPhase === 2 ? "150px" : "100px";
    } else {
      spear.src = spriteUrl;
      spear.style.width =
        modalTitle.textContent.trim() === "Азгор" ? "60px" : "25px";
    }

    const startX = Math.random() * battleViewContainer.offsetWidth;
    const startY = Math.random() * 150;
    spear.style.left = `${startX}px`;
    spear.style.top = `${startY}px`;
    battleViewContainer.appendChild(spear);

    let currentX = startX,
      currentY = startY,
      angle = 0,
      vx = 0,
      vy = 0,
      isCharging = true;
    const speed = isHealingPhase ? 5 : isOmegaBossAttack ? 8 : 6;

    function animateSpear() {
      if (!isBattleActive) {
        spear.remove();
        return;
      }

      const heartRect = heartSprite.getBoundingClientRect();
      const containerRect = battleViewContainer.getBoundingClientRect();

      if (isCharging) {
        const dx =
          heartRect.left +
          heartRect.width / 2 -
          (currentX + spear.offsetWidth / 2 + containerRect.left);
        const dy =
          heartRect.top +
          heartRect.height / 2 -
          (currentY + spear.offsetHeight / 2 + containerRect.top);
        angle = Math.atan2(dy, dx);
        spear.style.transform = `rotate(${angle + 4.7124}rad)`;
      } else {
        currentX += vx;
        currentY += vy;
        spear.style.left = `${currentX}px`;
        spear.style.top = `${currentY}px`;
      }

      if (
        heartSprite.style.visibility !== "hidden" &&
        spear.style.opacity === "1"
      ) {
        const spearCenterX = currentX + spear.offsetWidth / 2;
        const spearCenterY = currentY + spear.offsetHeight / 2;

        let spearLength = 100;
        let numberOfPoints = 12;

        if (isOmegaBossAttack) {
          spearLength = 280;
          numberOfPoints = 20;
        } else if (currentOmegaPhase === 2 && isOmegaPhase) {
          spearLength = 260;
          numberOfPoints = 18;
        } else if (isOmegaPhase || modalTitle.textContent.trim() === "Азгор") {
          spearLength = 220;
          numberOfPoints = 15;
        }

        const step = spearLength / numberOfPoints;
        let hasCollided = false;

        for (let i = 0; i <= numberOfPoints; i++) {
          const offset = i * step - spearLength / 2;
          const pointX = spearCenterX + Math.cos(angle) * offset;
          const pointY = spearCenterY + Math.sin(angle) * offset;

          const globalPointX = pointX + containerRect.left;
          const globalPointY = pointY + containerRect.top;

          if (
            globalPointX > heartRect.left + 3 &&
            globalPointX < heartRect.right - 3 &&
            globalPointY > heartRect.top + 3 &&
            globalPointY < heartRect.bottom - 3
          ) {
            hasCollided = true;
            break;
          }
        }

        if (hasCollided) {
          if (isHealingPhase) {
            healPlayer(15);
          } else {
            takeDamage(damage);
          }
          spear.remove();
          return;
        }
      }

      if (
        currentY > 900 ||
        currentY < -150 ||
        currentX > 1600 ||
        currentX < -300
      ) {
        spear.remove();
        return;
      }
      requestAnimationFrame(animateSpear);
    }

    setTimeout(() => (spear.style.opacity = "1"), 10);
    setTimeout(() => {
      isCharging = false;
      vx = Math.cos(angle) * speed;
      vy = Math.sin(angle) * speed;
    }, 700);
    animateSpear();
  }

  function healPlayer(amount) {
    player.hp = Math.min(player.maxHp, player.hp + amount);
    updatePlayerHpDisplay(player.hp, player.maxHp);
  }

  function playSlashAnimation() {
    if (!slashGifContainer) return;

    const slashGif = document.createElement("img");
    slashGif.src = SLASH_GIF_URL;
    slashGif.style.width = "100%";
    slashGif.style.height = "100%";
    slashGif.style.objectFit = "contain";

    slashGifContainer.innerHTML = "";
    slashGifContainer.appendChild(slashGif);
    slashGifContainer.classList.remove("hidden");

    const GIF_DURATION_MS = 900;

    setTimeout(() => {
      slashGifContainer.classList.add("hidden");
      slashGifContainer.innerHTML = "";
    }, GIF_DURATION_MS);
  }

  let currentAttackData = null;

  function startAttackInterval() {
    if (attackIntervalId !== null) return;
    if (!currentAttackData) return;
    if (isSoulSavingPhase) return;

    const monsterName = modalTitle.textContent.trim();
    isOmega = CHARACTER_DATA[monsterName]?.isOmega || false;
    const isAsgore = monsterName === "Азгор";

    if (isFloweyDialogueActive) return;

    const runMainAttack = () => {
      const activeTab = document
        .querySelector(".tab-button.active")
        ?.getAttribute("data-tab");
      if (
        isBattleActive &&
        activeTab === "battle" &&
        (isOmega || isAsgore || !isFloweyDialogueActive) &&
        currentAttackData
      ) {
        spawnProjectileByType(currentAttackData);
      }
    };

    runMainAttack();
    attackIntervalId = setInterval(
      runMainAttack,
      currentAttackData.interval || 1000,
    );

    if (currentAttackData.extraAttack && aimingAttackIntervalId === null) {
      const extra = currentAttackData.extraAttack;
      const runExtraAttack = () => {
        const activeTab = document
          .querySelector(".tab-button.active")
          ?.getAttribute("data-tab");
        if (isBattleActive && activeTab === "battle") {
          spawnProjectileByType(extra);
        }
      };

      runExtraAttack();
      aimingAttackIntervalId = setInterval(
        runExtraAttack,
        extra.interval || 1000,
      );
    }

    if (aimingAttackIntervalId === null) {
      const data = CHARACTER_DATA[monsterName];
      let bossExtra =
        monsterName === "Андайн" || monsterName === "Азгор"
          ? data?.battle?.aimingAttack
          : null;

      if (bossExtra) {
        const runBossExtra = () => {
          const activeTab = document
            .querySelector(".tab-button.active")
            ?.getAttribute("data-tab");
          if (isBattleActive && activeTab === "battle") {
            spawnProjectileByType(bossExtra);
          }
        };
        runBossExtra();
        aimingAttackIntervalId = setInterval(
          runBossExtra,
          bossExtra.interval || 1200,
        );
      }
    }
  }

  function spawnProjectileByType(data) {
    if (data.type === "fallingFireballs") {
      torielFallingFireballs(currentEnemyDamage, data.spriteUrl, data);
    } else if (data.type === "bombRain") {
      createMettatonBomb(currentEnemyDamage, data.spriteUrl, data);
    } else if (data.type === "aimingSpears") {
      if (typeof undyneAimingSpears === "function") {
        undyneAimingSpears(currentEnemyDamage, data.spriteUrl, data);
      }
    }
  }

  function stopAttackInterval() {
    if (attackIntervalId !== null) {
      clearInterval(attackIntervalId);
      attackIntervalId = null;
    }
    if (aimingAttackIntervalId !== null) {
      clearInterval(aimingAttackIntervalId);
      aimingAttackIntervalId = null;
    }
    if (omegaUndyneIntervalId !== null) {
      clearInterval(omegaUndyneIntervalId);
      omegaUndyneIntervalId = null;
    }
    console.log("Все интервалы атак принудительно остановлены.");
  }

  function startEnemyAttack(attackData) {
    stopEnemyAttack();
    attackIntervalId = null;

    if (!attackData) return;
    if (isHelpActive) {
      console.log("--- СИСТЕМА: Атаки заблокированы (Стадия помощи) ---");
      return;
    }
    currentAttackData = attackData;
    currentEnemyDamage = attackData.damage || 1;

    const monsterName = modalTitle.textContent.trim();
    isOmega = CHARACTER_DATA[monsterName]?.isOmega || false;

    if (isOmega) {
      if (isFinalBossStage) {
        console.log("--- СИСТЕМА: Запуск ФИНАЛЬНОЙ очереди атак ---");
        startOmegaFinalSequence();
        return;
      }

      startAttackInterval();

      if (currentOmegaPhase >= 1) {
        startSansBattle();
      }
      if (currentOmegaPhase >= 2) {
        startOmegaMettatonBombs();
      }
      if (currentOmegaPhase >= 3) {
        startOmegaUndyneSpears();
      }

      battleButtons.forEach((btn) => {
        if (btn)
          btn.style.display =
            btn.id === "attack-button" || btn.classList.contains("fight")
              ? "flex"
              : "none";
      });

      isTyping = false;
      currentDialogueIndex = 1;
      isFloweyDialogueActive = false;
      document.removeEventListener("keydown", handleFloweyDialogueKey);
      document.addEventListener("keydown", handleFloweyDialogueKey);
      showNextMonsterDialogue();
      return;
    }

    const bossesWithDialogue = ["Санс", "Папирус", "Азгор"];
    if (bossesWithDialogue.includes(monsterName)) {
      battleButtons.forEach((btn) => {
        if (btn) btn.style.display = "none";
      });
      isTyping = false;
      currentDialogueIndex = monsterName === "Азгор" ? 1 : 0;
      isFloweyDialogueActive = true;
      document.removeEventListener("keydown", handleFloweyDialogueKey);
      document.addEventListener("keydown", handleFloweyDialogueKey);
      if (monsterName === "Азгор") startAttackInterval();
      showNextMonsterDialogue();
      return;
    }

    if (
      attackData.type === "fallingFireballs" ||
      attackData.type === "bombRain"
    ) {
      startAttackInterval();
    }
  }

  function stopEnemyAttack() {
    if (typeof finalPhaseTimers !== "undefined") {
      finalPhaseTimers.forEach((id) => clearTimeout(id));
      finalPhaseTimers = [];
    }
    stopAttackInterval();

    if (typeof sansAttackIntervals !== "undefined") {
      sansAttackIntervals.forEach((id) => clearInterval(id));
      sansAttackIntervals = [];
    }

    if (omegaBombIntervalId) {
      clearInterval(omegaBombIntervalId);
      omegaBombIntervalId = null;
    }
    if (omegaUndyneIntervalId) {
      clearInterval(omegaUndyneIntervalId);
      omegaUndyneIntervalId = null;
    }

    fireballs.forEach((fb) => {
      if (fb && fb.parentNode) fb.remove();
    });
    fireballs = [];

    document
      .querySelectorAll(".blue-bone, .omega-bone, .bomb, .mettaton-bomb")
      .forEach((el) => el.remove());
    document.querySelectorAll(".bomb").forEach((b) => b.remove());
    document
      .querySelectorAll(".undyne-spear-projectile")
      .forEach((s) => s.remove());
    document.querySelectorAll(".enemy-projectile").forEach((p) => p.remove());

    activeAttacks.forEach((attack) => {
      if (attack.element && attack.element.parentNode) {
        attack.element.remove();
      }
    });
    activeAttacks = [];

    console.log("Система боя: Все атаки полностью остановлены и очищены.");
  }

  function startBattleAnimation(sprites) {
    stopBattleAnimation();
    if (!sprites || sprites.length < 2) return;

    currentFrameIndex = 0;
    animationDirection = 1;

    battleAnimationInterval = setInterval(() => {
      currentFrameIndex += animationDirection;

      if (currentFrameIndex === sprites.length - 1 || currentFrameIndex === 0) {
        animationDirection *= -1;
      }

      if (battleSprite) {
        battleSprite.src = sprites[currentFrameIndex];
      }
    }, 500);
  }

  function stopBattleAnimation() {
    if (battleAnimationInterval) {
      clearInterval(battleAnimationInterval);
      battleAnimationInterval = null;
    }
  }

  function playDeathAnimation(sprites) {
    if (!sprites || sprites.length === 0) return;

    let frame = 0;

    const deathInterval = setInterval(() => {
      if (frame < sprites.length - 1) {
        frame++;
        if (battleSprite) {
          battleSprite.src = sprites[frame];
        }
      } else {
        clearInterval(deathInterval);
      }
    }, 500);
  }

  function startMettatonPhaseTwo() {
    console.log("!!! НАЧАЛО ТРАНСФОРМАЦИИ МЕТТАТОНА !!!");
    isMettatonPhaseTransition = true;

    stopEnemyAttack();
    stopBattleAnimation();
    if (heartSprite) heartSprite.style.display = "none";

    const blackScreen = document.createElement("div");
    blackScreen.id = "phase-transition-overlay";
    Object.assign(blackScreen.style, {
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      backgroundColor: "black",
      zIndex: 10000,
      opacity: 0,
      transition: "opacity 1s ease",
    });
    document.body.appendChild(blackScreen);

    setTimeout(() => {
      blackScreen.style.opacity = "1";
      console.log("1. Экран почернел");
    }, 100);

    setTimeout(() => {
      try {
        const data = currentBattleData;
        data.phase = 2;
        console.log("2. Данные обновлены на фазу 2");

        if (
          data.secondPhaseBattleSprites &&
          data.secondPhaseBattleSprites.length > 0
        ) {
          startBattleAnimation(data.secondPhaseBattleSprites);
        } else if (data.secondPhaseSprite) {
          battleSprite.src = data.secondPhaseSprite;
        }

        damageStep = MAX_LEVEL / (data.PHASE2_HITS || 10);
        mercyStep = MAX_LEVEL / (data.PHASE2_MERCY || 10);

        currentHP = MAX_LEVEL;
        currentMercy = MIN_LEVEL;
        updateBar("hp-bar-fill", currentHP);
        updateBar("mercy-bar-fill", currentMercy);
      } catch (err) {
        console.error("ОШИБКА ВНУТРИ ТРАНСФОРМАЦИИ (ШАГ 2):", err);
      }
    }, 2000);

    setTimeout(() => {
      if (CHARACTER_DATA["Меттатон"].battleMusic) {
        currentAudio.pause();
        currentAudio.src = CHARACTER_DATA["Меттатон"].battleMusic;
        currentAudio.volume = isMuted ? 0 : GLOBAL_VOLUME;
        currentAudio
          .play()
          .catch((e) => console.log("Ошибка запуска музыки фазы 2"));
      }
      try {
        console.log("3. Пытаюсь включить свет и атаку...");
        blackScreen.style.opacity = "0";
        setTimeout(() => blackScreen.remove(), 1000);

        isMettatonPhaseTransition = false;
        isBattleActive = true;

        if (heartSprite) {
          heartSprite.style.display = "block";
          resetHeartPosition();
        }

        const data = currentBattleData;
        if (data && data.secondPhaseAttack) {
          console.log("!!! ПРИНУДИТЕЛЬНЫЙ СТАРТ АТАКИ ФАЗЫ 2 !!!");
          currentAttackData = data.secondPhaseAttack;
          startEnemyAttack(data.secondPhaseAttack);
        } else {
          console.warn("Вторая атака не найдена, использую обычную");
          startEnemyAttack(data.attack);
        }
      } catch (err) {
        console.error("ОШИБКА ВНУТРИ ТРАНСФОРМАЦИИ (ШАГ 3):", err);
      }
    }, 5000);
  }

  function activateMettatonPhase2_5() {
    const data = currentBattleData;
    if (data.phase === 2.5) return;

    data.phase = 2.5;
    console.log("МЕТТАТОН ТЕРЯЕТ УПРАВЛЕНИЕ! ФАЗА 2.5");

    stopBattleAnimation();

    if (data.phase2_5_Sprites && data.phase2_5_Sprites.length > 0) {
      battleSprite.src = data.phase2_5_Sprites[0];
      if (data.phase2_5_Sprites.length > 1) {
        startBattleAnimation(data.phase2_5_Sprites);
      }
    }

    if (data.phase2_5_Attack) {
      currentAttackData = data.phase2_5_Attack;
      startEnemyAttack(data.phase2_5_Attack);
    }
  }
  function createMettatonBomb(damage, spriteUrl, attackData = {}) {
    const battleView = document.getElementById("tab-battle");
    if (!battleView) return;

    const bomb = document.createElement("img");
    bomb.src = spriteUrl;
    bomb.classList.add("enemy-projectile", "bomb");

    const bombWidth = attackData.width || "40px";
    const bombSpeed = attackData.speed || 3;

    Object.assign(bomb.style, {
      position: "absolute",
      zIndex: "10005",
      width: bombWidth,
      height: "auto",
      display: "block",
      pointerEvents: "none",
    });

    const contentWidth = battleView.offsetWidth || 600;
    const startX = Math.random() * (contentWidth - parseInt(bombWidth));

    bomb.style.left = `${startX}px`;
    bomb.style.top = "-100px";

    battleView.appendChild(bomb);
    fireballs.push(bomb);

    let posY = -100;
    const detonateTime = 15000;

    const moveInterval = setInterval(() => {
      const activeTab = document
        .querySelector(".tab-button.active")
        ?.getAttribute("data-tab");

      if (!isBattleActive || isSoulSavingPhase || activeTab !== "battle") {
        clearInterval(moveInterval);
        bomb.remove();
        return;
      }

      posY += bombSpeed;
      bomb.style.top = `${posY}px`;

      if (heartSprite && checkHit(bomb)) {
        clearInterval(moveInterval);
        explodeMettatonBomb(bomb, damage);
      }

      if (posY > 650) {
        clearInterval(moveInterval);
        explodeMettatonBomb(bomb, damage);
      }
    }, 20);

    setTimeout(() => {
      if (bomb.parentNode) {
        clearInterval(moveInterval);
        explodeMettatonBomb(bomb, damage);
      }
    }, detonateTime);

    function checkHit(el) {
      if (!heartSprite) return false;
      const r1 = heartSprite.getBoundingClientRect();
      const r2 = el.getBoundingClientRect();
      const isTouching = !(
        r1.top > r2.bottom ||
        r1.right < r2.left ||
        r1.bottom < r2.top ||
        r1.left > r2.right
      );
      if (isTouching) {
        if (typeof checkCollisions === "function" && checkCollisions())
          return false;
        return true;
      }
      return false;
    }
  }

  function explodeMettatonBomb(bombElement, damage) {
    if (!bombElement || !bombElement.parentNode) return;

    const battleView = document.getElementById("tab-battle");
    const rect = bombElement.getBoundingClientRect();
    const containerRect = battleView.getBoundingClientRect();

    const hitsHeart = (element) => {
      if (!heartSprite) return false;
      const r1 = heartSprite.getBoundingClientRect();
      const r2 = element.getBoundingClientRect();

      const isTouching = !(
        r1.top > r2.bottom ||
        r1.right < r2.left ||
        r1.bottom < r2.top ||
        r1.left > r2.right
      );

      if (isTouching) {
        if (checkCollisions()) {
          return false;
        }
        return true;
      }

      return false;
    };

    const centerX = rect.left - containerRect.left + rect.width / 2;
    const centerY = rect.top - containerRect.top + rect.height / 2;

    const explosion = document.createElement("div");
    Object.assign(explosion.style, {
      position: "absolute",
      left: `${centerX}px`,
      top: `${centerY}px`,
      width: "10px",
      height: "10px",
      borderRadius: "50%",
      backgroundColor: "white",
      boxShadow: "0 0 30px 10px white",
      transform: "translate(-50%, -50%)",
      zIndex: "10010",
      transition: "all 0.15s ease-out",
      pointerEvents: "none",
    });
    battleView.appendChild(explosion);

    bombElement.remove();

    let damageDealt = false;

    setTimeout(() => {
      explosion.style.width = "270px";
      explosion.style.height = "270px";

      const damageInterval = setInterval(() => {
        if (!damageDealt && hitsHeart(explosion)) {
          takeDamage(damage);
          damageDealt = true;
        }
      }, 10);

      setTimeout(() => {
        clearInterval(damageInterval);
        explosion.style.opacity = "0";
        setTimeout(() => explosion.remove(), 200);
      }, 150);
    }, 10);
  }
  function checkEndBattleCustom() {
    const data = currentBattleData;
    if (currentMonsterName !== "Меттатон") {
      return;
    }

    if (currentHP <= MIN_LEVEL) {
      let finalSprite = data.defeatSprite;
      if (data.phase === 2) finalSprite = data.secondPhaseDefeatSprite;
      if (data.phase === 2.5) finalSprite = data.phase2_5_DefeatSprite;

      stopBattleAnimation();
      data.sprite = finalSprite;
      battleSprite.src = finalSprite;

      checkEndBattle(currentHP, MIN_LEVEL, false);
    } else if (currentMercy >= MAX_LEVEL) {
      let finalSprite = data.sparedSprite;
      if (data.phase === 2) finalSprite = data.secondPhaseSparedSprite;
      if (data.phase === 2.5) finalSprite = data.phase2_5_SparedSprite;

      stopBattleAnimation();
      data.sprite = finalSprite;
      battleSprite.src = finalSprite;

      checkEndBattle(currentMercy, MAX_LEVEL, true);
    }
  }

  function startAsgoreBattleSequence() {
    isFloweyDialogueActive = true;

    if (heartSprite) heartSprite.style.display = "none";

    setTimeout(() => {
      charModalOverlay.style.filter = "brightness(0)";

      setTimeout(() => {
        charModalOverlay.style.filter = "brightness(1)";

        const azgoreData = CHARACTER_DATA["Азгор"];
        const charModal = document.getElementById("character-modal");

        if (charModal) charModal.classList.add("asgore-large");

        isBattleActive = true;
        isFloweyDialogueActive = false;

        resetHeartPosition();
        if (heartSprite) heartSprite.style.display = "block";

        if (battleSprite && azgoreData.battle.sprite) {
          battleSprite.src = azgoreData.battle.sprite;
        }

        if (battleBarsContainer) {
          battleBarsContainer.style.display = "flex";
          battleBarsContainer.classList.add("asgore-bars-mode");
        }
        if (playerHpDisplay) playerHpDisplay.style.display = "flex";

        const mercyWrapper = document.querySelector(".mercy-bar-wrapper");
        if (mercyWrapper) mercyWrapper.style.display = "none";

        enableBattleUI();
        if (mercyButton) mercyButton.style.display = "none";

        const musicPath = azgoreData.battleMusic;
        if (musicPath) {
          currentAudio.pause();
          currentAudio.src = musicPath;
          currentAudio.volume = isMuted ? 0 : GLOBAL_VOLUME;
          currentAudio.play().catch((e) => console.warn("Music blocked"));
        }

        startAttackInterval();
      }, 1000);
    }, 500);
  }

  function updateBar(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
      element.style.width = value + "%";
    }
  }
  function updatePlayerHpDisplay(currentValue, maxValue) {
    if (playerHpFill) {
      const percentage = (currentValue / maxValue) * 100;
      playerHpFill.style.height = percentage + "%";
      playerHpFill.style.backgroundColor = "#ff0000";
    }
    if (playerHpCounter) {
      playerHpCounter.textContent = `${currentValue}/${maxValue}`;
    }

    if (playerHpDisplay && !playerHpFill && !playerHpCounter) {
      playerHpDisplay.textContent = `${currentValue}/${maxValue} HP`;
    }
  }

  function updatePlayerUrDisplay() {
    if (playerUrDisplay) {
      playerUrDisplay.textContent = `УР-${player.UR}`;
    }
  }
  function startSansBlueAttack(sideConfig) {
    if (!battleUI) return;

    const bone = document.createElement("div");
    bone.classList.add("blue-bone");
    if (isOmega) {
      bone.classList.add("omega-bone");
    }
    const battlefieldWidth = battleUI.offsetWidth;
    const BONE_WIDTH = 80;
    const BONE_HEIGHT = 30;

    const heartElement = document.getElementById("player-heart");
    let heartY = heartElement ? heartElement.offsetTop : 100;
    const boneStartY = heartY - 40;

    let startX =
      sideConfig.direction === "left" ? -BONE_WIDTH : battlefieldWidth;
    let moveDir = sideConfig.direction === "left" ? 1 : -1;

    bone.style.left = startX + "px";
    bone.style.top = boneStartY + "px";

    battleUI.appendChild(bone);
    console.log("Кость создана:", sideConfig.direction, "на X:", startX);

    activeAttacks.push({
      element: bone,
      x: startX,
      y: boneStartY,
      speed: sideConfig.speed * moveDir,
      type: "blue_bone",
    });
  }

  function toggleButtonSprite(button, isSelected) {
    if (!button) return;

    const normalSrc = button.getAttribute("data-normal-src");
    const selectedSrc = button.getAttribute("data-selected-src");

    button.src = isSelected ? selectedSrc : normalSrc;
    button.classList.toggle("selected", isSelected);
  }
  /**
   * Проверяет коллизию между двумя элементами DOM с помощью метода getBoundingClientRect().
   * * @param {HTMLElement} element1 - Элемент сердца игрока.
   * @param {HTMLElement} element2 - Элемент снаряда (кости).
   * @returns {boolean} - true, если элементы столкнулись, иначе false.
   */

  function isColliding(element1, element2) {
    if (!element1 || !element2) return false;

    const rect1 = element1.getBoundingClientRect();
    const rect2 = element2.getBoundingClientRect();

    return (
      rect1.left < rect2.right &&
      rect1.right > rect2.left &&
      rect1.top < rect2.bottom &&
      rect1.bottom > rect2.top
    );
  }
  function toggleHeartVisibility(isColliding) {
    if (!heartSprite) return;

    if (isInvulnerable) return;

    heartSprite.style.visibility = isColliding ? "hidden" : "visible";
  }
  function checkCollisions() {
    if (!heartSprite) return false;

    const heartRect = heartSprite.getBoundingClientRect();
    let collisionDetected = false;

    battleButtons.forEach((button) => {
      if (!button) return;
      const buttonRect = button.getBoundingClientRect();

      const isColliding =
        heartRect.right > buttonRect.left &&
        heartRect.left < buttonRect.right &&
        heartRect.bottom > buttonRect.top &&
        heartRect.top < buttonRect.bottom;

      toggleButtonSprite(button, isColliding);
      if (isColliding) collisionDetected = true;
    });

    if (!isInvulnerable) {
      if (isOmega && collisionDetected) {
        const opacity = window.getComputedStyle(attackButton).opacity;

        if (parseFloat(opacity) >= 0.9) {
          toggleHeartVisibility(true);
        } else {
          toggleHeartVisibility(false);
        }
      } else {
        toggleHeartVisibility(collisionDetected);
      }
    }

    return collisionDetected;
  }

  function moveHeart(direction) {
    if (!heartSprite || !isBattleActive) return;

    heartSprite.style.transition = "none";

    let currentLeft =
      parseFloat(heartSprite.style.left) || heartSprite.offsetLeft;

    const step = direction === "right" ? HEART_SPEED : -HEART_SPEED;
    currentLeft += step;

    const container = battleUI;
    if (container) {
      const containerStyle = window.getComputedStyle(container);
      const paddingLeft = parseInt(containerStyle.paddingLeft) || 0;
      const paddingRight = parseInt(containerStyle.paddingRight) || 0;

      const effectiveWidth = container.clientWidth - paddingLeft - paddingRight;
      const maxLeft = effectiveWidth - heartSprite.offsetWidth + paddingLeft;
      const minLeft = paddingLeft;

      currentLeft = Math.max(minLeft, Math.min(currentLeft, maxLeft));
    }

    heartSprite.style.left = currentLeft + "px";

    checkCollisions();
  }

  function updateGame() {
    if (!isBattleActive) return;

    playerIsMoving = !!(keysPressed.left || keysPressed.right);

    if (keysPressed.left) moveHeart("left");
    if (keysPressed.right) moveHeart("right");

    const heartRect = heartSprite?.getBoundingClientRect();
    const isHeartVisible =
      heartSprite &&
      heartSprite.style.visibility !== "hidden" &&
      heartSprite.style.opacity !== "0";

    let isAttackButtonActive = false;
    if (isOmega && attackButton) {
      const opacity = window.getComputedStyle(attackButton).opacity;
      if (parseFloat(opacity) >= 0.9) {
        isAttackButtonActive = true;
      }
    }

    activeAttacks = activeAttacks.filter((attack) => {
      if (!attack.isCharging && !attack.isFading) {
        attack.x += attack.speed;
        if (attack.element) {
          attack.element.style.left = `${attack.x}px`;
        }
      }

      if (
        attack.x < -200 ||
        attack.x > (battleUI ? battleUI.offsetWidth + 200 : 2000)
      ) {
        if (attack.element?.parentNode) attack.element.remove();
        return false;
      }

      if (isOmega && isAttackButtonActive && attackButton) {
        const btnRect = attackButton.getBoundingClientRect();
        const atkRect = attack.element.getBoundingClientRect();
        if (
          atkRect.right > btnRect.left &&
          atkRect.left < btnRect.right &&
          atkRect.top < btnRect.bottom &&
          atkRect.bottom > btnRect.top
        ) {
          if (attack.element.parentNode) attack.element.remove();
          return false;
        }
      }

      let canTakeDamage = isHeartVisible && !isInvulnerable && heartRect;

      if (isOmega && isAttackButtonActive && attack.type !== "blue_bone") {
        canTakeDamage = false;
      }

      if (canTakeDamage && isColliding(heartSprite, attack.element)) {
        let shouldTakeDamage = true;

        if (attack.type === "blue_bone") {
          if (!playerIsMoving) {
            shouldTakeDamage = false;
            attack.element.style.opacity = "0.5";
          } else {
            shouldTakeDamage = true;
            attack.element.style.opacity = "1";
          }
        }

        if (shouldTakeDamage) {
          console.log("Урон от:", attack.type);
          takeDamage(attack.damage || 1);

          if (attack.type !== "blue_bone") {
            if (attack.element.parentNode) attack.element.remove();
            return false;
          }
        }
      } else {
        if (attack.type === "blue_bone" && attack.element) {
          attack.element.style.opacity = "1";
        }
      }

      return true;
    });

    animationFrameId = requestAnimationFrame(updateGame);
  }
  function startGameLoop() {
    if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(updateGame);
  }

  function stopGameLoop() {
    if (animationFrameId === null) return;

    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;

    keysPressed.left = false;
    keysPressed.right = false;
    keysPressed.action = false;

    playerIsMoving = false;

    battleButtons.forEach((btn) => toggleButtonSprite(btn, false));
    toggleHeartVisibility(false);
  }

  function activateSelectedButton() {
    if (!isBattleActive) return;

    if (isFloweyDialogueActive) {
      showNextMonsterDialogue();
      return;
    }

    const selectedButton = document.querySelector(
      ".battle-option-image.selected",
    );

    if (selectedButton && selectedButton.id === "attack-button") {
      if (CHARACTER_DATA[currentMonsterName]?.isOmega) {
        const computedStyle = window.getComputedStyle(selectedButton);
        if (
          computedStyle.opacity === "0" ||
          computedStyle.visibility === "hidden"
        ) {
          console.log("LOG: Кнопка еще не заряжена!");
          return;
        }
      }
    }

    if (isFloweyDialogueActive) {
      showNextMonsterDialogue();
      return;
    }
    if (selectedButton) {
      const actionMap = {
        fight: handleAttack,
        mercy: handleMercy,
      };

      const actionType = selectedButton.classList.contains("fight")
        ? "fight"
        : selectedButton.classList.contains("mercy")
          ? "mercy"
          : null;

      if (actionType && actionMap[actionType]) {
        actionMap[actionType]();
      }

      selectedButton.classList.add("activated");
      setTimeout(() => selectedButton.classList.remove("activated"), 100);
    }
  }

  function resetHeartPosition() {
    if (!heartSprite) return;

    heartSprite.style.transition = "none";
    heartSprite.style.transform = "none";

    const container = battleUI;
    const monsterName = modalTitle.textContent.trim();

    if (container) {
      const centerX = container.offsetWidth / 2 - heartSprite.offsetWidth / 2;
      const centerY = container.offsetHeight * 0.85 - 15;

      if (monsterName === "Азгор") {
        heartSprite.style.left = centerX + 700 + "px";
      } else {
        heartSprite.style.left = centerX + "px";
      }

      heartSprite.style.top = centerY + "px";
    }

    heartSprite.style.display = "block";
    heartSprite.style.visibility = "visible";

    setTimeout(() => {
      checkCollisions();
    }, 10);
  }

  function checkEndBattle(currentValue, limit, isMercyEnd) {
    let battleOver = false;

    if (isMercyEnd) {
      if (currentValue >= limit) {
        battleOver = true;
      }
    } else {
      if (currentValue <= limit) {
        battleOver = true;
      }
    }

    if (battleOver) {
      const characterName = modalTitle.textContent;
      const data = CHARACTER_DATA[characterName];

      if (data) {
        if (isMercyEnd) {
          handleMonsterSpared(data.battle);
          stopBattleAnimation();
        } else {
          handleMonsterDefeat(data.battle);
          stopBattleAnimation();
        }
      } else {
      }
      return true;
    }
    return false;
  }

  function handleAttack() {
    if (
      typeof isMettatonPhaseTransition !== "undefined" &&
      isMettatonPhaseTransition
    )
      return;

    if (
      currentMonsterName === "Меттатон" &&
      typeof waitingForFinalAction !== "undefined" &&
      waitingForFinalAction
    ) {
      waitingForFinalAction = false;
      startMettatonPhaseTwo();
      return;
    }

    const monsterName = currentMonsterName;
    const data = CHARACTER_DATA[monsterName];

    currentHP = Math.max(MIN_LEVEL, currentHP - damageStep);
    updateBar("hp-bar-fill", currentHP);

    if (data && data.isOmega) {
      const barsContainer = document.querySelector(".battle-bars-container");

      playSlashAnimation();
      resetHeartPosition();

      if (typeof isFinalBossStage !== "undefined" && isFinalBossStage) {
        finalFloweyHP--;
        console.log(
          `%c [ФИНАЛ] Удар по Флауи! Осталось ХП: ${finalFloweyHP}`,
          "color: #ff0000; font-weight: bold;",
        );

        if (barsContainer) {
          barsContainer.classList.add("show-hp");
        }

        const hpPercent = (finalFloweyHP / 20) * 100;
        updateBar("hp-bar-fill", hpPercent);

        if (finalFloweyHP <= 0) {
          if (typeof triggerTrueEnding === "function") triggerTrueEnding();
          return;
        }

        if (attackButton) {
          attackButton.classList.remove("ready-to-appear");
          void attackButton.offsetWidth;
          attackButton.style.setProperty("--omega-time", "5s");
          setTimeout(() => {
            if (isBattleActive && isFinalBossStage)
              attackButton.classList.add("ready-to-appear");
          }, 100);
        }
      } else {
        if (barsContainer) {
          barsContainer.classList.add("show-hp");
          setTimeout(() => {
            if (!isFinalBossStage) barsContainer.classList.remove("show-hp");
          }, 3000);
        }

        omegaHits++;
        if (omegaHits >= 3) {
          omegaHits = 0;
          if (typeof startSoulSavingTransition === "function")
            startSoulSavingTransition();
          return;
        }

        if (attackButton) {
          attackButton.classList.remove("ready-to-appear");
          void attackButton.offsetWidth;

          const animationDuration = isFinalBossStage
            ? 5
            : 1 + currentOmegaPhase * 2;

          attackButton.style.setProperty(
            "--omega-time",
            animationDuration + "s",
          );

          setTimeout(() => {
            if (isBattleActive && (isFinalBossStage || !isSoulSavingPhase)) {
              attackButton.classList.add("ready-to-appear");
            }
          }, 100);
        }
      }

      return;
    }

    if (monsterName === "Андайн" && data && data.battle) {
      if (data.battle.attack) {
        data.battle.attack.interval = Math.max(
          250,
          data.battle.attack.interval - 50,
        );
      }
      if (data.battle.aimingAttack) {
        data.battle.aimingAttack.interval = Math.max(
          500,
          data.battle.aimingAttack.interval - 50,
        );
      }
      stopAttackInterval();
      startAttackInterval();
    }

    if (
      monsterName === "Меттатон" &&
      currentBattleData &&
      currentBattleData.phase === 2
    ) {
      if (currentHP <= MAX_LEVEL / 2 + 0.1) {
        if (typeof activateMettatonPhase2_5 === "function")
          activateMettatonPhase2_5();
      }
    }

    playSlashAnimation();
    resetHeartPosition();

    if (monsterName === "Меттатон") {
      if (
        currentBattleData &&
        currentBattleData.phase === 1 &&
        currentHP <= MIN_LEVEL
      ) {
        prepareMettatonTransformation(false);
      } else {
        checkEndBattleCustom();
      }
    } else {
      if (!(data && data.isOmega)) {
        checkEndBattle(currentHP, MIN_LEVEL, false);
      }
    }
  }
  function handleMercy() {
    if (
      typeof isMettatonPhaseTransition !== "undefined" &&
      isMettatonPhaseTransition
    )
      return;

    if (
      currentMonsterName === "Меттатон" &&
      typeof waitingForFinalAction !== "undefined" &&
      waitingForFinalAction
    ) {
      waitingForFinalAction = false;
      startMettatonPhaseTwo();
      return;
    }

    let newValue = currentMercy + mercyStep;
    if (newValue >= MAX_LEVEL - 0.0001) {
      currentMercy = MAX_LEVEL;

      if (
        typeof monsterDialogContainer !== "undefined" &&
        monsterDialogContainer
      ) {
        monsterDialogContainer.classList.add("hidden");
      }
    } else {
      currentMercy = newValue;
    }

    updateBar("mercy-bar-fill", currentMercy);
    resetHeartPosition();

    if (currentMonsterName === "Флауи") {
      const floweyData = CHARACTER_DATA[currentMonsterName].battle;
      if (
        typeof currentMercyPresses !== "undefined" &&
        currentMercyPresses < floweyData.MERCY_NEEDED
      ) {
        handleMercyFlowey();
      }
    } else if (
      currentMonsterName === "Меттатон" &&
      currentMercy >= MAX_LEVEL &&
      currentBattleData &&
      currentBattleData.phase === 1
    ) {
      prepareMettatonTransformation(true);
    } else {
      if (currentMonsterName === "Меттатон") {
        checkEndBattleCustom();
      } else {
        checkEndBattle(currentMercy, MAX_LEVEL, true);
      }
    }
  }

  function handleMercyFlowey() {
    if (isTyping) {
      stopTypingFlag = true;
      return;
    }

    currentMercyPresses++;
    const dialogueArray = currentBattleData.mercyDialogue;
    const lineIndex = currentMercyPresses - 1;

    resetHeartPosition();

    if (lineIndex >= dialogueArray.length) {
      monsterDialogContainer.classList.add("hidden");
      return;
    }

    disableBattleUI();

    const talkSprite = currentBattleData.spriteTalk;
    const angrySprite = currentBattleData.spriteAngry;
    const line = dialogueArray[lineIndex];

    if (lineIndex === 2) {
      battleSprite.src = angrySprite;
      isFloweyAngryAndStatic = true;
    }

    typeWriter(line, monsterDialogText, battleSprite.src, talkSprite, () => {
      if (currentMercyPresses === currentBattleData.MERCY_NEEDED) {
        setTimeout(() => {
          if (monsterDialogContainer)
            monsterDialogContainer.classList.add("hidden");

          const characterName = "Флауи";
          const data = CHARACTER_DATA[characterName];
          handleMonsterSpared(data.battle);
          stopBattleAnimation();
        }, 1000);
      } else {
        enableBattleUI();
      }
    });

    monsterDialogContainer.classList.remove("hidden");
  }

  function handleMettatonLogic() {
    if (currentMonsterName === "Меттатон" && currentBattleData.phase === 1) {
      stopEnemyAttack();

      battleSprite.src = currentBattleData.lowHPSprite;

      triggerPhaseTransition(() => {
        currentBattleData.phase = 2;
        battleSprite.src = currentBattleData.secondPhaseSprite;

        currentHP = MAX_LEVEL;
        currentMercy = MIN_LEVEL;
        updateBar("hp-bar-fill", currentHP);
        updateBar("mercy-bar-fill", currentMercy);

        startEnemyAttack(currentBattleData.secondPhaseAttack);

        console.log("Меттатон перешел во вторую фазу!");
      });
      return true;
    }
    return false;
  }

  function prepareMettatonTransformation(isMercy = false) {
    waitingForFinalAction = true;
    stopEnemyAttack();

    if (isMercy) {
      battleSprite.src =
        currentBattleData.sparedSprite || "../images/метбой2.jpg";
    } else {
      battleSprite.src =
        currentBattleData.defeatSprite || "../images/метбой2.jpg";
    }

    console.log("Меттатон поврежден. Ожидание экстра-нажатия для Фазы 2...");
  }
  function updateMusicForTab(tabName) {
    const data = CHARACTER_DATA[currentMonsterName];
    if (!data) return;

    let targetMusic;
    if (tabName === "battle") {
      targetMusic =
        currentMonsterName === "Меттатон" &&
        (!currentBattleData || currentBattleData.phase === 1)
          ? data.music
          : data.battleMusic;
    } else {
      targetMusic = data.music;
    }

    if (!targetMusic) {
      currentAudio.pause();
      currentAudio.src = "";
      return;
    }

    const currentFileName = currentAudio.src.split("/").pop();
    const targetFileName = targetMusic.split("/").pop();

    if (currentFileName !== targetFileName) {
      currentAudio.src = targetMusic;
      currentAudio.volume = isMuted ? 0 : GLOBAL_VOLUME;
      currentAudio.play().catch((e) => console.log("Music play blocked"));
    }
  }
  function updateOmegaMusic() {
    const data = CHARACTER_DATA["ОмегаФлауи"];
    if (!data || currentMonsterName !== "ОмегаФлауи") return;

    let targetMusic;

    if (isFinalBossStage) {
      targetMusic = data.musicFinal;
    } else if (isSoulSavingPhase) {
      targetMusic = data.musicSouls;
    } else {
      targetMusic = data.battleMusic;
    }

    const currentFileName = currentAudio.src.split("/").pop();
    const targetFileName = targetMusic.split("/").pop();

    if (currentFileName !== targetFileName) {
      console.log(`[МУЗЫКА] Переключение на: ${targetFileName}`);

      currentAudio.pause();
      currentAudio.src = targetMusic;
      currentAudio.loop = true;
      currentAudio.play().catch((e) => console.log("Ошибка смены трека"));
    }
  }
  function fadeOutMusic(audio, duration = 2000) {
    if (!audio || audio.paused) return;

    const startVolume = audio.volume;
    const startTime = performance.now();

    function updateFade() {
      const now = performance.now();
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      audio.volume = startVolume * (1 - progress);

      if (progress < 1) {
        requestAnimationFrame(updateFade);
      } else {
        audio.pause();
        audio.volume = isMuted ? 0 : GLOBAL_VOLUME;
      }
    }

    requestAnimationFrame(updateFade);
  }
  function switchTab(tabName) {
    stopEnemyAttack();
    switchToTab(tabName);

    const isBattleMode = tabName === "battle";
    const monsterName = modalTitle.textContent.trim();
    const charModal = document.getElementById("character-modal");

    isOmega = CHARACTER_DATA[monsterName]?.isOmega || false;

    charModalOverlay?.classList.toggle("hide-cursor", isBattleMode);
    isBattleActive = isBattleMode;

    const headerControls = document.querySelector(".modal-header-controls");
    if (headerControls) {
      headerControls.style.display = isBattleMode || isOmega ? "none" : "flex";
    }
    if (charModalCloseBtn) {
      charModalCloseBtn.style.display =
        isBattleMode || isOmega ? "none" : "block";
    }

    const barsContainer = document.querySelector(".battle-bars-container");
    const mercyWrapper = document.querySelector(".mercy-bar-wrapper");

    if (isBattleMode) {
      if (monsterDialogText) monsterDialogText.textContent = "";
      isTyping = false;
      currentDialogueIndex = 0;

      if (monsterName === "Азгор" || isOmega) {
        if (barsContainer) {
          barsContainer.style.display = isOmega ? "flex" : "none";
          barsContainer.classList.toggle(
            "asgore-bars-mode",
            monsterName === "Азгор",
          );
          barsContainer.classList.toggle("omega-bars-mode", isOmega);
        }
        if (playerHpDisplay) {
          playerHpDisplay.style.display = isOmega ? "flex" : "none";
        }
        if (mercyWrapper) mercyWrapper.style.display = "none";

        if (isOmega) {
          charModal?.classList.add("omega-fullscreen");
          if (heartSprite) {
            heartSprite.style.display = "block";
            setTimeout(() => resetHeartPosition(), 60);
          }
          updateMusicForTab(tabName);
        } else {
          charModal?.classList.remove("asgore-large");
          if (heartSprite) heartSprite.style.display = "none";
          currentAudio.pause();
        }
      } else {
        if (barsContainer) {
          barsContainer.style.display = "flex";
          barsContainer.classList.remove("asgore-bars-mode", "omega-bars-mode");
        }
        if (mercyWrapper) mercyWrapper.style.display = "flex";
        if (playerHpDisplay) playerHpDisplay.style.display = "flex";

        charModal?.classList.remove("asgore-large");
        updateMusicForTab(tabName);

        if (heartSprite) {
          heartSprite.style.display = "block";
          setTimeout(() => resetHeartPosition(), 60);
        }
      }

      startGameLoop();

      const bossesWithDialogue = ["Флауи", "Санс", "Папирус", "Азгор"];

      if (bossesWithDialogue.includes(monsterName)) {
        isFloweyDialogueActive = true;

        setTimeout(() => {
          if (isBattleActive) showNextMonsterDialogue();
        }, 150);
      } else {
        const currentEnemyData = CHARACTER_DATA[monsterName]?.battle?.attack;
        if (currentEnemyData) startEnemyAttack(currentEnemyData);
      }
    } else {
      if (barsContainer) {
        barsContainer.style.display = "none";
        barsContainer.classList.remove("asgore-bars-mode", "omega-bars-mode");
      }
      if (playerHpDisplay) playerHpDisplay.style.display = "none";

      charModal?.classList.remove("asgore-large");
      if (!isOmega) charModal?.classList.remove("omega-fullscreen");

      stopGameLoop();
      isFloweyDialogueActive = false;
      updateMusicForTab(tabName);
    }

    if (currentAudio) {
      currentAudio.volume = isMuted ? 0 : GLOBAL_VOLUME;
    }
  }

  const MONSTER_PREREQUISITES = {
    Флауи: null,
    Ториэль: "Флауи",
    Санс: "Ториэль",
    Папирус: "Ториэль",
    Андайн: "Папирус",
    Альфис: "Папирус",
    Меттатон: "Андайн",
    Азгор: "Меттатон",
  };

  function getMonsterStatus(name) {
    const progress = getSavedProgress();
    if (progress.defeated.includes(name)) return "defeated";
    if (progress.spared.includes(name)) return "spared";
    return "active";
  }

  function isMonsterUnlocked(monsterName) {
    const requiredMonster = MONSTER_PREREQUISITES[monsterName];

    if (!requiredMonster) {
      return true;
    }

    const status = getMonsterStatus(requiredMonster);
    if (status === "defeated" || status === "spared") {
      return true;
    }

    return false;
  }

  function startSansBattle() {
    console.log("--- СТАРТ БОЯ: КОСТЯНАЯ АТАКА ---");
    isFloweyDialogueActive = false;

    if (sansAttackIntervals && sansAttackIntervals.length > 0) {
      sansAttackIntervals.forEach((id) => clearInterval(id));
      sansAttackIntervals = [];
    }

    const boneData = currentBattleData.boneAttack;

    if (boneData && boneData.sides) {
      boneData.sides.forEach((sideConfig) => {
        const interval = setInterval(() => {
          const activeTab = document
            .querySelector(".tab-button.active")
            ?.getAttribute("data-tab");
          if (!isBattleActive || activeTab !== "battle") return;

          startSansBlueAttack(sideConfig);
        }, sideConfig.delay);
        sansAttackIntervals.push(interval);
      });
    } else if (boneData) {
      const delay = boneData.delay || 1500;
      const interval = setInterval(() => {
        const activeTab = document
          .querySelector(".tab-button.active")
          ?.getAttribute("data-tab");
        if (!isBattleActive || activeTab !== "battle") return;

        startSansBlueAttack({ direction: "right", speed: boneData.speed || 5 });
      }, delay);
      sansAttackIntervals.push(interval);
    }
  }

  function showLockModal(requiredMonsterName) {
    if (!modalOverlay || !modalText || !modalCloseBtn) {
      console.error(
        "Элементы модального окна подтверждения (modal-overlay, etc.) не найдены!",
      );
      alert(`Сначала одолейте: ${requiredMonsterName}`);
      return;
    }

    modalText.textContent = `Сначала одолейте: ${requiredMonsterName}`;

    modalOverlay.classList.remove("hidden");

    const okHandler = () => {
      modalOverlay.classList.add("hidden");
      modalCloseBtn.removeEventListener("click", okHandler);
    };

    modalCloseBtn.onclick = null;
    modalCloseBtn.addEventListener("click", okHandler);
  }

  function startSoulPhaseAttack(healingMode = false) {
    if (soulPhaseIntervalId) clearInterval(soulPhaseIntervalId);

    document
      .querySelectorAll(
        ".fireball-attack-sprite, .undyne-spear-projectile, .purple-notebook, .falling-word, #omega-yellow-gun, .yellow-bullet-attack, .yellow-heal-item, .oil-drop-attack, .green-heal-item",
      )
      .forEach((el) => el.remove());

    const battleBox = document.querySelector(".battle-box");
    let timerDisplay =
      document.getElementById("soul-timer") || document.createElement("div");
    if (!timerDisplay.id) {
      timerDisplay.id = "soul-timer";
      battleBox.appendChild(timerDisplay);
    }

    if (!healingMode) {
      soulTimerValue = 10;
      isActReady = false;
      isActCaught = false;
      isHelpActive = false;
      timerDisplay.textContent = soulTimerValue;

      const countdown = setInterval(() => {
        if (!isSoulSavingPhase || isHelpActive) {
          clearInterval(countdown);
          return;
        }

        soulTimerValue--;
        timerDisplay.textContent = soulTimerValue;

        if (soulTimerValue <= 0) {
          clearInterval(countdown);
          isActReady = true;
          timerDisplay.textContent = "";

          console.log("[СИСТЕМА] Время вышло! Спавним кнопку ACT.");
          torielFallingFireballs(0, "", {});
        }
      }, 1000);
    }

    soulPhaseIntervalId = setInterval(() => {
      if (isActReady && !healingMode) {
        if (currentOmegaPhase !== 3) {
          clearInterval(soulPhaseIntervalId);
          return;
        }
      }

      if (!isBattleActive || (!isSoulSavingPhase && !healingMode)) {
        clearInterval(soulPhaseIntervalId);
        return;
      }

      const torielData = CHARACTER_DATA["Ториэль"]?.battle?.attack;

      switch (currentOmegaPhase) {
        case 0:
          undyneAimingSpears(healingMode ? 0 : 1, "", {});
          break;
        case 1:
          torielFallingFireballs(healingMode ? 0 : 1, "", torielData || {});
          break;
        case 2:
          if (healingMode) {
            torielFallingFireballs(0, "", torielData || {});
          } else {
            torielFallingFireballs(1, "", torielData || {});
            undyneAimingSpears(1, "", {});
          }
          break;
        case 3:
          spawnPurpleSoulAttack(healingMode);
          break;
        case 4:
          spawnGreenSoulAttack(healingMode);
          break;
        case 5:
          spawnYellowSoulAttack(healingMode);
          break;
      }
    }, 1000);
  }

  function startSoulSavingTransition() {
    isSoulSavingPhase = true;
    fadeOutMusic(currentAudio, 2000);

    console.log(
      "%c >>> НАЧАЛО ПЕРЕХОДА К ДУШЕ №" + (currentOmegaPhase + 1),
      "color: #ffff00; font-weight: bold;",
    );

    stopEnemyAttack();
    if (window.sansAttackInterval) clearInterval(window.sansAttackInterval);
    if (typeof stopSansBattle === "function") stopSansBattle();

    activeAttacks.forEach((atk) => atk.element?.remove());
    activeAttacks = [];

    document
      .querySelectorAll(".bone-attack, .sans-bone")
      .forEach((el) => el.remove());

    if (heartSprite) {
      heartSprite.style.opacity = "0";
      heartSprite.style.pointerEvents = "none";
    }
    if (attackButton) {
      attackButton.classList.remove("ready-to-appear");
      attackButton.style.display = "none";
    }

    const soulTheme = SOUL_COLORS[currentOmegaPhase] || {
      main: "#ff0000",
      glow: "rgba(255,0,0,0.6)",
    };
    const charModal = document.getElementById("character-modal");

    document.getElementById("omega-warning-overlay")?.remove();

    const warningOverlay = document.createElement("div");
    warningOverlay.id = "omega-warning-overlay";
    warningOverlay.innerHTML = `<div class="warning-text" style="color: ${soulTheme.main}; text-shadow: 0 0 25px ${soulTheme.main};">WARNING</div>`;
    warningOverlay.style.setProperty("--warning-glow", soulTheme.glow);
    charModal.appendChild(warningOverlay);

    setTimeout(() => {
      warningOverlay.remove();
      triggerFloweyTransition(
        () => setupSoulSavingField(),
        () => {
          if (heartSprite) {
            heartSprite.style.cssText =
              "display: block; opacity: 1; visibility: visible; pointer-events: auto;";
          }
          startSoulPhaseAttack();
        },
      );
    }, 5000);
  }
  function setupSoulSavingField() {
    isSoulSavingPhase = true;
    const soulIndex = currentOmegaPhase;
    const soulTheme = SOUL_COLORS[soulIndex] || SOUL_COLORS[0];

    const targetMusic = "../audio/soulsSaving.mp3";
    const currentFileName = currentAudio.src.split("/").pop();
    const targetFileName = targetMusic.split("/").pop();

    if (currentFileName !== targetFileName) {
      currentAudio.pause();
      currentAudio.src = targetMusic;
      currentAudio.loop = true;
      currentAudio.volume = isMuted ? 0 : GLOBAL_VOLUME;
      currentAudio
        .play()
        .catch((e) => console.log("Ошибка воспроизведения темы душ"));
    }

    if (bossVideo) bossVideo.style.display = "none";

    const battleBox = document.querySelector(".battle-box");
    if (battleBox) {
      battleBox.style.background = "black";
      battleBox.style.position = "relative";

      const oldSoul = document.getElementById("target-soul-sprite");
      if (oldSoul) oldSoul.remove();

      const targetSoul = document.createElement("div");
      targetSoul.id = "target-soul-sprite";

      Object.assign(targetSoul.style, {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "40px",
        height: "40px",
        zIndex: "50",
        backgroundColor: soulTheme.main,
        boxShadow: `0 0 30px ${soulTheme.main}`,
        maskImage: "url('../images/soul.png')",
        maskSize: "contain",
        maskRepeat: "no-repeat",
        webkitMaskImage: "url('../images/soul.png')",
        webkitMaskSize: "contain",
        webkitMaskRepeat: "no-repeat",
      });

      battleBox.appendChild(targetSoul);
    }

    resetHeartPosition();
  }

  function triggerHelpSequence() {
    isHelpActive = true;
    isActReady = false;
    const timerDisplay = document.getElementById("soul-timer");

    if (timerDisplay) {
      timerDisplay.style.fontSize = "40px";
      timerDisplay.textContent = "Вы позвали на помощь...";

      if (soulPhaseIntervalId) {
        clearInterval(soulPhaseIntervalId);
        soulPhaseIntervalId = null;
      }
      if (purpleNotebookInterval) {
        clearInterval(purpleNotebookInterval);
        purpleNotebookInterval = null;
      }
      if (greenPanInterval) {
        clearInterval(greenPanInterval);
        greenPanInterval = null;
      }

      if (yellowGunInterval) {
        clearInterval(yellowGunInterval);
        yellowGunInterval = null;
      }
      if (yellowGunTracker) {
        cancelAnimationFrame(yellowGunTracker);
        yellowGunTracker = null;
      }

      document
        .querySelectorAll(
          ".purple-notebook, .falling-word, .fireball-attack-sprite, .undyne-spear-projectile, .oil-drop-attack, #omega-green-pan, #omega-yellow-gun, .yellow-bullet-attack, .yellow-heal-item",
        )
        .forEach((el) => el.remove());

      setTimeout(() => {
        timerDisplay.style.fontSize = "80px";
        startHealingPhaseTimer(timerDisplay);
      }, 4000);
    }
  }
  function startHealingPhaseTimer(display) {
    let healTime = 10;
    display.textContent = healTime;

    startSoulPhaseAttack(true);

    const hInterval = setInterval(() => {
      if (!isBattleActive) {
        clearInterval(hInterval);
        return;
      }

      healTime--;
      display.textContent = healTime;

      if (healTime <= 0) {
        clearInterval(hInterval);

        if (soulPhaseIntervalId) {
          clearInterval(soulPhaseIntervalId);
          soulPhaseIntervalId = null;
        }

        if (purpleNotebookInterval) {
          clearInterval(purpleNotebookInterval);
          purpleNotebookInterval = null;
        }
        if (greenPanInterval) {
          clearInterval(greenPanInterval);
          greenPanInterval = null;
        }
        if (yellowGunInterval) {
          clearInterval(yellowGunInterval);
          yellowGunInterval = null;
        }
        if (yellowGunTracker) {
          cancelAnimationFrame(yellowGunTracker);
          yellowGunTracker = null;
        }

        document
          .querySelectorAll(
            ".purple-notebook, .falling-word, .fireball-attack-sprite, .undyne-spear-projectile, .oil-drop-attack, #omega-green-pan, #omega-yellow-gun, .yellow-bullet-attack, .yellow-heal-item, .green-heal-item",
          )
          .forEach((el) => el.remove());

        if (currentOmegaPhase === 5) {
          console.log(
            "%c >>> ПЕРЕХОД В ФИНАЛ (Пистолет уничтожен) ",
            "background: #000; color: #ffff00;",
          );
          display.remove();
          startOmegaFinale();
        } else {
          display.remove();
          isHelpActive = false;
          goToNextOmegaPhase();
        }
      }
    }, 1000);
  }

  function startOmegaMettatonBombs() {
    if (omegaBombIntervalId) clearInterval(omegaBombIntervalId);

    const monsterName = modalTitle.textContent.trim();
    const data = CHARACTER_DATA[monsterName];
    if (!data || !data.battle || !data.battle.bombAttack) return;

    omegaBombIntervalId = setInterval(() => {
      const activeTab = document
        .querySelector(".tab-button.active")
        ?.getAttribute("data-tab");

      if (
        isBattleActive &&
        activeTab === "battle" &&
        !isSoulSavingPhase &&
        isTabActive
      ) {
        createMettatonBomb(
          data.battle.bombAttack.damage,
          data.battle.bombAttack.spriteUrl,
          data.battle.bombAttack,
        );
      }
    }, data.battle.bombAttack.interval || 1500);
  }

  function startOmegaUndyneSpears() {
    if (omegaUndyneIntervalId) clearInterval(omegaUndyneIntervalId);

    const monsterName = modalTitle.textContent.trim();
    const data = CHARACTER_DATA[monsterName];

    const attackConfig = data?.battle?.undyneAttack;
    if (!attackConfig) return;

    omegaUndyneIntervalId = setInterval(() => {
      const activeTab = document
        .querySelector(".tab-button.active")
        ?.getAttribute("data-tab");

      if (
        isBattleActive &&
        activeTab === "battle" &&
        !isSoulSavingPhase &&
        isTabActive
      ) {
        undyneAimingSpears(
          currentEnemyDamage,
          attackConfig.spriteUrl,
          attackConfig,
          true,
        );
      }
    }, attackConfig.interval || 2000);
  }
  function spawnPurpleSoulAttack(isHealing = false) {
    const battleBox = document.querySelector(".battle-box");
    if (!battleBox) return;

    if (isActReady && !isHelpActive) {
      if (purpleNotebookInterval) {
        clearInterval(purpleNotebookInterval);
        purpleNotebookInterval = null;
      }

      const existingAct = document.querySelector(
        ".fireball-attack-sprite[src*='act']",
      );
      if (!existingAct && !isActCaught) {
        console.log("[СИСТЕМА] Спавн кнопки ACT для фиолетовой фазы");
        torielFallingFireballs(0, "", {});
      }
      return;
    }

    if (!purpleNotebookInterval && !isActReady) {
      purpleNotebookInterval = setInterval(() => {
        if (!isBattleActive || (!isSoulSavingPhase && !isHelpActive)) {
          clearInterval(purpleNotebookInterval);
          purpleNotebookInterval = null;
          return;
        }
        createNotebook(battleBox, isHealing);
      }, 2000);
    }
  }

  function createNotebook(container, isHealing) {
    const notebook = document.createElement("img");
    notebook.src = "../images/блакнот.jpg";
    notebook.className = "purple-notebook";
    notebook.style.position = "absolute";
    notebook.style.left = "-250px";
    notebook.style.top = "100px";
    notebook.style.width = "200px";
    notebook.style.zIndex = "10001";
    container.appendChild(notebook);

    let posX = -250;
    const speed = 5;

    let wordDropInterval = setInterval(() => {
      if (isActReady && !isHelpActive) return;
      spawnFallingWord(notebook, isHealing);
    }, 600);

    function moveNotebook() {
      if (!isBattleActive || (!isSoulSavingPhase && !isHelpActive)) {
        notebook.remove();
        clearInterval(wordDropInterval);
        return;
      }

      posX += speed;
      notebook.style.left = posX + "px";

      if (posX > container.offsetWidth + 250) {
        notebook.remove();
        clearInterval(wordDropInterval);
      } else {
        requestAnimationFrame(moveNotebook);
      }
    }
    moveNotebook();
  }
  function spawnFallingWord(notebook, isHealing) {
    const battleBox = document.querySelector(".battle-box");
    const word = document.createElement("div");

    const wordList = isHealing ? purpleHealWords : purpleDamageWords;
    word.textContent = wordList[Math.floor(Math.random() * wordList.length)];

    word.style.position = "absolute";
    word.style.left = parseFloat(notebook.style.left) + 20 + "px";
    word.style.top = parseFloat(notebook.style.top) + 40 + "px";
    word.style.color = isHealing ? "#00ff00" : "#ffffff";
    word.style.fontWeight = "bold";
    word.style.fontSize = "20px";
    word.style.whiteSpace = "nowrap";
    word.style.zIndex = "10000";

    word.style.textShadow =
      "2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000";

    word.style.writingMode = "vertical-rl";
    word.style.textOrientation = "upright";
    word.style.letterSpacing = "4px";
    battleBox.appendChild(word);

    let wordY = parseFloat(word.style.top);
    const fallSpeed = 5;

    function animateWord() {
      if (!isBattleActive) {
        word.remove();
        return;
      }

      wordY += fallSpeed;
      word.style.top = wordY + "px";

      if (checkWordCollision(word)) {
        if (isHealing) {
          healPlayer(10);
        } else {
          takeDamage(currentEnemyDamage);
        }
        word.remove();
        return;
      }

      if (wordY > 900) {
        word.remove();
      } else {
        requestAnimationFrame(animateWord);
      }
    }
    animateWord();
  }

  function checkWordCollision(wordEl) {
    const r1 = heartSprite.getBoundingClientRect();
    const r2 = wordEl.getBoundingClientRect();
    return !(
      r1.left > r2.right ||
      r1.right < r2.left ||
      r1.top > r2.bottom ||
      r1.bottom < r2.top
    );
  }

  function spawnGreenSoulAttack(isHealing = false) {
    const battleBox = document.querySelector(".battle-box");
    if (!battleBox) return;

    if (isActReady && !isHelpActive) {
      if (greenPanInterval) {
        clearInterval(greenPanInterval);
        greenPanInterval = null;
      }
      const pan = document.getElementById("omega-green-pan");
      if (pan) pan.remove();

      const existingAct = document.querySelector(
        ".fireball-attack-sprite[src*='act']",
      );
      if (!existingAct && !isActCaught) {
        torielFallingFireballs(0, "", {});
      }
      return;
    }

    let pan = document.getElementById("omega-green-pan");
    if (!pan) {
      pan = document.createElement("img");
      pan.id = "omega-green-pan";
      pan.src = "../images/сковородка.png";
      Object.assign(pan.style, {
        position: "absolute",
        left: "60%",
        top: "63%",
        transform: "translate(-50%, -50%)",
        width: "450px",
        zIndex: "100",
        transition: "opacity 0.5s",
        animation: "panShake 2s infinite ease-in-out",
      });
      if (!document.getElementById("pan-style")) {
        const style = document.createElement("style");
        style.id = "pan-style";
        style.innerHTML = `
            @keyframes panShake {
                0%, 100% { transform: translate(-50%, -50%) rotate(0deg); }
                50% { transform: translate(-50%, -50%) rotate(2deg); }
            }
        `;
        document.head.appendChild(style);
      }
      battleBox.appendChild(pan);
    }

    if (isActReady && !isHelpActive) {
      if (greenPanInterval) {
        clearInterval(greenPanInterval);
        greenPanInterval = null;
      }
      const existingAct = document.querySelector(
        ".fireball-attack-sprite[src*='act']",
      );
      if (!existingAct && !isActCaught) {
        torielFallingFireballs(0, "", {});
      }
      return;
    }

    if (!greenPanInterval) {
      let tickCounter = 0;

      greenPanInterval = setInterval(() => {
        if (
          !isBattleActive ||
          (!isSoulSavingPhase && !isHelpActive) ||
          (isActReady && !isHelpActive)
        ) {
          clearInterval(greenPanInterval);
          greenPanInterval = null;
          const existingPan = document.getElementById("omega-green-pan");
          if (existingPan) existingPan.remove();
          return;
        }

        if (isHealing) {
          tickCounter++;
          if (tickCounter % 2 === 0) {
            createOilOrEgg(pan, true);
          }
        } else {
          createOilOrEgg(pan, false);
          tickCounter = 0;
        }
      }, 150);
    }
  }

  function createOilOrEgg(pan, isHealing) {
    const battleBox = document.querySelector(".battle-box");
    const projectile = document.createElement("img");

    projectile.src = isHealing
      ? "../images/яичница.png"
      : "../images/масло.png";
    projectile.className = isHealing ? "green-heal-item" : "oil-drop-attack";

    const pWidth = isHealing ? 100 : 80;

    const spawnRange = 80;
    let currentX =
      battleBox.offsetWidth / 2 + (Math.random() * spawnRange - spawnRange / 2);
    let currentY = battleBox.offsetHeight / 2 - 30;

    if (isHealing) {
      currentY += 40;
    }

    let vx = (Math.random() - 0.5) * 12;
    let vy = -(8 + Math.random() * 4);
    const gravity = 0.4;

    Object.assign(projectile.style, {
      position: "absolute",
      left: currentX - pWidth / 2 + "px",
      top: currentY + "px",
      width: pWidth + "px",
      zIndex: "101",
      pointerEvents: "none",

      transform: "none",
    });

    battleBox.appendChild(projectile);

    function animate() {
      if (
        !isBattleActive ||
        (!isSoulSavingPhase && !isHelpActive) ||
        (isActReady && !isHealing)
      ) {
        projectile.remove();
        return;
      }

      vy += gravity;
      currentX += vx;
      currentY += vy;

      projectile.style.left = currentX + "px";
      projectile.style.top = currentY + "px";

      const pRect = projectile.getBoundingClientRect();
      const hRect = heartSprite.getBoundingClientRect();

      if (
        pRect.left < hRect.right &&
        pRect.right > hRect.left &&
        pRect.top < hRect.bottom &&
        pRect.bottom > hRect.top
      ) {
        if (isHealing) {
          healPlayer(10);
        } else {
          takeDamage(currentEnemyDamage);
        }
        projectile.remove();
        return;
      }

      if (currentY > battleBox.offsetHeight + 150) {
        projectile.remove();
      } else {
        requestAnimationFrame(animate);
      }
    }
    animate();
  }
  function spawnYellowSoulAttack(isHealing = false) {
    const battleBox = document.querySelector(".battle-box");
    if (!battleBox) return;

    if (isActReady && !isHelpActive) {
      cleanupYellowGun();
      return;
    }

    let gun = document.getElementById("omega-yellow-gun");
    if (!gun) {
      gun = document.createElement("img");
      gun.id = "omega-yellow-gun";
      gun.src = "../images/пистол.png";
      Object.assign(gun.style, {
        position: "absolute",
        left: "50%",
        top: "30%",
        transform: "translate(-50%, -50%)",
        width: "300px",
        zIndex: "100",
        transition: "opacity 0.5s",
      });
      battleBox.appendChild(gun);
    }

    if (!yellowGunTracker) {
      const updateRotation = () => {
        if (
          !isBattleActive ||
          (isActReady && !isHelpActive) ||
          (!isSoulSavingPhase && !isHelpActive)
        ) {
          cancelAnimationFrame(yellowGunTracker);
          yellowGunTracker = null;
          return;
        }

        const gunRect = gun.getBoundingClientRect();
        const hRect = heartSprite.getBoundingClientRect();
        const angle = Math.atan2(
          hRect.top + hRect.height / 2 - (gunRect.top + gunRect.height / 2),
          hRect.left + hRect.width / 2 - (gunRect.left + gunRect.width / 2),
        );
        gun.style.transform = `translate(-50%, -50%) rotate(${angle * (180 / Math.PI)}deg)`;
        yellowGunTracker = requestAnimationFrame(updateRotation);
      };
      updateRotation();
    }

    if (!yellowGunInterval) {
      yellowGunInterval = setInterval(() => {
        if (!isBattleActive || (isActReady && !isHelpActive)) {
          cleanupYellowGun();
          return;
        }

        createYellowBullet(gun, isHealing);
      }, 600);
    }
  }

  function cleanupYellowGun() {
    if (yellowGunInterval) {
      clearInterval(yellowGunInterval);
      yellowGunInterval = null;
    }
    if (yellowGunTracker) {
      cancelAnimationFrame(yellowGunTracker);
      yellowGunTracker = null;
    }
    const gun = document.getElementById("omega-yellow-gun");
    if (gun) gun.remove();
  }

  function createYellowBullet(gun, isHealing) {
    const battleBox = document.querySelector(".battle-box");
    const bullet = document.createElement("img");

    bullet.src = isHealing ? "../images/клевер.png" : "../images/пуля.png";
    bullet.className = isHealing ? "yellow-heal-item" : "yellow-bullet-attack";

    const bSize = isHealing ? 120 : 100;

    const gunRect = gun.getBoundingClientRect();
    const boxRect = battleBox.getBoundingClientRect();
    const centerX = gunRect.left - boxRect.left + gunRect.width / 2;
    const centerY = gunRect.top - boxRect.top + gunRect.height / 2;

    const currentRotation = new DOMMatrix(getComputedStyle(gun).transform).b;
    const angleRad = Math.atan2(
      new DOMMatrix(getComputedStyle(gun).transform).b,
      new DOMMatrix(getComputedStyle(gun).transform).a,
    );

    const bulletOffsetX = 170;
    const bulletOffsetY = 0;

    let startX =
      centerX +
      bulletOffsetX * Math.cos(angleRad) -
      bulletOffsetY * Math.sin(angleRad);
    let startY =
      centerY +
      bulletOffsetX * Math.sin(angleRad) +
      bulletOffsetY * Math.cos(angleRad);

    const speed = 7;
    const velocityX = Math.cos(angleRad) * speed;
    const velocityY = Math.sin(angleRad) * speed;

    Object.assign(bullet.style, {
      position: "absolute",
      left: startX - bSize / 2 + "px",
      top: startY - bSize / 2 + "px",
      width: bSize + "px",
      zIndex: "101",
      pointerEvents: "none",
      transform: `rotate(${angleRad * (180 / Math.PI)}deg)`,
    });

    battleBox.appendChild(bullet);

    function animate() {
      if (!isBattleActive || (!isSoulSavingPhase && !isHelpActive)) {
        bullet.remove();
        return;
      }

      startX += velocityX;
      startY += velocityY;

      bullet.style.left = startX - bSize / 2 + "px";
      bullet.style.top = startY - bSize / 2 + "px";

      const bRect = bullet.getBoundingClientRect();
      const hRect = heartSprite.getBoundingClientRect();

      if (
        bRect.left < hRect.right &&
        bRect.right > hRect.left &&
        bRect.top < hRect.bottom &&
        bRect.bottom > hRect.top
      ) {
        if (isHealing) {
          healPlayer(15);
        } else {
          takeDamage(currentEnemyDamage);
        }
        bullet.remove();
        return;
      }

      if (
        startY < -500 ||
        startY > boxRect.height + 500 ||
        startX < -500 ||
        startX > boxRect.width + 500
      ) {
        bullet.remove();
      } else {
        requestAnimationFrame(animate);
      }
    }
    animate();
  }
  function goToNextOmegaPhase() {
    console.log(
      "%c [ПЕРЕХОД] Сброс фазы души и возврат к Омеге",
      "color: #ff00ff; font-weight: bold;",
    );

    isSoulSavingPhase = false;
    isHelpActive = false;
    isActReady = false;

    if (soulPhaseIntervalId) {
      clearInterval(soulPhaseIntervalId);
      soulPhaseIntervalId = null;
    }

    if (yellowGunInterval) {
      clearInterval(yellowGunInterval);
      yellowGunInterval = null;
    }
    if (yellowGunTracker) {
      cancelAnimationFrame(yellowGunTracker);
      yellowGunTracker = null;
    }
    isSoulSavingPhase = false;

    if (!isFinalBossStage) {
      updateOmegaMusic();
    } else {
      if (currentAudio && !currentAudio.src.includes("omegaFinaleFight")) {
        currentAudio.src = CHARACTER_DATA["ОмегаФлауи"].musicFinal;
        currentAudio.play();
      }
    }
    triggerFloweyTransition(
      () => {
        isActCaught = false;

        document
          .querySelectorAll(
            ".purple-notebook, .falling-word, .fireball-attack-sprite, .undyne-spear-projectile, .oil-drop-attack, #omega-green-pan, #omega-yellow-gun, .yellow-bullet-attack, .yellow-heal-item",
          )
          .forEach((el) => el.remove());

        activeAttacks.forEach((atk) => {
          if (atk.element) atk.element.remove();
        });
        activeAttacks = [];

        const timerDisplay = document.getElementById("soul-timer");
        if (timerDisplay) timerDisplay.remove();

        const targetSoul = document.getElementById("target-soul-sprite");
        if (targetSoul) targetSoul.remove();

        if (bossVideo) {
          bossVideo.style.display = "block";
          bossVideo.play();
        }
        const battleBox = document.querySelector(".battle-box");
        if (battleBox) battleBox.style.background = "";

        currentOmegaPhase++;

        if (attackButton) {
          const animationDuration = isFinalBossStage
            ? 5
            : 1 + currentOmegaPhase * 2;

          attackButton.style.setProperty(
            "--omega-time",
            animationDuration + "s",
          );
          attackButton.style.setProperty("display", "flex", "important");
          attackButton.classList.remove("ready-to-appear");
          void attackButton.offsetWidth;

          attackButton.classList.add("ready-to-appear");
        }
      },
      () => {
        if (!isFinalBossStage) {
          if (currentBattleData && currentBattleData.attack) {
            startEnemyAttack(currentBattleData.attack);
          }
          if (currentOmegaPhase >= 1) startSansBattle();
          if (currentOmegaPhase >= 2) startOmegaMettatonBombs();
        } else {
          console.log("[ФИНАЛ] Очередь финальных атак");
          startOmegaFinalSequence();
        }
        enableBattleUI();
      },
    );
  }
  function startOmegaFinale() {
    const battleBox = document.querySelector(".battle-box");
    if (!battleBox) return;
    isFinalBossStage = true;
    finalFloweyHP = 20;

    const data = CHARACTER_DATA["ОмегаФлауи"];
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.src = data.musicSoulsFinal;
      currentAudio.loop = true;
      currentAudio.play().catch((e) => console.log("Ошибка старта музыки душ"));
    }

    isHelpActive = true;
    isActReady = false;
    stopEnemyAttack();
    cleanupYellowGun();

    document
      .querySelectorAll(
        ".yellow-bullet-attack, .yellow-heal-item, #target-soul-sprite, .purple-notebook, .blue-bone, .bomb",
      )
      .forEach((el) => el.remove());

    const soulsContainer = document.createElement("div");
    soulsContainer.id = "finale-souls-line";
    Object.assign(soulsContainer.style, {
      position: "absolute",
      left: "50%",
      top: "15%",
      transform: "translateX(-50%)",
      display: "flex",
      gap: "25px",
      zIndex: "100",
      opacity: "0",
      transition: "opacity 3s ease-in-out",
    });

    SOUL_COLORS.forEach((theme, index) => {
      const soul = document.createElement("div");

      soul.style.setProperty("--soul-color", theme.main);

      Object.assign(soul.style, {
        width: "35px",
        height: "35px",
        backgroundColor: theme.main,
        boxShadow: `0 0 20px ${theme.main}`,
        maskImage: "url('../images/soul.png')",
        webkitMaskImage: "url('../images/soul.png')",
        maskSize: "contain",
        webkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        webkitMaskRepeat: "no-repeat",

        animation: `finaleSoulPulse 1.5s infinite ease-in-out`,

        animationDelay: `${index * 0.2}s`,
      });
      soulsContainer.appendChild(soul);
    });

    battleBox.appendChild(soulsContainer);
    setTimeout(() => {
      soulsContainer.style.opacity = "1";
    }, 100);

    const healData = [
      { src: "../images/хилка1.png", w: "60px", h: "60px" },
      { src: "../images/перчатка1.png", w: "80px", h: "70px" },
      { src: "../images/туфлихилка.png", w: "80px", h: "60px" },
      { src: "../images/яичница.png", w: "80px", h: "80px" },
      { src: "../images/клевер.png", w: "80px", h: "40px" },
    ];

    const finaleHealInterval = setInterval(() => {
      if (!isBattleActive) return clearInterval(finaleHealInterval);

      if (Math.random() < 0.15) {
        const randomWord =
          purpleHealWords[Math.floor(Math.random() * purpleHealWords.length)];
        spawnFinaleFallingHeal(randomWord, true);
      } else {
        const data = healData[Math.floor(Math.random() * healData.length)];
        spawnFinaleFallingHeal(data.src, false, data.w, data.h);
      }
    }, 200);

    setTimeout(() => {
      clearInterval(finaleHealInterval);
      soulsContainer.style.opacity = "0";
      setTimeout(() => {
        soulsContainer.remove();
        isHelpActive = false;
        startOmegaFinalSequence();
        goToNextOmegaPhase();
      }, 2000);
    }, 15000);
  }

  function spawnFinaleFallingHeal(
    content,
    isText = false,
    width = "40px",
    height = "40px",
  ) {
    const battleViewContainer = document.getElementById("tab-battle");
    if (!battleViewContainer) return;

    let heal;
    if (isText) {
      heal = document.createElement("div");
      heal.textContent = content;
      Object.assign(heal.style, {
        color: "#00ff00",
        fontWeight: "bold",
        fontSize: "20px",
        whiteSpace: "nowrap",
        textShadow:
          "2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000",
        writingMode: "vertical-rl",
        textOrientation: "upright",
        letterSpacing: "4px",
      });
    } else {
      heal = document.createElement("img");
      heal.src = content;

      const numericWidth = parseInt(width);
      const numericHeight = parseInt(height);
      heal.setAttribute("width", numericWidth);
      heal.setAttribute("height", numericHeight);

      heal.style.setProperty("width", width, "important");
      heal.style.setProperty("height", height, "important");
    }

    heal.className = "fireball-attack-sprite finale-heal";
    const randomX = Math.random() * (battleViewContainer.offsetWidth - 60);

    Object.assign(heal.style, {
      position: "absolute",
      left: `${randomX}px`,
      top: "-100px",
      zIndex: "1000",
    });

    battleViewContainer.appendChild(heal);

    let currentY = -100;
    function animate() {
      if (!isBattleActive) {
        heal.remove();
        return;
      }

      currentY += 3;
      heal.style.top = currentY + "px";

      const heartRect = heartSprite.getBoundingClientRect();
      const healRect = heal.getBoundingClientRect();

      if (
        healRect.right > heartRect.left &&
        healRect.left < heartRect.right &&
        healRect.bottom > heartRect.top &&
        healRect.top < heartRect.bottom
      ) {
        healPlayer(15);
        heal.remove();
        return;
      }

      if (currentY > 900) {
        heal.remove();
      } else {
        requestAnimationFrame(animate);
      }
    }
    animate();
  }
  function runFinaleHealCycle() {
    if (finaleHealCycleInterval) clearInterval(finaleHealCycleInterval);

    finaleHealCycleInterval = setInterval(() => {
      if (!isBattleActive || !isFinalBossStage) {
        clearInterval(finaleHealCycleInterval);
        return;
      }

      console.log(
        "%c [СИСТЕМА] Появление одиночной хилки ",
        "color: #00ff00; font-weight: bold;",
      );

      const healData = [
        { src: "../images/хилка1.png", w: "60px", h: "60px" },
        { src: "../images/перчатка1.png", w: "80px", h: "70px" },
        { src: "../images/туфлихилка.png", w: "80px", h: "60px" },
        { src: "../images/яичница.png", w: "80px", h: "80px" },
        { src: "../images/клевер.png", w: "80px", h: "40px" },
      ];

      if (Math.random() < 0.15) {
        const randomWord =
          purpleHealWords[Math.floor(Math.random() * purpleHealWords.length)];
        spawnFinaleFallingHeal(randomWord, true);
      } else {
        const data = healData[Math.floor(Math.random() * healData.length)];
        spawnFinaleFallingHeal(data.src, false, data.w, data.h);
      }
    }, 10000);
  }
  function startOmegaFinalSequence() {
    const data = CHARACTER_DATA["ОмегаФлауи"];
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.src = data.musicFinal;
      currentAudio.loop = true;
      currentAudio
        .play()
        .catch((e) => console.log("Ошибка старта финальной музыки"));
    }

    stopEnemyAttack();
    if (finaleHealCycleInterval) clearInterval(finaleHealCycleInterval);
    finalPhaseTimers.forEach((t) => clearTimeout(t));
    finalPhaseTimers = [];

    runFinaleHealCycle();
    console.log(
      "%c [ФИНАЛ] Начало последовательности атак...",
      "color: #00ff00; font-weight: bold;",
    );

    currentAttackData = data.battle.attack;
    startAttackInterval();

    finalPhaseTimers.push(
      setTimeout(() => {
        if (isBattleActive && isFinalBossStage) {
          console.log("[ФИНАЛ] + Добавлены КОСТИ");
          startSansBattle();
        }
      }, 10000),
    );

    finalPhaseTimers.push(
      setTimeout(() => {
        if (isBattleActive && isFinalBossStage) {
          console.log("[ФИНАЛ] + Добавлены БОМБЫ");
          startOmegaMettatonBombs();
        }
      }, 20000),
    );

    finalPhaseTimers.push(
      setTimeout(() => {
        if (isBattleActive && isFinalBossStage) {
          console.log("[ФИНАЛ] + Добавлены ЛИАНЫ");
          startOmegaUndyneSpears();
        }
      }, 30000),
    );
  }
  function triggerFloweyTransition(onBlackout, onBright) {
    let flash = document.createElement("div");

    const fadeSpeed = "1.5s";
    const waitInDarkness = 1600;
    const totalFadeOutTime = 1500;

    Object.assign(flash.style, {
      position: "fixed",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",
      backgroundColor: "black",
      zIndex: "20000",
      opacity: "0",
      transition: `opacity ${fadeSpeed} ease`,
      pointerEvents: "none",
    });
    document.body.appendChild(flash);

    setTimeout(() => {
      flash.style.opacity = "1";
    }, 10);

    setTimeout(() => {
      if (onBlackout) onBlackout();

      flash.style.opacity = "0";

      setTimeout(() => {
        if (onBright) onBright();
        flash.remove();
      }, totalFadeOutTime);
    }, waitInDarkness);
  }
  function forceStopAllLogic() {
    isBattleActive = false;

    const ids = [
      attackIntervalId,
      aimingAttackIntervalId,
      omegaBombIntervalId,
      omegaUndyneIntervalId,
      soulPhaseIntervalId,
    ];
    ids.forEach((id) => {
      if (id) clearInterval(id);
    });

    if (window.sansAttackIntervals) {
      window.sansAttackIntervals.forEach(clearInterval);
      window.sansAttackIntervals = [];
    }
    if (window.finalPhaseTimers) {
      window.finalPhaseTimers.forEach(clearTimeout);
      window.finalPhaseTimers = [];
    }

    document
      .querySelectorAll(
        ".blue-bone, .omega-bone, .mettaton-bomb, .undyne-spear-projectile, .fireball-attack-sprite, .purple-notebook",
      )
      .forEach((el) => el.remove());

    console.log("--- СИСТЕМА: Полная остановка логики ---");
  }

  function triggerTrueEnding() {
    isBattleActive = false;
    isFinalBossStage = false;
    stopEnemyAttack();

    if (currentAudio) {
      const fadeOutInterval = setInterval(() => {
        if (currentAudio.volume > 0.05) {
          currentAudio.volume -= 0.05;
        } else {
          currentAudio.pause();
          currentAudio.volume = 1;
          clearInterval(fadeOutInterval);
        }
      }, 100);
    }

    const flash = document.createElement("div");
    flash.id = "final-white-flash";
    flash.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        background: white; opacity: 0; z-index: 999999; 
        transition: opacity 4s ease-in-out; pointer-events: all;
    `;
    document.body.appendChild(flash);

    document
      .querySelectorAll(
        ".battle-ui, .battle-bars-container, #heart-sprite, .modal-tabs, .modal-header-controls",
      )
      .forEach((el) => {
        if (el) el.style.opacity = "0";
      });

    requestAnimationFrame(() => {
      flash.style.opacity = "1";
    });

    setTimeout(() => {
      if (charModalOverlay) charModalOverlay.classList.add("hidden");
      document.body.style.overflow = "auto";

      flash.style.transition = "opacity 1s";
      flash.style.opacity = "0";
      setTimeout(() => flash.remove(), 1000);

      finishGameSave();
    }, 5500);
  }
  function finishGameSave() {
    localStorage.setItem("game_final_completed", "true");

    if (finalBattleBtn) {
      finalBattleBtn.classList.remove("unlocked");
      finalBattleBtn.classList.add("completed-btn");
      finalBattleBtn.style.filter = "grayscale(100%)";
      finalBattleBtn.style.opacity = "0.6";
      finalBattleBtn.style.cursor = "default";
    }
  }
  function closeCharacterModal() {
    if (!charModalOverlay) return;

    currentAudio.pause();
    currentAudio.currentTime = 0;
    stopBattleAnimation();
    isBattleActive = false;
    stopGameLoop();
    stopEnemyAttack();
    stopAttackInterval();

    if (typeof sansAttackIntervals !== "undefined") {
      sansAttackIntervals.forEach((id) => clearInterval(id));
      sansAttackIntervals = [];
    }
    activeAttacks.forEach((attack) => {
      if (attack.element && attack.element.parentNode) attack.element.remove();
    });
    activeAttacks = [];
    if (typeof fireballs !== "undefined") {
      fireballs.forEach((f) => f.remove());
      fireballs = [];
    }

    if (monsterDialogContainer) monsterDialogContainer.classList.add("hidden");
    if (monsterDialogText) monsterDialogText.textContent = "";
    if (battleUI) {
      battleUI.style.display = "block";
      battleUI.style.width = "";
    }

    if (attackButton) {
      attackButton.style.display = "flex";
      attackButton.classList.remove("ready-to-appear");
      attackButton.style.opacity = "";
      attackButton.style.pointerEvents = "";
    }

    if (mercyButton) {
      mercyButton.style.display = "flex";
      mercyButton.style.removeProperty("display");
    }

    const bBars = document.querySelector(".battle-bars-container");
    if (bBars) {
      bBars.style.display = "flex";
      bBars.style.opacity = "";
      bBars.classList.remove("asgore-bars-mode", "omega-bars-mode", "show-hp");
    }

    if (heartSprite) {
      heartSprite.style.display = "block";
      heartSprite.style.visibility = "visible";
    }

    charModalOverlay.classList.add("hidden");
    document.body.style.overflow = "";
    charModalOverlay.classList.remove(
      "flowey-modal-style",
      "flowey-battle-mode",
      "sans-modal-style",
      "sans-battle-mode",
      "alphys-modal-style",
      "papyrus-modal-style",
      "undyne-modal-style",
      "toriel-battle-mode",
      "mettaton-modal-style",
      "mettaton-battle-mode",
      "asgore-modal-style",
      "asgore-battle-mode",
    );

    if (charModal)
      charModal.classList.remove("asgore-large", "omega-fullscreen");

    if (bossVideo) {
      bossVideo.pause();
      bossVideo.src = "";
      bossVideo.load();
      bossVideo.classList.add("hidden");
      bossVideo.style.display = "none";
      bossVideo.style.transform = "";
    }

    if (currentMonsterName === "Меттатон" && currentBattleData)
      currentBattleData.phase = 1;
    isMettatonPhaseTransition = false;
    waitingForFinalAction = false;

    const containersToReset = [
      document.querySelector(".battle-box"),
      document.querySelector(".battle-section"),
      document.getElementById("battle-sprite-wrapper"),
    ];
    containersToReset.forEach((el) => {
      if (el) el.style.overflow = "";
    });

    if (typeof refreshGlobalGameState === "function") refreshGlobalGameState();
  }

  function openCharacterModal(characterName) {
    const requiredMonster =
      typeof MONSTER_PREREQUISITES !== "undefined"
        ? MONSTER_PREREQUISITES[characterName]
        : null;
    const status =
      typeof getMonsterStatus === "function"
        ? getMonsterStatus(characterName)
        : "active";

    if (requiredMonster && status === "active") {
      if (
        typeof isMonsterUnlocked === "function" &&
        !isMonsterUnlocked(characterName)
      ) {
        showLockModal(requiredMonster);
        return;
      }
    }

    const data = CHARACTER_DATA[characterName];
    if (!data) return;

    const battleSpriteWrapper = document.getElementById(
      "battle-sprite-wrapper",
    );
    const playerStats = CHARACTER_DATA.PLAYER_STATS || {};

    const savedStats = JSON.parse(localStorage.getItem("playerStats"));
    if (savedStats) {
      player.hp = savedStats.hp;
      player.maxHp = savedStats.maxHp;
      player.UR = savedStats.UR;
    } else {
      player.hp = playerStats.initialHP || 20;
      player.maxHp = playerStats.maxHP || 20;
      player.UR = playerStats.initialUR || 1;
    }

    if (data.music) {
      currentAudio.pause();
      currentAudio.src = data.music;
      currentAudio.volume = isMuted
        ? 0
        : typeof GLOBAL_VOLUME !== "undefined"
          ? GLOBAL_VOLUME
          : 1;
      currentAudio
        .play()
        .catch((e) => console.log("Музыка ожидает взаимодействия"));
    }

    if (battleUI) {
      battleUI.style.display = "flex";
      battleUI.style.opacity = "1";
    }

    if (heartSprite) {
      heartSprite.style.display = "block";
      heartSprite.style.opacity = "1";

      heartSprite.classList.remove("omega-heart");
    }

    const bBars = document.querySelector(".battle-bars-container");
    if (bBars) {
      bBars.style.display = "flex";
      bBars.classList.remove("show-hp");
    }
    if (monsterDialogContainer) monsterDialogContainer.classList.add("hidden");
    if (monsterDialogText) monsterDialogText.textContent = "";

    charModalOverlay.classList.remove(
      "flowey-modal-style",
      "flowey-battle-mode",
      "sans-modal-style",
      "sans-battle-mode",
      "alphys-modal-style",
      "papyrus-modal-style",
      "undyne-modal-style",
      "toriel-battle-mode",
      "mettaton-modal-style",
      "mettaton-battle-mode",
      "asgore-modal-style",
      "asgore-battle-mode",
    );
    if (charModal)
      charModal.classList.remove("asgore-large", "omega-fullscreen");

    if (characterName === "Флауи") {
      charModalOverlay.classList.add(
        "flowey-modal-style",
        "flowey-battle-mode",
      );
    } else if (characterName === "Санс") {
      charModalOverlay.classList.add("sans-modal-style", "sans-battle-mode");
    } else if (characterName === "Ториэль") {
      charModalOverlay.classList.add("toriel-battle-mode");
    } else if (characterName === "Папирус") {
      charModalOverlay.classList.add("papyrus-modal-style");
    } else if (characterName === "Андайн") {
      charModalOverlay.classList.add("undyne-modal-style");
    } else if (characterName === "Альфис") {
      charModalOverlay.classList.add("alphys-modal-style");
    } else if (characterName === "Азгор") {
      charModalOverlay.classList.add(
        "asgore-modal-style",
        "asgore-battle-mode",
      );
    } else if (characterName === "Меттатон") {
      charModalOverlay.classList.add(
        "mettaton-modal-style",
        "mettaton-battle-mode",
      );
    }

    if (data.isOmega) {
      charModalOverlay.classList.add("asgore-modal-style");
      charModal.classList.add("omega-fullscreen");

      const savedIsFinal = localStorage.getItem("isOmegaFinale") === "true";
      const savedPhase = localStorage.getItem("omegaContinuePhase");
      const actualPhase = savedPhase !== null ? parseInt(savedPhase) : 0;

      if (currentAudio) {
        currentAudio.pause();

        if (savedIsFinal) {
          currentAudio.src = data.musicFinal || "../audio/your_final_theme.mp3";
        } else if (actualPhase > 0) {
          currentAudio.src = data.battleMusic;
        } else {
          currentAudio.src = data.battleMusic;
        }

        currentAudio.loop = true;
        currentAudio
          .play()
          .catch((e) => console.log("Music play blocked by browser"));
      }

      if (savedIsFinal) {
        isFinalBossStage = true;
        currentHP = 20;
        console.log(
          "%c [СИСТЕМА] РЕЖИМ ФИНАЛА: HP установлено в 20 ",
          "background: #f00; color: #fff",
        );
      } else {
        isFinalBossStage = false;
        currentHP = data.battle.HITS_TO_DEFEAT || 999;
      }

      if (!isBattleActive) {
        const savedPhase = localStorage.getItem("omegaContinuePhase");
        currentOmegaPhase = savedPhase !== null ? parseInt(savedPhase) : 0;
        if (savedPhase !== null) {
          currentOmegaPhase = parseInt(savedPhase);

          console.log(
            "%c ТЕКУЩАЯ ФАЗА БОЯ (ОМЕГА): " + currentOmegaPhase,
            "color: #00ffff; font-weight: bold;",
          );
          localStorage.removeItem("omegaContinuePhase");
        } else {
          currentOmegaPhase = 0;
          console.log(
            "%c ТЕКУЩАЯ ФАЗА БОЯ (ОМЕГА): 0",
            "color: #00ffff; font-weight: bold;",
          );
        }
        localStorage.removeItem("omegaContinuePhase");
        localStorage.removeItem("isOmegaFinale");
      }

      switchTab("battle");
      if (heartSprite) {
        heartSprite.classList.add("omega-heart");
        heartSprite.style.zIndex = "1000";
        heartSprite.style.display = "block";
      }

      if (heartSprite) {
        heartSprite.classList.add("omega-heart");
        heartSprite.style.zIndex = "1000";
        heartSprite.style.opacity = "1";
        heartSprite.style.display = "block";
      }

      if (attackButton) {
        attackButton.style.setProperty("display", "flex", "important");
        attackButton.classList.remove("ready-to-appear");
        void attackButton.offsetWidth;
        setTimeout(() => {
          if (isBattleActive) attackButton.classList.add("ready-to-appear");
        }, 100);
      }

      if (mercyButton) {
        mercyButton.style.setProperty("display", "none", "important");
      }

      const layouts = [
        document.querySelector(".battle-box"),
        document.querySelector(".battle-section"),
        battleSpriteWrapper,
      ];
      layouts.forEach((el) => {
        if (el) el.style.overflow = "visible";
      });

      switchTab("battle");
    } else {
      switchTab("description");
    }

    if (attackButton && mercyButton) {
      const isFlowey = characterName === "Флауи";
      const isSans = characterName === "Санс";
      const hideBtns = isFlowey || isSans;

      attackButton.style.setProperty(
        "display",
        hideBtns ? "none" : "flex",
        "important",
      );
      mercyButton.style.setProperty(
        "display",
        hideBtns ? "none" : "flex",
        "important",
      );

      if (data.isOmega) {
        attackButton.style.setProperty("display", "flex", "important");
      }
    }

    if (data.battle.videoSprite && bossVideo) {
      battleSprite.style.display = "none";
      bossVideo.classList.remove("hidden");
      bossVideo.style.display = "block";
      bossVideo.style.transform = data.isOmega
        ? "scale(1.3) translateY(150px)"
        : "none";

      if (battleSpriteWrapper) battleSpriteWrapper.style.overflow = "visible";

      bossVideo.src = data.battle.videoSprite;
      bossVideo.muted = true;
      bossVideo.load();
      bossVideo.play().catch((e) => console.log("Видео ждет взаимодействия"));
    } else {
      if (bossVideo) {
        bossVideo.pause();
        bossVideo.style.display = "none";
        bossVideo.style.transform = "none";
      }
      battleSprite.style.display = "block";
      battleSprite.src =
        characterName === "Флауи"
          ? data.battle.spriteIdle || data.battle.sprite
          : data.battle.sprite;
    }

    modalTitle.textContent = data.name;
    descText.innerHTML = `<p>${data.description.text}</p>`;
    descImageMain.src = data.description.imageMain || "";
    historyText.innerHTML = `<p>${data.history.text}</p>`;

    if (data.history.image) {
      historyText.style.backgroundImage = `url('${data.history.image}')`;
      historyText.style.backgroundSize = "cover";
    } else {
      historyText.style.backgroundImage = "none";
    }

    currentMonsterName = characterName;
    currentBattleData = data.battle;
    currentDialogueIndex = 0;
    isTyping = false;

    const {
      HITS_TO_DEFEAT = 5,
      MERCY_NEEDED = 5,
      UI_WIDTH = "98%",
      UI_PADDING = "0 40px",
    } = currentBattleData;
    damageStep = MAX_LEVEL / HITS_TO_DEFEAT;
    mercyStep = MAX_LEVEL / MERCY_NEEDED;

    if (battleUI) {
      battleUI.style.width = UI_WIDTH;
      battleUI.style.padding = UI_PADDING;
    }

    currentHP = MAX_LEVEL;
    currentMercy = MIN_LEVEL;
    updateBar("hp-bar-fill", currentHP);
    updateBar("mercy-bar-fill", currentMercy);

    if (playerNameDisplay)
      playerNameDisplay.textContent = playerStats.name || "FRISK";
    updatePlayerHpDisplay(player.hp, player.maxHp);

    if (typeof updatePlayerUrDisplay === "function") {
      updatePlayerUrDisplay();
    }

    charModalOverlay.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    isBattleActive = true;

    if (data.isOmega) {
      switchTab("battle");

      if (attackButton) {
        const savedIsFinal = localStorage.getItem("isOmegaFinale") === "true";
        const isActuallyFinal = isFinalBossStage || savedIsFinal;

        const animationDuration = isActuallyFinal
          ? 5
          : 1 + currentOmegaPhase * 2;

        attackButton.style.setProperty("--omega-time", animationDuration + "s");
        attackButton.style.setProperty("display", "flex", "important");
        attackButton.classList.remove("ready-to-appear");
        void attackButton.offsetWidth;

        setTimeout(() => {
          if (isBattleActive && currentMonsterName === "ОмегаФлауи") {
            console.log(`[КНОПКА] Установлено время: ${animationDuration}с`);
            attackButton.classList.add("ready-to-appear");
          }
        }, 100);
      }

      if (mercyButton) {
        mercyButton.style.setProperty("display", "none", "important");
      }

      if (heartSprite) {
        heartSprite.classList.add("omega-heart");
        heartSprite.style.zIndex = "1000";
      }
    } else {
      switchTab("description");
    }

    startGameLoop();

    if (characterName === "Флауи" || characterName === "Санс") {
      isFloweyDialogueActive = true;
      document.removeEventListener("keydown", handleFloweyDialogueKey);
      document.addEventListener("keydown", handleFloweyDialogueKey);
    } else {
      if (currentBattleData.attack) {
        startEnemyAttack(currentBattleData.attack);
      }
    }
  }
  function handleMonsterDefeat(data) {
    if (!battleUI || !battleSprite || !heartSprite || !modalTitle) return;

    const defeatedCharacterName = modalTitle.textContent.trim();
    const isFlowey = defeatedCharacterName === "Флауи";

    markMonsterAsDefeated(defeatedCharacterName);

    player.UR += 1;
    player.maxHp += 1;
    player.hp = player.maxHp;

    savePlayerStats();
    updatePlayerHpDisplay(player.hp, player.maxHp);
    updatePlayerUrDisplay();

    isBattleActive = false;
    stopGameLoop();
    stopEnemyAttack();
    stopBattleAnimation();

    battleUI.style.display = "none";
    heartSprite.style.display = "none";
    const bars = document.querySelector(".battle-bars-container");
    if (bars) bars.style.display = "none";

    if (data.defeatSprites && data.defeatSprites.length > 0) {
      battleSprite.src = data.defeatSprites[0];
      playDeathAnimation(data.defeatSprites);
    } else {
      battleSprite.src = data.defeatSprite || data.sprite;
    }

    battleSprite.style.opacity = "1";

    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }

    setTimeout(() => {
      battleSprite.style.opacity = "0";

      if (isFlowey && typeof playFloweyDefeatSequence === "function") {
        closeCharacterModal();
        playFloweyDefeatSequence(floweyDeathVideoContainer, floweyDeathVideo);
      } else {
        closeCharacterModal();
        if (battleUI) battleUI.style.display = "";
        if (heartSprite) heartSprite.style.display = "block";
        if (bars) bars.style.display = "";
        battleSprite.style.opacity = "1";
        refreshGlobalGameState();
      }
    }, 5000);
  }

  function handleMonsterSpared(data) {
    if (!battleUI || !battleSprite || !heartSprite || !modalTitle) return;

    const sparedCharacterName = modalTitle.textContent.trim();
    isBattleActive = false;
    stopGameLoop();
    stopEnemyAttack();

    battleUI.style.opacity = "0";
    heartSprite.style.opacity = "0";
    const bars = document.querySelector(".battle-bars-container");
    if (bars) bars.style.opacity = "0";
    if (monsterDialogContainer) monsterDialogContainer.classList.add("hidden");

    battleSprite.src = data.sparedSprite || data.sprite;
    battleSprite.style.opacity = "1";
    if (sparedCharacterName === "Ториэль")
      battleSprite.classList.add("spared-sprite-scale");

    markMonsterAsSpared(sparedCharacterName);

    setTimeout(() => {
      battleUI.style.opacity = "1";
      heartSprite.style.opacity = "1";
      if (bars) bars.style.opacity = "1";

      closeCharacterModal();
    }, 5000);
  }

  function markMonsterAsSpared(name) {
    const progress = getSavedProgress();

    if (!progress.spared.includes(name)) {
      progress.spared.push(name);
      localStorage.setItem("sparedMonsters", JSON.stringify(progress.spared));

      refreshGlobalGameState();
    }
  }

  function markMonsterAsDefeated(name) {
    const progress = getSavedProgress();

    if (!progress.defeated.includes(name)) {
      progress.defeated.push(name);
      localStorage.setItem(
        "defeatedMonsters",
        JSON.stringify(progress.defeated),
      );

      refreshGlobalGameState();
    }
  }

  function updateCharaAzrielOpacity() {
    const progress = getSavedProgress();
    const calculate = (count) =>
      Math.min(BASE_OPACITY + count * OPACITY_STEP, 1.0);

    const asrielOp = calculate(progress.spared.length);
    const charaOp = calculate(progress.defeated.length);

    document
      .querySelectorAll(".characters-key .character-card")
      .forEach((card) => {
        const nameElement = card.querySelector(".character-card__name");
        const imageElement = card.querySelector(".character-card__image");
        if (!nameElement || !imageElement) return;

        const name = nameElement.textContent.trim();
        if (name === "Азриэль" || name === "Чара") {
          nameElement.classList.add("character-card__name--hidden");
          imageElement.style.opacity = name === "Азриэль" ? asrielOp : charaOp;
        }
      });
  }

  function typeWriter(fullText, element, idleSprite, talkSprite, callback) {
    if (!element) return;

    if (currentTypewriterTimeout) clearTimeout(currentTypewriterTimeout);

    isTyping = true;
    element.textContent = "";

    let i = 0;
    const monsterName = modalTitle.textContent.trim();
    const speed = monsterName === "Азгор" ? 100 : 50;
    const isSans = monsterName === "Санс";
    const isStatic = isFloweyAngryAndStatic || isSans;

    if (!isStatic && battleSprite && talkSprite) {
      battleSprite.src = talkSprite;
    }

    function type() {
      if (!isBattleActive || charModalOverlay.classList.contains("hidden")) {
        isTyping = false;
        return;
      }

      if (i < fullText.length) {
        element.textContent += fullText.charAt(i);
        i++;

        if (!isStatic && battleSprite) {
          battleSprite.src = i % 2 === 0 ? idleSprite : talkSprite;
        }

        currentTypewriterTimeout = setTimeout(type, speed);
      } else {
        isTyping = false;
        if (battleSprite && !isStatic) {
          battleSprite.src = idleSprite;
        }
        if (callback) callback();
      }
    }

    type();
  }
  function showNextMonsterDialogue() {
    if (isTyping) return;
    if (!currentBattleData || !currentBattleData.dialogue) return;

    const dialogueArray = currentBattleData.dialogue;

    if (currentDialogueIndex >= dialogueArray.length) {
      monsterDialogContainer.classList.add("hidden");
      handleDialogueFinished(currentMonsterName);
      return;
    }

    const line = dialogueArray[currentDialogueIndex];

    currentDialogueIndex++;

    monsterDialogContainer.classList.remove("hidden");

    let idleSprite =
      line.toggleSprite ||
      currentBattleData.spriteIdle ||
      currentBattleData.sprite;
    let talkSprite = currentBattleData.spriteTalk || idleSprite;

    typeWriter(line.text, monsterDialogText, idleSprite, talkSprite, () => {
      isTyping = false;
      console.log("Печать завершена");
    });
  }
  function handleDialogueFinished(characterName) {
    if (monsterDialogContainer) monsterDialogContainer.classList.add("hidden");
    document.removeEventListener("keydown", handleFloweyDialogueKey);

    if (characterName === "Азгор") {
      startAsgoreBattleSequence();
    } else {
      isFloweyDialogueActive = false;
      battleButtons.forEach((btn) => (btn.style.display = "flex"));

      if (characterName === "Санс" || characterName === "Папирус") {
        if (typeof startSansBattle === "function") startSansBattle();

        if (typeof startAttackInterval === "function") {
          startAttackInterval(currentBattleData.attack);
        }

        enableBattleUI();
      } else {
        enableBattleUI();
      }
    }
  }

  function handleFloweyDialogueKey(event) {
    if (!isBattleActive || charModalOverlay.classList.contains("hidden"))
      return;

    const activeTabBtn = document.querySelector(".tab-button.active");
    if (!activeTabBtn || activeTabBtn.getAttribute("data-tab") !== "battle")
      return;

    if (event.code === "KeyZ" || event.code === "Enter") {
      if (isTyping) return;

      showNextMonsterDialogue();
    }
  }

  function playFloweyDefeatSequence(container, videoElement) {
    if (!container || !videoElement) return;

    const monsterName = modalTitle.textContent.trim();
    const isOmega = CHARACTER_DATA[monsterName]?.isOmega || false;

    const delay = isOmega ? 500 : 0;

    container.classList.remove("hidden");
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    videoElement.src = "../videos/флауисмерть.mp4";
    videoElement.removeAttribute("controls");

    videoElement.muted = false;
    videoElement.volume = 1.0;

    setTimeout(() => {
      videoElement.onended = () => {
        localStorage.setItem("hasGameReloadedAfterDeath", "true");
        window.location.reload();
      };

      const playPromise = videoElement.play();

      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          console.log("Автозапуск со звуком блокирован, включаем обход...");
          videoElement.muted = true;
          videoElement.play().then(() => {
            videoElement.muted = false;
          });
        });
      }
    }, delay);
  }

  const isOmegaDeath = localStorage.getItem("isOmegaDeath");
  const savedPhase = localStorage.getItem("omegaContinuePhase");

  if (isOmegaDeath === "true") {
    localStorage.removeItem("isOmegaDeath");

    setTimeout(() => {
      const omegaData = CHARACTER_DATA["ОмегаФлауи"];
      if (omegaData) {
        currentOmegaPhase = parseInt(savedPhase) || 0;
        console.log("БОЙ ВОССТАНОВЛЕН. ТЕКУЩАЯ ФАЗА ОМЕГИ:", currentOmegaPhase);

        if (typeof openCharacterModal === "function") {
          openCharacterModal("ОмегаФлауи");
        }
      }
      localStorage.removeItem("omegaContinuePhase");
    }, 800);
  }

  if (floweyDeathVideoContainer) {
    const hasReloaded = localStorage.getItem("hasGameReloadedAfterDeath");

    if (hasReloaded === "true") {
      floweyDeathVideoContainer.classList.add("hidden");
      localStorage.removeItem("hasGameReloadedAfterDeath");

      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
  }

  endingLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      console.log(`Клик на концовку...`);
    });
  });

  battleTabButton?.addEventListener("click", () => {
    if (battleTabButton.classList.contains("active")) return;

    const isSans = currentMonsterName === "Санс";
    const isAlphys = currentMonsterName === "Альфис";

    if (isSans) {
      const sansMessage = "НЕ-А";

      showConfirmation(sansMessage, () => {}, {
        showCancel: false,
        confirmText: "ОК",
      });
    } else if (isAlphys) {
      const sansMessage = "Н-Н-НЕТ!!!";

      showConfirmation(sansMessage, () => {}, {
        showCancel: false,
        confirmText: "ОК",
      });
    } else {
      const message =
        "ПОСЛЕ ВХОДА В БИТВУ ВЫ НЕ СМОЖЕТЕ ВЕРНУТЬСЯ НАЗАД. ВЫ УВЕРЕНЫ?";
      showConfirmation(message, () => switchTab("battle"));
    }
  });

  finalBattleBtn.addEventListener("click", () => {
    if (localStorage.getItem("game_final_completed") === "true") {
      showSimpleModal("ВЫ ПРОШЛИ ФИНАЛ. ");
      return;
    }

    if (finalBattleBtn.classList.contains("locked")) {
      showSimpleModal("ПРОЙДИТЕ ВСЕХ ДЛЯ ОТКРЫТИЯ");
    } else {
      startFinalSequence();
    }
  });

  modalOverlay?.addEventListener("click", (event) => {
    if (event.target === modalOverlay) {
      hideModal();
    }
  });

  const carousel = document.getElementById("carousel");
  const items = document.querySelectorAll("#carousel .item");

  items.forEach((item) => {
    item.addEventListener("click", () => {
      const newPosition = item.getAttribute("data-position");
      if (carousel) carousel.style.setProperty("--position", newPosition);
    });
  });

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const tab = button.getAttribute("data-tab");
      if (tab !== "battle") switchTab(tab);
    });
  });

  charModalCloseBtn?.addEventListener("click", closeCharacterModal);

  const characterCards = document.querySelectorAll(
    ".characters-key .character-card",
  );

  characterCards.forEach((card) => {
    card.addEventListener("click", (event) => {
      const nameElement = card.querySelector(".character-card__name");
      const characterName = nameElement?.textContent.trim();

      if (!characterName) {
        console.error("Имя персонажа не найдено в карточке.");
        return;
      }

      if (characterName === "Фриск") {
        event.stopPropagation();
        showSimpleModal("это вы");
        return;
      }

      if (characterName === "Чара" || characterName === "Азриэль") {
        event.stopPropagation();

        return;
      }

      const data = CHARACTER_DATA[characterName];

      if (data && data.battle) {
        openCharacterModal(characterName);
      } else {
        console.error(
          `Данные для боевого персонажа "${characterName}" не найдены в CHARACTER_DATA.`,
        );
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (!isBattleActive) return;

    const key = event.key.toLowerCase();
    const flag = KEY_MAP[key];

    if (flag) {
      event.preventDefault();

      keysPressed[flag] = true;

      if (flag === "left" || flag === "right") {
        playerIsMoving = true;
      }

      if (flag === "action" && !event.repeat) {
        activateSelectedButton();
      }
    }
  });

  document.addEventListener("keyup", (event) => {
    if (!isBattleActive) return;

    const key = event.key.toLowerCase();
    const flag = KEY_MAP[key];

    if (flag) {
      keysPressed[flag] = false;

      if (flag === "left" || flag === "right") {
        const movementKeysActive = keysPressed.left || keysPressed.right;

        if (!movementKeysActive) {
          playerIsMoving = false;
        }
      }
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      isTabActive = false;

      stopAttackInterval();
      if (omegaBombIntervalId) clearInterval(omegaBombIntervalId);
      if (omegaUndyneIntervalId) clearInterval(omegaUndyneIntervalId);
    } else {
      isTabActive = true;

      if (isBattleActive && !isMettatonPhaseTransition) {
        const monsterName = modalTitle.textContent.trim();

        startAttackInterval();

        if (
          monsterName === "ОмегаФлауи" ||
          (CHARACTER_DATA[monsterName] && CHARACTER_DATA[monsterName].isOmega)
        ) {
          if (currentOmegaPhase >= 2) startOmegaMettatonBombs();
          if (currentOmegaPhase >= 3) startOmegaUndyneSpears();
        }
      }
    }
  });
  function enableBattleUI() {
    const monsterName = modalTitle.textContent.trim();
    const isOmega = CHARACTER_DATA[monsterName]?.isOmega || false;

    if (attackButton) {
      attackButton.style.display = "flex";

      if (isOmega) attackButton.classList.add("ready-to-appear");
    }

    if (mercyButton) {
      mercyButton.style.display =
        monsterName === "Азгор" || isOmega ? "none" : "flex";
    }

    const mercyWrapper = document.querySelector(".mercy-bar-wrapper");
    if (mercyWrapper) {
      mercyWrapper.style.display =
        monsterName === "Азгор" || isOmega ? "none" : "flex";
    }

    document.removeEventListener("keydown", handleFloweyDialogueKey);
    isFloweyDialogueActive = false;
  }
  function disableBattleUI() {
    if (attackButton && mercyButton) {
      attackButton.style.display = "none";
      mercyButton.style.display = "none";
    }
  }

  function savePlayerStats() {
    const statsToSave = {
      hp: player.hp,
      maxHp: player.maxHp,
      UR: player.UR,
    };
    localStorage.setItem("playerStats", JSON.stringify(statsToSave));
    console.log("Прогресс игрока сохранен:", statsToSave);
  }

  if (gameOverVideoContainer) {
    const hasReloaded = localStorage.getItem("hasGameReloadedAfterDeath");

    if (hasReloaded === "true") {
      gameOverVideoContainer.classList.add("hidden");
      localStorage.removeItem("hasGameReloadedAfterDeath");

      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
  }

  function refreshGlobalGameState() {
    if (battleUI) battleUI.style.display = "";
    if (heartSprite) {
      heartSprite.style.display = "block";
      heartSprite.style.visibility = "visible";
    }

    if (battleBarsContainer) battleBarsContainer.style.display = "";

    const progress = getSavedProgress();
    const cards = document.querySelectorAll(".character-card");

    cards.forEach((card) => {
      const nameElement = card.querySelector(".character-card__name");
      if (!nameElement) return;

      const name = nameElement.textContent.trim();
      const cardImg = card.querySelector(".character-card__image");
      const isFlowey = name === "Флауи";
      const isSpared = progress.spared.includes(name);

      if (progress.defeated.includes(name) || (isSpared && isFlowey)) {
        card.classList.add("hidden");
      } else {
        card.classList.remove("hidden");
      }

      if (isSpared && !isFlowey) {
        nameElement.classList.add("name-spared");

        if (name === "Меттатон" && isSpared) {
          const mettData = CHARACTER_DATA["Меттатон"];

          const menuImg =
            mettData.battle.sparedMenuImage ||
            mettData.battle.secondPhaseSprite;

          if (menuImg) {
            cardImg.src = menuImg;
            cardImg.style.transform = "scale(1.1)";
          }
        }
      }

      if (progress.defeated.includes(name) || isSpared) {
        card.classList.remove("locked");
      } else if (
        typeof isMonsterUnlocked === "function" &&
        !isMonsterUnlocked(name)
      ) {
        card.classList.add("locked");
      } else {
        card.classList.remove("locked");
      }
    });

    if (typeof updateCharaAzrielOpacity === "function") {
      updateCharaAzrielOpacity();
    }

    checkFinalUnlock();
  }

  function setGlobalVolume(newVolume) {
    GLOBAL_VOLUME = newVolume;
    if (!isMuted) {
      currentAudio.volume = GLOBAL_VOLUME;
    }
  }

  audioToggle.addEventListener("click", () => {
    isMuted = !isMuted;

    if (isMuted) {
      audioToggle.textContent = "🔇";
      currentAudio.volume = 0;
    } else {
      audioToggle.textContent = "🔊";

      currentAudio.volume = GLOBAL_VOLUME;
    }
    console.log("Текущая громкость:", currentAudio.volume);
  });

  function triggerPhaseTransition(callback) {
    let flash = document.createElement("div");
    flash.style.position = "fixed";
    flash.style.top = "0";
    flash.style.left = "0";
    flash.style.width = "100%";
    flash.style.height = "100%";
    flash.style.backgroundColor = "black";
    flash.style.zIndex = "9999";
    flash.style.opacity = "0";
    flash.style.transition = "opacity 0.5s ease";
    document.body.appendChild(flash);

    setTimeout(() => {
      flash.style.opacity = "1";
    }, 10);

    setTimeout(() => {
      callback();
    }, 1500);

    setTimeout(() => {
      flash.style.opacity = "0";
      setTimeout(() => flash.remove(), 500);
    }, 5000);
  }

  refreshGlobalGameState();
});
