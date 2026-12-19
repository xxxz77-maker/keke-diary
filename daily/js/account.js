(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const ui = () => KD.ui;
  const esc = (v) => KD.domain.escapeHTML(v);
  const PHONE_RE = /^1[3-9]\d{9}$/;

  function auth() {
    return KD.auth;
  }

  function state() {
    return (auth() && auth().state) || { status: 'anonymous', user: null };
  }

  function userOf() {
    return state().user;
  }

  function initials(user) {
    const name = String((user && user.nickname) || '壳').trim();
    return name ? name.slice(0, 1) : '壳';
  }

  function avatarMarkup(user, className) {
    if (user && user.avatarUrl) {
      return `<span class="${className}"><img src="${esc(user.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer"></span>`;
    }
    return `<span class="${className}">${esc(initials(user))}</span>`;
  }

  function shortDate(value) {
    const text = String(value || '');
    return text ? text.slice(0, 10) : '—';
  }

  function formatSyncTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '刚刚';
    const pad = (value) => String(value).padStart(2, '0');
    return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function syncInfo() {
    const authState = KD.auth && KD.auth.state ? KD.auth.state : { status: 'anonymous' };
    if (!KD.sync) return { text: '同步模块未加载', canSync: false, busy: false };
    const s = KD.sync.status();
    if (authState.status === 'offline') return { text: '当前离线，联网后会自动重试同步', canSync: false, busy: false };
    if (!s.available) return { text: '登录后可按账号同步日记与计划', canSync: false, busy: false };
    if (s.syncing) return { text: '正在与云端合并数据…', canSync: true, busy: true };
    if (s.lastError) return { text: `同步失败：${s.lastError}`, canSync: true, busy: false, error: true };
    if (s.dirty) return { text: '有本机改动等待同步', canSync: true, busy: false };
    if (s.lastSyncedAt) return { text: `已同步 · ${formatSyncTime(s.lastSyncedAt)}`, canSync: true, busy: false };
    return { text: '尚未完成首次同步', canSync: true, busy: false };
  }

  function syncRowHtml() {
    const info = syncInfo();
    return `<div class="setting-row"><div><strong>数据同步</strong><p>${esc(info.text)}</p></div>${info.canSync ? `<button type="button" class="btn btn-soft btn-small" data-auth-action="sync-now" ${info.busy ? 'disabled' : ''}>${info.busy ? '同步中…' : '立即同步'}</button>` : ''}</div>`;
  }

  function chipInner() {
    const s = state();
    if (s.status === 'authenticated' && s.user) {
      return `${avatarMarkup(s.user, 'account-chip__avatar')}<span class="account-chip__name">${esc(ui().clampText(s.user.nickname || '已登录', 7))}</span>`;
    }
    if (s.status === 'loading') {
      return `${ui().icon('user')}<span class="account-chip__name">…</span>`;
    }
    if (s.status === 'offline') {
      return `${ui().icon('user')}<span class="account-chip__name">离线</span>`;
    }
    return `${ui().icon('user')}<span class="account-chip__name">登录</span>`;
  }

  function refreshChips() {
    const s = state();
    document.querySelectorAll('[data-account-chip]').forEach((el) => {
      el.innerHTML = chipInner();
      el.classList.toggle('is-authed', s.status === 'authenticated');
      el.classList.toggle('is-offline', s.status === 'offline');
      el.setAttribute('aria-label', s.status === 'authenticated' && s.user ? `账号：${s.user.nickname || '壳壳用户'}` : '账号与登录');
    });
  }

  function profileBlock(user) {
    return `<div class="account-profile">
      ${avatarMarkup(user, 'account-avatar')}
      <div><strong>${esc(user.nickname || '壳壳用户')}</strong><p>${esc(user.phoneMasked || '')}</p></div>
      <span class="pill pill-teal">已登录</span>
    </div>
    <div class="account-meta">
      <span>账号 ID</span><code>${esc(user.id || '')}</code>
      <span>注册时间</span><span>${esc(shortDate(user.createdAt))}</span>
    </div>`;
  }

  function accountContent() {
    const s = state();
    const user = userOf();
    if (s.status === 'loading' || (s.status === 'authenticated' && !user)) {
      return `<div class="account-sheet">
        <div class="account-empty"><div class="account-empty__icon">${ui().icon('user')}</div><h3>正在恢复登录状态</h3><p>壳壳正在确认你的登录状态，请稍等片刻。</p></div>
      </div>`;
    }
    if (s.status === 'anonymous' || !user) {
      return `<div class="account-sheet">
        <div class="account-empty">
          <div class="account-empty__icon">${ui().icon('user')}</div>
          <h3>登录后，壳壳能认出你</h3>
          <p>使用手机号和短信验证码登录或注册。登录后可按账号合并同步日记与计划；未登录时数据只保存在本机。</p>
        </div>
        <div class="account-actions">
          <button type="button" class="btn btn-primary" data-auth-action="login">手机号登录 / 注册</button>
          <button type="button" class="btn btn-ghost" data-auth-action="close">暂不登录</button>
        </div>
        ${syncRowHtml()}
        <p class="auth-note">验证码 5 分钟内有效；登录状态保存在本机浏览器中。</p>
      </div>`;
    }
    const offline = s.status === 'offline';
    return `<div class="account-sheet">
      ${profileBlock(user)}
      ${syncRowHtml()}
      ${offline ? `<div class="helper-banner warm">${ui().icon('lock')}<span>当前离线，无法连接账号服务。登录状态已保留，联网后会自动重试。</span></div>` : ''}
      <div class="helper-banner warm">${ui().icon('heart')}<span>日记与计划会按账号在本机与云端之间合并同步；体型照片受「体型照片云同步」开关控制，关闭时照片只留在本机。</span></div>
      <div class="account-actions">
        <button type="button" class="btn btn-soft btn-small" data-auth-action="edit-profile">编辑资料</button>
        ${offline ? `<button type="button" class="btn btn-soft btn-small" data-auth-action="retry">重试连接</button>` : ''}
        <button type="button" class="btn btn-soft btn-small" data-auth-action="logout">退出登录</button>
        <button type="button" class="btn btn-danger-soft btn-small" data-auth-action="logout-all">退出所有设备</button>
      </div>
    </div>`;
  }

  function settingsSectionContent() {
    const s = state();
    const user = userOf();
    if (s.status === 'loading' || (s.status === 'authenticated' && !user)) {
      return `<div class="settings-section-title">${ui().icon('user')}账号与登录</div>
        <div class="setting-row"><div><strong>正在恢复登录状态</strong><p>稍等片刻，壳壳正在确认你的账号。</p></div><span class="pill pill-outline">连接中</span></div>`;
    }
    if (s.status === 'authenticated' && user) {
      return `<div class="settings-section-title">${ui().icon('user')}账号与登录</div>
        <div class="setting-row static"><div><strong>${esc(user.nickname || '壳壳用户')}</strong><p>${esc(user.phoneMasked || '')} · 注册于 ${esc(shortDate(user.createdAt))}</p></div><span class="pill pill-teal">已登录</span></div>
        ${syncRowHtml()}
        <div class="setting-row"><div><strong>账号资料</strong><p>昵称与头像可随时修改；手机号只以脱敏形式展示。</p></div><button type="button" class="btn btn-soft btn-small" data-auth-action="edit-profile">编辑</button></div>
        <div class="settings-data-actions"><button type="button" class="btn btn-soft btn-small" data-auth-action="logout">退出登录</button><button type="button" class="btn btn-danger-soft btn-small" data-auth-action="logout-all">退出所有设备</button></div>
        <p class="auth-note">已登录时日记与计划会在多端合并同步；未登录时只保存在本机。</p>`;
    }
    if (s.status === 'offline') {
      return `<div class="settings-section-title">${ui().icon('user')}账号与登录</div>
        <div class="setting-row static"><div><strong>${esc((user && user.nickname) || '离线')}</strong><p>当前离线，登录状态已保留；联网后会自动重试。</p></div><span class="pill pill-yellow">离线</span></div>
        ${syncRowHtml()}
        <div class="settings-data-actions"><button type="button" class="btn btn-soft btn-small" data-auth-action="retry">重试连接</button><button type="button" class="btn btn-soft btn-small" data-auth-action="logout">退出登录</button></div>`;
    }
    return `<div class="settings-section-title">${ui().icon('user')}账号与登录</div>
      <div class="setting-row"><div><strong>尚未登录</strong><p>登录后可用同一账号在手机、PC 与 PWA 间同步日记与计划；未登录时数据只保存在本机。</p></div><span class="pill pill-outline">游客</span></div>
      ${syncRowHtml()}
      <div class="settings-data-actions"><button type="button" class="btn btn-primary btn-small" data-auth-action="login" data-return-to="settings">手机号登录 / 注册</button></div>`;
  }

  function paintAccountSections() {
    document.querySelectorAll('[data-account-section]').forEach((el) => {
      el.innerHTML = settingsSectionContent();
    });
  }

  function paintAccountModal() {
    document.querySelectorAll('[data-account-modal]').forEach((el) => {
      el.innerHTML = accountContent();
    });
  }

  function refreshUi() {
    refreshChips();
    paintAccountSections();
    paintAccountModal();
  }

  function openAccount() {
    ui().openModal({
      title: '账号',
      eyebrow: '登录 · 多端识别',
      className: 'modal-sheet modal-account',
      content: '<div data-account-modal></div>',
      onMount: () => paintAccountModal()
    });
  }

  function showFormError(form, message) {
    const el = form.querySelector('[data-auth-error]');
    if (el) el.textContent = message || '';
  }

  function errorMessage(error) {
    if (!error) return '操作没有成功，请稍后再试';
    if (error.code === 40007) return '需要完成安全验证，但当前还没有接入验证码组件，请稍后再试';
    if (error.code === 'NETWORK') return '网络连接不上，请确认后端服务已启动';
    return error.message || '操作没有成功，请稍后再试';
  }

  function openLogin(opts = {}) {
    const returnTo = opts.returnTo === 'settings' ? 'settings' : 'account';
    let timer = null;
    let remaining = 0;
    let sending = false;
    let submitting = false;

    const content = `<form class="auth-form" data-login-form novalidate>
      <div class="auth-field">
        <label for="login-phone">手机号</label>
        <input id="login-phone" class="input" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="11" placeholder="请输入 11 位手机号">
      </div>
      <div class="auth-field">
        <label for="login-code">验证码</label>
        <div class="auth-code-row">
          <input id="login-code" class="input" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 位验证码">
          <button type="button" class="btn btn-soft btn-small auth-send-btn" data-send-code>获取验证码</button>
        </div>
        <p class="auth-hint" data-code-hint>验证码 5 分钟内有效，请勿转发给他人。</p>
      </div>
      <p class="auth-error" data-auth-error role="alert"></p>
      <button type="submit" class="btn btn-primary auth-submit" data-login-submit>登录 / 注册</button>
      <button type="button" class="btn btn-ghost btn-small" data-auth-action="close">暂不登录，继续使用本机记录</button>
      <p class="auth-note">未注册的手机号会自动注册；登录后日记与计划会按账号同步，体型照片受同步开关控制。</p>
    </form>`;

    ui().openModal({
      title: '手机号登录 / 注册',
      eyebrow: '验证码登录 · 自动注册',
      className: 'modal-sheet modal-login',
      content,
      onClose: () => {
        if (timer) clearInterval(timer);
        timer = null;
      },
      onMount: (panel) => {
        const form = panel.querySelector('[data-login-form]');
        const phoneInput = form.querySelector('[name="phone"]');
        const codeInput = form.querySelector('[name="code"]');
        const sendBtn = form.querySelector('[data-send-code]');
        const submitBtn = form.querySelector('[data-login-submit]');
        const hint = form.querySelector('[data-code-hint]');

        const updateButtons = () => {
          sendBtn.disabled = sending || remaining > 0;
          sendBtn.textContent = remaining > 0 ? `${remaining}s 后重发` : '获取验证码';
          submitBtn.disabled = submitting;
        };

        const startCountdown = (seconds) => {
          remaining = Math.max(1, Number(seconds) || 60);
          updateButtons();
          if (timer) clearInterval(timer);
          timer = setInterval(() => {
            remaining -= 1;
            if (remaining <= 0) {
              remaining = 0;
              clearInterval(timer);
              timer = null;
            }
            updateButtons();
          }, 1000);
        };

        form.addEventListener('input', () => {
          showFormError(form, '');
        });

        sendBtn.addEventListener('click', async () => {
          const phone = phoneInput.value.trim();
          showFormError(form, '');
          if (!PHONE_RE.test(phone)) {
            showFormError(form, '请输入正确的 11 位手机号');
            phoneInput.focus();
            return;
          }
          if (sending || remaining > 0) return;
          sending = true;
          updateButtons();
          try {
            const data = await auth().sendCode(phone);
            startCountdown(60);
            if (data && data.devCode) {
              codeInput.value = data.devCode;
              hint.textContent = `本地演示模式：验证码 ${data.devCode} 已填入，5 分钟内有效。`;
            } else {
              hint.textContent = `验证码已发送至 ${data.maskedPhone || phone}，5 分钟内有效。`;
            }
          } catch (error) {
            if (error && error.code === 40004) startCountdown(60);
            showFormError(form, errorMessage(error));
          } finally {
            sending = false;
            updateButtons();
          }
        });

        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          const phone = phoneInput.value.trim();
          const code = codeInput.value.trim();
          showFormError(form, '');
          if (!PHONE_RE.test(phone)) {
            showFormError(form, '请输入正确的 11 位手机号');
            phoneInput.focus();
            return;
          }
          if (!/^\d{6}$/.test(code)) {
            showFormError(form, '请输入 6 位验证码');
            codeInput.focus();
            return;
          }
          if (submitting) return;
          submitting = true;
          updateButtons();
          try {
            const data = await auth().login(phone, code);
            ui().closeModal(true);
            ui().toast(data && data.isNewUser ? '注册成功，欢迎加入壳壳日记' : '登录成功，欢迎回来', { duration: 3600 });
            if (returnTo === 'settings') KD.app.openSettings();
            else openAccount();
          } catch (error) {
            showFormError(form, errorMessage(error));
          } finally {
            submitting = false;
            updateButtons();
          }
        });

        updateButtons();
        requestAnimationFrame(() => phoneInput.focus());
      }
    });
  }

  function openEditProfile() {
    const user = state().user;
    if (state().status !== 'authenticated' || !user) {
      ui().toast('请先登录后再编辑资料');
      return;
    }
    const wasSettings = !!document.querySelector('.modal-settings');
    const returnTo = wasSettings ? 'settings' : 'account';

    const content = `<form class="auth-form" data-profile-form novalidate>
      <div class="auth-field">
        <label for="profile-nickname">昵称</label>
        <input id="profile-nickname" class="input" name="nickname" type="text" maxlength="32" value="${esc(user.nickname || '')}" placeholder="1 到 32 个字符">
      </div>
      <div class="auth-field">
        <label for="profile-avatar">头像地址（可选）</label>
        <input id="profile-avatar" class="input" name="avatarUrl" type="url" maxlength="512" value="${esc(user.avatarUrl || '')}" placeholder="https://...">
        <p class="auth-hint">填写 http(s) 图片链接；留空则使用默认头像。</p>
      </div>
      <p class="auth-error" data-auth-error role="alert"></p>
      <div class="account-actions">
        <button type="button" class="btn btn-ghost btn-small" data-auth-action="close">取消</button>
        <button type="submit" class="btn btn-primary btn-small" data-profile-submit>保存</button>
      </div>
    </form>`;

    ui().openModal({
      title: '编辑资料',
      eyebrow: '账号资料',
      className: 'modal-sheet modal-account',
      content,
      onMount: (panel) => {
        const form = panel.querySelector('[data-profile-form]');
        const nicknameInput = form.querySelector('[name="nickname"]');
        const avatarInput = form.querySelector('[name="avatarUrl"]');
        const submitBtn = form.querySelector('[data-profile-submit]');
        let saving = false;

        form.addEventListener('input', () => showFormError(form, ''));
        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          if (saving) return;
          const nickname = nicknameInput.value.trim();
          const avatarUrl = avatarInput.value.trim();
          showFormError(form, '');
          if (!nickname || nickname.length > 32) {
            showFormError(form, '昵称长度需在 1 到 32 个字符之间');
            nicknameInput.focus();
            return;
          }
          if (avatarUrl && !/^https?:\/\/\S+$/i.test(avatarUrl)) {
            showFormError(form, '头像地址需以 http:// 或 https:// 开头');
            avatarInput.focus();
            return;
          }
          saving = true;
          submitBtn.disabled = true;
          try {
            await auth().updateProfile({ nickname, avatarUrl: avatarUrl || null });
            ui().closeModal(true);
            ui().toast('资料已保存');
            if (returnTo === 'settings') KD.app.openSettings();
            else openAccount();
          } catch (error) {
            showFormError(form, errorMessage(error));
          } finally {
            saving = false;
            submitBtn.disabled = false;
          }
        });
        requestAnimationFrame(() => nicknameInput.focus());
      }
    });
  }

  async function confirmLogout(allDevices) {
    const wasSettings = !!document.querySelector('.modal-settings');
    const wasAccount = !!document.querySelector('[data-account-modal]');
    const returnTo = wasSettings ? 'settings' : (wasAccount ? 'account' : null);
    const ok = await ui().confirm({
      title: allDevices ? '退出所有设备' : '退出登录',
      message: allDevices ? '所有设备上的账号登录都会失效，需要重新获取验证码登录。' : '退出后需要重新登录才能使用账号相关能力。',
      detail: '日记、照片、计划与体重记录不会被删除，仍保存在本机。',
      confirmText: allDevices ? '退出所有设备' : '退出登录',
      cancelText: '先不退',
      danger: true
    });
    if (!ok) {
      if (returnTo === 'settings') KD.app.openSettings();
      else if (returnTo === 'account') openAccount();
      return;
    }
    const result = await auth().logout(allDevices);
    ui().toast(
      result.remote
        ? (allDevices ? '已退出所有设备' : '已退出登录')
        : '已清除本机登录态；网络异常时服务端会话可能仍有效',
      { duration: 4200 }
    );
    if (returnTo === 'settings') KD.app.openSettings();
    else if (returnTo === 'account') openAccount();
  }

  function onClick(event) {
    const target = event.target && event.target.closest ? event.target.closest('[data-auth-action]') : null;
    if (!target) return;
    const action = target.dataset.authAction;
    if (action === 'open-account') {
      event.preventDefault();
      openAccount();
    } else if (action === 'login') {
      event.preventDefault();
      openLogin({ returnTo: target.dataset.returnTo || 'account' });
    } else if (action === 'edit-profile') {
      event.preventDefault();
      openEditProfile();
    } else if (action === 'logout') {
      event.preventDefault();
      confirmLogout(false);
    } else if (action === 'logout-all') {
      event.preventDefault();
      confirmLogout(true);
    } else if (action === 'retry') {
      event.preventDefault();
      ui().toast('正在重新连接账号服务…');
      auth().retry();
    } else if (action === 'sync-now') {
      event.preventDefault();
      if (!KD.sync) return;
      target.disabled = true;
      ui().toast('正在同步日记数据…');
      KD.sync.syncNow().then((result) => {
        if (!result) return;
        if (result.ok) {
          if (!result.alreadySyncing) ui().toast('同步完成');
        } else if (result.error) {
          ui().toast(result.error, { duration: 4200, tone: 'warm' });
        }
      });
    } else if (action === 'close') {
      event.preventDefault();
      ui().closeModal(true);
    }
  }

  function init() {
    document.addEventListener('click', onClick);
    window.addEventListener('keke-auth-change', refreshUi);
    window.addEventListener('keke-sync-change', refreshUi);
    refreshUi();
  }

  KD.account = {
    init,
    chipInner,
    settingsSectionContent,
    openAccount,
    openLogin,
    openEditProfile,
    refreshUi
  };
})();
