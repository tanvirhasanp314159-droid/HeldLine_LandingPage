
// =====================================
// MOBILE NAVIGATION
// =====================================

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

if (menuButton && navigation) {

  function closeMenu() {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }

  menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('open');

    menuButton.setAttribute(
      'aria-expanded',
      String(isOpen)
    );
  });

  navigation.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  });
}


// =====================================
// REGISTRATION FORM
// =====================================

const registrationForm =
  document.querySelector('#registration-form');

if (registrationForm) {

  const progressBar =
    document.querySelector('#progress-bar');

  const progressNumber =
    document.querySelector('#progress-number');

  const progressTrack =
    document.querySelector('#progress-track');

  const message =
    document.querySelector('#form-message');


  // =====================================
  // UPDATE REGISTRATION PROGRESS
  // =====================================

  function updateProgress() {

    const requiredFields = [
      ...registrationForm.querySelectorAll('[required]')
    ];

    // Prevent radio buttons from being counted separately.
    const groups = new Map();

    requiredFields.forEach(field => {

      const key = field.type === 'radio'
        ? `radio-${field.name}`
        : field.name;

      if (!groups.has(key)) {
        groups.set(key, field);
      }

    });

    // Count each required field or radio group once.
    const total = groups.size + 1;

    let completed = 0;

    groups.forEach(field => {

      if (field.type === 'radio') {

        const selected = registrationForm.querySelector(
          `input[name="${field.name}"]:checked`
        );

        if (selected) completed++;

      } else if (field.type === 'checkbox') {

        if (field.checked) completed++;

      } else {

        if (field.value.trim() !== '') {
          completed++;
        }

      }

    });

    // Count workdays as one completed requirement.
    const selectedDays =
      registrationForm.querySelectorAll(
        'input[name="workdays"]:checked'
      );

    if (selectedDays.length > 0) {
      completed++;
    }

    const percentage = Math.round(
      (completed / total) * 100
    );

    progressBar.style.width = `${percentage}%`;

    progressNumber.textContent =
      `${percentage}%`;

    progressTrack.setAttribute(
      'aria-valuenow',
      percentage
    );
  }


  // Update whenever the user changes an answer.

  registrationForm.addEventListener(
    'input',
    updateProgress
  );

  registrationForm.addEventListener(
    'change',
    updateProgress
  );


  // =====================================
  // FORM SUBMISSION
  // =====================================

  registrationForm.addEventListener('submit', event => {

    event.preventDefault();

    message.textContent = '';

    // Check required fields.
    if (!registrationForm.checkValidity()) {

      registrationForm.reportValidity();

      return;
    }

    // Check workday selection.
    const selectedDays =
      registrationForm.querySelectorAll(
        'input[name="workdays"]:checked'
      );

    if (selectedDays.length === 0) {

      message.textContent =
        'Please select at least one project workday.';

      message.style.color = '#ff4088';

      return;
    }

    // Collect form information.
    const formData =
      new FormData(registrationForm);

    const registrationData =
      Object.fromEntries(formData.entries());

    // Include all selected workdays.
    registrationData.workdays =
      Array.from(selectedDays).map(day => day.value);

    // Show completion message.
    message.textContent =
      'Your registration form is complete! Database connection is the next step.';

    message.style.color = '#ff80ae';

    console.log(
      'Registration Information:',
      registrationData
    );

  });


  // Initial progress.
  updateProgress();

}
