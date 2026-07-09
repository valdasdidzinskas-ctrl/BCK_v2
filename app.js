const STORAGE_KEY = "bck-app-data-v3";
const SESSION_KEY = "bck-current-member-v1";
const LIVE_PAIR_KEY = "bck-live-pair-v1";
const NEWS_CACHE_KEY = "bck-news-cache-v1";
const REMOTE_STATE_ENDPOINT = "/.netlify/functions/state";
const REMOTE_SYNC_INTERVAL_MS = 7000;
const NEWS_REFRESH_INTERVAL_MS = 60 * 60 * 1000;
const NEWS_FETCH_TIMEOUT_MS = 10000;
const FEED_PROXY_PREFIX = "https://api.allorigins.win/raw?url=";

const createId = () => {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const hashPassword = (password) => {
  let hash = 2166136261;
  const text = `bck-local:${password}`;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `local-${(hash >>> 0).toString(16)}`;
};

const memberA = createId();
const memberB = createId();
const memberC = createId();
const memberD = createId();
const memberE = createId();

const founderTestAccounts = [
  {
    id: "bck-founder-test-1",
    name: "BCK bendrasteigėjas 1",
    email: "bendrasteigejas1@bck.lt",
    phone: "",
    passwordHash: hashPassword("bcktest2026"),
    level: "Bendrasteigėjas",
    status: "Aktyvi",
    joinedAt: "2026-07-08",
  },
  {
    id: "bck-founder-test-2",
    name: "BCK bendrasteigėjas 2",
    email: "bendrasteigejas2@bck.lt",
    phone: "",
    passwordHash: hashPassword("bcktest2026"),
    level: "Bendrasteigėjas",
    status: "Aktyvi",
    joinedAt: "2026-07-08",
  },
];

const newsFallbackDate = new Date().toISOString();

const fallbackNews = [
  {
    id: createId(),
    title: "Biržų Cornhole Klubas Facebook grupė",
    displayTitle: "BCK bendruomenės įrašai Facebook grupėje",
    summary:
      "Facebook grupės įrašai gali būti matomi tik prisijungus prie Facebook. Ši kortelė veda tiesiai į BCK bendruomenės grupę, kur galima sekti naujausius narių pranešimus.",
    sourceName: "Facebook grupė",
    sourceUrl: "https://www.facebook.com/groups/605217415248629",
    originalArticleUrl: "https://www.facebook.com/groups/605217415248629",
    imageUrl: "",
    publishedAt: newsFallbackDate,
    fetchedAt: newsFallbackDate,
    category: "Facebook",
    language: "lt",
    feedType: "external-link",
    externalId: "facebook-bck-group",
    fingerprint: "facebook-bck-group",
    status: "fallback",
    sourceId: "facebook-bck-group",
    scope: "facebook",
  },
  {
    id: createId(),
    title: "BCK Facebook profilis",
    displayTitle: "BCK Facebook profilio įrašai",
    summary:
      "Jeigu profilis viešas, naujausius įrašus galima peržiūrėti Facebook puslapyje. Automatinis importas reikalautų oficialios Meta Graph API prieigos.",
    sourceName: "Facebook profilis",
    sourceUrl: "https://www.facebook.com/profile.php?id=61584847274984",
    originalArticleUrl: "https://www.facebook.com/profile.php?id=61584847274984",
    imageUrl: "",
    publishedAt: newsFallbackDate,
    fetchedAt: newsFallbackDate,
    category: "Facebook",
    language: "lt",
    feedType: "external-link",
    externalId: "facebook-bck-profile",
    fingerprint: "facebook-bck-profile",
    status: "fallback",
    sourceId: "facebook-bck-profile",
    scope: "facebook",
  },
  {
    id: createId(),
    title: "Cornhole.lt",
    displayTitle: "Cornhole.lt informacija",
    summary:
      "Oficiali Lietuvos cornhole informacijos vieta. Čia patogu sekti bendruomenės naujienas, renginius ir aktualias nuorodas.",
    sourceName: "Cornhole.lt",
    sourceUrl: "https://cornhole.lt/",
    originalArticleUrl: "https://cornhole.lt/",
    imageUrl: "",
    publishedAt: newsFallbackDate,
    fetchedAt: newsFallbackDate,
    category: "Cornhole naujienos",
    language: "lt",
    feedType: "manual",
    externalId: "cornhole-lt",
    fingerprint: "cornhole-lt",
    status: "fallback",
    sourceId: "cornhole-lt",
    scope: "cornhole",
  },
  {
    id: createId(),
    title: "Biržų naujienos",
    displayTitle: "Biržų naujienos",
    summary:
      "Kai RSS šaltinis pasiekiamas, čia automatiškai atsiras naujausios Biržų krašto naujienos su aiškia nuoroda į originalų straipsnį.",
    sourceName: "Biržiečių žodis",
    sourceUrl: "https://www.birzietis.lt/",
    originalArticleUrl: "https://www.birzietis.lt/",
    imageUrl: "",
    publishedAt: newsFallbackDate,
    fetchedAt: newsFallbackDate,
    category: "Biržų naujienos",
    language: "lt",
    feedType: "manual",
    externalId: "birzietis-fallback",
    fingerprint: "birzietis-fallback",
    status: "fallback",
    sourceId: "birzietis",
    scope: "birzai",
  },
  {
    id: createId(),
    title: "American Cornhole League",
    displayTitle: "ACL ir tarptautinis cornhole",
    summary:
      "Šioje skiltyje kaupiamos tarptautinės cornhole naujienos apie ACL, Europos renginius, turnyrus, žaidėjus ir įrangą.",
    sourceName: "ACL / Google News",
    sourceUrl: "https://www.iplaycornhole.com/",
    originalArticleUrl: "https://www.iplaycornhole.com/",
    imageUrl: "",
    publishedAt: newsFallbackDate,
    fetchedAt: newsFallbackDate,
    category: "ACL",
    language: "lt",
    feedType: "manual",
    externalId: "acl-fallback",
    fingerprint: "acl-fallback",
    status: "fallback",
    sourceId: "acl-google",
    scope: "cornhole",
  },
];

const newsSources = [
  {
    id: "birzietis",
    name: "Biržiečių žodis",
    url: "https://www.birzietis.lt/feed/",
    sourceUrl: "https://www.birzietis.lt/",
    category: "Biržų naujienos",
    language: "lt",
    scope: "birzai",
  },
  {
    id: "google-cornhole",
    name: "Google News",
    url: "https://news.google.com/rss/search?q=cornhole&hl=en-US&gl=US&ceid=US:en",
    sourceUrl: "https://news.google.com/",
    category: "Cornhole naujienos",
    language: "en",
    scope: "cornhole",
  },
  {
    id: "acl-google",
    name: "Google News",
    url: "https://news.google.com/rss/search?q=%22American+Cornhole+League%22&hl=en-US&gl=US&ceid=US:en",
    sourceUrl: "https://news.google.com/",
    category: "ACL",
    language: "en",
    scope: "cornhole",
  },
  {
    id: "acl-europe-google",
    name: "Google News",
    url: "https://news.google.com/rss/search?q=%22ACL+Europe%22+cornhole&hl=en-US&gl=US&ceid=US:en",
    sourceUrl: "https://news.google.com/",
    category: "ACL Europe",
    language: "en",
    scope: "cornhole",
  },
  {
    id: "world-series-cornhole",
    name: "World Series of Cornhole",
    url: "https://cornhole.org/blogs/news.atom",
    sourceUrl: "https://cornhole.org/",
    category: "Turnyrai",
    language: "en",
    scope: "cornhole",
  },
  {
    id: "big-asp-podcast",
    name: "Big Asp Cornhole Podcast",
    url: "https://feeds.buzzsprout.com/794762.rss",
    sourceUrl: "https://bigaspcornhole.buzzsprout.com/",
    category: "Podcastai",
    language: "en",
    scope: "cornhole",
  },
  {
    id: "reddit-cornhole",
    name: "Reddit Cornhole",
    url: "https://www.reddit.com/r/Cornhole/.rss",
    sourceUrl: "https://www.reddit.com/r/Cornhole/",
    category: "Bendruomenė",
    language: "en",
    scope: "cornhole",
  },
];

const seedData = {
  members: [
    {
      id: memberA,
      name: "Austėja Petrauskė",
      email: "austeja@bck.lt",
      phone: "+370 600 10001",
      passwordHash: hashPassword("bck123"),
      level: "Varžybinis",
      status: "Aktyvi",
      joinedAt: "2026-01-08",
    },
    {
      id: memberB,
      name: "Mantas Kazlauskas",
      email: "mantas@bck.lt",
      phone: "+370 600 10002",
      passwordHash: hashPassword("bck123"),
      level: "Pažengęs",
      status: "Aktyvi",
      joinedAt: "2026-02-14",
    },
    {
      id: memberC,
      name: "Ieva Jankauskaitė",
      email: "ieva@bck.lt",
      phone: "+370 600 10003",
      passwordHash: hashPassword("bck123"),
      level: "Pažengęs",
      status: "Aktyvi",
      joinedAt: "2026-03-02",
    },
    {
      id: memberD,
      name: "Rokas Žilinskas",
      email: "rokas@bck.lt",
      phone: "+370 600 10004",
      passwordHash: hashPassword("bck123"),
      level: "Mėgėjas",
      status: "Aktyvi",
      joinedAt: "2026-03-20",
    },
    {
      id: memberE,
      name: "Jonas Balčiūnas",
      email: "jonas@bck.lt",
      phone: "+370 600 10005",
      passwordHash: hashPassword("bck123"),
      level: "Mėgėjas",
      status: "Svečias",
      joinedAt: "2026-06-01",
    },
    ...founderTestAccounts,
  ],
  tournaments: [
    {
      id: createId(),
      name: "BCK vasaros taurė",
      date: "2026-07-18",
      location: "Kauno sporto halė",
      format: "Vienetai",
      description: "A ir B pajėgumo grupės, registracija iki liepos 15 d.",
    },
    {
      id: createId(),
      name: "Mišrių dvejetų vakaras",
      date: "2026-08-02",
      location: "BCK arena",
      format: "Dvejetai",
      description: "Poros sudaromos vietoje pagal treniruočių reitingą.",
    },
  ],
  trainings: [
    {
      id: createId(),
      title: "Antradienio žaidimai",
      date: "2026-07-07",
      time: "18:30",
      participants: [memberA, memberB, memberC, memberD],
      matches: [
        {
          id: createId(),
          playerAId: memberA,
          playerBId: memberB,
          rounds: [
            { aBoard: 1, aHole: 2, bBoard: 1, bHole: 1 },
            { aBoard: 0, aHole: 2, bBoard: 2, bHole: 2 },
            { aBoard: 0, aHole: 3, bBoard: 2, bHole: 1 },
            { aBoard: 2, aHole: 1, bBoard: 3, bHole: 0 },
            { aBoard: 2, aHole: 2, bBoard: 1, bHole: 1 },
          ],
          scoreA: 18,
          scoreB: 2,
          rawA: 35,
          rawB: 24,
          pprA: 7,
          pprB: 4.8,
          winnerId: memberA,
          createdAt: "2026-07-07T18:55:00.000Z",
        },
        {
          id: createId(),
          playerAId: memberC,
          playerBId: memberD,
          rounds: [
            { aBoard: 1, aHole: 1, bBoard: 2, bHole: 2 },
            { aBoard: 0, aHole: 2, bBoard: 0, bHole: 2 },
            { aBoard: 2, aHole: 1, bBoard: 0, bHole: 3 },
            { aBoard: 1, aHole: 2, bBoard: 1, bHole: 3 },
            { aBoard: 0, aHole: 1, bBoard: 0, bHole: 2 },
          ],
          scoreA: 0,
          scoreB: 14,
          rawA: 25,
          rawB: 39,
          pprA: 5,
          pprB: 7.8,
          winnerId: memberD,
          createdAt: "2026-07-07T19:05:00.000Z",
        },
      ],
    },
    {
      id: createId(),
      title: "Šeštadienio treniruotė",
      date: "2026-07-11",
      time: "10:00",
      participants: [memberB, memberC, memberE],
      matches: [],
    },
  ],
  news: structuredClone(fallbackNews),
};

let state = loadState();
let currentMemberId = localStorage.getItem(SESSION_KEY);
let activeNewsFilter = "all";
let activeTrainingPanel = "create";
let newsStatusMessage = "";
let remoteSyncEnabled = false;
let remoteRevision = "";
let remoteSaveInProgress = false;
let remoteSaveQueued = false;
let remoteSyncTimerId = 0;

const viewTitles = {
  dashboard: "Apžvalga",
  members: "Nariai",
  tournaments: "Turnyrai",
  training: "Treniruotės",
  live: "Gyvi rezultatai",
  points: "Reitingas",
  news: "Naujienos",
};

const selectors = {
  viewTitle: document.querySelector("#viewTitle"),
  currentMemberName: document.querySelector("#currentMemberName"),
  membersMetric: document.querySelector("#membersMetric"),
  membersMetricDetail: document.querySelector("#membersMetricDetail"),
  nextTraining: document.querySelector("#nextTraining"),
  nextTrainingSeats: document.querySelector("#nextTrainingSeats"),
  pointsLeader: document.querySelector("#pointsLeader"),
  pointsLeaderScore: document.querySelector("#pointsLeaderScore"),
  dashboardTimeline: document.querySelector("#dashboardTimeline"),
  dashboardLeaders: document.querySelector("#dashboardLeaders"),
  dashboardNews: document.querySelector("#dashboardNews"),
  memberList: document.querySelector("#memberList"),
  tournamentList: document.querySelector("#tournamentList"),
  trainingActiveSummary: document.querySelector("#trainingActiveSummary"),
  trainingPanelButtons: document.querySelectorAll("[data-training-panel]"),
  trainingPanelViews: document.querySelectorAll("[data-training-panel-view]"),
  trainingList: document.querySelector("#trainingList"),
  trainingArchiveList: document.querySelector("#trainingArchiveList"),
  liveTrainingList: document.querySelector("#liveTrainingList"),
  pointsTable: document.querySelector("#pointsTable"),
  newsList: document.querySelector("#newsList"),
  newsRefreshButton: document.querySelector("#newsRefreshButton"),
  newsStatus: document.querySelector("#newsStatus"),
  syncStatus: document.querySelector("#syncStatus"),
  authMessage: document.querySelector("#authMessage"),
};

document.querySelectorAll(".nav-tab").forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.view));
});

