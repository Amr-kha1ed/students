/**
 * Register Page Logic
 */
document.addEventListener('DOMContentLoaded', async () => {
  await Storage.initSampleData();

  if (await Storage.getCurrentUser()) {
    window.location.href = 'dashboard.html';
    return;
  }

  Validation.restrictInput('fullName', 'arabicOnly');
  Validation.restrictInput('facultyId', 'digits');
  Validation.restrictInput('nationalId', 'digits');
  Validation.attachLiveValidation('fullName', ['required', 'arabicFullName']);
  Validation.attachLiveValidation('facultyId', ['required', 'facultyId']);
  Validation.attachLiveValidation('nationalId', ['required', 'nationalId']);

  const form = document.getElementById('register-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const alertEl = document.getElementById('register-alert');
    const alertMsg = document.getElementById('register-alert-msg');
    const successEl = document.getElementById('register-success');
    alertEl.classList.add('hidden');
    successEl.classList.add('hidden');

    const fullName = document.getElementById('fullName').value;
    const facultyId = document.getElementById('facultyId').value;
    const nationalId = document.getElementById('nationalId').value;

    let isValid = true;

    if (!Validation.validateField('fullName', fullName, ['required', 'arabicFullName'])) isValid = false;
    if (!Validation.validateField('facultyId', facultyId, ['required', 'facultyId'])) isValid = false;
    if (!Validation.validateField('nationalId', nationalId, ['required', 'nationalId'])) isValid = false;

    if (!isValid) return;

    if (await Storage.getStudentByFacultyId(facultyId)) {
      Validation.showError('facultyId', Validation.messages.duplicateFacultyId);
      return;
    }

    if (await Storage.getStudentByNationalId(nationalId)) {
      Validation.showError('nationalId', Validation.messages.duplicateNationalId);
      return;
    }

    const btn = document.getElementById('register-btn');
    Animations.setLoading(btn, true);

    await new Promise((r) => setTimeout(r, 1200));

    const student = await Storage.saveStudent({
      fullName,
      facultyId,
      nationalId,
      password: facultyId // Use facultyId as default password
    });

    Animations.setLoading(btn, false);
    successEl.classList.remove('hidden');
    form.classList.add('form-disabled');

    setTimeout(async () => {
      await Storage.setCurrentUser(student);
      window.location.href = 'dashboard.html';
    }, 2000);
  });
});
