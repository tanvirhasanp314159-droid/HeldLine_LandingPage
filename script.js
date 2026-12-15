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
// PAGE 1: ACCOUNT REGISTRATION
// =====================================

const registrationForm =
  document.querySelector('#registration-form');

if (registrationForm) {

  const message =
    document.querySelector('#form-message');

  registrationForm.addEventListener('submit', event => {

    event.preventDefault();

    message.textContent = '';

    // Check that all required fields are completed.
    if (!registrationForm.checkValidity()) {
      registrationForm.reportValidity();
      return;
    }

    // Collect the account information.
    const formData = new FormData(registrationForm);

    const accountData = Object.fromEntries(
      formData.entries()
    );

    // Keep the information temporarily for Page 2.
    try {

      sessionStorage.setItem(
        'heldLineRegistration',
        JSON.stringify(accountData)
      );

      // Continue to the second registration page.
      window.location.href = 'questions.html';

    } catch (error) {

      console.error('Unable to store demo information:', error);

      message.textContent =
        'Unable to continue. Please check your browser settings.';

    }

  });

}


// =====================================
// TIME DROPDOWN OPTIONS
// =====================================

function formatTime(hour, minute) {

  const period = hour >= 12 ? 'PM' : 'AM';

  let displayHour = hour % 12;

  if (displayHour === 0) {
    displayHour = 12;
  }

  const displayMinute = String(minute).padStart(2, '0');

  return `${displayHour}:${displayMinute} ${period}`;
}


function populateTimeOptions(select) {

  // Start at 6:00 AM and end at 10:00 PM.
  for (let hour = 6; hour <= 22; hour++) {

    for (let minute = 0; minute < 60; minute += 30) {

      // Do not add times after 10:00 PM.
      if (hour === 22 && minute > 0) {
        continue;
      }

      const option = document.createElement('option');

      const formattedTime = formatTime(hour, minute);

      // Store time in 24-hour format.
      option.value =
        `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

      option.textContent = formattedTime;

      select.appendChild(option);
    }
  }
}


// =====================================
// PAGE 2: QUESTIONS AND PREFERENCES
// =====================================

const questionsForm =
  document.querySelector('#questions-form');

if (questionsForm) {

  const message =
    document.querySelector('#form-message');

  const successMessage =
    document.querySelector('#success-message');


  // =====================================
  // CHECK PAGE 1 INFORMATION
  // =====================================

  let accountData;

  try {

    const savedData = sessionStorage.getItem(
      'heldLineRegistration'
    );

    if (!savedData) {
      window.location.replace('register.html');
    } else {
      accountData = JSON.parse(savedData);
    }

  } catch (error) {

    console.error('Unable to retrieve registration data:', error);

    window.location.replace('register.html');

  }


  // =====================================
  // SET UP WORKDAY TIME DROPDOWNS
  // =====================================

  const workdayCheckboxes =
    questionsForm.querySelectorAll(
      'input[name="workdays"]'
    );

  workdayCheckboxes.forEach(checkbox => {

    const day = checkbox.value;

    const timeSelect =
      questionsForm.querySelector(
        `[data-time-for="${day}"]`
      );

    if (!timeSelect) return;

    // Add available times.
    populateTimeOptions(timeSelect);

    // Enable time selection only when the day is selected.
    function updateTimeDropdown() {

      timeSelect.disabled = !checkbox.checked;

      timeSelect.required = checkbox.checked;

      if (!checkbox.checked) {
        timeSelect.value = '';
      }

    }

    checkbox.addEventListener(
      'change',
      updateTimeDropdown
    );

    // Initial dropdown state.
    updateTimeDropdown();

  });


  // =====================================
  // FORM SUBMISSION
  // =====================================

  questionsForm.addEventListener('submit', event => {

    event.preventDefault();

    message.textContent = '';

    // Check all regular required fields.
    if (!questionsForm.checkValidity()) {

      questionsForm.reportValidity();

      return;
    }


    // =====================================
    // CHECK WORKDAY SELECTION
    // =====================================

    const selectedDays = Array.from(workdayCheckboxes)
      .filter(checkbox => checkbox.checked)
      .map(checkbox => checkbox.value);

    if (selectedDays.length === 0) {

      message.textContent =
        'Please select at least one project workday.';

      return;
    }


    // =====================================
    // COLLECT CHECK-IN TIMES
    // =====================================

    const checkinTimes = {};

    for (const day of selectedDays) {

      const timeSelect =
        questionsForm.querySelector(
          `[data-time-for="${day}"]`
        );

      if (!timeSelect || !timeSelect.value) {

        message.textContent =
          `Please choose a check-in time for ${day}.`;

        timeSelect?.focus();

        return;
      }

      const endTimeDropdown = document.querySelector(
        `select[data-end-time-for="${day}"]`
      );
      
      checkinTimes[day] = {
        time: timeDropdown.value,
        displayTime: timeDropdown.selectedOptions[0].textContent,
      
        endTime: endTimeDropdown.value,
        displayEndTime: endTimeDropdown.selectedOptions[0].textContent
      };

    }


    // =====================================
    // COLLECT PROJECT INFORMATION
    // =====================================

    const formData = new FormData(questionsForm);

    const projectData = Object.fromEntries(
      formData.entries()
    );

    // Remove individual time fields from the main object.
    selectedDays.forEach(day => {
      delete projectData[`time_${day}`];
    });

    // Add all selected workdays.
    projectData.workdays = selectedDays;

    // Add each day's selected check-in time.
    projectData.checkinTimes = checkinTimes;


    // =====================================
    // COMBINE BOTH REGISTRATION PAGES
    // =====================================

    const completeRegistration = {
      ...accountData,
      ...projectData
    };


    // =====================================
    // DEMO COMPLETION
    // =====================================

    console.log(
      'THE HELD LINE - COMPLETE DEMO REGISTRATION:',
      completeRegistration
    );

    // Hide the form after successful completion.
    questionsForm.hidden = true;

    message.textContent = '';

    // Show the completion screen.
    if (successMessage) {
      successMessage.hidden = false;
      successMessage.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }

    // Remove temporary account information.
    sessionStorage.removeItem('heldLineRegistration');

  });

}