document.querySelectorAll("[data-open-view]").forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.openView));
});

selectors.trainingPanelButtons.forEach((button) => {
  button.addEventListener("click", () => switchTrainingPanel(button.dataset.trainingPanel));
});

document.querySelectorAll("[data-news-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    activeNewsFilter = button.dataset.newsFilter;
    renderNews();
  });
});

selectors.newsRefreshButton.addEventListener("click", () => {
  refreshNews({ force: true });
});

document.querySelectorAll("[data-test-login]").forEach((button) => {
  button.addEventListener("click", () => {
    const loginForm = document.querySelector("#loginForm");
    loginForm.elements.email.value = button.dataset.testLogin;
    loginForm.elements.password.value = "bcktest2026";
    loginForm.requestSubmit();
  });
});

document.querySelector("#memberForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  const name = data.name.trim();
  const email = data.email.trim().toLowerCase();

  if (memberByEmail(email)) {
    setAuthMessage("Toks el. paštas jau turi paskyrą.");
    return;
  }

  const member = {
    id: createId(),
    name,
    email,
    phone: data.phone.trim(),
    passwordHash: hashPassword(data.password),
    level: data.level,
    status: data.status,
    joinedAt: new Date().toISOString().slice(0, 10),
  };

  state.members.push(member);
  currentMemberId = member.id;
  localStorage.setItem(SESSION_KEY, currentMemberId);
  event.currentTarget.reset();
  setAuthMessage("Paskyra sukurta ir narys prijungtas.");
  persist();
});

document.querySelector("#loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  const member = memberByEmail(data.email.trim().toLowerCase());

  if (!member || member.passwordHash !== hashPassword(data.password)) {
    setAuthMessage("Neteisingas el. paštas arba slaptažodis.");
    return;
  }

  currentMemberId = member.id;
  localStorage.setItem(SESSION_KEY, currentMemberId);
  event.currentTarget.reset();
  setAuthMessage("Prisijungta sėkmingai.");
  render();
});

document.querySelector("#logoutButton").addEventListener("click", () => {
  currentMemberId = "";
  localStorage.removeItem(SESSION_KEY);
  setAuthMessage("Atsijungta.");
  render();
});

document.querySelector("#tournamentForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  state.tournaments.push({
    id: createId(),
    name: data.name.trim(),
    date: data.date,
    location: data.location.trim(),
    format: data.format,
    description: data.description.trim(),
  });
  event.currentTarget.reset();
  persist();
});

document.querySelector("#trainingForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  state.trainings.push({
    id: createId(),
    title: data.title.trim(),
    date: data.date,
    time: data.time,
    status: "planned",
    participants: [],
    matches: [],
  });
  event.currentTarget.reset();
  persist();
});

document.querySelector("#resetButton").addEventListener("click", () => {
  state = structuredClone(seedData);
  currentMemberId = "";
  localStorage.removeItem(SESSION_KEY);
  persist();
});

