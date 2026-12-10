(function () {
  'use strict';

  var KM = window.KM = window.KM || {};

  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyDJToeTzer_DQ45RtuDIsgvkLy8GIKH6KQ",
    authDomain: "km-reader-studio.firebaseapp.com",
    projectId: "km-reader-studio",
    storageBucket: "km-reader-studio.firebasestorage.app",
    messagingSenderId: "455591496050",
    appId: "1:455591496050:web:c90c1c81a00ca6b83d35eb"
  };

  var STORAGE_KEY = 'km_auth_user_v1';
  var pendingAuthCallback = null;

  function loadStoredUser() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var u = JSON.parse(raw);
      return (u && u.uid && u.email) ? u : null;
    } catch (e) {
      return null;
    }
  }

  function saveStoredUser(userObj) {
    KM.state = KM.state || {};
    KM.state.authUser = userObj || null;
    try {
      if (userObj) localStorage.setItem(STORAGE_KEY, JSON.stringify(userObj));
      else localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    updateAuthUi();
  }

  function getPlatformLabel() {
    return window.location.protocol === 'file:' ? 'desktop' : 'web';
  }

  function friendlyFirebaseError(code) {
    var map = {
      EMAIL_EXISTS: 'An account with this email already exists. Please switch to Sign In.',
      INVALID_EMAIL: 'Please enter a valid email address.',
      WEAK_PASSWORD: 'Password must be at least 6 characters.',
      EMAIL_NOT_FOUND: 'No account found with this email. Please create a free account.',
      INVALID_PASSWORD: 'Incorrect password. Try again or click Forgot Password.',
      INVALID_LOGIN_CREDENTIALS: 'Incorrect email or password. Try again or click Forgot Password.',
      USER_DISABLED: 'This account has been disabled.',
      TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many attempts. Please wait a minute and try again.'
    };
    var clean = String(code || '').split(' ')[0].replace(/^WEAK_PASSWORD.*/, 'WEAK_PASSWORD');
    return map[clean] || ('Authentication error: ' + (code || 'Please check your internet connection.'));
  }

  async function saveUserProfileToFirestore(uid, idToken, profile) {
    var url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(FIREBASE_CONFIG.projectId) +
      '/databases/(default)/documents/users/' + encodeURIComponent(uid);
    var fields = {
      fullName: { stringValue: String(profile.fullName || '') },
      email: { stringValue: String(profile.email || '') },
      institution: { stringValue: String(profile.institution || '') },
      role: { stringValue: String(profile.role || '') },
      platform: { stringValue: getPlatformLabel() },
      appVersion: { stringValue: window.KM_APP_VERSION || '37.20' },
      lastLoginAt: { stringValue: new Date().toISOString() }
    };
    if (profile.registeredAt) {
      fields.registeredAt = { stringValue: String(profile.registeredAt) };
    }
    var res = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + idToken
      },
      body: JSON.stringify({ fields: fields })
    });
    return res.ok;
  }

  async function fetchUserProfileFromFirestore(uid, idToken) {
    try {
      var url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(FIREBASE_CONFIG.projectId) +
        '/databases/(default)/documents/users/' + encodeURIComponent(uid);
      var res = await fetch(url, {
        method: 'GET',
        headers: { 'Authorization': 'Bearer ' + idToken }
      });
      if (!res.ok) return null;
      var data = await res.json();
      var f = data && data.fields;
      if (!f) return null;
      return {
        fullName: (f.fullName && f.fullName.stringValue) || '',
        institution: (f.institution && f.institution.stringValue) || '',
        role: (f.role && f.role.stringValue) || '',
        registeredAt: (f.registeredAt && f.registeredAt.stringValue) || ''
      };
    } catch (e) {
      return null;
    }
  }

  async function firebaseSignUp(email, password, fullName, institution, role) {
    var url = 'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + encodeURIComponent(FIREBASE_CONFIG.apiKey);
    var res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password, returnSecureToken: true })
    });
    var data = await res.json();
    if (!res.ok) {
      throw new Error(friendlyFirebaseError(data && data.error && data.error.message));
    }
    var nowIso = new Date().toISOString();
    var userObj = {
      uid: data.localId,
      email: data.email,
      fullName: fullName,
      institution: institution,
      role: role,
      registeredAt: nowIso,
      platform: getPlatformLabel()
    };
    try {
      await saveUserProfileToFirestore(data.localId, data.idToken, userObj);
    } catch (e) {}
    saveStoredUser(userObj);
    return userObj;
  }

  async function firebaseSignIn(email, password) {
    var url = 'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + encodeURIComponent(FIREBASE_CONFIG.apiKey);
    var res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password, returnSecureToken: true })
    });
    var data = await res.json();
    if (!res.ok) {
      throw new Error(friendlyFirebaseError(data && data.error && data.error.message));
    }
    var existing = await fetchUserProfileFromFirestore(data.localId, data.idToken);
    var userObj = {
      uid: data.localId,
      email: data.email,
      fullName: (existing && existing.fullName) || data.email.split('@')[0],
      institution: (existing && existing.institution) || '',
      role: (existing && existing.role) || '',
      registeredAt: (existing && existing.registeredAt) || new Date().toISOString(),
      platform: getPlatformLabel()
    };
    try {
      await saveUserProfileToFirestore(data.localId, data.idToken, userObj);
    } catch (e) {}
    saveStoredUser(userObj);
    return userObj;
  }

  async function firebaseResetPassword(email) {
    var url = 'https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=' + encodeURIComponent(FIREBASE_CONFIG.apiKey);
    var res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestType: 'PASSWORD_RESET', email: email })
    });
    var data = await res.json();
    if (!res.ok) {
      throw new Error(friendlyFirebaseError(data && data.error && data.error.message));
    }
    return true;
  }

  function setAuthStatus(msg, tone) {
    var box = KM.$('authStatusBox');
    if (!box) return;
    if (!msg) {
      box.classList.add('hidden');
      box.textContent = '';
      return;
    }
    box.className = 'p-2.5 rounded-xl text-xs border ' + (
      tone === 'error' ? 'bg-rose-500/15 border-rose-500/40 text-rose-300' :
      tone === 'success' ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' :
      'bg-indigo-500/15 border-indigo-500/40 text-indigo-200'
    );
    box.textContent = msg;
    box.classList.remove('hidden');
  }

  function switchAuthTab(mode) {
    var regTab = KM.$('authTabRegisterBtn');
    var logTab = KM.$('authTabLoginBtn');
    var regFields = KM.$('authRegisterFields');
    var submitLbl = KM.$('authSubmitBtnLabel');
    var forgotBtn = KM.$('authForgotPasswordBtn');
    setAuthStatus('', 'info');
    if (mode === 'login') {
      if (regTab) regTab.className = 'flex-1 py-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 font-medium transition cursor-pointer';
      if (logTab) logTab.className = 'flex-1 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold shadow transition cursor-pointer';
      if (regFields) regFields.classList.add('hidden');
      if (submitLbl) submitLbl.textContent = 'Sign In';
      if (forgotBtn) forgotBtn.classList.remove('hidden');
      KM._authMode = 'login';
    } else {
      if (regTab) regTab.className = 'flex-1 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold shadow transition cursor-pointer';
      if (logTab) logTab.className = 'flex-1 py-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 font-medium transition cursor-pointer';
      if (regFields) regFields.classList.remove('hidden');
      if (submitLbl) submitLbl.textContent = 'Create Free Account';
      if (forgotBtn) forgotBtn.classList.add('hidden');
      KM._authMode = 'register';
    }
  }

  function openAuthModal(reasonText, onSuccessCb) {
    pendingAuthCallback = typeof onSuccessCb === 'function' ? onSuccessCb : null;
    var user = KM.getAuthUser();
    var formWrap = KM.$('authFormContainer');
    var profileWrap = KM.$('authProfileContainer');
    var reasonEl = KM.$('authReasonBanner');
    setAuthStatus('', 'info');

    if (user && !onSuccessCb) {
      if (formWrap) formWrap.classList.add('hidden');
      if (profileWrap) profileWrap.classList.remove('hidden');
      var pName = KM.$('authProfileName');
      var pEmail = KM.$('authProfileEmail');
      var pInst = KM.$('authProfileInst');
      if (pName) pName.textContent = user.fullName || user.email;
      if (pEmail) pEmail.textContent = user.email;
      if (pInst) pInst.textContent = [user.role, user.institution].filter(Boolean).join(' · ') || 'Registered Researcher';
    } else {
      if (formWrap) formWrap.classList.remove('hidden');
      if (profileWrap) profileWrap.classList.add('hidden');
      if (reasonEl) {
        if (reasonText) {
          reasonEl.textContent = reasonText;
          reasonEl.classList.remove('hidden');
        } else {
          reasonEl.classList.add('hidden');
        }
      }
      switchAuthTab(KM._authMode || 'register');
    }

    var m = KM.$('authAccountModal');
    if (m) {
      m.classList.remove('hidden');
      m.style.display = 'flex';
    }
  }

  function closeAuthModal() {
    var m = KM.$('authAccountModal');
    if (m) {
      m.classList.add('hidden');
      m.style.display = '';
    }
    pendingAuthCallback = null;
  }

  function updateAuthUi() {
    var user = KM.getAuthUser();
    var btn = KM.$('openAuthModalBtn');
    var lbl = KM.$('authBtnLabel');
    var dot = KM.$('authStatusDot');
    if (lbl) {
      lbl.textContent = user ? (user.fullName ? user.fullName.split(/\s+/)[0] : 'Account') : 'Sign In';
    }
    if (dot) {
      dot.className = 'w-2 h-2 rounded-full shrink-0 ' + (user ? 'bg-emerald-400' : 'bg-indigo-400');
    }
    if (btn) {
      btn.title = user ? ('Signed in as ' + user.email + ' (Click to view profile or sign out)') : 'Sign In / Create Free Account';
    }
  }

  KM.getAuthUser = function () {
    KM.state = KM.state || {};
    if (!KM.state.authUser) {
      KM.state.authUser = loadStoredUser();
    }
    return KM.state.authUser;
  };

  KM.requireAuth = function (actionLabel, callback) {
    if (KM.getAuthUser()) {
      if (typeof callback === 'function') return callback();
      return true;
    }
    openAuthModal(
      'Create a free account (or sign in) to ' + (actionLabel || 'continue') + '. Same login works on both Web and Desktop.',
      callback
    );
    return false;
  };

  KM.openAuthModal = openAuthModal;
  KM.closeAuthModal = closeAuthModal;
  window.openAuthModal = function () { openAuthModal('', null); };

  document.addEventListener('DOMContentLoaded', function () {
    KM.state = KM.state || {};
    KM.state.authUser = loadStoredUser();
    updateAuthUi();

    KM.on('openAuthModalBtn', 'click', function () { openAuthModal('', null); });
    KM.on('closeAuthModalBtn', 'click', closeAuthModal);
    KM.on('authTabRegisterBtn', 'click', function () { switchAuthTab('register'); });
    KM.on('authTabLoginBtn', 'click', function () { switchAuthTab('login'); });

    KM.on('authSignOutBtn', 'click', function () {
      saveStoredUser(null);
      closeAuthModal();
      KM.showToast('Signed out of KM-Reader Studio.', 'info');
    });

    KM.on('authForgotPasswordBtn', 'click', async function () {
      var emailInp = KM.$('authEmailInput');
      var email = emailInp ? emailInp.value.trim() : '';
      if (!email) {
        setAuthStatus('Enter your email address above first, then click Forgot Password.', 'error');
        return;
      }
      try {
        setAuthStatus('Sending password reset email...', 'info');
        await firebaseResetPassword(email);
        setAuthStatus('Password reset email sent to ' + email + '. Check your inbox (and spam folder).', 'success');
      } catch (err) {
        setAuthStatus(err.message, 'error');
      }
    });

    KM.on('authSubmitForm', 'submit', async function (e) {
      e.preventDefault();
      var mode = KM._authMode || 'register';
      var email = (KM.$('authEmailInput') && KM.$('authEmailInput').value.trim()) || '';
      var password = (KM.$('authPasswordInput') && KM.$('authPasswordInput').value) || '';
      var fullName = (KM.$('authFullNameInput') && KM.$('authFullNameInput').value.trim()) || '';
      var institution = (KM.$('authInstitutionInput') && KM.$('authInstitutionInput').value.trim()) || '';
      var role = (KM.$('authRoleSelect') && KM.$('authRoleSelect').value) || 'Postgraduate Student';

      if (!email || !password) {
        setAuthStatus('Please enter both your email and password.', 'error');
        return;
      }
      if (mode === 'register' && (!fullName || !institution)) {
        setAuthStatus('Please enter your full name and institution / university.', 'error');
        return;
      }

      var submitBtn = KM.$('authSubmitBtn');
      if (submitBtn) submitBtn.disabled = true;
      setAuthStatus(mode === 'register' ? 'Creating your free account...' : 'Signing in...', 'info');

      try {
        if (mode === 'register') {
          await firebaseSignUp(email, password, fullName, institution, role);
          KM.showToast('Welcome, ' + fullName + '! Your free account is ready.', 'success');
        } else {
          var u = await firebaseSignIn(email, password);
          KM.showToast('Welcome back, ' + (u.fullName || u.email) + '!', 'success');
        }
        var cb = pendingAuthCallback;
        closeAuthModal();
        if (typeof cb === 'function') cb();
      } catch (err) {
        setAuthStatus(err.message, 'error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  });
})();
