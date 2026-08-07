/**
 * Login Page Logic
 */
document.addEventListener('DOMContentLoaded', async () => {
  await Storage.initSampleData();

  if (await Storage.getCurrentUser()) {
    window.location.href = 'dashboard.html';
    return;
  }

  // Toggle password visibility
  const EYE_OPEN = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
  const EYE_CROSSED = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';

  const toggleBtn = document.getElementById('toggle-password');
  const passwordInput = document.getElementById('password');
  const eyeIcon = document.getElementById('eye-icon');

  toggleBtn?.addEventListener('click', () => {
    const showing = passwordInput.type === 'password';
    passwordInput.type = showing ? 'text' : 'password';
    eyeIcon.innerHTML = showing ? EYE_CROSSED : EYE_OPEN; // static markup, no user input
  });

  Validation.restrictInput('facultyId', 'digits');
  Validation.attachLiveValidation('facultyId', ['required']);
  Validation.attachLiveValidation('password', ['required']);

  // Only students can self-register, so hide the "Create a new account" link
  // whenever Doctor/Staff is selected.
  const createAccountLink = document.getElementById('create-account-link');
  const roleInputs = document.querySelectorAll('input[name="userRole"]');
  const syncCreateAccountLink = () => {
    const selectedRole = document.querySelector('input[name="userRole"]:checked')?.value || 'student';
    createAccountLink?.classList.toggle('hidden', selectedRole !== 'student');
  };
  roleInputs.forEach((input) => input.addEventListener('change', syncCreateAccountLink));
  syncCreateAccountLink();

  const form = document.getElementById('login-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const alertEl = document.getElementById('login-alert');
    const alertMsg = document.getElementById('login-alert-msg');
    alertEl.classList.add('hidden');

    const selectedRole = document.querySelector('input[name="userRole"]:checked')?.value || 'student';

    if (selectedRole === 'admin') {
      alertMsg.textContent = 'Admin login is not available at this time';
      alertEl.classList.remove('hidden');
      Animations.slideUp(alertEl);
      return;
    }

    if (selectedRole === 'staff') {
      alertMsg.textContent = 'Staff login is not available at this time';
      alertEl.classList.remove('hidden');
      Animations.slideUp(alertEl);
      return;
    }

    const facultyId = document.getElementById('facultyId').value.trim();
    const password = document.getElementById('password').value.trim();

    let isValid = true;
    if (!Validation.validateField('facultyId', facultyId, ['required'])) isValid = false;
    if (!Validation.validateField('password', password, ['required'])) isValid = false;
    if (!isValid) return;

    const btn = document.getElementById('login-btn');
    Animations.setLoading(btn, true);

    await new Promise((r) => setTimeout(r, 1000));

    const student = await Storage.getStudentByFacultyId(facultyId);

    if (!student || student.password !== password) {
      Animations.setLoading(btn, false);

      document.getElementById('facultyId').classList.add('error');
      document.getElementById('password').classList.add('error');

      alertMsg.textContent = 'Incorrect student ID or password';
      alertEl.classList.remove('hidden');

      Animations.slideUp(alertEl);
      return;
    }

    await Storage.setCurrentUser(student);
    Animations.showToast('Welcome ' + student.fullName + '! You have logged in successfully', 'success');

    await new Promise((r) => setTimeout(r, 800));
    window.location.href = 'dashboard.html';
  });
});
