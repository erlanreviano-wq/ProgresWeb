/* WebTubes front-end app
 * - Data disimpan di localStorage
 * - Users key:   wt_users
 * - Recipes key: wt_recipes
 * - Session key: wt_session
 * - Fav key:     wt_fav_<userId>
 */

const $  = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

/* ========= DATA LAYER ========= */
const DB = {
  usersKey:   'wt_users',
  recipesKey: 'wt_recipes',
  sessionKey: 'wt_session',

  init() {
    /* --- Seed users --- */
    if (!localStorage.getItem(this.usersKey)) {
      const seedUsers = [
        { id: 1, username: 'jeno',  name: 'jeno',  password: '130800', is_admin: 0 },
        { id: 2, username: 'jaemin', name: 'jaemin', password: '130800',  is_admin: 1 }
      ];
      localStorage.setItem(this.usersKey, JSON.stringify(seedUsers));
    }

    /* --- Seed 50 recipes dengan foto menarik --- */
    let existing = [];
    try {
      existing = JSON.parse(localStorage.getItem(this.recipesKey) || '[]');
    } catch (e) {
      existing = [];
    }

    if (!existing.length || existing.length < 50) {
      const imgs = [
        "https://images.unsplash.com/photo-1546069901-eacef0df6022?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1523986371872-9d3ba2e2f642?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1505250469679-203ad9ced0cb?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1506086679524-493c64fdfaa6?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop"
      ];

      const titles = [
        "Sarapan Sehat",
        "Makan Siang Sehat",
        "Snack Sehat",
        "Salad Pelangi",
        "Green Smoothie",
        "Protein Bowl",
        "Quinoa Bowl",
        "Veggie Wrap",
        "Overnight Oats",
        "Fresh Fruit Bowl"
      ];

      const data = [];
      for (let i = 1; i <= 50; i++) {
        const tIndex  = (i - 1) % titles.length;
        const imgIdx  = (i - 1) % imgs.length;

        data.push({
          id: i,
          user_id: (i % 2) + 1, // Jeno / Admin bergantian
          title: `${titles[tIndex]} ${i}`,
          description: `Ini adalah resep sehat nomor ${i}. Resep sederhana, bergizi, dan cocok untuk diet seimbang.`,
          ingredients: `Bahan utama resep ${i}:\n- Sayur segar\n- Sumber protein\n- Karbohidrat kompleks\n- Minyak sehat`,
          steps: `1. Siapkan semua bahan.\n2. Ikuti instruksi memasak sesuai selera.\n3. Sajikan selagi hangat untuk hasil maksimal.`,
          image: imgs[imgIdx] + `&v=${i}`, // tambahkan query supaya cache beda
          created_at: new Date(Date.now() - i * 3600_000).toISOString(),
          fav_count: Math.floor(Math.random() * 150)
        });
      }

      localStorage.setItem(this.recipesKey, JSON.stringify(data));
    }

    /* --- Session default --- */
    if (!localStorage.getItem(this.sessionKey)) {
      localStorage.setItem(this.sessionKey, JSON.stringify({ userId: null }));
    }
  },

  getUsers()    { return JSON.parse(localStorage.getItem(this.usersKey)   || '[]'); },
  saveUsers(v)  { localStorage.setItem(this.usersKey, JSON.stringify(v)); },

  getRecipes()  { return JSON.parse(localStorage.getItem(this.recipesKey) || '[]'); },
  saveRecipes(v){ localStorage.setItem(this.recipesKey, JSON.stringify(v)); },

  getSession()  { return JSON.parse(localStorage.getItem(this.sessionKey) || '{}'); },
  saveSession(v){ localStorage.setItem(this.sessionKey, JSON.stringify(v)); },

  nextId(list)  { return list.length ? Math.max(...list.map(i => i.id)) + 1 : 1; }
};