document.querySelector("#exportButton").addEventListener("click", () => {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `bck-duomenys-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
});

render();
initRemoteSync();
refreshNews({ auto: true });

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return structuredClone(seedData);
  }

  try {
    return normalizeState(JSON.parse(stored));
  } catch {
    return structuredClone(seedData);
  }
}

function normalizeState(data) {
  const members = Array.isArray(data.members)
    ? data.members.map((member) => ({
        ...member,
        email: (member.email || "").toLowerCase(),
        passwordHash: member.passwordHash || "",
      }))
    : [];
  const memberEmails = new Set(members.map((member) => member.email));
  founderTestAccounts.forEach((account) => {
    if (!memberEmails.has(account.email)) {
      members.push({ ...account });
      memberEmails.add(account.email);
    }
  });

  return {
    members,
    tournaments: Array.isArray(data.tournaments) ? data.tournaments : [],
    trainings: Array.isArray(data.trainings)
      ? data.trainings.map((training) => ({
          ...training,
          status: ["planned", "active", "completed"].includes(training.status)
            ? training.status
            : "planned",
          startedAt: training.startedAt || "",
          completedAt: training.completedAt || "",
          participants: Array.isArray(training.participants) ? training.participants : [],
          matches: Array.isArray(training.matches)
            ? training.matches.map((match) => {
                const { court: _court, ...rest } = match;
                return normalizeMatch(rest);
              })
            : [],
        }))
      : [],
    news: Array.isArray(data.news)
      ? dedupeNews([...data.news.map((item) => normalizeNewsItem(item)), ...fallbackNews])
      : structuredClone(seedData.news),
  };
}

function persist({ remote = true } = {}) {
  saveLocalState();
  render();
  if (remote) {
    queueRemoteSave();
  }
}

function saveLocalState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

async function initRemoteSync() {
  setSyncStatus("Jungiamasi prie gyvos DB...", "pending");
  try {
    const remote = await fetchRemoteState();
    remoteSyncEnabled = true;

    if (remote?.state) {
      state = normalizeState(remote.state);
      remoteRevision = remote.revision || "";
      saveLocalState();
      render();
      setSyncStatus("Gyva DB prijungta", "online");
    } else {
      await saveRemoteState();
      setSyncStatus("Gyva DB sukurta", "online");
    }

    startRemotePolling();
  } catch {
    remoteSyncEnabled = false;
    setSyncStatus("Lokalus režimas", "offline");
  }
}

function startRemotePolling() {
  if (remoteSyncTimerId) {
    window.clearInterval(remoteSyncTimerId);
  }
  remoteSyncTimerId = window.setInterval(syncFromRemote, REMOTE_SYNC_INTERVAL_MS);
}

async function syncFromRemote() {
  if (!remoteSyncEnabled || remoteSaveInProgress) {
    return;
  }

  try {
    const remote = await fetchRemoteState();
    if (!remote?.state || !remote.revision || remote.revision === remoteRevision) {
      return;
    }

    state = normalizeState(remote.state);
    remoteRevision = remote.revision;
    saveLocalState();
    render();
    setSyncStatus("Gyva DB atnaujinta", "online");
  } catch {
    remoteSyncEnabled = false;
    setSyncStatus("Gyva DB nepasiekiama", "offline");
  }
}

function queueRemoteSave() {
  if (!remoteSyncEnabled) {
    return;
  }

  if (remoteSaveInProgress) {
    remoteSaveQueued = true;
    return;
  }

  saveRemoteState().catch(() => {
    remoteSyncEnabled = false;
    setSyncStatus("Gyva DB nepasiekiama", "offline");
  });
}

async function fetchRemoteState() {
  const response = await fetch(REMOTE_STATE_ENDPOINT, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Remote state request failed.");
  }
  return response.json();
}

async function saveRemoteState() {
  remoteSaveInProgress = true;
  setSyncStatus("Saugoma į gyvą DB...", "pending");

  try {
    const response = await fetch(REMOTE_STATE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ state }),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Remote state save failed.");
    }

    const remote = await response.json();
    remoteRevision = remote.revision || remoteRevision;
    setSyncStatus("Gyva DB išsaugota", "online");
  } finally {
    remoteSaveInProgress = false;
    if (remoteSaveQueued) {
      remoteSaveQueued = false;
      queueRemoteSave();
    }
  }
}

function setSyncStatus(message, status = "pending") {
  if (!selectors.syncStatus) {
    return;
  }
  selectors.syncStatus.textContent = message;
  selectors.syncStatus.dataset.status = status;
}

function switchView(viewName) {
  document.querySelectorAll(".nav-tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("active", view.id === viewName);
  });
  selectors.viewTitle.textContent = viewTitles[viewName];
  if (viewName === "training") {
    updateTrainingPanelState();
  }
}

function switchTrainingPanel(panelName) {
  if (!["create", "archive"].includes(panelName)) {
    return;
  }
  activeTrainingPanel = panelName;
  updateTrainingPanelState();
}

function updateTrainingPanelState() {
  selectors.trainingPanelButtons.forEach((button) => {
    const isActive = button.dataset.trainingPanel === activeTrainingPanel;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });
  selectors.trainingPanelViews.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.trainingPanelView === activeTrainingPanel);
  });
}

function render() {
  const rankedMembers = getRankedMembers();
  const nextTraining = getUpcoming(state.trainings, "date")[0];
  const activeMembers = state.members.filter((member) => member.status === "Aktyvi");
  const currentMember = memberById(currentMemberId);

  selectors.currentMemberName.textContent = currentMember?.name ?? "Svečias";
  selectors.membersMetric.textContent = `${state.members.length} paskyros`;
  selectors.membersMetricDetail.textContent = `${activeMembers.length} aktyvūs, ${state.members.length - activeMembers.length} kiti`;
  selectors.nextTraining.textContent = nextTraining?.title ?? "Nėra įrašų";
  selectors.nextTrainingSeats.textContent = nextTraining
    ? `${formatDate(nextTraining.date)} ${nextTraining.time} · ${nextTraining.participants.length} užsiregistravo`
    : "Pridėkite pirmą treniruotę";
  selectors.pointsLeader.textContent = rankedMembers[0]?.name ?? "Nėra įrašų";
  selectors.pointsLeaderScore.textContent = rankedMembers[0]
    ? `${rankedMembers[0].total} tšk. · ${rankedMembers[0].wins}-${rankedMembers[0].losses}`
    : "Sukurkite narius";

  renderDashboard(rankedMembers);
  renderMembers(rankedMembers);
  renderTournaments();
  renderTrainingActiveSummary();
  renderTrainings();
  renderTrainingArchive();
  updateTrainingPanelState();
  renderLiveTrainings();
  renderPoints(rankedMembers);
  renderNews();
}

function renderDashboard(rankedMembers) {
  const recentMatches = getAllMatches()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  selectors.dashboardTimeline.innerHTML = "";

  if (!recentMatches.length) {
    selectors.dashboardTimeline.append(emptyState("Dar nėra įvestų treniruočių rungtynių."));
  } else {
    recentMatches.forEach((match) => {
      const item = document.createElement("article");
      item.className = "timeline-item";
      item.innerHTML = `
        <span class="date-chip">${match.scoreA}:${match.scoreB}</span>
        <div>
          <strong>${escapeHtml(memberName(match.playerAId))} prieš ${escapeHtml(memberName(match.playerBId))}</strong>
          <p class="item-description">${escapeHtml(match.trainingTitle)} · nugalėjo ${escapeHtml(memberName(match.winnerId))} · PPR ${formatNumber(match.pprA)} / ${formatNumber(match.pprB)}</p>
        </div>
        <strong>${formatDate(match.trainingDate)}</strong>
      `;
      selectors.dashboardTimeline.append(item);
    });
  }

  selectors.dashboardLeaders.innerHTML = "";
  rankedMembers.slice(0, 5).forEach((member, index) => {
    const row = document.createElement("article");
    row.className = "leader-row";
    row.innerHTML = `
      <span class="rank-chip">${index + 1}</span>
      <div>
        <strong>${escapeHtml(member.name)}</strong>
        <p class="item-description">${member.level} · ${member.wins}-${member.losses} · PPR ${formatNumber(member.ppr)} · +/- ${member.diff}</p>
      </div>
      <strong>${member.total}</strong>
    `;
    selectors.dashboardLeaders.append(row);
  });

  if (!rankedMembers.length) {
    selectors.dashboardLeaders.append(emptyState("Reitingo įrašų dar nėra."));
  }

  renderDashboardNews();
}

function renderMembers(rankedMembers) {
  selectors.memberList.innerHTML = "";
  const template = document.querySelector("#memberTemplate");

  if (!state.members.length) {
    selectors.memberList.append(emptyState("Sukurkite pirmą klubo nario paskyrą."));
    return;
  }

  rankedMembers.forEach((member) => {
    const node = template.content.cloneNode(true);
    node.querySelector(".member-status").textContent = member.status;
    node.querySelector(".member-name").textContent = member.name;
    node.querySelector(".member-contact").textContent =
      [member.email, member.phone].filter(Boolean).join(" · ") || "Kontaktai neįvesti";
    node.querySelector(".member-total").textContent = `${member.total} tšk.`;
    node.querySelector(".member-level").textContent = member.level;
    node.querySelector(".member-record").textContent = `${member.wins}-${member.losses} · PPR ${formatNumber(member.ppr)} · +/- ${member.diff}`;
    node.querySelector(".member-account").textContent = member.passwordHash ? "Paskyra aktyvi" : "Be slaptažodžio";
    node.querySelector(".danger-button").addEventListener("click", () => removeMember(member.id));
    selectors.memberList.append(node);
  });
}

function renderTournaments() {
  selectors.tournamentList.innerHTML = "";
  const template = document.querySelector("#tournamentTemplate");
  const tournaments = [...state.tournaments].sort((a, b) => a.date.localeCompare(b.date));

  if (!tournaments.length) {
    selectors.tournamentList.append(emptyState("Pridėkite pirmą turnyrą kairėje."));
    return;
  }

  tournaments.forEach((tournament) => {
    const node = template.content.cloneNode(true);
    node.querySelector(".item-date").textContent = formatDate(tournament.date);
    node.querySelector(".item-title").textContent = tournament.name;
    node.querySelector(".item-description").textContent =
      tournament.description || "Papildoma informacija neįvesta.";
    node.querySelector(".item-location").textContent = tournament.location;
    node.querySelector(".item-format").textContent = tournament.format;
    node.querySelector(".danger-button").addEventListener("click", () => {
      state.tournaments = state.tournaments.filter((item) => item.id !== tournament.id);
      persist();
    });
    selectors.tournamentList.append(node);
  });
}

function renderTrainingActiveSummary() {
  selectors.trainingActiveSummary.innerHTML = "";
  const activeTraining = state.trainings
    .filter((training) => getTrainingStatus(training) === "active")
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];

  if (!activeTraining) {
    selectors.trainingActiveSummary.append(
      emptyState("Aktyvios treniruotės nėra. Sukurkite treniruotę, užregistruokite narius ir paspauskite „Pradėti gyvai“."),
    );
    return;
  }

  const participantIds = activeTraining.participants.filter((id) => memberById(id));
  const summary = document.createElement("div");
  summary.className = "active-training-detail";
  summary.innerHTML = `
    <div class="card-row">
      <div>
        <p class="eyebrow">Vyksta dabar</p>
        <h3>${escapeHtml(activeTraining.title)}</h3>
        <p class="item-description">${formatDate(activeTraining.date)} ${activeTraining.time}</p>
      </div>
      <span class="training-status" data-status="active">${trainingStatusLabel(activeTraining)}</span>
    </div>
    <div class="training-active-stats">
      <div>
        <span>Užsiregistravo</span>
        <strong>${participantIds.length}</strong>
      </div>
      <div>
        <span>Rungtynės</span>
        <strong>${activeTraining.matches.length}</strong>
      </div>
      <div>
        <span>Gyvi rezultatai</span>
        <strong>${participantIds.length >= 2 ? "Paruošta" : "Trūksta narių"}</strong>
      </div>
    </div>
    <div class="participant-list"></div>
    <div class="training-active-actions"></div>
  `;

  const participants = summary.querySelector(".participant-list");
  if (participantIds.length) {
    participantIds.forEach((memberId) => {
      const pill = document.createElement("span");
      pill.className = "participant-pill";
      pill.textContent = memberName(memberId);
      participants.append(pill);
    });
  } else {
    participants.append(emptyState("Į šią treniruotę dar niekas neužsiregistravo."));
  }

  const actions = summary.querySelector(".training-active-actions");
  const liveButton = document.createElement("button");
  liveButton.className = "primary-button";
  liveButton.type = "button";
  liveButton.textContent = "Atidaryti gyvai";
  liveButton.addEventListener("click", () => switchView("live"));
  actions.append(liveButton);

  const finishButton = document.createElement("button");
  finishButton.className = "danger-button";
  finishButton.type = "button";
  finishButton.textContent = "Pabaigti treniruotę";
  finishButton.addEventListener("click", () => finishTraining(activeTraining.id));
  actions.append(finishButton);

  selectors.trainingActiveSummary.append(summary);
}

function renderTrainings() {
  selectors.trainingList.innerHTML = "";
  const template = document.querySelector("#trainingTemplate");
  const trainings = state.trainings.filter((training) => !isArchivedTraining(training)).sort((a, b) => {
    return `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`);
  });

  if (!trainings.length) {
    selectors.trainingList.append(emptyState("Naujų arba vykstančių treniruočių nėra."));
    return;
  }

  trainings.forEach((training) => {
    const node = template.content.cloneNode(true);
    const participantIds = training.participants.filter((id) => memberById(id));
    const availableMembers = state.members.filter((member) => !participantIds.includes(member.id));

    node.querySelector(".training-date").textContent = `${formatDate(training.date)} ${training.time}`;
    node.querySelector(".training-title").textContent = training.title;
    node.querySelector(".training-seats").textContent = `${participantIds.length} užsiregistravo`;
    node.querySelector(".match-count").textContent = `${training.matches.length} rungt.`;
    node.querySelector(".training-status").textContent = trainingStatusLabel(training);
    node.querySelector(".training-status").dataset.status = getTrainingStatus(training);

    const checkinSelect = node.querySelector(".checkin-form select");
    fillSelect(checkinSelect, availableMembers, "Pasirinkite narį");
    if (currentMemberId && availableMembers.some((member) => member.id === currentMemberId)) {
      checkinSelect.value = currentMemberId;
    }
    node.querySelector(".checkin-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const memberId = new FormData(event.currentTarget).get("memberId");
      if (!memberId || training.participants.includes(memberId)) {
        return;
      }
      training.participants.push(memberId);
      persist();
    });

    const list = node.querySelector(".participant-list");
    participantIds.forEach((memberId) => {
      const pill = document.createElement("span");
      pill.className = "participant-pill";
      pill.textContent = memberName(memberId);
      list.append(pill);
    });

    if (!participantIds.length) {
      list.append(emptyState("Užregistruokite narius, tada jie atsiras gyvų rezultatų skiltyje."));
    }

    renderTrainingActions(node.querySelector(".training-actions"), training, participantIds);

    node.querySelector(".delete-training-button").addEventListener("click", () => {
      state.trainings = state.trainings.filter((item) => item.id !== training.id);
      persist();
    });
    selectors.trainingList.append(node);
  });
}

function renderTrainingArchive() {
  selectors.trainingArchiveList.innerHTML = "";
  const archivedTrainings = state.trainings
    .filter(isArchivedTraining)
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

  if (!archivedTrainings.length) {
    selectors.trainingArchiveList.append(emptyState("Archyve dar nėra praėjusių treniruočių."));
    return;
  }

  archivedTrainings.forEach((training) => {
    const participantIds = training.participants.filter((id) => memberById(id));
    const details = document.createElement("details");
    details.className = "item-card archive-card";
    details.innerHTML = `
      <summary>
        <div>
          <p class="eyebrow">${escapeHtml(formatDate(training.date))} ${escapeHtml(training.time)}</p>
          <h3>${escapeHtml(training.title)}</h3>
          <p class="item-description">${participantIds.length} užsiregistravo · ${training.matches.length} rungt.</p>
        </div>
        <span class="training-status" data-status="completed">Archyvas</span>
      </summary>
      <div class="participant-list archive-participants"></div>
      <div class="match-list archive-match-list"></div>
    `;

    const participants = details.querySelector(".archive-participants");
    participantIds.forEach((memberId) => {
      const pill = document.createElement("span");
      pill.className = "participant-pill";
      pill.textContent = memberName(memberId);
      participants.append(pill);
    });
    if (!participantIds.length) {
      participants.append(emptyState("Dalyvių įrašo nėra."));
    }

    const matches = details.querySelector(".archive-match-list");
    if (!training.matches.length) {
      matches.append(emptyState("Šioje treniruotėje mačų neįrašyta."));
    } else {
      [...training.matches]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .forEach((match) => matches.append(renderArchiveMatchRow(match)));
    }

    selectors.trainingArchiveList.append(details);
  });
}

function renderLiveTrainings() {
  selectors.liveTrainingList.innerHTML = "";
  const template = document.querySelector("#liveTrainingTemplate");
  const trainings = state.trainings.filter((training) => getTrainingStatus(training) === "active").sort((a, b) => {
    return `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`);
  });

  if (!trainings.length) {
    selectors.liveTrainingList.append(emptyState("Šiuo metu nėra paleistos treniruotės. Treniruotėse paspauskite „Pradėti gyvai“."));
    return;
  }

  trainings.forEach((training) => {
    const node = template.content.cloneNode(true);
    const participantIds = training.participants.filter((id) => memberById(id));
    const participantMembers = participantIds.map(memberById).filter(Boolean);

    node.querySelector(".training-date").textContent = `${formatDate(training.date)} ${training.time}`;
    node.querySelector(".training-title").textContent = training.title;
    node.querySelector(".training-seats").textContent = `${participantIds.length} užsiregistravo`;
    node.querySelector(".match-count").textContent = `${training.matches.length} rungt.`;
    node.querySelector(".training-status").textContent = trainingStatusLabel(training);
    node.querySelector(".training-status").dataset.status = getTrainingStatus(training);

    const list = node.querySelector(".participant-list");
    participantIds.forEach((memberId) => {
      const pill = document.createElement("span");
      pill.className = "participant-pill";
      pill.textContent = memberName(memberId);
      list.append(pill);
    });

    if (participantIds.length < 2) {
      list.append(emptyState("Reikia bent dviejų užsiregistravusių narių rezultatams vesti."));
    }

    const matchForm = node.querySelector(".match-form");
    const playerASelect = matchForm.querySelector('[name="playerAId"]');
    const playerBSelect = matchForm.querySelector('[name="playerBId"]');
    const matches = node.querySelector(".match-list");
    fillSelect(playerASelect, participantMembers, "Žaidėjas A");
    fillSelect(playerBSelect, participantMembers, "Žaidėjas B");
    restoreLivePairSelection(training.id, matchForm, participantIds);
    initRoundEditor(matchForm);
    matchForm.classList.toggle("disabled-area", participantIds.length < 2);
    [playerASelect, playerBSelect].forEach((select) => {
      select.addEventListener("change", () => {
        saveLivePairSelection(training.id, matchForm);
        updateFocusedPair(matchForm);
        renderLiveMatchList(matches, training, matchForm);
      });
    });
    updateFocusedPair(matchForm);
    renderLiveMatchList(matches, training, matchForm);

    matchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (participantIds.length < 2) {
        return;
      }

      const data = Object.fromEntries(new FormData(event.currentTarget));
      const rounds = readRounds(event.currentTarget);
      const summary = calculateMatchSummary(rounds);
      if (
        data.playerAId === data.playerBId ||
        rounds.length === 0 ||
        summary.scoreA === summary.scoreB
      ) {
        return;
      }

      training.matches.push({
        id: createId(),
        playerAId: data.playerAId,
        playerBId: data.playerBId,
        rounds,
        scoreA: summary.scoreA,
        scoreB: summary.scoreB,
        rawA: summary.rawA,
        rawB: summary.rawB,
        pprA: summary.pprA,
        pprB: summary.pprB,
        winnerId: summary.scoreA > summary.scoreB ? data.playerAId : data.playerBId,
        createdAt: new Date().toISOString(),
      });
      event.currentTarget.reset();
      playerASelect.value = data.playerAId;
      playerBSelect.value = data.playerBId;
      initRoundEditor(event.currentTarget);
      updateFocusedPair(event.currentTarget);
      renderLiveMatchList(matches, training, event.currentTarget);
      persist();
    });

    const liveActions = node.querySelector(".live-training-actions");
    const finishButton = document.createElement("button");
    finishButton.className = "danger-button";
    finishButton.type = "button";
    finishButton.textContent = "Pabaigti treniruotę";
    finishButton.addEventListener("click", () => finishTraining(training.id));
    liveActions.append(finishButton);

    selectors.liveTrainingList.append(node);
  });
}

function renderTrainingActions(container, training, participantIds) {
  container.innerHTML = "";
  const status = getTrainingStatus(training);

  if (status !== "active") {
    const startButton = document.createElement("button");
    startButton.className = "primary-button";
    startButton.type = "button";
    startButton.textContent = status === "completed" ? "Vėl pradėti gyvai" : "Pradėti gyvai";
    startButton.disabled = participantIds.length < 2;
    startButton.title = participantIds.length < 2
      ? "Reikia bent dviejų užsiregistravusių narių."
      : "Paleisti šią treniruotę gyvų rezultatų skiltyje.";
    startButton.addEventListener("click", () => startTraining(training.id));
    container.append(startButton);
  }

  if (status === "active") {
    const openButton = document.createElement("button");
    openButton.className = "ghost-button";
    openButton.type = "button";
    openButton.textContent = "Atidaryti gyvai";
    openButton.addEventListener("click", () => switchView("live"));
    container.append(openButton);

    const finishButton = document.createElement("button");
    finishButton.className = "danger-button";
    finishButton.type = "button";
    finishButton.textContent = "Pabaigti treniruotę";
    finishButton.addEventListener("click", () => finishTraining(training.id));
    container.append(finishButton);
  }
}

function renderLiveMatchList(container, training, form) {
  container.innerHTML = "";
  const selectedPair = getSelectedPair(form);

  if (!selectedPair) {
    container.append(emptyState("Pasirinkite savo mačą. Tada čia matysite tik šios poros įrašytus rezultatus."));
    return;
  }

  const pairMatches = training.matches.filter((match) => isSamePair(match, selectedPair));
  if (!pairMatches.length) {
    container.append(emptyState("Šios poros įrašytų mačų dar nėra."));
    return;
  }

  pairMatches
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .forEach((match) => container.append(renderMatchRow(training, match)));
}

function getSelectedPair(form) {
  const playerAId = form.querySelector('[name="playerAId"]')?.value;
  const playerBId = form.querySelector('[name="playerBId"]')?.value;
  if (!playerAId || !playerBId || playerAId === playerBId) {
    return null;
  }
  return { playerAId, playerBId };
}

function isSamePair(match, pair) {
  return (
    (match.playerAId === pair.playerAId && match.playerBId === pair.playerBId) ||
    (match.playerAId === pair.playerBId && match.playerBId === pair.playerAId)
  );
}

function restoreLivePairSelection(trainingId, form, participantIds) {
  const saved = loadLivePairSelections()[trainingId];
  if (!saved || !participantIds.includes(saved.playerAId) || !participantIds.includes(saved.playerBId)) {
    return;
  }
  form.querySelector('[name="playerAId"]').value = saved.playerAId;
  form.querySelector('[name="playerBId"]').value = saved.playerBId;
}

function saveLivePairSelection(trainingId, form) {
  const selections = loadLivePairSelections();
  const selectedPair = getSelectedPair(form);
  if (selectedPair) {
    selections[trainingId] = selectedPair;
  } else {
    delete selections[trainingId];
  }
  localStorage.setItem(LIVE_PAIR_KEY, JSON.stringify(selections));
}

function loadLivePairSelections() {
  try {
    return JSON.parse(localStorage.getItem(LIVE_PAIR_KEY)) || {};
  } catch {
    return {};
  }
}

function startTraining(trainingId) {
  state.trainings.forEach((training) => {
    if (training.id === trainingId) {
      training.status = "active";
      training.startedAt = training.startedAt || new Date().toISOString();
      training.completedAt = "";
    } else if (training.status === "active") {
      training.status = "planned";
    }
  });
  persist();
  switchView("live");
}

function finishTraining(trainingId) {
  const training = state.trainings.find((item) => item.id === trainingId);
  if (!training) {
    return;
  }
  training.status = "completed";
  training.completedAt = new Date().toISOString();
  persist();
}

function getTrainingStatus(training) {
  return ["planned", "active", "completed"].includes(training.status) ? training.status : "planned";
}

function isArchivedTraining(training) {
  if (getTrainingStatus(training) === "active") {
    return false;
  }
  if (getTrainingStatus(training) === "completed") {
    return true;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const trainingDate = new Date(training.date);
  trainingDate.setHours(0, 0, 0, 0);
  return trainingDate < today;
}

function trainingStatusLabel(training) {
  const labels = {
    planned: "Planuojama",
    active: "Vyksta",
    completed: "Baigta",
  };
  return labels[getTrainingStatus(training)];
}

function updateFocusedPair(form) {
  const playerAId = form.querySelector('[name="playerAId"]')?.value;
  const playerBId = form.querySelector('[name="playerBId"]')?.value;
  const banner = form.querySelector(".pair-focus-banner");
  const playerANameNodes = form.querySelectorAll(".player-a-name");
  const playerBNameNodes = form.querySelectorAll(".player-b-name");
  const card = form.closest(".live-card");
  if (!banner) {
    return;
  }

  const hasValidPair = playerAId && playerBId && playerAId !== playerBId;
  playerANameNodes.forEach((node) => {
    node.textContent = hasValidPair ? memberName(playerAId) : "A";
  });
  playerBNameNodes.forEach((node) => {
    node.textContent = hasValidPair ? memberName(playerBId) : "B";
  });

  if (!hasValidPair) {
    banner.textContent = playerAId === playerBId && playerAId
      ? "Pasirinkite du skirtingus žaidėjus."
      : "Pasirinkite savo porą rezultatui vesti.";
    form.classList.remove("pair-selected");
    card?.classList.remove("live-card-focused");
    return;
  }

  banner.textContent = `Mano mačas: ${memberName(playerAId)} prieš ${memberName(playerBId)}`;
  form.classList.add("pair-selected");
  card?.classList.add("live-card-focused");
}

function renderMatchRow(training, match) {
  const row = document.createElement("article");
  row.className = "match-row";
  row.innerHTML = `
    <span class="score-chip">${match.scoreA}:${match.scoreB}</span>
    <div>
      <strong>${escapeHtml(memberName(match.playerAId))} prieš ${escapeHtml(memberName(match.playerBId))}</strong>
      <p class="item-description">
        Nugalėtojas: ${escapeHtml(memberName(match.winnerId))} ·
        raundai: ${match.rounds?.length ?? 1} ·
        PPR ${escapeHtml(memberName(match.playerAId))}: ${formatNumber(match.pprA)} ·
        PPR ${escapeHtml(memberName(match.playerBId))}: ${formatNumber(match.pprB)}
      </p>
    </div>
    <button class="danger-button compact-button" type="button">Trinti</button>
  `;
  row.querySelector("button").addEventListener("click", () => {
    training.matches = training.matches.filter((item) => item.id !== match.id);
    persist();
  });
  return row;
}

function renderArchiveMatchRow(match) {
  const row = document.createElement("article");
  row.className = "match-row archive-match-row";
  row.innerHTML = `
    <span class="score-chip">${match.scoreA}:${match.scoreB}</span>
    <div>
      <strong>${escapeHtml(memberName(match.playerAId))} prieš ${escapeHtml(memberName(match.playerBId))}</strong>
      <p class="item-description">
        Nugalėtojas: ${escapeHtml(memberName(match.winnerId))} ·
        raundai: ${match.rounds?.length ?? 1} ·
        PPR ${escapeHtml(memberName(match.playerAId))}: ${formatNumber(match.pprA)} ·
        PPR ${escapeHtml(memberName(match.playerBId))}: ${formatNumber(match.pprB)}
      </p>
    </div>
  `;
  return row;
}

function renderPoints(rankedMembers) {
  selectors.pointsTable.innerHTML = "";

  if (!rankedMembers.length) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="8">Treniruočių reitingo lentelė dar tuščia.</td>`;
    selectors.pointsTable.append(row);
    return;
  }

  rankedMembers.forEach((member, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(member.name)}</td>
      <td>${member.wins}-${member.losses}</td>
      <td>${member.diff}</td>
      <td>${formatNumber(member.ppr)}</td>
      <td>${member.trainingPoints}</td>
      <td>${member.matchPoints}</td>
      <td>${member.total}</td>
    `;
    selectors.pointsTable.append(row);
  });
}

function renderNews() {
  selectors.newsList.innerHTML = "";
  document.querySelectorAll("[data-news-filter]").forEach((button) => {
    button.classList.toggle("active", button.dataset.newsFilter === activeNewsFilter);
  });

  const items = getFilteredNews();
  selectors.newsStatus.textContent = newsStatusMessage || formatNewsStatus();

  if (!items.length) {
    selectors.newsList.append(emptyState("Pagal pasirinktą filtrą naujienų dar nėra."));
    return;
  }

  items.forEach((newsItem) => {
    selectors.newsList.append(createNewsCard(newsItem));
  });
}

function renderDashboardNews() {
  selectors.dashboardNews.innerHTML = "";
  getSortedNews()
    .slice(0, 4)
    .forEach((newsItem) => {
      const article = document.createElement("article");
      article.className = "compact-news-card";
      article.innerHTML = `
        <span>${escapeHtml(newsItem.category)}</span>
        <strong>${escapeHtml(newsItem.displayTitle || newsItem.title)}</strong>
        <small>${escapeHtml(newsItem.sourceName)} · ${formatDate(newsItem.publishedAt)}</small>
      `;
      article.addEventListener("click", () => switchView("news"));
      selectors.dashboardNews.append(article);
    });

  if (!selectors.dashboardNews.children.length) {
    selectors.dashboardNews.append(emptyState("Naujienų dar nėra."));
  }
}

function createNewsCard(newsItem) {
  const article = document.createElement("article");
  article.className = "item-card news-card";
  const imageMarkup = newsItem.imageUrl
    ? `<img src="${escapeHtml(newsItem.imageUrl)}" alt="" loading="lazy" />`
    : `<div class="news-image-fallback">BCK</div>`;
  article.innerHTML = `
    <div class="news-image">${imageMarkup}</div>
    <div class="news-card-body">
      <div>
        <p class="eyebrow">${escapeHtml(newsItem.category)}</p>
        <h3>${escapeHtml(newsItem.displayTitle || newsItem.title)}</h3>
        <p class="item-description">${escapeHtml(newsItem.summary)}</p>
      </div>
      <div class="news-meta">
        <span>Šaltinis: ${escapeHtml(newsItem.sourceName)}</span>
        <span>${formatDate(newsItem.publishedAt)}</span>
      </div>
      <a class="ghost-button" href="${escapeHtml(newsItem.originalArticleUrl)}" target="_blank" rel="noreferrer">Skaityti originalų straipsnį</a>
    </div>
  `;
  return article;
}

async function refreshNews({ force = false, auto = false } = {}) {
  const cache = loadNewsCache();
  if (!force && auto && cache.lastFetchedAt && Date.now() - new Date(cache.lastFetchedAt).getTime() < NEWS_REFRESH_INTERVAL_MS) {
    newsStatusMessage = formatNewsStatus(cache);
    renderNews();
    return;
  }

  selectors.newsRefreshButton.disabled = true;
  newsStatusMessage = "Naujienos atnaujinamos...";
  renderNews();

  const results = await Promise.allSettled(newsSources.map((source) => fetchFeedSource(source)));
  const importedItems = [];
  const sourceStatuses = {};
  const successfulSourceIds = [];

  results.forEach((result, index) => {
    const source = newsSources[index];
    if (result.status === "fulfilled") {
      importedItems.push(...result.value);
      successfulSourceIds.push(source.id);
      sourceStatuses[source.id] = {
        ok: true,
        count: result.value.length,
        checkedAt: new Date().toISOString(),
      };
    } else {
      sourceStatuses[source.id] = {
        ok: false,
        count: 0,
        checkedAt: new Date().toISOString(),
        message: result.reason?.message || "Šaltinis laikinai nepasiekiamas.",
      };
      console.warn(`News source failed: ${source.id}`, result.reason);
    }
  });

  const retainedItems = state.news.filter((item) => !successfulSourceIds.includes(item.sourceId));
  state.news = dedupeNews([...importedItems, ...retainedItems, ...fallbackNews])
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, 90);

  const nextCache = {
    lastFetchedAt: new Date().toISOString(),
    sourceStatuses,
  };
  saveNewsCache(nextCache);
  newsStatusMessage = formatNewsStatus(nextCache);
  selectors.newsRefreshButton.disabled = false;
  persist();
}

async function fetchFeedSource(source) {
  const feedText = await fetchFeedText(source.url);
  const feed = parseFeed(feedText, source);
  return feed
    .map((item) => normalizeNewsItem(item, source))
    .filter((item) => item.title && item.originalArticleUrl)
    .filter((item) => source.scope !== "cornhole" || isCornholeRelevant(item))
    .slice(0, 20);
}

async function fetchFeedText(url) {
  assertSafeExternalUrl(url);
  try {
    return await fetchWithTimeout(url);
  } catch (error) {
    const proxiedUrl = `${FEED_PROXY_PREFIX}${encodeURIComponent(url)}`;
    return fetchWithTimeout(proxiedUrl, error);
  }
}

async function fetchWithTimeout(url, originalError = null) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), NEWS_FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
      },
      redirect: "follow",
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const text = await response.text();
    if (!looksLikeFeed(text)) {
      throw new Error("Atsakymas nėra RSS arba Atom XML.");
    }
    return text;
  } catch (error) {
    if (originalError) {
      throw new Error(originalError.message || error.message || "Nepavyko nuskaityti RSS šaltinio.");
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

function parseFeed(feedText, source) {
  const documentXml = new DOMParser().parseFromString(feedText, "text/xml");
  if (documentXml.querySelector("parsererror")) {
    throw new Error("RSS/Atom XML nepavyko perskaityti.");
  }

  const rootName = documentXml.documentElement?.localName?.toLowerCase();
  if (rootName === "rss" || rootName === "rdf") {
    return [...documentXml.querySelectorAll("item")].map((item) => parseRssItem(item, source));
  }
  if (rootName === "feed") {
    return [...documentXml.querySelectorAll("entry")].map((entry) => parseAtomEntry(entry, source));
  }
  throw new Error("Neatpažintas RSS/Atom formatas.");
}

function parseRssItem(item, source) {
  const url = childText(item, "link") || childText(item, "guid") || source.sourceUrl;
  const description = childText(item, "description") || childText(item, "encoded") || "";
  return {
    title: childText(item, "title"),
    originalDescription: description,
    originalArticleUrl: url,
    imageUrl: extractImageUrl(item),
    publishedAt: parsePublishedAt(childText(item, "pubDate") || childText(item, "date")),
    externalId: childText(item, "guid") || url,
    feedType: "rss",
  };
}

function parseAtomEntry(entry, source) {
  const link = [...entry.children].find((child) => child.localName === "link" && (!child.getAttribute("rel") || child.getAttribute("rel") === "alternate"));
  const url = link?.getAttribute("href") || childText(entry, "id") || source.sourceUrl;
  const description = childText(entry, "summary") || childText(entry, "content") || "";
  return {
    title: childText(entry, "title"),
    originalDescription: description,
    originalArticleUrl: url,
    imageUrl: extractImageUrl(entry),
    publishedAt: parsePublishedAt(childText(entry, "published") || childText(entry, "updated")),
    externalId: childText(entry, "id") || url,
    feedType: "atom",
  };
}

function normalizeNewsItem(item, source = {}) {
  const originalArticleUrl = normalizeUrl(item.originalArticleUrl || item.url || source.sourceUrl || "");
  const title = cleanText(item.title || "Naujiena");
  const originalDescription = cleanText(item.originalDescription || item.description || item.summary || "");
  const language = item.language || source.language || "lt";
  const publishedAt = item.publishedAt || new Date().toISOString();
  const sourceName =
    item.sourceName && item.sourceName !== "Išorinis šaltinis"
      ? item.sourceName
      : source.name || inferSourceName(originalArticleUrl) || "Išorinis šaltinis";
  const sourceUrl = normalizeUrl(item.sourceUrl || source.sourceUrl || originalArticleUrl);
  const summary = item.summary || summarizeNewsItem(title, originalDescription, language, sourceName);

  return {
    id: item.id || createId(),
    title,
    slug: item.slug || slugify(title),
    summary,
    originalDescription,
    displayTitle: item.displayTitle || createDisplayTitle(title, language),
    sourceName,
    sourceUrl,
    originalArticleUrl,
    imageUrl: normalizeUrl(item.imageUrl || ""),
    publishedAt,
    fetchedAt: item.fetchedAt || new Date().toISOString(),
    category: item.category || source.category || "Naujienos",
    language,
    feedType: item.feedType || "manual",
    externalId: item.externalId || originalArticleUrl || title,
    fingerprint: item.fingerprint || createNewsFingerprint(title, originalArticleUrl, publishedAt),
    status: item.status || "published",
    sourceId: item.sourceId || source.id || "manual",
    scope: item.scope || source.scope || "cornhole",
  };
}

function dedupeNews(items) {
  const selected = [];
  items.map((item) => normalizeNewsItem(item)).forEach((item) => {
    const duplicateIndex = selected.findIndex((existing) => areDuplicateNews(existing, item));
    if (duplicateIndex === -1) {
      selected.push(item);
      return;
    }
    if (newsQualityScore(item) > newsQualityScore(selected[duplicateIndex])) {
      selected[duplicateIndex] = {
        ...item,
        sourceName: item.sourceName || selected[duplicateIndex].sourceName,
      };
    }
  });
  return selected;
}

function areDuplicateNews(a, b) {
  if (a.originalArticleUrl && b.originalArticleUrl && a.originalArticleUrl === b.originalArticleUrl) {
    return true;
  }
  if (a.externalId && b.externalId && a.externalId === b.externalId) {
    return true;
  }
  if (a.fingerprint === b.fingerprint) {
    return true;
  }
  const dayDistance = Math.abs(new Date(a.publishedAt) - new Date(b.publishedAt)) / 86400000;
  return dayDistance <= 3 && titleSimilarity(a.title, b.title) > 0.86;
}

function newsQualityScore(item) {
  return (
    (item.status === "published" ? 10 : 0) +
    (item.imageUrl ? 4 : 0) +
    (item.summary?.length > 80 ? 3 : 0) +
    (item.sourceName && !["Google News", "Išorinis šaltinis"].includes(item.sourceName) ? 2 : 0)
  );
}

function isCornholeRelevant(item) {
  const text = `${item.title} ${item.summary} ${item.originalDescription}`.toLowerCase();
  const rejectTerms = ["medical", "sexual", "porn", "offensive joke", "anatomy"];
  if (rejectTerms.some((term) => text.includes(term))) {
    return false;
  }
  const relevantTerms = [
    "cornhole",
    "american cornhole league",
    "acl",
    "acl europe",
    "scoreholio",
    "bags",
    "boards",
    "bagger",
    "championship",
    "tournament",
    "standings",
    "rankings",
    "world series of cornhole",
    "professional cornhole",
    "national teams",
    "european cornhole",
  ];
  return relevantTerms.some((term) => text.includes(term));
}

function getSortedNews() {
  return dedupeNews(state.news)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
}

function getFilteredNews() {
  const items = getSortedNews();
  if (activeNewsFilter === "all") {
    return items;
  }
  const filters = {
    birzai: (item) => item.scope === "birzai",
    cornhole: (item) => item.scope === "cornhole",
    acl: (item) => item.category === "ACL",
    "acl-europe": (item) => item.category === "ACL Europe",
    tournaments: (item) => item.category === "Turnyrai",
    facebook: (item) => item.scope === "facebook" || item.category === "Facebook",
  };
  return items.filter(filters[activeNewsFilter] || (() => true));
}

function loadNewsCache() {
  try {
    return JSON.parse(localStorage.getItem(NEWS_CACHE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveNewsCache(cache) {
  localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(cache));
}

function formatNewsStatus(cache = loadNewsCache()) {
  if (!cache.lastFetchedAt) {
    return "Naujienos dar nebuvo atnaujintos šiame įrenginyje.";
  }
  const failed = Object.values(cache.sourceStatuses || {}).filter((status) => !status.ok).length;
  const suffix = failed ? ` · ${failed} šalt. laikinai nepasiekiami` : "";
  return `Paskutinį kartą atnaujinta: ${formatDateTime(cache.lastFetchedAt)}${suffix}`;
}

function childText(element, localName) {
  const child = [...element.children].find((item) => item.localName === localName);
  return cleanText(child?.textContent || "");
}

function extractImageUrl(element) {
  const candidates = [...element.querySelectorAll("enclosure, content, thumbnail")];
  const image = candidates.find((candidate) => {
    const type = candidate.getAttribute("type") || "";
    const url = candidate.getAttribute("url") || candidate.getAttribute("href") || "";
    return url && (type.startsWith("image/") || candidate.localName === "thumbnail" || candidate.localName === "content");
  });
  return normalizeUrl(image?.getAttribute("url") || image?.getAttribute("href") || "");
}

function summarizeNewsItem(title, description, language, sourceName) {
  const base = trimToLength(description || title, language === "lt" ? 260 : 220);
  if (language === "lt") {
    return base;
  }
  return `Tarptautinė cornhole naujiena iš ${sourceName}: ${base}`;
}

function createDisplayTitle(title, language) {
  if (language === "lt") {
    return title;
  }
  return title
    .replaceAll("Championship", "čempionatas")
    .replaceAll("Championships", "čempionatai")
    .replaceAll("Tournament", "turnyras")
    .replaceAll("Tournaments", "turnyrai")
    .replaceAll("World Series", "Pasaulio serija")
    .replaceAll("Cornhole", "Cornhole");
}

function createNewsFingerprint(title, url, publishedAt) {
  const day = new Date(publishedAt).toISOString().slice(0, 10);
  const normalizedUrl = normalizeUrl(url).replace(/^https?:\/\/(www\.)?/, "");
  return `${slugify(title)}-${normalizedUrl || day}`;
}

function titleSimilarity(a, b) {
  const first = new Set(slugify(a).split("-").filter(Boolean));
  const second = new Set(slugify(b).split("-").filter(Boolean));
  if (!first.size || !second.size) {
    return 0;
  }
  const intersection = [...first].filter((token) => second.has(token)).length;
  const union = new Set([...first, ...second]).size;
  return intersection / union;
}

function looksLikeFeed(text) {
  return /<(rss|feed|rdf:RDF|channel|entry|item)(\s|>)/i.test(text.slice(0, 1200));
}

function cleanText(value) {
  const withoutTags = String(value || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  const textarea = document.createElement("textarea");
  textarea.innerHTML = withoutTags;
  return textarea.value.replace(/\s+/g, " ").trim();
}

function trimToLength(value, maxLength) {
  const text = cleanText(value);
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength).replace(/\s+\S*$/, "")}...`;
}

function parsePublishedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString();
  }
  return date.toISOString();
}

