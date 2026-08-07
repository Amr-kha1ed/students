/**
 * Dashboard Page Logic
 */
document.addEventListener('DOMContentLoaded', async () => {
  const user = await Storage.getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  // Load project
  const project = await Storage.getProjectByStudentId(user.id);

  // Registration period status — UI only, backend supplies the real value
  const regOpen = await Storage.getRegistrationStatus();

  const registerBtn = document.getElementById('register-project-btn');
  const editBtn = document.getElementById('edit-project-btn');
  const closedNoteEmpty = document.getElementById('reg-closed-note-empty');
  const closedNoteProject = document.getElementById('reg-closed-note-project');

  if (!regOpen) {
    if (registerBtn) {
      registerBtn.classList.add('form-disabled');
      registerBtn.setAttribute('aria-disabled', 'true');
    }
    if (editBtn) {
      editBtn.classList.add('form-disabled');
      editBtn.setAttribute('aria-disabled', 'true');
    }
    closedNoteEmpty?.classList.remove('hidden');
    closedNoteProject?.classList.remove('hidden');
  }

  if (!project) {
    const noProjectSection = document.getElementById('no-project-section');
    noProjectSection.classList.remove('hidden');
    Animations.slideUp(noProjectSection);
    if (editBtn) editBtn.classList.add('hidden');
  } else {
    const hasProjectSection = document.getElementById('has-project-section');
    hasProjectSection.classList.remove('hidden');
    Animations.slideUp(hasProjectSection);

    // Populate project data
    document.getElementById('project-title-display').textContent = project.title;
    const memberCount = project.members?.length || 0;
    document.getElementById('project-members-display').textContent = memberCount + (memberCount === 1 ? ' member' : ' members');

    const dateStr = new Date(project.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    document.getElementById('project-date-display').textContent = dateStr;

    // Status badge (shared component/logic with Project Details page)
    App.applyStatusBadge(
      document.getElementById('project-status-badge'),
      document.getElementById('project-status-label'),
      project.status
    );
  }
});
