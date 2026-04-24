const STORAGE_KEY = "moviemate_app_state_v1";

const topLinks = [
  ["/", "Головна"],
  ["/chat", "Чат"],
  ["/pricing", "Тарифи"],
  ["/help", "Підтримка"],
  ["/profile", "Профіль"]
];

const mapTree = [
  { label: "Головна", path: "/" },
  { label: "Вхід / Реєстрація", path: "/login" },
  { label: "Про нас", path: "/about" },
  { label: "Тарифи", path: "/pricing" },
  {
    label: "Допомога & Підтримка",
    path: "/help",
    children: [
      { label: "FAQ", path: "/faq" },
      { label: "Контакти підтримки", path: "/contact" },
      { label: "Політика конфіденційності", path: "/privacy" }
    ]
  },
  {
    label: "Чат MovieMate AI",
    path: "/chat",
    children: [
      { label: "Історія чатів", path: "/chat/history" },
      { label: "Рекомендації фільмів", path: "/chat/recommendations" },
      { label: "Пошук за жанрами", path: "/chat/genres" },
      { label: "Інформація про акторів", path: "/chat/actors" },
      { label: "Відгуки та трейлери", path: "/chat/reviews" }
    ]
  },
  {
    label: "Профіль користувача",
    path: "/profile",
    children: [
      { label: "Налаштування профілю", path: "/profile/settings" },
      { label: "Збережені фільми", path: "/profile/saved-movies" },
      { label: "Історія пошуку", path: "/profile/search-history" }
    ]
  }
];

const movieCatalog = [
  { id: 1, title: "Quantum Nexus", year: 2024, rating: 8.7, genres: ["Sci-Fi", "Action"] },
  { id: 2, title: "Eternal Echoes", year: 2023, rating: 9.1, genres: ["Drama", "Romance"] },
  { id: 3, title: "Shadow Protocol", year: 2024, rating: 8.2, genres: ["Action", "Thriller"] },
  { id: 4, title: "The Last Laugh", year: 2024, rating: 7.5, genres: ["Comedy"] },
  { id: 5, title: "Horizon Quest", year: 2024, rating: 8.5, genres: ["Adventure", "Action"] },
  { id: 6, title: "Midnight Run", year: 2023, rating: 8.0, genres: ["Thriller", "Mystery"] }
];

const actors = [
  {
    id: 1,
    name: "Emma Johnson",
    nationality: "США",
    birthYear: 1985,
    awards: ["Оскар", "BAFTA", "Золотий глобус"],
    films: ["Quantum Nexus", "Eternal Echoes"],
    bio: "Відома акторка драматичних і науково-фантастичних фільмів."
  },
  {
    id: 2,
    name: "Michael Chen",
    nationality: "Китай",
    birthYear: 1978,
    awards: ["Каннський кінофестиваль", "MTV Movie Award"],
    films: ["Shadow Protocol", "Midnight Run"],
    bio: "Спеціалізується на трилерах і бойовиках."
  }
];

const reviewStore = {
  movieId: 1,
  reviews: [
    { id: 1, author: "Олексій К.", rating: 9, likes: 42, text: "Сильний сюжет і чудова візуальна частина." },
    { id: 2, author: "Марія П.", rating: 8, likes: 28, text: "Глибока історія, класна акторська робота." },
    { id: 3, author: "Дмитро С.", rating: 10, likes: 67, text: "Один з найкращих фільмів року." }
  ],
  trailers: [
    { id: 1, title: "Офіційний трейлер", duration: "2:30", views: "1.2M" },
    { id: 2, title: "Тизер", duration: "1:15", views: "850K" },
    { id: 3, title: "За лаштунками", duration: "5:42", views: "320K" }
  ]
};