function normalizeUrl(value) {
  if (!value) {
    return "";
  }
  try {
    const url = new URL(value, window.location.href);
    if (!["http:", "https:"].includes(url.protocol)) {
      return "";
    }
    url.hash = "";
    return url.toString();
  } catch {
    return "";
  }
}

function inferSourceName(url) {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    const names = {
      "cornhole.lt": "Cornhole.lt",
      "birzietis.lt": "Biržiečių žodis",
      "cornhole.org": "World Series of Cornhole",
      "reddit.com": "Reddit Cornhole",
      "news.google.com": "Google News",
      "iplaycornhole.com": "American Cornhole League",
    };
    return names[hostname] || hostname;
  } catch {
    return "";
  }
}

function assertSafeExternalUrl(url) {
  const parsed = new URL(url);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Neleistinas naujienų šaltinio URL.");
  }
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeMatch(match) {
  const fallbackRounds = [
    {
      a: Number(match.rawA ?? match.scoreA ?? 0),
      b: Number(match.rawB ?? match.scoreB ?? 0),
    },
  ];
  const rounds = Array.isArray(match.rounds) && match.rounds.length
    ? match.rounds.map(normalizeRound)
    : fallbackRounds;
  const summary = calculateMatchSummary(rounds);
  return {
    ...match,
    rounds,
    scoreA: Number.isFinite(match.scoreA) ? match.scoreA : summary.scoreA,
    scoreB: Number.isFinite(match.scoreB) ? match.scoreB : summary.scoreB,
    rawA: Number.isFinite(match.rawA) ? match.rawA : summary.rawA,
    rawB: Number.isFinite(match.rawB) ? match.rawB : summary.rawB,
    pprA: Number.isFinite(match.pprA) ? match.pprA : summary.pprA,
    pprB: Number.isFinite(match.pprB) ? match.pprB : summary.pprB,
    winnerId:
      match.winnerId ||
      (summary.scoreA > summary.scoreB ? match.playerAId : match.playerBId),
  };
}

