'use strict';
(() => {
  const returnPath = window.adAstraReturnPath(new URLSearchParams(location.search).get('return'));
  const status = document.getElementById('sign-in-status');
  const mount = document.getElementById('sign-in');
  async function init() {
    try {
      const clerk = window.Clerk;
      if (!clerk) throw new Error('clerk_not_loaded');
      await clerk.load({ui: {ClerkUI: window.__internal_ClerkUICtor}});
      if (clerk.session) { location.replace(returnPath); return; }
      clerk.mountSignIn(mount, {fallbackRedirectUrl: returnPath});
      status.textContent = 'Sign in or create an account to continue.';
    } catch (error) {
      status.textContent = 'Sign-in could not load. Please try again shortly.';
      console.error('ad_astra_clerk_load_error', error);
    }
  }
  init();
})();


