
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

    // Check required fields.
    if (!registrationForm.checkValidity()) {
      registrationForm.reportValidity();
      return;
    }

    // Collect account information.
    const formData = new FormData(registrationForm);

    const accountData = Object.fromEntries(
      formData.entries()
    );

    // Temporarily save information for Page 2.
    try {

      sessionStorage.setItem(
        'heldLineRegistration',
        JSON.stringify(accountData)
      );

      window.location.href = 'questions.html';

    } catch (error) {

      console.error('Unable to store demo information:', error);

      message.textContent =
        'Unable to continue. Please check your browser settings.';

    }

  });

}


// =====================================
// TIME DROPDOWN FUNCTIONS
// =====================================

// Convert time into a readable AM/PM format.

function formatTime(hour, minute) {

  const period = hour >= 12 ? 'PM' : 'AM';

  let displayHour = hour % 12;

  if (displayHour === 0) {
    displayHour = 12;
  }

  const displayMinute = String(minute).padStart(2, '0');

  return `${displayHour}:${displayMinute} ${period}`;
}


// Populate the Start Time dropdown.

function populateTimeOptions(select) {

  // Start at 6:00 AM and end at 10:00 PM.
  for (let hour = 6; hour <= 22; hour++) {

    for (let minute = 0; minute < 60; minute += 30) {

      if (hour === 22 && minute > 0) {
        continue;
      }

      const option = document.createElement('option');

      const formattedTime = formatTime(hour, minute);

      // Store values in 24-hour format.
      option.value =
        `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

      option.textContent = formattedTime;

      select.appendChild(option);
    }
  }
}


// Convert HH:MM into minutes.

function convertTimeToMinutes(time) {

  if (!time) return null;

  const [hours, minutes] = time.split(':').map(Number);

  return hours * 60 + minutes;
}


// =====================================
// END TIME DROPDOWN
// =====================================

function populateEndTimeOptions(endSelect, startTime) {

  const previousValue = endSelect.value;

  // Reset existing options.
  endSelect.innerHTML = '';

  const placeholder = document.createElement('option');

  placeholder.value = '';
  placeholder.textContent = 'Choose an end time';

  endSelect.appendChild(placeholder);

  const startMinutes = convertTimeToMinutes(startTime);

  if (startMinutes === null) {
    return;
  }

  // End times must be later than the selected start time.
  // End times are available up to 11:30 PM.

  for (
    let minutes = 6 * 60;
    minutes <= 23 * 60 + 30;
    minutes += 30
  ) {

    if (minutes <= startMinutes) {
      continue;
    }

    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;

    const option = document.createElement('option');

    option.value =
      `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

    option.textContent = formatTime(hour, minute);

    endSelect.appendChild(option);
  }

  // Preserve the previous selection if it is still valid.
  if (
    previousValue &&
    Array.from(endSelect.options).some(
      option => option.value === previousValue
    )
  ) {
    endSelect.value = previousValue;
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

    // Start Time dropdown.
    const startSelect =
      questionsForm.querySelector(
        `[data-time-for="${day}"]`
      );

    // End Time dropdown.
    const endSelect =
      questionsForm.querySelector(
        `[data-end-time-for="${day}"]`
      );

    if (!startSelect || !endSelect) return;


    // Populate Start Time options.
    populateTimeOptions(startSelect);


    // =====================================
    // UPDATE END TIME OPTIONS
    // =====================================

    function updateEndTime() {

      if (!checkbox.checked) {

        endSelect.disabled = true;
        endSelect.required = false;
        endSelect.value = '';

        return;
      }

      if (!startSelect.value) {

        endSelect.disabled = true;
        endSelect.required = true;

        endSelect.innerHTML =
          '<option value="">Choose an end time</option>';

        return;
      }

      // Enable End Time after a start time is selected.
      endSelect.disabled = false;
      endSelect.required = true;

      populateEndTimeOptions(
        endSelect,
        startSelect.value
      );

    }


    // =====================================
    // UPDATE START TIME STATE
    // =====================================

    function updateWorkday() {

      startSelect.disabled = !checkbox.checked;

      startSelect.required = checkbox.checked;

      if (!checkbox.checked) {

        startSelect.value = '';

        endSelect.disabled = true;
        endSelect.required = false;
        endSelect.value = '';

      } else {

        updateEndTime();

      }

    }


    // When the user selects or changes a start time.
    startSelect.addEventListener('change', () => {

      // Reset the previous end time when the start changes.
      endSelect.value = '';

      updateEndTime();

    });


    // When the user selects or deselects a workday.
    checkbox.addEventListener('change', updateWorkday);


    // Initial state.
    updateWorkday();

  });


  // =====================================
  // FORM SUBMISSION
  // =====================================

  questionsForm.addEventListener('submit', event => {

    event.preventDefault();

    message.textContent = '';

    // Check regular required fields.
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
    // COLLECT START AND END TIMES
    // =====================================

    const checkinTimes = {};

    for (const day of selectedDays) {

      const timeSelect =
        questionsForm.querySelector(
          `[data-time-for="${day}"]`
        );

      const endTimeDropdown =
        questionsForm.querySelector(
          `[data-end-time-for="${day}"]`
        );


      // Check Start Time.
      if (!timeSelect || !timeSelect.value) {

        message.textContent =
          `Please choose a start time for ${day}.`;

        timeSelect?.focus();

        return;
      }


      // Check End Time.
      if (!endTimeDropdown || !endTimeDropdown.value) {

        message.textContent =
          `Please choose an end time for ${day}.`;

        endTimeDropdown?.focus();

        return;
      }


      // Make sure the end time is later than the start time.
      if (
        convertTimeToMinutes(endTimeDropdown.value) <=
        convertTimeToMinutes(timeSelect.value)
      ) {

        message.textContent =
          `The end time for ${day} must be later than the start time.`;

        endTimeDropdown.focus();

        return;
      }


      // Save both times.
      checkinTimes[day] = {

        time: timeSelect.value,

        displayTime:
          timeSelect.selectedOptions[0].textContent,

        endTime: endTimeDropdown.value,

        displayEndTime:
          endTimeDropdown.selectedOptions[0].textContent

      };

    }


    // =====================================
    // COLLECT PROJECT INFORMATION
    // =====================================

    const formData = new FormData(questionsForm);

    const projectData = Object.fromEntries(
      formData.entries()
    );

    // Remove individual time fields if present.
    selectedDays.forEach(day => {
      delete projectData[`time_${day}`];
    });

    // Add selected workdays.
    projectData.workdays = selectedDays;

    // Add each day's start and end times.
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


    // Hide the form.
    questionsForm.hidden = true;

    message.textContent = '';


    // Show completion screen.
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