function initRoundEditor(form) {
  const currentRound = form.querySelector(".current-round");
  const button = form.querySelector(".add-round-button");
  if (!currentRound || !button) {
    return;
  }

  form._rounds = [];
  currentRound.innerHTML = "";
  addRoundRow(currentRound, { active: true });
  renderLiveMatchState(form);

  button.onclick = () => {
    const round = readCurrentRound(form);
    if (!round || !hasRoundBags(round)) {
      return;
    }
    form._rounds.push(round);
    resetCurrentRound(form);
    renderLiveMatchState(form);
  };
}

function addRoundRow(container, { active = false } = {}) {
  const row = document.createElement("div");
  row.className = "round-row";
  row.innerHTML = `
    <span>${active ? "Dabar" : "0"}</span>
    ${createBagButtonGroup("aBoard", "A lenta")}
    ${createBagButtonGroup("aHole", "A skylė")}
    ${createBagButtonGroup("bBoard", "B lenta")}
    ${createBagButtonGroup("bHole", "B skylė")}
  `;
  row.querySelectorAll(".bag-count-button").forEach((button) => {
    button.addEventListener("click", () => {
      setBagValue(button.closest(".bag-count-group"), button.dataset.value);
    });
  });
  row.querySelectorAll(".bag-count-group").forEach((group) => updateBagGroup(group));
  container.append(row);
}

