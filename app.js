(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function on(el, evt, fn) {
    if (el) el.addEventListener(evt, fn);
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  const SETTINGS_KEY = "pyogomo.settings.v2";
  const TASK_KEY = "pyogomo.tasks.v1";
  const defaultSettings = {
    darkMode: true,
    textSize: "normal",
    animations: true,
    muteVideos: true,
    recentComm: true,
  };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
      return { ...defaultSettings, ...saved };
    } catch {
      return { ...defaultSettings };
    }
  }

  function saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  function applySettings(settings) {
    document.body.classList.toggle("theme-light", !settings.darkMode);
    document.body.classList.toggle("text-large", settings.textSize === "large");
    document.body.classList.toggle("reduce-motion", !settings.animations);
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(TASK_KEY);
      if (!raw) {
        return [
          { id: crypto.randomUUID(), text: "공지 확인하기", done: false },
          { id: crypto.randomUUID(), text: "수행평가 체크", done: false },
          { id: crypto.randomUUID(), text: "오늘 문제집 3페이지", done: true },
        ];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveTasks(tasks) {
    localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
  }

  const commList = $("#commList");
  const noticeList = $("#noticeList");
  const feedList = $("#feedList");
  const checklist = $("#checklist");

  const btnAddTask = $("#btnAddTask");
  const btnOpenWrite = $("#btnOpenWrite");
  const btnOpenNotice = $("#btnOpenNotice");
  const pillWrite = $("#pillWrite");
  const pillChecklist = $("#pillChecklist");
  const tabWrite = $("#tabWrite");

  const btnSearch = $("#btnSearch");
  const btnProfile = $("#btnProfile");

  const sheetBackdrop = $("#sheetBackdrop");
  const writeSheet = $("#writeSheet");
  const btnCloseWrite = $("#btnCloseWrite");
  const btnSubmitPost = $("#btnSubmitPost");

  const postCommunity = $("#postCommunity");
  const postTitle = $("#postTitle");
  const postBody = $("#postBody");
  const titleHint = $("#titleHint");
  const bodyHint = $("#bodyHint");
  const sheetErrors = $("#sheetErrors");

  const imageFile = $("#imageFile");
  const videoFile = $("#videoFile");
  const btnPickImage = $("#btnPickImage");
  const btnPickVideo = $("#btnPickVideo");
  const btnClearMedia = $("#btnClearMedia");
  const mediaPreview = $("#mediaPreview");

  const btnAuth = $("#btnAuth");
  const authBackdrop = $("#authBackdrop");
  const authModal = $("#authModal");
  const btnCloseAuth = $("#btnCloseAuth");
  const btnSendOtp = $("#btnSendOtp");
  const btnVerifyOtp = $("#btnVerifyOtp");
  const btnLogout = $("#btnLogout");
  const otpStatus = $("#otpStatus");
  const authWarn = $("#authWarn");
  const loginEmail = $("#loginEmail");
  const otpCode = $("#otpCode");
  const meName = $("#meName");
  const meEmail = $("#meEmail");

  const settingsBackdrop = $("#settingsBackdrop");
  const settingsModal = $("#settingsModal");
  const btnCloseSettings = $("#btnCloseSettings");
  const setAnimations = $("#setAnimations");
  const setTextSize = $("#setTextSize");
  const setDarkMode = $("#setDarkMode");
  const setMuteVideos = $("#setMuteVideos");
  const setRecentComm = $("#setRecentComm");

  const segBtns = $$(".segbtn");
  const tabBtns = $$(".tab");

  const communities = [
    { id: "all", name: "전체", count: 128 },
    { id: "anon", name: "익명", count: 62 },
    { id: "qna", name: "과목 Q&A", count: 37 },
    { id: "notice", name: "공지", count: 9 },
    { id: "free", name: "자유", count: 20 },
  ];

  const notices = [
    { title: "백사축제 운영 안내", desc: "체육관 출입 동선 / 안전 수칙 확인" },
    { title: "점심지도 시간 변경", desc: "13:10부터 시작 (이번주까지만 운영)" },
    { title: "학사 일정", desc: "1월 수행평가/내신 일정 공지 확인" },
  ];

  const posts = [
    { id: 1, title: "화2 물리 질문", body: "구심가속도랑 각속도 관계 정리 부탁", hot: 18, ts: "방금" },
    { id: 2, title: "내신 공부 루틴 공유", body: "체크리스트로 과목별 25분+5분 반복함", hot: 33, ts: "10분 전" },
    { id: 3, title: "익명 건의", body: "커뮤 카테고리 더 추가되면 좋겠음", hot: 9, ts: "1시간 전" },
  ];

  let tasks = loadTasks();
  let settings = loadSettings();
  let selectedMedia = null;

  function renderCommunities() {
    if (!commList) return;
    commList.innerHTML = "";
    communities.forEach((c) => {
      const el = document.createElement("div");
      el.className = "comm-item";
      el.innerHTML = `
        <div class="left"><span class="comm-dot"></span>${c.name}</div>
        <div class="right">${c.count}</div>
      `;
      commList.appendChild(el);
    });
  }

  function renderNotices() {
    if (!noticeList) return;
    noticeList.innerHTML = "";
    notices.forEach((n) => {
      const el = document.createElement("div");
      el.className = "notice-item";
      el.innerHTML = `<div class="t">${n.title}</div><div class="d">${n.desc}</div>`;
      noticeList.appendChild(el);
    });
  }

  function renderFeed(sort = "new") {
    if (!feedList) return;
    const list = [...posts];
    if (sort === "hot") list.sort((a, b) => b.hot - a.hot);

    feedList.innerHTML = "";
    list.forEach((p) => {
      const el = document.createElement("div");
      el.className = "feed-item";
      const mediaHtml = p.media
        ? p.media.type === "image"
          ? `<img class="post-media" src="${escapeHtml(p.media.url)}" alt="${escapeHtml(p.media.name)}" loading="lazy"/>`
          : `<video class="post-media" src="${escapeHtml(p.media.url)}" controls playsinline preload="metadata" ${settings.muteVideos ? "muted" : ""} autoplay></video>`
        : "";

      el.innerHTML = `
        <div class="h">
          <div class="title">${escapeHtml(p.title)}</div>
          <div class="meta">${sort === "hot" ? `🔥 ${p.hot}` : p.ts}</div>
        </div>
        <div class="body">${escapeHtml(p.body)}</div>
        ${mediaHtml}
      `;
      feedList.appendChild(el);
    });
  }

  function renderTasks() {
    if (!checklist) return;
    checklist.innerHTML = "";
    tasks.forEach((t) => {
      const row = document.createElement("div");
      row.className = "task" + (t.done ? " done" : "");
      row.dataset.id = t.id;
      row.innerHTML = `
        <div class="chk ${t.done ? "on" : ""}" role="button" aria-label="체크"></div>
        <div class="txt">${escapeHtml(t.text)}</div>
      `;
      checklist.appendChild(row);
    });
  }

  function setTabActive(key) {
    tabBtns.forEach((b) => b.classList.remove("on"));
    const hit = tabBtns.find((b) => (b.dataset.tab || "") === key);
    if (hit) hit.classList.add("on");
  }

  function openSheet() {
    if (!sheetBackdrop || !writeSheet) return;
    sheetBackdrop.hidden = false;
    writeSheet.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeSheet() {
    if (!sheetBackdrop || !writeSheet) return;
    sheetBackdrop.hidden = true;
    writeSheet.hidden = true;
    document.body.style.overflow = "";
  }

  function openAuth() {
    if (!authBackdrop || !authModal) return;
    authBackdrop.hidden = false;
    authModal.hidden = false;
    if (authWarn) authWarn.hidden = true;
    if (otpStatus) otpStatus.textContent = "";
    document.body.style.overflow = "hidden";
  }

  function closeAuth() {
    if (!authBackdrop || !authModal) return;
    authBackdrop.hidden = true;
    authModal.hidden = true;
    document.body.style.overflow = "";
  }

  function openSettings() {
    if (!settingsBackdrop || !settingsModal) return;
    settingsBackdrop.hidden = false;
    settingsModal.hidden = false;
    requestAnimationFrame(() => settingsModal.classList.add("open"));
    document.body.style.overflow = "hidden";
  }

  function closeSettings() {
    if (!settingsBackdrop || !settingsModal) return;
    settingsModal.classList.remove("open");
    setTimeout(() => {
      settingsBackdrop.hidden = true;
      settingsModal.hidden = true;
      document.body.style.overflow = "";
    }, settings.animations ? 180 : 0);
  }

  function syncSettingsControls() {
    if (setAnimations) setAnimations.checked = settings.animations;
    if (setTextSize) setTextSize.value = settings.textSize;
    if (setDarkMode) setDarkMode.checked = settings.darkMode;
    if (setMuteVideos) setMuteVideos.checked = settings.muteVideos;
    if (setRecentComm) setRecentComm.checked = settings.recentComm;
  }

  function updateHints() {
    if (titleHint && postTitle) titleHint.textContent = `${postTitle.value.length}/80`;
    if (bodyHint && postBody) bodyHint.textContent = `${postBody.value.length}/2000`;
  }

  function setMedia(file, type) {
    if (!file) {
      selectedMedia = null;
      if (mediaPreview) mediaPreview.hidden = true;
      return;
    }
    selectedMedia = { file, type };
    if (mediaPreview) {
      mediaPreview.hidden = false;
      mediaPreview.textContent = `${type === "image" ? "이미지" : "동영상"} 첨부됨: ${file.name} (${Math.max(1, Math.round(file.size / 1024))}KB)`;
    }
  }

  function clearMedia() {
    selectedMedia = null;
    if (imageFile) imageFile.value = "";
    if (videoFile) videoFile.value = "";
    if (mediaPreview) mediaPreview.hidden = true;
  }

  function scrollToSection(key) {
    if (key === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (key === "comm") {
      $("#feedCard")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (key === "task") {
      $("#checkCard")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (key === "me") {
      openAuth();
    }
  }

  async function refreshAuthState() {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data && data.authed && data.email) {
        meName.textContent = "u/인증됨";
        meEmail.textContent = data.email;
        btnLogout.hidden = false;
      } else {
        meName.textContent = "u/익명";
        meEmail.textContent = "로그인 전";
        btnLogout.hidden = true;
      }
    } catch {
      meName.textContent = "u/익명";
      meEmail.textContent = "로그인 전";
      btnLogout.hidden = true;
    }
  }

  async function sendOtp() {
    const email = (loginEmail?.value || "").trim();
    if (!email || !email.includes("@")) {
      authWarn.hidden = false;
      authWarn.textContent = "이메일 형식을 확인해줘.";
      return;
    }
    authWarn.hidden = true;
    otpStatus.textContent = "메일로 전송 중…";
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        authWarn.hidden = false;
        authWarn.textContent = data.message || "인증번호 발송 실패";
        otpStatus.textContent = "";
        return;
      }
      otpStatus.textContent = data.message || "인증번호를 보냈어.";
    } catch {
      authWarn.hidden = false;
      authWarn.textContent = "서버 연결 실패. 잠시 후 다시 시도해줘.";
      otpStatus.textContent = "";
    }
  }

  async function verifyOtp() {
    const email = (loginEmail?.value || "").trim();
    const code = (otpCode?.value || "").trim();
    if (!email || !email.includes("@")) {
      authWarn.hidden = false;
      authWarn.textContent = "이메일 형식을 확인해줘.";
      return;
    }
    if (code.length !== 8) {
      authWarn.hidden = false;
      authWarn.textContent = "인증번호 8자리를 입력해줘.";
      return;
    }
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        authWarn.hidden = false;
        authWarn.textContent = data.message || "인증 실패";
        return;
      }
      authWarn.hidden = true;
      otpStatus.textContent = data.message || "로그인 완료";
      await refreshAuthState();
      closeAuth();
    } catch {
      authWarn.hidden = false;
      authWarn.textContent = "서버 연결 실패. 잠시 후 다시 시도해줘.";
    }
  }

  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    await refreshAuthState();
    otpStatus.textContent = "";
  }

  function submitPost() {
    const c = postCommunity ? postCommunity.value : "anon";
    const t = postTitle ? postTitle.value.trim() : "";
    const b = postBody ? postBody.value.trim() : "";

    if (!t || !b) {
      if (sheetErrors) {
        sheetErrors.hidden = false;
        sheetErrors.textContent = "제목/내용을 입력해야 등록할 수 있어.";
      }
      return;
    }
    if (sheetErrors) sheetErrors.hidden = true;

    const newPost = {
      id: Date.now(),
      title: `[${c}] ${t}`,
      body: b,
      hot: 0,
      ts: "방금",
    };
    if (selectedMedia?.file) {
      newPost.media = {
        type: selectedMedia.type,
        name: selectedMedia.file.name,
        url: URL.createObjectURL(selectedMedia.file),
      };
    }
    posts.unshift(newPost);
    renderFeed($(".segbtn.on")?.dataset.sort || "new");

    if (postTitle) postTitle.value = "";
    if (postBody) postBody.value = "";
    clearMedia();
    updateHints();
    closeSheet();
  }

  function init() {
    applySettings(settings);
    syncSettingsControls();

    renderCommunities();
    renderNotices();
    renderFeed("new");
    renderTasks();

    if (postCommunity) {
      postCommunity.innerHTML = communities
        .filter((c) => c.id !== "all")
        .map((c) => `<option value="${c.id}">${c.name}</option>`)
        .join("");
    }

    segBtns.forEach((b) => {
      on(b, "click", () => {
        segBtns.forEach((x) => x.classList.remove("on"));
        b.classList.add("on");
        renderFeed(b.dataset.sort || "new");
      });
    });

    on(checklist, "click", (e) => {
      const chk = e.target.closest(".chk");
      const row = e.target.closest(".task");
      if (!chk || !row) return;
      const idx = tasks.findIndex((t) => t.id === row.dataset.id);
      if (idx < 0) return;
      tasks[idx].done = !tasks[idx].done;
      saveTasks(tasks);
      renderTasks();
    });

    on(btnAddTask, "click", () => {
      const text = prompt("할 일을 입력해줘");
      if (!text || !text.trim()) return;
      tasks.unshift({ id: crypto.randomUUID(), text: text.trim(), done: false });
      saveTasks(tasks);
      renderTasks();
    });

    on(btnOpenWrite, "click", openSheet);
    on(pillWrite, "click", openSheet);
    on(tabWrite, "click", openSheet);
    on(btnCloseWrite, "click", closeSheet);
    on(sheetBackdrop, "click", closeSheet);
    on(btnOpenNotice, "click", () => $("#noticeCard")?.scrollIntoView({ behavior: "smooth", block: "start" }));

    on(postTitle, "input", updateHints);
    on(postBody, "input", updateHints);
    updateHints();

    on(btnPickImage, "click", () => imageFile?.click());
    on(btnPickVideo, "click", () => videoFile?.click());
    on(imageFile, "change", () => {
      const f = imageFile?.files?.[0];
      if (!f) return;
      if (videoFile) videoFile.value = "";
      setMedia(f, "image");
    });
    on(videoFile, "change", () => {
      const f = videoFile?.files?.[0];
      if (!f) return;
      if (imageFile) imageFile.value = "";
      setMedia(f, "video");
    });
    on(btnClearMedia, "click", clearMedia);
    on(btnSubmitPost, "click", submitPost);

    on(btnAuth, "click", openAuth);
    on(btnProfile, "click", openAuth);
    on(authBackdrop, "click", closeAuth);
    on(btnCloseAuth, "click", closeAuth);
    on(btnSendOtp, "click", sendOtp);
    on(btnVerifyOtp, "click", verifyOtp);
    on(btnLogout, "click", logout);

    on(btnSearch, "click", openSettings);
    on(settingsBackdrop, "click", closeSettings);
    on(btnCloseSettings, "click", closeSettings);
    on(setAnimations, "change", () => {
      settings.animations = !!setAnimations.checked;
      applySettings(settings);
      saveSettings(settings);
    });
    on(setTextSize, "change", () => {
      settings.textSize = setTextSize.value === "large" ? "large" : "normal";
      applySettings(settings);
      saveSettings(settings);
    });
    on(setDarkMode, "change", () => {
      settings.darkMode = !!setDarkMode.checked;
      applySettings(settings);
      saveSettings(settings);
    });
    on(setMuteVideos, "change", () => {
      settings.muteVideos = !!setMuteVideos.checked;
      saveSettings(settings);
      renderFeed($(".segbtn.on")?.dataset.sort || "new");
    });
    on(setRecentComm, "change", () => {
      settings.recentComm = !!setRecentComm.checked;
      saveSettings(settings);
    });

    tabBtns.forEach((b) => {
      const key = b.dataset.tab;
      if (!key) return;
      on(b, "click", () => {
        setTabActive(key);
        scrollToSection(key);
      });
    });
    on(pillChecklist, "click", () => {
      setTabActive("task");
      scrollToSection("task");
    });

    refreshAuthState();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