function createDefaultState() {
  return {
    user: {
      isAuth: false,
      name: "Гість",
      email: "",
      plan: "Безкоштовний",
      language: "Українська"
    },
    savedMovieIds: [1, 2],
    watchedMovieIds: [],
    supportTickets: [],
    searchHistory: [
      { id: Date.now() - 2, query: "комедійні фільми 2024", results: 4, time: new Date().toISOString() },
      { id: Date.now() - 1, query: "наукова фантастика високий рейтинг", results: 3, time: new Date().toISOString() }
    ],
    recommendations: [1, 2, 3, 4],
    activeGenre: "",
    actorSearch: "",
    selectedActorId: null,
    reviewTab: "reviews",
    chatSessions: [
      {
        id: Date.now(),
        title: "Новий чат",
        messages: [
          { role: "assistant", text: "Привіт! Напишіть жанр або настрій, і я підберу фільми.", time: new Date().toISOString() }
        ],
        updatedAt: new Date().toISOString()
      }
    ],
    activeChatId: null
  };
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return createDefaultState();
  try {
    const parsed = JSON.parse(raw);
    return { ...createDefaultState(), ...parsed };
  } catch {
    return createDefaultState();
  }
}

const state = loadState();
if (!state.activeChatId && state.chatSessions.length) {
  state.activeChatId = state.chatSessions[0].id;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function routeLink(path, text, cls = "") {
  return `<a href="#${path}" class="route-link ${cls}" data-route="${path}">${text}</a>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDate(dateIso) {
  return new Date(dateIso).toLocaleString("uk-UA", { dateStyle: "short", timeStyle: "short" });
}

function notify(text) {
  let el = document.getElementById("status-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "status-toast";
    el.className = "status-toast";
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2200);
}

function getPath() {
  const hash = window.location.hash.replace(/^#/, "");
  return hash || "/";
}

function getMovie(id) {
  return movieCatalog.find((m) => m.id === id);
}

function getActiveChat() {
  return state.chatSessions.find((item) => item.id === state.activeChatId) || state.chatSessions[0];
}

function addSearchHistory(query, results) {
  state.searchHistory.unshift({
    id: Date.now() + Math.floor(Math.random() * 1000),
    query,
    results,
    time: new Date().toISOString()
  });
  state.searchHistory = state.searchHistory.slice(0, 30);
}

function aiReply(text) {
  const v = text.toLowerCase();
  if (v.includes("комед")) return "Рекомендую 'The Last Laugh' та добірку романтичних комедій.";
  if (v.includes("фантаст") || v.includes("sci")) return "Спробуйте 'Quantum Nexus' та 'Horizon Quest'.";
  if (v.includes("драма")) return "'Eternal Echoes' ідеально підійде для емоційного вечора.";
  if (v.includes("трилер")) return "Подивіться 'Shadow Protocol' або 'Midnight Run'.";
  return "Уточніть жанр, рік або настрій - і я дам точніші рекомендації.";
}

function movieCard(movie, includeActions = true) {
  const isSaved = state.savedMovieIds.includes(movie.id);
  const isWatched = state.watchedMovieIds.includes(movie.id);
  return `
    <article class="panel movie-card">
      <h4>${escapeHtml(movie.title)}</h4>
      <p>${movie.year} • ⭐ ${movie.rating}</p>
      <p class="meta-row">${movie.genres.map((g) => `<span class="tag">${escapeHtml(g)}</span>`).join("")}</p>
      ${includeActions ? `
        <div class="card-actions">
          <button type="button" class="btn btn-small btn-muted" data-action="watch-movie" data-id="${movie.id}">
            ${isWatched ? "Переглянуто" : "Позначити як переглянуте"}
          </button>
          <button type="button" class="btn btn-small" data-action="${isSaved ? "unsave-movie" : "save-movie"}" data-id="${movie.id}">
            ${isSaved ? "Прибрати зі збережених" : "Зберегти"}
          </button>
        </div>
      ` : ""}
    </article>
  `;
}

function renderChatMessages(messages) {
  return messages.map((msg) => `
    <article class="msg ${msg.role === "assistant" ? "msg-ai" : "msg-user"}">
      <p>${escapeHtml(msg.text)}</p>
      <small>${formatDate(msg.time)}</small>
    </article>
  `).join("");
}

function getPages() {
  const activeChat = getActiveChat();
  const savedMovies = state.savedMovieIds.map(getMovie).filter(Boolean);
  const recommendedMovies = state.recommendations.map(getMovie).filter(Boolean);
  const genreFiltered = state.activeGenre
    ? movieCatalog.filter((m) => m.genres.includes(state.activeGenre))
    : [];
  const actorFiltered = actors.filter((a) => a.name.toLowerCase().includes(state.actorSearch.toLowerCase()));
  const selectedActor = actors.find((a) => a.id === state.selectedActorId) || null;
  const avgRating = (reviewStore.reviews.reduce((sum, item) => sum + item.rating, 0) / reviewStore.reviews.length).toFixed(1);

  return {
    "/": {
      title: "MovieMate AI",
      subtitle: "Ваш персональний AI помічник для пошуку фільмів",
      render: () => `
        <section class="hero-card panel">
          <h3>Відкрийте нові фільми з AI</h3>
          <p>Персональні рекомендації, чат, профіль і збереження добірок в одному місці.</p>
          <div class="inline-actions">
            ${routeLink("/chat", "Почати чат", "btn btn-primary")}
            ${routeLink("/login", state.user.isAuth ? "Керування акаунтом" : "Вхід / Реєстрація", "btn btn-muted")}
          </div>
        </section>
        <section class="grid-cards cols-3">
          <article class="panel"><h4>AI рекомендації</h4><p>Оновлювані добірки за вашими діями.</p></article>
          <article class="panel"><h4>Пошук за жанрами</h4><p>Фільтруйте фільми за улюбленими жанрами.</p></article>
          <article class="panel"><h4>Профіль</h4><p>Керуйте планом, історією та збереженими фільмами.</p></article>
        </section>
      `
    },
    "/login": {
      title: "Вхід / Реєстрація",
      subtitle: state.user.isAuth ? `Ви увійшли як ${escapeHtml(state.user.name)}` : "Увійдіть або створіть новий акаунт",
      render: () => `
        <form id="login-form" class="panel form-card">
          <label>Ім'я<input name="name" value="${escapeHtml(state.user.isAuth ? state.user.name : "")}" required></label>
          <label>Email<input type="email" name="email" value="${escapeHtml(state.user.email)}" required></label>
          <label>Пароль<input type="password" name="password" required></label>
          <div class="inline-actions">
            <button type="submit" class="btn btn-primary">${state.user.isAuth ? "Оновити профіль" : "Увійти"}</button>
            ${state.user.isAuth ? '<button type="button" class="btn btn-muted" data-action="logout">Вийти</button>' : ""}
            ${routeLink("/privacy", "Політика конфіденційності", "btn btn-muted")}
          </div>
        </form>
      `
    },
    "/about": {
      title: "Про сервіс",
      subtitle: "Місія та принципи платформи",
      render: () => `
        <article class="panel"><h4>Місія</h4><p>Зменшити час пошуку фільму й дати персональні рекомендації під настрій.</p></article>
        <section class="grid-cards cols-3">
          <article class="panel"><h4>Персоналізація</h4><p>Поради базуються на вашій активності.</p></article>
          <article class="panel"><h4>Швидкість</h4><p>Усі дії оновлюються миттєво.</p></article>
          <article class="panel"><h4>Прозорість</h4><p>Ви керуєте власними даними та налаштуваннями.</p></article>
        </section>
      `
    },
    "/pricing": {
      title: "Тарифні плани",
      subtitle: `Поточний план: ${state.user.plan}`,
      render: () => `
        <section class="grid-cards cols-3">
          ${[
            { name: "Безкоштовний", price: "0 грн", info: "10 рекомендацій/день" },
            { name: "Преміум", price: "199 грн/міс", info: "Необмежені рекомендації" },
            { name: "Сімейний", price: "349 грн/міс", info: "До 5 користувачів" }
          ].map((plan) => `
            <article class="panel ${state.user.plan === plan.name ? "panel-featured" : ""}">
              <h4>${plan.name}</h4>
              <p class="price">${plan.price}</p>
              <p>${plan.info}</p>
              <div class="inline-actions">
                <button type="button" class="btn btn-small" data-action="choose-plan" data-plan="${plan.name}">
                  ${state.user.plan === plan.name ? "Активний" : "Обрати"}
                </button>
              </div>
            </article>
          `).join("")}
        </section>
      `
    },
    "/help": {
      title: "Допомога та підтримка",
      subtitle: "Оберіть потрібний розділ",
      render: () => `
        <section class="grid-cards cols-2">
          <article class="panel">${routeLink("/faq", "Поширені питання (FAQ)", "block-link")}</article>
          <article class="panel">${routeLink("/contact", "Зв'язок з підтримкою", "block-link")}</article>
          <article class="panel">${routeLink("/privacy", "Політика конфіденційності", "block-link")}</article>
          <article class="panel"><h4>Активні запити</h4><p>${state.supportTickets.length}</p></article>
        </section>
      `
    },
    "/faq": {
      title: "FAQ",
      subtitle: "Найпоширеніші питання",
      render: () => `
        <section class="stack">
          ${[
            ["Як працюють рекомендації?", "Сервіс аналізує жанри, історію пошуку та взаємодії в чаті."],
            ["Чи можна змінити план?", "Так, виберіть інший план на сторінці тарифів - зміни застосуються одразу."],
            ["Як очистити історію?", "У профілі відкрийте сторінку історії пошуку та натисніть очищення."]
          ].map((item, i) => `
            <details class="panel" ${i === 0 ? "open" : ""}>
              <summary>${item[0]}</summary>
              <p>${item[1]}</p>
            </details>
          `).join("")}
        </section>
      `
    },
    "/contact": {
      title: "Зв'язок з підтримкою",
      subtitle: "Створіть запит і відстежуйте його статус",
      render: () => `
        <form id="contact-form" class="panel form-card">
          <label>Ваше ім'я<input name="name" value="${escapeHtml(state.user.name === "Гість" ? "" : state.user.name)}" required></label>
          <label>Email<input type="email" name="email" value="${escapeHtml(state.user.email)}" required></label>
          <label>Категорія
            <select name="category">
              <option>Технічна підтримка</option>
              <option>Питання оплати</option>
              <option>Пропозиція функції</option>
            </select>
          </label>
          <label>Повідомлення<textarea name="message" rows="4" required></textarea></label>
          <button type="submit" class="btn btn-primary">Створити запит</button>
        </form>
        <section class="panel">
          <h4>Останні запити</h4>
          <ul class="plain-list">
            ${state.supportTickets.length ? state.supportTickets.slice(0, 5).map((ticket) => `
              <li>#${ticket.id} • ${escapeHtml(ticket.category)} • ${formatDate(ticket.time)}</li>
            `).join("") : "<li>Поки що запитів немає.</li>"}
          </ul>
        </section>
      `
    },
    "/privacy": {
      title: "Політика конфіденційності",
      subtitle: "Останнє оновлення: 27 березня 2026",
      render: () => `
        <section class="stack">
          <article class="panel"><h4>Які дані збираємо</h4><p>Облікові дані, історія запитів, технічні події сесії.</p></article>
          <article class="panel"><h4>Як використовуємо</h4><p>Рекомендації, підтримка, захист і аналітика якості сервісу.</p></article>
          <article class="panel"><h4>Ваші права</h4><p>Доступ, редагування, видалення даних і відкликання згоди.</p></article>
        </section>
      `
    },
    "/chat": {
      title: "Чат MovieMate AI",
      subtitle: `Активний діалог: ${escapeHtml(activeChat?.title || "Новий чат")}`,
      render: () => `
        <section class="panel chat-shell">
          <div class="chat-quick">
            <button type="button" class="chip" data-action="new-chat">Створити чат</button>
            ${routeLink("/chat/history", "Історія чатів", "chip")}
            ${routeLink("/chat/recommendations", "Рекомендації", "chip")}
            ${routeLink("/chat/genres", "Жанри", "chip")}
            ${routeLink("/chat/actors", "Актори", "chip")}
            ${routeLink("/chat/reviews", "Відгуки/Трейлери", "chip")}
          </div>
          <div id="chat-messages" class="chat-messages">${renderChatMessages(activeChat.messages)}</div>
          <form id="chat-form" class="chat-input">
            <input id="chat-input" name="query" placeholder="Напишіть запит..." required>
            <button class="btn btn-primary" type="submit">Надіслати</button>
          </form>
        </section>
      `
    },
    "/chat/history": {
      title: "Історія чатів",
      subtitle: "Керуйте попередніми діалогами",
      render: () => `
        <section class="stack">
          <div class="inline-actions">
            <button type="button" class="btn btn-primary btn-small" data-action="new-chat">Новий чат</button>
          </div>
          ${state.chatSessions.map((chat) => `
            <article class="panel">
              <h4>${escapeHtml(chat.title)}</h4>
              <p>${chat.messages.length} повідомлень • ${formatDate(chat.updatedAt)}</p>
              <div class="inline-actions">
                <button type="button" class="btn btn-small" data-action="continue-chat" data-id="${chat.id}">Відкрити</button>
                <button type="button" class="btn btn-small btn-muted" data-action="delete-chat" data-id="${chat.id}">Видалити</button>
              </div>
            </article>
          `).join("")}
        </section>
      `
    },
    "/chat/recommendations": {
      title: "AI Рекомендації",
      subtitle: "Підбірки на основі активності",
      render: () => `
        <div class="inline-actions">
          <button type="button" class="btn btn-primary btn-small" data-action="refresh-recommendations">Оновити добірку</button>
        </div>
        <section class="grid-cards cols-2">${recommendedMovies.map((movie) => movieCard(movie)).join("")}</section>
      `
    },
    "/chat/genres": {
      title: "Пошук за жанрами",
      subtitle: "Оберіть жанр для фільтрації",
      render: () => `
        <section class="panel">
          <div class="chat-quick">
            ${["Action", "Sci-Fi", "Drama", "Comedy", "Thriller", "Adventure"].map((genre) => `
              <button type="button" class="chip ${state.activeGenre === genre ? "active-chip" : ""}" data-action="set-genre" data-genre="${genre}">${genre}</button>
            `).join("")}
            <button type="button" class="chip" data-action="clear-genre">Очистити</button>
          </div>
          <div class="meta-row">${state.activeGenre ? `Активний жанр: ${state.activeGenre}` : "Оберіть жанр вище"}</div>
          <div class="grid-cards cols-2">
            ${genreFiltered.length ? genreFiltered.map((movie) => movieCard(movie)).join("") : '<article class="panel"><p>Результати зʼявляться після вибору жанру.</p></article>'}
          </div>
        </section>
      `
    },
    "/chat/actors": {
      title: "Інформація про акторів",
      subtitle: "Пошук і перегляд деталізації",
      render: () => selectedActor ? `
        <section class="panel">
          <button type="button" class="btn btn-small btn-muted" data-action="clear-selected-actor">Назад до списку</button>
          <h4>${escapeHtml(selectedActor.name)}</h4>
          <p>${selectedActor.nationality} • ${selectedActor.birthYear}</p>
          <p class="meta-row">${escapeHtml(selectedActor.bio)}</p>
          <p class="meta-row">Нагороди: ${selectedActor.awards.map(escapeHtml).join(", ")}</p>
          <p class="meta-row">Фільми: ${selectedActor.films.map(escapeHtml).join(", ")}</p>
        </section>
      ` : `
        <section class="panel form-card">
          <label>Пошук актора<input id="actor-search" value="${escapeHtml(state.actorSearch)}" placeholder="Введіть ім'я"></label>
        </section>
        <section class="grid-cards cols-2">
          ${actorFiltered.length ? actorFiltered.map((actor) => `
            <article class="panel">
              <h4>${escapeHtml(actor.name)}</h4>
              <p>${actor.nationality} • ${actor.birthYear}</p>
              <div class="inline-actions">
                <button type="button" class="btn btn-small" data-action="select-actor" data-id="${actor.id}">Деталі</button>
              </div>
            </article>
          `).join("") : '<article class="panel"><p>Нічого не знайдено.</p></article>'}
        </section>
      `
    },
    "/chat/reviews": {
      title: "Відгуки та трейлери",
      subtitle: `Середній рейтинг: ${avgRating}`,
      render: () => `
        <div class="inline-actions">
          <button type="button" class="btn btn-small ${state.reviewTab === "reviews" ? "btn-primary" : ""}" data-action="set-review-tab" data-tab="reviews">Відгуки</button>
          <button type="button" class="btn btn-small ${state.reviewTab === "trailers" ? "btn-primary" : ""}" data-action="set-review-tab" data-tab="trailers">Трейлери</button>
        </div>
        ${state.reviewTab === "reviews" ? `
          <section class="stack">
            ${reviewStore.reviews.map((review) => `
              <article class="panel">
                <h4>${escapeHtml(review.author)} • ${review.rating}/10</h4>
                <p>${escapeHtml(review.text)}</p>
                <div class="inline-actions">
                  <button type="button" class="btn btn-small btn-muted" data-action="like-review" data-id="${review.id}">👍 ${review.likes}</button>
                </div>
              </article>
            `).join("")}
          </section>
        ` : `
          <section class="stack">
            ${reviewStore.trailers.map((trailer) => `
              <article class="panel">
                <h4>${escapeHtml(trailer.title)}</h4>
                <p>${trailer.duration} • ${trailer.views} переглядів</p>
                <div class="inline-actions">
                  <button type="button" class="btn btn-small" data-action="watch-trailer" data-id="${trailer.id}">Відтворити</button>
                </div>
              </article>
            `).join("")}
          </section>
        `}
      `
    },
    "/profile": {
      title: "Мій профіль",
      subtitle: state.user.isAuth ? `Акаунт: ${escapeHtml(state.user.name)}` : "Увійдіть, щоб зберігати персональні налаштування",
      render: () => `
        <section class="grid-cards cols-3">
          <article class="panel"><h4>План</h4><p class="big">${escapeHtml(state.user.plan)}</p></article>
          <article class="panel"><h4>Збережено фільмів</h4><p class="big">${state.savedMovieIds.length}</p></article>
          <article class="panel"><h4>Чатів</h4><p class="big">${state.chatSessions.length}</p></article>
        </section>
        <section class="grid-cards cols-3">
          <article class="panel">${routeLink("/profile/settings", "Налаштування профілю", "block-link")}</article>
          <article class="panel">${routeLink("/profile/saved-movies", "Збережені фільми", "block-link")}</article>
          <article class="panel">${routeLink("/profile/search-history", "Історія пошуку", "block-link")}</article>
        </section>
      `
    },
    "/profile/settings": {
      title: "Налаштування профілю",
      subtitle: "Керуйте параметрами акаунта",
      render: () => `
        <form id="settings-form" class="panel form-card">
          <label>Ім'я<input name="name" value="${escapeHtml(state.user.name === "Гість" ? "" : state.user.name)}" required></label>
          <label>Email<input name="email" type="email" value="${escapeHtml(state.user.email)}" required></label>
          <label>Мова
            <select name="language">
              <option ${state.user.language === "Українська" ? "selected" : ""}>Українська</option>
              <option ${state.user.language === "English" ? "selected" : ""}>English</option>
            </select>
          </label>
          <div class="inline-actions">
            <button class="btn btn-primary" type="submit">Зберегти зміни</button>
            <button class="btn btn-muted" type="button" data-action="reset-settings">Скинути</button>
          </div>
        </form>
      `
    },
    "/profile/saved-movies": {
      title: "Збережені фільми",
      subtitle: `У списку: ${savedMovies.length}`,
      render: () => `
        <section class="grid-cards cols-2">
          ${savedMovies.length ? savedMovies.map((movie) => movieCard(movie)).join("") : '<article class="panel"><p>Список порожній.</p></article>'}
        </section>
      `
    },
    "/profile/search-history": {
      title: "Історія пошуку",
      subtitle: "Останні запити",
      render: () => `
        <section class="panel">
          <div class="inline-actions">
            <button type="button" class="btn btn-small btn-muted" data-action="clear-search-history">Очистити історію</button>
          </div>
          <ul class="plain-list">
            ${state.searchHistory.length ? state.searchHistory.map((item) => `
              <li>
                <div class="history-row">
                  <span>${escapeHtml(item.query)} • ${item.results} результатів</span>
                  <span class="inline-actions">
                    <button type="button" class="btn btn-small" data-action="repeat-search" data-id="${item.id}">Повторити</button>
                    <button type="button" class="btn btn-small btn-muted" data-action="remove-history-item" data-id="${item.id}">Видалити</button>
                  </span>
                </div>
              </li>
            `).join("") : "<li>Історія порожня.</li>"}
          </ul>
        </section>
      `
    }
  };
}

function renderTopNav() {
  const nav = document.getElementById("top-nav");
  nav.innerHTML = topLinks.map(([path, label]) => routeLink(path, label)).join("");
}

function renderSideMapItems(items) {
  return `<ul>${items.map((item) => `
    <li>
      ${routeLink(item.path, item.label)}
      ${item.children ? renderSideMapItems(item.children) : ""}
    </li>
  `).join("")}</ul>`;
}

function renderSideMap() {
  const side = document.getElementById("side-map");
  side.innerHTML = renderSideMapItems(mapTree);
}

function navigate(path) {
  window.location.hash = `#${path}`;
}

function handleAction(actionEl) {
  const action = actionEl.dataset.action;
  const id = Number(actionEl.dataset.id);
  const plan = actionEl.dataset.plan;
  const genre = actionEl.dataset.genre;
  const tab = actionEl.dataset.tab;

  if (action === "logout") {
    state.user = { isAuth: false, name: "Гість", email: "", plan: state.user.plan, language: "Українська" };
    saveState();
    notify("Ви вийшли з акаунта.");
    renderRoute();
    return;
  }
  if (action === "choose-plan" && plan) {
    state.user.plan = plan;
    saveState();
    notify(`Активовано план: ${plan}`);
    renderRoute();
    return;
  }
  if (action === "save-movie" && id) {
    if (!state.savedMovieIds.includes(id)) state.savedMovieIds.push(id);
    saveState();
    notify("Фільм додано до збережених.");
    renderRoute();
    return;
  }
  if (action === "unsave-movie" && id) {
    state.savedMovieIds = state.savedMovieIds.filter((movieId) => movieId !== id);
    saveState();
    notify("Фільм видалено зі збережених.");
    renderRoute();
    return;
  }
  if (action === "watch-movie" && id) {
    if (!state.watchedMovieIds.includes(id)) state.watchedMovieIds.push(id);
    saveState();
    notify("Додано у переглянуті.");
    renderRoute();
    return;
  }
  if (action === "refresh-recommendations") {
    const shuffled = [...movieCatalog].sort(() => Math.random() - 0.5).slice(0, 4).map((m) => m.id);
    state.recommendations = shuffled;
    saveState();
    notify("Добірку оновлено.");
    renderRoute();
    return;
  }
  if (action === "set-genre" && genre) {
    state.activeGenre = genre;
    addSearchHistory(`Жанр: ${genre}`, movieCatalog.filter((m) => m.genres.includes(genre)).length);
    saveState();
    renderRoute();
    return;
  }
  if (action === "clear-genre") {
    state.activeGenre = "";
    saveState();
    renderRoute();
    return;
  }
  if (action === "select-actor" && id) {
    state.selectedActorId = id;
    saveState();
    renderRoute();
    return;
  }
  if (action === "clear-selected-actor") {
    state.selectedActorId = null;
    saveState();
    renderRoute();
    return;
  }
  if (action === "set-review-tab" && tab) {
    state.reviewTab = tab;
    saveState();
    renderRoute();
    return;
  }
  if (action === "like-review" && id) {
    const review = reviewStore.reviews.find((item) => item.id === id);
    if (review) review.likes += 1;
    notify("Ваш лайк враховано.");
    renderRoute();
    return;
  }
  if (action === "watch-trailer") {
    notify("Запуск трейлера...");
    return;
  }
  if (action === "new-chat") {
    const newChat = {
      id: Date.now() + Math.floor(Math.random() * 100),
      title: "Новий чат",
      messages: [{ role: "assistant", text: "Вітаю! Чим допомогти з підбором фільмів?", time: new Date().toISOString() }],
      updatedAt: new Date().toISOString()
    };
    state.chatSessions.unshift(newChat);
    state.activeChatId = newChat.id;
    saveState();
    navigate("/chat");
    return;
  }
  if (action === "continue-chat" && id) {
    state.activeChatId = id;
    saveState();
    navigate("/chat");
    return;
  }
  if (action === "delete-chat" && id) {
    state.chatSessions = state.chatSessions.filter((chat) => chat.id !== id);
    if (!state.chatSessions.length) {
      handleAction({ dataset: { action: "new-chat" } });
      return;
    }
    if (state.activeChatId === id) state.activeChatId = state.chatSessions[0].id;
    saveState();
    notify("Чат видалено.");
    renderRoute();
    return;
  }
  if (action === "clear-search-history") {
    state.searchHistory = [];
    saveState();
    notify("Історію очищено.");
    renderRoute();
    return;
  }
  if (action === "remove-history-item" && id) {
    state.searchHistory = state.searchHistory.filter((item) => item.id !== id);
    saveState();
    renderRoute();
    return;
  }
  if (action === "repeat-search" && id) {
    const item = state.searchHistory.find((entry) => entry.id === id);
    if (item) {
      const lower = item.query.toLowerCase();
      if (lower.includes("жанр:")) {
        const value = item.query.split(":")[1]?.trim();
        if (value) state.activeGenre = value;
        navigate("/chat/genres");
      } else {
        notify(`Пошук повторено: ${item.query}`);
      }
    }
    saveState();
    return;
  }
  if (action === "reset-settings") {
    state.user.language = "Українська";
    saveState();
    notify("Налаштування мови скинуто.");
    renderRoute();
  }
}

function mountInteractions(path) {
  const app = document.getElementById("app");
  app.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    handleAction(target);
  });

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(loginForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      if (!name || !email) return;
      state.user = { ...state.user, isAuth: true, name, email };
      saveState();
      notify("Профіль оновлено.");
      navigate("/profile");
    });
  }

  const settingsForm = document.getElementById("settings-form");
  if (settingsForm) {
    settingsForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(settingsForm);
      state.user.name = String(formData.get("name") || "").trim() || state.user.name;
      state.user.email = String(formData.get("email") || "").trim() || state.user.email;
      state.user.language = String(formData.get("language") || state.user.language);
      state.user.isAuth = true;
      saveState();
      notify("Зміни збережено.");
      renderRoute();
    });
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(contactForm);
      const ticket = {
        id: Date.now().toString().slice(-6),
        name: String(formData.get("name") || ""),
        email: String(formData.get("email") || ""),
        category: String(formData.get("category") || "Технічна підтримка"),
        message: String(formData.get("message") || ""),
        time: new Date().toISOString()
      };
      state.supportTickets.unshift(ticket);
      saveState();
      notify(`Запит #${ticket.id} успішно створено.`);
      renderRoute();
    });
  }

  const actorSearch = document.getElementById("actor-search");
  if (actorSearch) {
    actorSearch.addEventListener("input", (event) => {
      state.actorSearch = event.target.value;
      saveState();
      renderRoute();
    });
  }

  if (path === "/chat") {
    const chatForm = document.getElementById("chat-form");
    chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(chatForm);
      const text = String(formData.get("query") || "").trim();
      if (!text) return;
      const active = getActiveChat();
      active.messages.push({ role: "user", text, time: new Date().toISOString() });
      active.messages.push({ role: "assistant", text: aiReply(text), time: new Date().toISOString() });
      active.updatedAt = new Date().toISOString();
      if (active.title === "Новий чат") active.title = text.slice(0, 42);
      addSearchHistory(text, Math.max(1, Math.floor(Math.random() * 12)));
      saveState();
      renderRoute();
    });
  }
}

function renderRoute() {
  const path = getPath();
  const pages = getPages();
  const page = pages[path] || pages["/"];
  document.getElementById("page-header").innerHTML = `<h2>${page.title}</h2><p>${page.subtitle}</p>`;
  document.getElementById("app").innerHTML = page.render();
  mountInteractions(path);

  document.querySelectorAll(".route-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === path);
  });
}

renderTopNav();
renderSideMap();
window.addEventListener("hashchange", renderRoute);
renderRoute();