function createBagButtonGroup(fieldName, label) {
  const buttons = [0, 1, 2, 3, 4]
    .map((value) => `<button class="bag-count-button" type="button" data-value="${value}">${value}</button>`)
    .join("");
  return `
    <div class="bag-count-group" data-field="${fieldName}">
      <span>${label}</span>
      <input name="${fieldName}" type="hidden" value="0" />
      <div class="bag-count-buttons">${buttons}</div>
    </div>
  `;
}

function setBagValue(group, value) {
  if (!group) {
    return;
  }

  group.querySelector("input").value = clampBagCount(value);
  enforceBagLimit(group);
  const row = group.closest(".round-row");
  row.querySelectorAll(".bag-count-group").forEach((item) => updateBagGroup(item));

  const form = group.closest("form");
  if (form) {
    renderLiveMatchState(form);
  }
}

function enforceBagLimit(changedGroup) {
  const row = changedGroup.closest(".round-row");
  const field = changedGroup.dataset.field;
  const player = field.startsWith("a") ? "a" : "b";
  const boardInput = row.querySelector(`[name="${player}Board"]`);
  const holeInput = row.querySelector(`[name="${player}Hole"]`);
  const board = clampBagCount(boardInput.value);
  const hole = clampBagCount(holeInput.value);

  if (board + hole <= 4) {
    return;
  }

  if (field.endsWith("Hole")) {
    boardInput.value = Math.max(0, 4 - hole);
  } else {
    holeInput.value = Math.max(0, 4 - board);
  }
}

