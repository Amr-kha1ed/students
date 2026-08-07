/**
 * Main Application Module
 */
const App = {
  async init() {
    await Storage.initSampleData();
    this.setupSidebar();
    this.setupNavigation();
    this.setupLogoutModal();
    await this.checkAuth();
  },

  // Shared status badge renderer used by dashboard + project details
  applyStatusBadge(badgeEl, labelEl, status) {
    if (!badgeEl || !labelEl) return;
    const resolvedStatus = status || 'Pending Review';
    labelEl.textContent = resolvedStatus;
    badgeEl.classList.remove('badge-warning', 'badge-success', 'badge-danger');
    if (resolvedStatus === 'Approved') {
      badgeEl.classList.add('badge-success');
    } else if (resolvedStatus === 'Rejected') {
      badgeEl.classList.add('badge-danger');
    } else {
      badgeEl.classList.add('badge-warning');
    }
  },

  async checkAuth() {
    const currentUser = await Storage.getCurrentUser();
    const page = window.location.pathname;
    const publicPages = ['login.html', 'register.html'];
    const isPublic = publicPages.some(p => page.includes(p));

    if (!currentUser && !isPublic) {
      window.location.href = 'login.html';
      return;
    }

    if (currentUser && isPublic) {
      window.location.href = 'dashboard.html';
      return;
    }

    if (currentUser) {
      this.populateUserInfo(currentUser);
    }
  },

  populateUserInfo(user) {
    const nameEls = document.querySelectorAll('.user-name');
    const idEls = document.querySelectorAll('.user-faculty-id');
    
    nameEls.forEach(el => el.textContent = user.fullName);
    idEls.forEach(el => el.textContent = user.facultyId);
  },

  setupSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    const hamburger = document.querySelector('.hamburger');

    if (hamburger && sidebar) {
      hamburger.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        if (overlay) overlay.classList.toggle('show');
      });
    }

    if (overlay) {
      overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('show');
      });
    }
  },

  setupNavigation() {
    // Highlight active nav item
    const currentPath = window.location.pathname;
    const navItems = document.querySelectorAll('.nav-item[data-page]');
    
    navItems.forEach(item => {
      const page = item.dataset.page;
      if (currentPath.includes(page)) {
        item.classList.add('active');
      }
    });

    // Logout
    const logoutBtns = document.querySelectorAll('.logout-btn');
    logoutBtns.forEach(btn => {
      btn.addEventListener('click', () => this.logout());
    });
  },

  setupLogoutModal() {
    const modal = document.getElementById('logout-modal');
    if (!modal) return;

    document.getElementById('confirm-logout')?.addEventListener('click', async () => {
      await Storage.clearCurrentUser();
      window.location.href = 'login.html';
    });

    document.getElementById('cancel-logout')?.addEventListener('click', () => {
      modal.classList.remove('show');
    });
  },

  async logout() {
    const modal = document.getElementById('logout-modal');
    if (modal) {
      modal.classList.add('show');
    } else {
      await Storage.clearCurrentUser();
      window.location.href = 'login.html';
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});