/* ========= AUTH ========= */
const Auth = {
  login({ username, password }) {
    const users = DB.getUsers();
    const u = users.find(x => x.username === username);
    if (!u) throw new Error("Username tidak ditemukan.");
    if (u.password !== password) throw new Error("Password salah.");
    DB.saveSession({ userId: u.id });
    return u;
  },

  register({ username, name, password }) {
    const users = DB.getUsers();
    if (users.some(u => u.username === username))
      throw new Error("Username sudah digunakan.");

    const id = DB.nextId(users);
    const u = { id, username, name, password, is_admin: 0 };
    users.push(u);
    DB.saveUsers(users);
    DB.saveSession({ userId: id });
    return u;
  },

  logout() {
    DB.saveSession({ userId: null });
  },

  currentUser() {
    const s = DB.getSession();
    return s.userId ? DB.getUsers().find(u => u.id === s.userId) || null : null;
  }
};

/* ========= FAVORITES ========= */
const Favorites = {
  keyFor(userId) { return `wt_fav_${userId}`; },
  list(userId)   { return JSON.parse(localStorage.getItem(this.keyFor(userId)) || '[]'); },

  isFav(userId, recipeId) {
    return this.list(userId).includes(recipeId);
  },

  toggle(userId, recipeId) {
    const arr = this.list(userId);
    const idx = arr.indexOf(recipeId);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(recipeId);
    localStorage.setItem(this.keyFor(userId), JSON.stringify(arr));
    return arr;
  }
};

/* ========= HELPERS ========= */
function escapeHtml(s) {
  if (!s) return '';
  return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
}
function nl2br(s) {
  return String(s || '').replace(/\n/g, '<br>');
}
function timeAgo(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60)   return `${s}s`;
  if (s < 3600) return `${Math.floor(s/60)}m`;
  if (s < 86400)return `${Math.floor(s/3600)}h`;
  return `${Math.floor(s/86400)}d`;
}
function userNameById(id) {
  const u = DB.getUsers().find(x => x.id === id);
  return u ? (u.name || u.username) : 'User';
}
function getQueryParam(name) {
  const p = new URLSearchParams(window.location.search);
  return p.get(name);
}

/* ========= HOME RENDER ========= */
function renderHome() {
  const container = $('#home-recipe-list');
  if (!container) return;

  const list = DB.getRecipes()
    .slice()
    .sort((a,b) => (b.fav_count || 0) - (a.fav_count || 0))
    .slice(0, 6);

  container.innerHTML = '';
  list.forEach(r => {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-4';
    col.innerHTML = `
      <div class="card recipe-card h-100 animate-up">
        <img src="${r.image}" class="card-img-top" alt="${escapeHtml(r.title)}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title mb-1">${escapeHtml(r.title)}</h5>
          <p class="text-muted small mb-2">
            By ${escapeHtml(userNameById(r.user_id))} • ${timeAgo(r.created_at)}
          </p>
          <p class="small truncate-3 mb-3">${escapeHtml(r.description)}</p>
          <div class="mt-auto d-flex justify-content-between align-items-center">
            <a href="recipe_view.html?id=${r.id}" class="btn btn-sm btn-primary">Lihat</a>
            <small class="text-muted">❤️ ${r.fav_count || 0}</small>
          </div>
        </div>
      </div>
    `;
    container.appendChild(col);
  });
}

