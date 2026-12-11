/**
 * Landing header: Sign In vs signed-in user menu (Supabase session).
 * Copy via data-i18n – refreshed on locale change (landing-lang.js).
 */
(function () {
  var root = document.getElementById("landing-auth-root");
  var sessionEmail = null;
  var supabaseClient = null;
  var docListenersBound = false;

  function appPath(path) {
    var base = "";
    if (location.protocol === "file:") base = "http://127.0.0.1:5173";
    var href = base + path;
    if (window.MPV_APPEND_UTM) {
      return window.MPV_APPEND_UTM(href, {
        utm_source: "web",
        utm_medium: "landing_auth",
      });
    }
    return href;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyAuthI18n() {
    if (root && window.MPV_LANDING_APPLY_I18N) {
      window.MPV_LANDING_APPLY_I18N(root);
    }
  }

  function userIconSvg() {
    /* Same circular user glyph as in-app header (src/components/Icons.tsx User), 1.5rem. */
    return (
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:1.5rem;height:1.5rem">' +
      '<path d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"></path></svg>'
    );
  }

  function restoreLangSlot() {
    var langSlot = document.getElementById("landing-lang-root");
    var navActions = document.querySelector(".nav-actions");
    var authRoot = document.getElementById("landing-auth-root");
    if (!langSlot || !navActions || !authRoot) return;
    if (langSlot.parentNode !== navActions) {
      if (authRoot.nextSibling) {
        navActions.insertBefore(langSlot, authRoot.nextSibling);
      } else {
        navActions.appendChild(langSlot);
      }
    }
  }

  function renderSignIn() {
    if (!root) return;
    restoreLangSlot();
    sessionEmail = null;
    root.innerHTML =
      '<a class="btn btn-primary landing-nav-link" href="' +
      appPath("/app/") +
      '" data-i18n="navSignIn"></a>';
    applyAuthI18n();
  }

  function closeMenu(menu, btn) {
    if (!menu || !btn) return;
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  }

  function bindSignedInMenu(wrap, btn, menu, logout) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = menu.hidden;
      document.querySelectorAll(".landing-user-dropdown").forEach(function (m) {
        if (m !== menu) m.hidden = true;
      });
      document.querySelectorAll(".landing-user-menu-btn").forEach(function (b) {
        if (b !== btn) b.setAttribute("aria-expanded", "false");
      });
      menu.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    if (!docListenersBound) {
      docListenersBound = true;
      document.addEventListener("click", function (e) {
        var currentWrap = root && root.querySelector(".landing-user-menu");
        var currentMenu = root && root.querySelector(".landing-user-dropdown");
        var currentBtn = root && root.querySelector(".landing-user-menu-btn");
        if (!currentWrap || !currentMenu || !currentBtn) return;
        if (!currentWrap.contains(e.target)) closeMenu(currentMenu, currentBtn);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        var currentMenu = root && root.querySelector(".landing-user-dropdown");
        var currentBtn = root && root.querySelector(".landing-user-menu-btn");
        closeMenu(currentMenu, currentBtn);
      });
    }

    if (logout) {
      logout.addEventListener("click", function () {
        if (!supabaseClient) return;
        supabaseClient.auth.signOut().finally(function () {
          location.reload();
        });
      });
    }
  }

  function renderSignedIn(email) {
    if (!root) return;
    var nextEmail = email || "";
    // Avoid wiping an open dropdown on token refresh / duplicate events.
    if (
      sessionEmail === nextEmail &&
      root.querySelector(".landing-user-menu")
    ) {
      return;
    }
    sessionEmail = nextEmail;
    var safeEmail = escapeHtml(sessionEmail);
    root.innerHTML =
      '<div class="landing-signed-in-actions">' +
      '<a class="btn btn-primary landing-nav-link" href="' +
      appPath("/app/#") +
      '" data-i18n="navMyVault"></a>' +
      '<div class="landing-signed-in-icons">' +
      '<div class="landing-user-menu">' +
      '<button type="button" class="landing-user-menu-btn landing-lang-btn" aria-haspopup="true" aria-expanded="false" data-i18n-aria="navUserMenu">' +
      userIconSvg() +
      "</button>" +
      '<div class="landing-user-dropdown" role="menu" hidden>' +
      (safeEmail
        ? '<p class="landing-user-dropdown-email" role="presentation">' +
          safeEmail +
          "</p>" +
          '<div class="landing-user-dropdown-divider" role="separator"></div>'
        : "") +
      '<a role="menuitem" class="landing-user-dropdown-item" href="' +
      appPath("/app/#/settings") +
      '" data-i18n="navSettings"></a>' +
      '<button type="button" role="menuitem" class="landing-user-dropdown-item landing-user-dropdown-logout" data-i18n="navLogOut"></button>' +
      "</div></div></div></div>";

    restoreLangSlot();
    applyAuthI18n();

    var wrap = root.querySelector(".landing-user-menu");
    var btn = root.querySelector(".landing-user-menu-btn");
    var menu = root.querySelector(".landing-user-dropdown");
    var logout = root.querySelector(".landing-user-dropdown-logout");
    if (!wrap || !btn || !menu) return;
    bindSignedInMenu(wrap, btn, menu, logout);
  }

  function applySession(session) {
    if (session && session.user) {
      renderSignedIn(session.user.email || session.user.id);
    } else {
      renderSignIn();
    }
  }

  function init() {
    root = document.getElementById("landing-auth-root");
    if (!root) return;

    if (supabaseClient) {
      applyAuthI18n();
      return;
    }

    var cfg = window.__MPV_LANDING_CONFIG__ || {};
    var url = (cfg.url || "").trim().replace(/\/$/, "");
    var anonKey = (cfg.anonKey || "").trim();

    if (!url || !anonKey || !window.supabase) {
      renderSignIn();
      return;
    }

    supabaseClient = window.supabase.createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
    window.__mpvLandingSupabase = supabaseClient;

    supabaseClient.auth.getSession().then(function (res) {
      applySession(res.data && res.data.session);
    });

    supabaseClient.auth.onAuthStateChange(function (_event, session) {
      applySession(session);
    });
  }

  window.MPV_LANDING_AUTH_INIT = init;
  window.MPV_LANDING_AUTH_REFRESH_I18N = function () {
    if (!root) root = document.getElementById("landing-auth-root");
    restoreLangSlot();
    applyAuthI18n();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