function updateBagGroup(group) {
  const value = group.querySelector("input").value;
  group.querySelectorAll(".bag-count-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.value === value);
  });
}

function readRounds(form) {
  const rounds = [...(form._rounds || [])];
  const currentRound = readCurrentRound(form);
  if (currentRound && hasRoundBags(currentRound)) {
    rounds.push(currentRound);
  }
  return rounds;
}

function readCurrentRound(form) {
  const row = form.querySelector(".current-round .round-row");
  if (!row) {
    return null;
  }
  return normalizeRound({
    aBoard: row.querySelector('[name="aBoard"]').value,
    aHole: row.querySelector('[name="aHole"]').value,
    bBoard: row.querySelector('[name="bBoard"]').value,
    bHole: row.querySelector('[name="bHole"]').value,
  });
}

function hasRoundBags(round) {
  return round.aBoard > 0 || round.aHole > 0 || round.bBoard > 0 || round.bHole > 0;
}

function resetCurrentRound(form) {
  form.querySelectorAll(".current-round input[type='hidden']").forEach((input) => {
    input.value = "0";
  });
  form.querySelectorAll(".current-round .bag-count-group").forEach((group) => updateBagGroup(group));
}

function renderLiveMatchState(form) {
  const committedRounds = form._rounds || [];
  const currentRound = readCurrentRound(form);
  const previewRounds = currentRound && hasRoundBags(currentRound)
    ? [...committedRounds, currentRound]
    : committedRounds;
  const summary = calculateMatchSummary(previewRounds);
  const history = form.querySelector(".round-history");

  form.querySelectorAll(".live-score").forEach((score) => {
    score.textContent = `${summary.scoreA}:${summary.scoreB}`;
  });

  if (!history) {
    return;
  }

  history.innerHTML = "";
  if (!committedRounds.length) {
    history.append(emptyState("Patvirtintų raundų dar nėra."));
    return;
  }

  committedRounds.forEach((round, index) => {
    const row = document.createElement("div");
    row.className = "round-history-row";
    row.innerHTML = `
      <span>${index + 1}</span>
      <strong>${roundScore(round, "a")}:${roundScore(round, "b")}</strong>
      <small>A lenta ${round.aBoard}, skylė ${round.aHole} · B lenta ${round.bBoard}, skylė ${round.bHole}</small>
      <button class="danger-button compact-button" type="button">Trinti</button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      form._rounds.splice(index, 1);
      renderLiveMatchState(form);
    });
    history.append(row);
  });
}

function calculateMatchSummary(rounds) {
  const rawA = rounds.reduce((sum, round) => sum + roundScore(round, "a"), 0);
  const rawB = rounds.reduce((sum, round) => sum + roundScore(round, "b"), 0);
  const score = rounds.reduce(
    (total, round) => {
      const diff = roundScore(round, "a") - roundScore(round, "b");
      if (diff > 0) {
        total.a += diff;
      } else {
        total.b += Math.abs(diff);
      }
      return total;
    },
    { a: 0, b: 0 },
  );

  return {
    scoreA: score.a,
    scoreB: score.b,
    rawA,
    rawB,
    pprA: rounds.length ? rawA / rounds.length : 0,
    pprB: rounds.length ? rawB / rounds.length : 0,
  };
}

function normalizeRound(round) {
  if ("aBoard" in round || "aHole" in round || "bBoard" in round || "bHole" in round) {
    const a = normalizeBagCounts(round.aBoard, round.aHole);
    const b = normalizeBagCounts(round.bBoard, round.bHole);
    return {
      aBoard: a.board,
      aHole: a.hole,
      bBoard: b.board,
      bHole: b.hole,
    };
  }

  return {
    a: clampRoundScore(round.a),
    b: clampRoundScore(round.b),
  };
}

function normalizeBagCounts(boardValue, holeValue) {
  const hole = clampBagCount(holeValue);
  const board = Math.min(clampBagCount(boardValue), 4 - hole);
  return { board, hole };
}

function roundScore(round, player) {
  if (player === "a") {
    return "a" in round ? round.a : round.aBoard + round.aHole * 3;
  }
  return "b" in round ? round.b : round.bBoard + round.bHole * 3;
}

function clampBagCount(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return 0;
  }
  return Math.max(0, Math.min(4, Math.round(number)));
}

function clampRoundScore(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return 0;
  }
  return Math.max(0, Math.min(12, Math.round(number)));
}

function fillSelect(select, members, placeholder) {
  select.innerHTML = "";
  const empty = document.createElement("option");
  empty.value = "";
  empty.textContent = placeholder;
  select.append(empty);

  members
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, "lt"))
    .forEach((member) => {
      const option = document.createElement("option");
      option.value = member.id;
      option.textContent = member.name;
      select.append(option);
    });
}

function removeMember(memberId) {
  state.members = state.members.filter((member) => member.id !== memberId);
  state.trainings.forEach((training) => {
    training.participants = training.participants.filter((id) => id !== memberId);
    training.matches = training.matches.filter(
      (match) => match.playerAId !== memberId && match.playerBId !== memberId,
    );
  });
  if (currentMemberId === memberId) {
    currentMemberId = "";
    localStorage.removeItem(SESSION_KEY);
  }
  persist();
}

function getRankedMembers() {
  const stats = getMemberStats();
  return state.members
    .map((member) => ({
      ...member,
      ...stats[member.id],
    }))
    .map((member) => ({
      ...member,
      total: member.trainingPoints + member.matchPoints,
    }))
    .sort(
      (a, b) =>
        b.total - a.total ||
        b.wins - a.wins ||
        b.ppr - a.ppr ||
        a.name.localeCompare(b.name, "lt"),
    );
}

function getMemberStats() {
  const stats = Object.fromEntries(
    state.members.map((member) => [
      member.id,
      {
        checkins: 0,
        matches: 0,
        wins: 0,
        losses: 0,
        pointsFor: 0,
        pointsAgainst: 0,
        rawPoints: 0,
        pprRounds: 0,
        diff: 0,
        ppr: 0,
        trainingPoints: 0,
        matchPoints: 0,
      },
    ]),
  );

  state.trainings.forEach((training) => {
    training.participants.forEach((memberId) => {
      if (stats[memberId]) {
        stats[memberId].checkins += 1;
      }
    });

    training.matches.forEach((match) => {
      applyMatchStats(
        stats,
        match.playerAId,
        match.scoreA,
        match.scoreB,
        match.rawA,
        match.rounds.length,
        match.winnerId,
      );
      applyMatchStats(
        stats,
        match.playerBId,
        match.scoreB,
        match.scoreA,
        match.rawB,
        match.rounds.length,
        match.winnerId,
      );
    });
  });

  Object.values(stats).forEach((memberStats) => {
    memberStats.diff = memberStats.pointsFor - memberStats.pointsAgainst;
    memberStats.ppr = memberStats.pprRounds
      ? memberStats.rawPoints / memberStats.pprRounds
      : 0;
    memberStats.trainingPoints = memberStats.checkins * 2;
    memberStats.matchPoints = memberStats.matches + memberStats.wins * 3;
  });

  return stats;
}

function applyMatchStats(stats, memberId, pointsFor, pointsAgainst, rawPoints, rounds, winnerId) {
  if (!stats[memberId]) {
    return;
  }
  stats[memberId].matches += 1;
  stats[memberId].pointsFor += pointsFor;
  stats[memberId].pointsAgainst += pointsAgainst;
  stats[memberId].rawPoints += rawPoints;
  stats[memberId].pprRounds += rounds;
  if (memberId === winnerId) {
    stats[memberId].wins += 1;
  } else {
    stats[memberId].losses += 1;
  }
}

function getAllMatches() {
  return state.trainings.flatMap((training) =>
    training.matches.map((match) => ({
      ...match,
      trainingTitle: training.title,
      trainingDate: training.date,
    })),
  );
}

function getUpcoming(items, dateKey) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return items
    .filter((item) => new Date(item[dateKey]) >= today && getTrainingStatus(item) !== "completed")
    .sort((a, b) => a[dateKey].localeCompare(b[dateKey]));
}

function memberById(memberId) {
  return state.members.find((member) => member.id === memberId);
}

function memberByEmail(email) {
  return state.members.find((member) => member.email.toLowerCase() === email.toLowerCase());
}

function memberName(memberId) {
  return memberById(memberId)?.name ?? "Pašalintas narys";
}

function setAuthMessage(message) {
  selectors.authMessage.textContent = message;
}

function formatDate(date) {
  return new Intl.DateTimeFormat("lt-LT", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

function formatDateTime(date) {
  return new Intl.DateTimeFormat("lt-LT", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function formatNumber(value) {
  return new Intl.NumberFormat("lt-LT", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  }).format(Number(value || 0));
}

function emptyState(message) {
  const element = document.createElement("div");
  element.className = "empty-state";
  element.textContent = message;
  return element;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