/* ========= RECIPES PAGE ========= */
const RecipesPage = {
  offset: 0,
  limit: 12,
  listCache: [],

  init() {
    const container = $('#recipes-list');
    if (!container) return;

    this.buildList();

    const form = $('#recipes-search-form');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        this.offset = 0;
        this.buildList();
      });
    }

    const sortSel = $('#recipes-sort');
    if (sortSel) {
      sortSel.addEventListener('change', () => {
        this.offset = 0;
        this.buildList();
      });
    }

    window.addEventListener('scroll', () => {
      if ((window.innerHeight + window.scrollY) >= (document.body.offsetHeight - 120)) {
        this.renderMore();
      }
    });

    this.renderMore(); // initial
  },

  computeFiltered() {
    const q = ($('#recipes-search-input')?.value || '').trim().toLowerCase();
    const sort = $('#recipes-sort')?.value || 'new';

    let list = DB.getRecipes().slice();
    if (q) {
      list = list.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.ingredients || '').toLowerCase().includes(q)
      );
    }

    if (sort === 'popular') {
      list.sort((a,b) => (b.fav_count||0) - (a.fav_count||0));
    } else {
      list.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    }

    this.listCache = list;
  },

  buildList() {
    this.computeFiltered();
    this.offset = 0;
    const container = $('#recipes-list');
    if (container) container.innerHTML = '';
    this.renderMore();
  },

  renderMore() {
    const container = $('#recipes-list');
    if (!container) return;

    const list = this.listCache;
    if (!list.length) {
      container.innerHTML = '<p class="text-muted">Belum ada resep ditemukan.</p>';
      return;
    }

    const slice = list.slice(this.offset, this.offset + this.limit);
    if (!slice.length) return;

    slice.forEach(r => {
      const col = document.createElement('div');
      col.className = 'col-md-4 mb-4';
      col.innerHTML = `
        <div class="card recipe-card h-100 animate-up">
          <img src="${r.image}" class="card-img-top" alt="${escapeHtml(r.title)}">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title mb-1">${escapeHtml(r.title)}</h5>
            <p class="text-muted small mb-2">
              By ${escapeHtml(userNameById(r.user_id))} • ${timeAgo(r.created_at)}
            </p>
            <p class="small truncate-3 mb-3">${escapeHtml(r.description)}</p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <a href="recipe_view.html?id=${r.id}" class="btn btn-sm btn-primary">Lihat</a>
              <small class="text-muted">❤️ ${r.fav_count || 0}</small>
            </div>
          </div>
        </div>
      `;
      container.appendChild(col);
    });

    this.offset += slice.length;
  }
};

/* ========= ADD RECIPE (REQUIRE LOGIN) ========= */
function enforceAddRecipeLogin() {
  if (document.body.dataset.page !== 'add-recipe') return;
  const user = Auth.currentUser();
  if (!user) {
    alert('Anda harus login terlebih dahulu.');
    location.href = 'login.html?return=' + encodeURIComponent('add_recipe.html');
  }
}

function handleAddRecipeForm() {
  const form = $('#add-recipe-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const user = Auth.currentUser();
    if (!user) {
      alert('Silakan login terlebih dahulu.');
      location.href = 'login.html?return=' + encodeURIComponent('add_recipe.html');
      return;
    }

    const title       = form.title.value.trim();
    const category    = form.category.value.trim();
    const image       = form.image.value.trim();
    const description = form.description.value.trim();
    const ingredients = form.ingredients.value.trim();
    const steps       = form.steps.value.trim();

    if (!title || !description || !ingredients || !steps) {
      alert('Lengkapi semua field wajib.');
      return;
    }

    const recipes = DB.getRecipes();
    const id = DB.nextId(recipes);
    const fallbackImgs = [
      "https://images.unsplash.com/photo-1546069901-eacef0df6022?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1523986371872-9d3ba2e2f642?q=80&w=1200&auto=format&fit=crop"
    ];

    const newRecipe = {
      id,
      user_id: user.id,
      title,
      description,
      ingredients,
      steps,
      image: image || fallbackImgs[id % fallbackImgs.length],
      category,
      created_at: new Date().toISOString(),
      fav_count: 0
    };

    recipes.push(newRecipe);
    DB.saveRecipes(recipes);
    alert('Resep berhasil disimpan!');
    location.href = 'recipe_view.html?id=' + id;
  });
}

/* ========= RECIPE DETAIL ========= */
function renderRecipeView() {
  if (document.body.dataset.page !== 'recipe-view') return;

  const container = $('#recipe-container');
  if (!container) return;

  const id = Number(getQueryParam('id'));
  const recipes = DB.getRecipes();
  const r = recipes.find(x => x.id === id);
  if (!r) {
    container.innerHTML = '<div class="alert alert-warning">Resep tidak ditemukan.</div>';
    return;
  }

  $('#recipe-img').src = r.image;
  $('#recipe-title').textContent = r.title;
  $('#recipe-author').textContent = `By ${userNameById(r.user_id)} • ${timeAgo(r.created_at)}`;
  $('#recipe-desc').innerHTML        = nl2br(escapeHtml(r.description));
  $('#recipe-ingredients').innerHTML = nl2br(escapeHtml(r.ingredients));
  $('#recipe-steps').innerHTML       = nl2br(escapeHtml(r.steps));

  const favBtn = $('#recipe-fav');
  if (favBtn) {
    const user = Auth.currentUser();
    if (!user) {
      favBtn.textContent = '❤️ Tambah Favorit (login dulu)';
      favBtn.onclick = () => {
        location.href = 'login.html?return=' + encodeURIComponent(location.pathname + location.search);
      };
    } else {
      const refresh = () => {
        favBtn.textContent = Favorites.isFav(user.id, r.id)
          ? '💔 Hapus dari Favorit'
          : '❤️ Tambah Favorit';
      };
      favBtn.onclick = () => {
        Favorites.toggle(user.id, r.id);
        refresh();
      };
      refresh();
    }
  }
}

