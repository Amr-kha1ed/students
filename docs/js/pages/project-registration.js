/**
 * Project Registration / Edit Page Logic
 */
document.addEventListener('DOMContentLoaded', async () => {
  const $ = (id) => document.getElementById(id);

  const user = await Storage.getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return; }

  // Check if already has project
  const urlParams = new URLSearchParams(window.location.search);
  const isEditMode = urlParams.get('edit') === 'true';

  const existingProject = await Storage.getProjectByStudentId(user.id);

  if (existingProject && !isEditMode) {
    Animations.showToast('You already have a registered project', 'info');
    setTimeout(() => window.location.href = 'project-details.html', 1500);
    return;
  }

  if (existingProject && isEditMode) {
    $('page-title').textContent = 'Edit Graduation Project';
    $('page-subtitle').textContent = 'Update your graduation project information';
    $('topbar-title').textContent = 'Edit Project';

    const submitLabel = $('submit-btn-label');
    if (submitLabel) submitLabel.textContent = 'Save Changes';

    // Prefill step 1 (project info)
    $('proj-title-ar').value = existingProject.projectNameAr || '';
    $('proj-title-en').value = existingProject.projectNameEn || existingProject.title || '';
    $('proj-idea').value = existingProject.idea || '';
    $('proj-problem').value = existingProject.problem || '';
    $('proj-objectives').value = existingProject.objectives || '';
    $('proj-contribution').value = existingProject.contribution || '';

    // Prefill step 2 (team info)
    $('team-academic-year').value = existingProject.academicYear || '';
    $('team-department').value = existingProject.department || '';
    $('team-program').value = existingProject.program || '';
    $('team-regulation').value = existingProject.regulation || '';
    $('team-supervisor').value = existingProject.supervisor || '';
    $('team-assistant-supervisor').value = existingProject.assistantSupervisor || '';

    // Prefill step 3 (leader)
    if (existingProject.leader) {
      $('leader-name').value = existingProject.leader.name || '';
      $('leader-phone').value = existingProject.leader.phone || '';
      $('leader-role').value = existingProject.leader.role || '';
      $('leader-code').value = existingProject.leader.studentCode || '';
    }
  }

  let currentStep = 1;
  let members = existingProject ? (existingProject.members || []).map(m => ({ ...m })) : [];
  let leaderData = existingProject ? existingProject.leader || null : null;

  Validation.attachLiveValidation('team-supervisor', ['required', 'fullName']);
  Validation.attachLiveValidation('team-assistant-supervisor', ['required', 'fullName']);
  Validation.attachLiveValidation('leader-name', ['required', 'fullName']);
  Validation.attachLiveValidation('member-name', ['required', 'fullName']);

  // Project name fields: prevent the wrong script from being typed at all,
  // then validate script + required on input/blur.
  Validation.restrictInput('proj-title-ar', 'arabicOnly');
  Validation.restrictInput('proj-title-en', 'englishOnly');
  Validation.attachLiveValidation('proj-title-ar', ['required', 'arabicOnly']);
  Validation.attachLiveValidation('proj-title-en', ['required', 'englishOnly']);

  // Student ID fields: digits only, at least 7.
  Validation.restrictInput('leader-code', 'digits');
  Validation.restrictInput('member-code', 'digits');
  Validation.attachLiveValidation('leader-code', ['required', 'facultyId']);
  Validation.attachLiveValidation('member-code', ['required', 'facultyId']);

  // Phone fields: digits only, must match Egyptian mobile format (01xxxxxxxxx).
  Validation.restrictInput('leader-phone', 'digits');
  Validation.restrictInput('member-phone', 'digits');
  Validation.attachLiveValidation('leader-phone', ['required', 'phone']);
  Validation.attachLiveValidation('member-phone', ['required', 'phone']);

  function showStep(step) {
    document.querySelectorAll('[id^="step-"]').forEach(el => {
      if (el.id.match(/^step-\d+$/)) el.classList.add('hidden');
    });
    $('step-' + step).classList.remove('hidden');
    Animations.slideUp($('step-' + step));

    document.querySelectorAll('.step-tab').forEach(tab => {
      tab.classList.remove('active', 'completed');
      const s = parseInt(tab.dataset.step);
      if (s < step) tab.classList.add('completed');
      if (s === step) tab.classList.add('active');
    });

    currentStep = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function validateStep1() {
    let ok = true;

    const titleAr = $('proj-title-ar').value;
    const titleEn = $('proj-title-en').value;
    if (!Validation.validateField('proj-title-ar', titleAr, ['required', 'arabicOnly'])) ok = false;
    if (!Validation.validateField('proj-title-en', titleEn, ['required', 'englishOnly'])) ok = false;

    const fields = ['proj-idea', 'proj-problem', 'proj-objectives'];
    fields.forEach(id => {
      const val = $(id)?.value?.trim();
      if (!val) {
        Validation.showError(id, 'This field is required');
        ok = false;
      } else {
        Validation.showSuccess(id);
      }
    });
    return ok;
  }

  function validateStep2() {
    let ok = true;
    const year = $('team-academic-year').value;
    const dept = $('team-department').value;
    const program = $('team-program').value;
    const regulation = $('team-regulation').value;
    const supervisor = $('team-supervisor').value.trim();
    const assistant = $('team-assistant-supervisor').value.trim();

    if (!year) { Validation.showError('team-academic-year', 'This field is required'); ok = false; } else Validation.showSuccess('team-academic-year');
    if (!dept) { Validation.showError('team-department', 'This field is required'); ok = false; } else Validation.showSuccess('team-department');
    if (!program) { Validation.showError('team-program', 'This field is required'); ok = false; } else Validation.showSuccess('team-program');
    if (!regulation) { Validation.showError('team-regulation', 'This field is required'); ok = false; } else Validation.showSuccess('team-regulation');
    if (!Validation.validateField('team-supervisor', supervisor, ['required', 'fullName'])) ok = false;
    if (!Validation.validateField('team-assistant-supervisor', assistant, ['required', 'fullName'])) ok = false;

    return ok;
  }

  function validateStep3() {
    let ok = true;
    const name = $('leader-name').value.trim();
    const phone = $('leader-phone').value.trim();
    const role = $('leader-role').value.trim();
    const code = $('leader-code').value.trim();

    if (!Validation.validateField('leader-name', name, ['required', 'fullName'])) ok = false;
    if (!Validation.validateField('leader-phone', phone, ['required', 'phone'])) ok = false;
    if (!role) { Validation.showError('leader-role', 'This field is required'); ok = false; } else Validation.showSuccess('leader-role');
    if (!Validation.validateField('leader-code', code, ['required', 'facultyId'])) ok = false;

    return ok;
  }

  function buildMemberCard(m, index) {
    const card = document.createElement('div');
    card.className = 'member-card';

    const info = document.createElement('div');
    info.className = 'member-card-info';

    const h4 = document.createElement('h4');
    h4.append(m.name);
    if (m.isLeader) {
      const tag = document.createElement('span');
      tag.className = 'badge badge-primary badge-tag-sm';
      tag.textContent = 'Leader';
      h4.append(' ', tag);
    }

    const roleP = document.createElement('p');
    roleP.textContent = m.role;

    const phoneP = document.createElement('p');
    phoneP.className = 'member-phone-text';
    phoneP.textContent = m.phone;

    const codeP = document.createElement('p');
    codeP.className = 'member-phone-text';
    codeP.textContent = m.studentCode || '';

    info.append(h4, roleP, phoneP, codeP);
    card.appendChild(info);

    if (!m.isLeader) {
      const delBtn = document.createElement('button');
      delBtn.className = 'btn btn-sm btn-icon-danger';
      delBtn.dataset.index = index;
      delBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>';
      card.appendChild(delBtn);
    }

    return card;
  }

  function renderMembers() {
    const grid = $('members-grid');
    const countEl = $('members-count');
    grid.innerHTML = '';
    countEl.textContent = members.length;

    members.forEach((m, i) => {
      const card = buildMemberCard(m, i);
      grid.appendChild(card);
      Animations.slideUp(card, 250);
    });

    // Delete handlers
    grid.querySelectorAll('[data-index]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index);
        members.splice(idx, 1);
        renderMembers();
      });
    });
  }

  // Step Navigation
  if (existingProject && isEditMode) {
    renderMembers();
  }

  $('next-step-1').addEventListener('click', () => {
    if (validateStep1()) showStep(2);
  });

  $('prev-step-2').addEventListener('click', () => showStep(1));

  $('next-step-2').addEventListener('click', () => {
    if (validateStep2()) showStep(3);
  });

  $('prev-step-3').addEventListener('click', () => showStep(2));

  $('next-step-3').addEventListener('click', () => {
    if (validateStep3()) {
      leaderData = {
        name: $('leader-name').value.trim(),
        phone: $('leader-phone').value.trim(),
        role: $('leader-role').value.trim(),
        studentCode: $('leader-code').value.trim(),
        isLeader: true
      };
      // Reset members list and add leader first
      members = members.filter(m => !m.isLeader);
      members.unshift(leaderData);
      renderMembers();
      showStep(4);
    }
  });

  $('prev-step-4').addEventListener('click', () => showStep(3));

  // Add Member
  $('add-member-btn').addEventListener('click', () => {
    const name = $('member-name').value.trim();
    const phone = $('member-phone').value.trim();
    const role = $('member-role').value.trim();
    const code = $('member-code').value.trim();

    let ok = true;
    if (!Validation.validateField('member-name', name, ['required', 'fullName'])) ok = false;
    if (!Validation.validateField('member-phone', phone, ['required', 'phone'])) ok = false;
    if (!role) { Validation.showError('member-role', 'This field is required'); ok = false; } else Validation.showSuccess('member-role');
    if (!Validation.validateField('member-code', code, ['required', 'facultyId'])) ok = false;

    if (!ok) return;

    members.push({ name, phone, role, studentCode: code, isLeader: false });
    renderMembers();

    $('member-name').value = '';
    $('member-phone').value = '';
    $('member-role').value = '';
    $('member-code').value = '';
    Validation.clearAll($('member-name').closest('.card-body'));
    Animations.showToast('Member added successfully', 'success');
  });

  // Submit
  $('submit-btn').addEventListener('click', async () => {
    const nonLeaderMembers = members.filter(m => !m.isLeader);
    if (nonLeaderMembers.length < 1) {
      Validation.showError('members', 'You must add at least one member besides the leader');
      $('members-error').classList.add('show');
      return;
    }
    $('members-error').classList.remove('show');

    const btn = $('submit-btn');
    Animations.setLoading(btn, true);

    await new Promise(r => setTimeout(r, 1500));

    const projectNameEn = $('proj-title-en').value.trim();
    const projectData = {
      studentId: user.id,
      projectNameAr: $('proj-title-ar').value.trim(),
      projectNameEn: projectNameEn,
      // Kept for backward compatibility with any code still reading `title`.
      title: projectNameEn,
      idea: $('proj-idea').value.trim(),
      problem: $('proj-problem').value.trim(),
      objectives: $('proj-objectives').value.trim(),
      contribution: $('proj-contribution').value.trim(),
      academicYear: $('team-academic-year').value,
      department: $('team-department').value,
      program: $('team-program').value,
      regulation: $('team-regulation').value,
      supervisor: $('team-supervisor').value.trim(),
      assistantSupervisor: $('team-assistant-supervisor').value.trim(),
      leader: leaderData,
      members: members
    };

    if (existingProject && isEditMode) {
      await Storage.updateProject(existingProject.id, projectData);
      Animations.setLoading(btn, false);
      Animations.showToast('Project updated successfully', 'success');
      setTimeout(() => window.location.href = 'project-details.html', 1000);
      return;
    }

    await Storage.saveProject(projectData);
    window.location.href = 'success.html';
  });
});
