/**
 * Project Details Page Logic
 */
(function () {
  // Maps department codes stored on the project to their display name
  const DEPARTMENT_NAMES = {
    CS: 'Computer Science',
    Software: 'Software Engineering',
    IS: 'Information Systems',
    AI: 'Artificial Intelligence'
  };

  function buildMemberRow(member) {
    const tr = document.createElement('tr');

    const nameCell = document.createElement('td');
    nameCell.textContent = member.name;
    if (member.isLeader) {
      const tag = document.createElement('span');
      tag.className = 'pd-member-leader-tag';
      tag.textContent = 'Leader';
      nameCell.append(' ', tag);
    }

    const roleCell = document.createElement('td');
    roleCell.textContent = member.role || '-';

    const phoneCell = document.createElement('td');
    phoneCell.className = 'member-phone-text';
    phoneCell.textContent = member.phone || '-';

    const codeCell = document.createElement('td');
    codeCell.textContent = member.studentCode || '-';

    tr.append(nameCell, roleCell, phoneCell, codeCell);
    return tr;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const user = await Storage.getCurrentUser();
    if (!user) { window.location.href = 'login.html'; return; }

    const project = await Storage.getProjectByStudentId(user.id);

    if (!project) {
      document.getElementById('no-project').classList.remove('hidden');
      return;
    }

    document.getElementById('project-content').classList.remove('hidden');
    Animations.slideUp(document.getElementById('project-content'));

    // Populate team info
    document.getElementById('d-year').textContent = project.academicYear || '-';
    document.getElementById('d-dept').textContent = DEPARTMENT_NAMES[project.department] || project.department || '-';
    document.getElementById('d-program').textContent = project.program || '-';
    document.getElementById('d-supervisor').textContent = project.supervisor || '-';
    document.getElementById('d-assistant-supervisor').textContent = project.assistantSupervisor || '-';

    // Populate project info
    // Backward compatibility: older saved projects only have a single "title"
    // field (no projectNameAr/projectNameEn split). Fall back gracefully.
    document.getElementById('d-title-ar').textContent = project.projectNameAr || '-';
    document.getElementById('d-title-en').textContent = project.projectNameEn || project.title || '-';
    document.getElementById('d-regulation').textContent = project.regulation || '-';
    App.applyStatusBadge(
      document.getElementById('project-status-badge'),
      document.getElementById('project-status-label'),
      project.status
    );
    document.getElementById('d-idea').textContent = project.idea;
    document.getElementById('d-problem').textContent = project.problem;
    document.getElementById('d-objectives').textContent = project.objectives;
    document.getElementById('d-contribution').textContent = project.contribution || '-';

    // Populate team leader row
    const leaderRow = document.getElementById('d-leader-row');
    if (project.leader) {
      leaderRow.appendChild(buildMemberRow(project.leader));
    }

    // Populate team members table
    // project.members includes the leader as its first entry (added during
    // registration/edit), but the leader already has its own dedicated table
    // above — so exclude leader entries here to avoid listing them twice.
    const membersList = document.getElementById('d-members-list');
    const nonLeaderMembers = (project.members || []).filter(m => !m.isLeader);
    document.getElementById('d-members-count').textContent = nonLeaderMembers.length;
    nonLeaderMembers.forEach(m => membersList.appendChild(buildMemberRow(m)));
  });
})();
