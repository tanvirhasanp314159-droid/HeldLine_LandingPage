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

// Convert a 24-hour time into a readable AM/PM format.

function formatTime(hour, minute) {

  const period = hour >= 12 ? 'PM' : 'AM';

  let displayHour = hour % 12;

  if (displayHour === 0) {
    displayHour = 12;
  }

  const displayMinute = String(minute).padStart(2, '0');

  return `${displayHour}:${displayMinute} ${period}`;
}


// Convert HH:MM into minutes after midnight.

function convertTimeToMinutes(time) {

  if (!time) return null;

  const [hours, minutes] = time.split(':').map(Number);

  return hours * 60 + minutes;
}


// Add time options in 30-minute increments.

function populateTimeOptions(
  select,
  minExclusive = null,
  maxExclusive = null,
  placeholder = 'Choose a time'
) {

  const previousValue = select.value;

  select.innerHTML = '';

  const placeholderOption = document.createElement('option');

  placeholderOption.value = '';
  placeholderOption.textContent = placeholder;

  select.appendChild(placeholderOption);

  for (
    let minutes = 6 * 60;
    minutes <= 23 * 60 + 30;
    minutes += 30
  ) {

    if (minExclusive !== null && minutes <= minExclusive) {
      continue;
    }

    if (maxExclusive !== null && minutes >= maxExclusive) {
      continue;
    }

    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;

    const option = document.createElement('option');

    option.value =
      `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

    option.textContent = formatTime(hour, minute);

    select.appendChild(option);
  }

  // Keep the previous selection if it is still valid.

  if (
    previousValue &&
    Array.from(select.options).some(
      option => option.value === previousValue
    )
  ) {

    select.value = previousValue;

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

    const startSelect =
      questionsForm.querySelector(
        `[data-time-for="${day}"]`
      );

    const breakStartSelect =
      questionsForm.querySelector(
        `[data-break-start-for="${day}"]`
      );

    const breakEndSelect =
      questionsForm.querySelector(
        `[data-break-end-for="${day}"]`
      );

    const endSelect =
      questionsForm.querySelector(
        `[data-end-time-for="${day}"]`
      );


    // Make sure all four dropdowns exist.

    if (
      !startSelect ||
      !breakStartSelect ||
      !breakEndSelect ||
      !endSelect
    ) {

      console.error(
        `One or more time dropdowns are missing for ${day}.`
      );

      return;

    }


    // Populate Start Time options.

    populateTimeOptions(
      startSelect,
      null,
      22 * 60,
      'Choose a start time'
    );


    // Reset a dropdown.

    function resetSelect(select, placeholder) {

      select.innerHTML =
        `<option value="">${placeholder}</option>`;

      select.value = '';

    }


    // =====================================
    // UPDATE BREAK START
    // =====================================

    function updateBreakStart() {

      resetSelect(
        breakStartSelect,
        'Choose a break start'
      );

      resetSelect(
        breakEndSelect,
        'Choose a break end'
      );

      resetSelect(
        endSelect,
        'Choose an end time'
      );

      breakStartSelect.disabled = true;
      breakEndSelect.disabled = true;
      endSelect.disabled = true;

      breakStartSelect.required = checkbox.checked;
      breakEndSelect.required = checkbox.checked;
      endSelect.required = checkbox.checked;

      if (!checkbox.checked || !startSelect.value) {
        return;
      }

      const startMinutes =
        convertTimeToMinutes(startSelect.value);

      populateTimeOptions(
        breakStartSelect,
        startMinutes,
        23 * 60,
        'Choose a break start'
      );

      breakStartSelect.disabled =
        breakStartSelect.options.length <= 1;

    }


    // =====================================
    // UPDATE BREAK END
    // =====================================

    function updateBreakEnd() {

      resetSelect(
        breakEndSelect,
        'Choose a break end'
      );

      resetSelect(
        endSelect,
        'Choose an end time'
      );

      breakEndSelect.disabled = true;
      endSelect.disabled = true;

      if (
        !checkbox.checked ||
        !startSelect.value ||
        !breakStartSelect.value
      ) {

        return;

      }

      const breakStartMinutes =
        convertTimeToMinutes(breakStartSelect.value);

      populateTimeOptions(
        breakEndSelect,
        breakStartMinutes,
        23 * 60 + 30,
        'Choose a break end'
      );

      breakEndSelect.disabled =
        breakEndSelect.options.length <= 1;

    }


    // =====================================
    // UPDATE END TIME
    // =====================================

    function updateEndTime() {

      resetSelect(
        endSelect,
        'Choose an end time'
      );

      endSelect.disabled = true;

      if (
        !checkbox.checked ||
        !breakEndSelect.value
      ) {

        return;

      }

      const breakEndMinutes =
        convertTimeToMinutes(breakEndSelect.value);

      populateTimeOptions(
        endSelect,
        breakEndMinutes,
        null,
        'Choose an end time'
      );

      endSelect.disabled =
        endSelect.options.length <= 1;

    }


    // =====================================
    // UPDATE WORKDAY STATE
    // =====================================

    function updateWorkday() {

      startSelect.disabled = !checkbox.checked;

      startSelect.required = checkbox.checked;

      breakStartSelect.required = checkbox.checked;
      breakEndSelect.required = checkbox.checked;
      endSelect.required = checkbox.checked;

      if (!checkbox.checked) {

        startSelect.value = '';

        resetSelect(
          breakStartSelect,
          'Choose a break start'
        );

        resetSelect(
          breakEndSelect,
          'Choose a break end'
        );

        resetSelect(
          endSelect,
          'Choose an end time'
        );

        breakStartSelect.disabled = true;
        breakEndSelect.disabled = true;
        endSelect.disabled = true;

      } else {

        updateBreakStart();

      }

    }


    // =====================================
    // EVENT LISTENERS
    // =====================================

    startSelect.addEventListener('change', () => {

      updateBreakStart();

    });


    breakStartSelect.addEventListener('change', () => {

      updateBreakEnd();

    });


    breakEndSelect.addEventListener('change', () => {

      updateEndTime();

    });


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
    // COLLECT START, BREAK, AND END TIMES
    // =====================================

    const checkinTimes = {};


    for (const day of selectedDays) {

      const startSelect =
        questionsForm.querySelector(
          `[data-time-for="${day}"]`
        );

      const breakStartSelect =
        questionsForm.querySelector(
          `[data-break-start-for="${day}"]`
        );

      const breakEndSelect =
        questionsForm.querySelector(
          `[data-break-end-for="${day}"]`
        );

      const endSelect =
        questionsForm.querySelector(
          `[data-end-time-for="${day}"]`
        );


      // Check Start Time.

      if (!startSelect?.value) {

        message.textContent =
          `Please choose a start time for ${day}.`;

        startSelect?.focus();

        return;

      }


      // Check Break Start.

      if (!breakStartSelect?.value) {

        message.textContent =
          `Please choose a break start time for ${day}.`;

        breakStartSelect?.focus();

        return;

      }


      // Check Break End.

      if (!breakEndSelect?.value) {

        message.textContent =
          `Please choose a break end time for ${day}.`;

        breakEndSelect?.focus();

        return;

      }


      // Check End Time.

      if (!endSelect?.value) {

        message.textContent =
          `Please choose an end time for ${day}.`;

        endSelect?.focus();

        return;

      }


      // Convert all times into minutes.

      const startMinutes =
        convertTimeToMinutes(startSelect.value);

      const breakStartMinutes =
        convertTimeToMinutes(breakStartSelect.value);

      const breakEndMinutes =
        convertTimeToMinutes(breakEndSelect.value);

      const endMinutes =
        convertTimeToMinutes(endSelect.value);


      // Validate the order of the schedule.

      if (
        !(
          startMinutes < breakStartMinutes &&
          breakStartMinutes < breakEndMinutes &&
          breakEndMinutes < endMinutes
        )
      ) {

        message.textContent =
          `Please make sure the times for ${day} are in order: start, break start, break end, then end.`;

        startSelect.focus();

        return;

      }


      // Save all four times.

      checkinTimes[day] = {

        startTime: startSelect.value,

        displayStartTime:
          startSelect.selectedOptions[0].textContent,

        breakStart: breakStartSelect.value,

        displayBreakStart:
          breakStartSelect.selectedOptions[0].textContent,

        breakEnd: breakEndSelect.value,

        displayBreakEnd:
          breakEndSelect.selectedOptions[0].textContent,

        endTime: endSelect.value,

        displayEndTime:
          endSelect.selectedOptions[0].textContent

      };

    }


    // =====================================
    // COLLECT PROJECT INFORMATION
    // =====================================

    const formData = new FormData(questionsForm);

    const projectData = Object.fromEntries(
      formData.entries()
    );


    // Add selected workdays.

    projectData.workdays = selectedDays;


    // Add each day's schedule.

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