/* ========= PROFILE (FAVORITES) ========= */
function renderProfilePage() {
  if (document.body.dataset.page !== 'profile') return;

  const info = $('#profile-info');
  const user = Auth.currentUser();
  if (!user) {
    if (info) info.textContent = 'Anda belum login. Silakan login untuk melihat profil.';
    return;
  }

  if (info) {
    info.textContent = `Login sebagai ${user.name || user.username}.`;
  }

  const favContainer = $('#fav-recipes-list');
  if (!favContainer) return;

  const favIds = Favorites.list(user.id);
  const recipes = DB.getRecipes().filter(r => favIds.includes(r.id));
  favContainer.innerHTML = '';

  if (!recipes.length) {
    favContainer.innerHTML = '<p class="text-muted">Belum ada resep favorit.</p>';
    return;
  }

  recipes.forEach(r => {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-4';
    col.innerHTML = `
      <div class="card h-100 animate-up">
        <img src="${r.image}" class="card-img-top" alt="${escapeHtml(r.title)}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title mb-1">${escapeHtml(r.title)}</h5>
          <p class="text-muted small mb-2">By ${escapeHtml(userNameById(r.user_id))}</p>
          <p class="small truncate-3 mb-3">${escapeHtml(r.description)}</p>
          <a href="recipe_view.html?id=${r.id}" class="btn btn-sm btn-primary mt-auto">Lihat</a>
        </div>
      </div>
    `;
    favContainer.appendChild(col);
  });
}

/* ========= NAVBAR LOGIN / LOGOUT ========= */
function setupNavbarAuth() {
  const user = Auth.currentUser();
  const navUser   = $('#nav-user');
  const navLogin  = $('#nav-login');
  const navLogout = $('#nav-logout');

  if (user) {
    if (navUser) {
      navUser.textContent = user.name || user.username;
      navUser.classList.remove('d-none');
    }
    if (navLogin) navLogin.classList.add('d-none');
    if (navLogout) {
      navLogout.classList.remove('d-none');
      navLogout.onclick = e => {
        e.preventDefault();
        Auth.logout();
        location.href = 'index.html';
      };
    }
  } else {
    if (navUser) navUser.classList.add('d-none');
    if (navLogin) navLogin.classList.remove('d-none');
    if (navLogout) navLogout.classList.add('d-none');
  }
}

/* ========= FORMS: LOGIN & REGISTER ========= */
function setupAuthForms() {
  const loginForm = $('#login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const username = loginForm.username.value.trim();
      const password = loginForm.password.value;
      try {
        Auth.login({ username, password });
        const ret = getQueryParam('return');
        location.href = ret || 'index.html';
      } catch (err) {
        alert(err.message);
      }
    });
  }

  const regForm = $('#register-form');
  if (regForm) {
    regForm.addEventListener('submit', e => {
      e.preventDefault();
      const username = regForm.username.value.trim();
      const name     = regForm.name.value.trim();
      const password = regForm.password.value;
      try {
        Auth.register({ username, name, password });
        location.href = 'index.html';
      } catch (err) {
        alert(err.message);
      }
    });
  }
}

/* ========= SCROLL ANIMATION ========= */
function setupScrollAnimations() {
  const handler = () => {
    $$('.animate-up').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 80) {
        el.classList.add('in-view');
      }
    });
  };
  handler();
  window.addEventListener('scroll', handler);
}

/* ========= DOM READY ========= */
document.addEventListener('DOMContentLoaded', () => {
  DB.init();

  setupNavbarAuth();
  setupAuthForms();
  renderHome();
  RecipesPage.init();
  enforceAddRecipeLogin();
  handleAddRecipeForm();
  renderRecipeView();
  renderProfilePage();
  setupScrollAnimations();
});
