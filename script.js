
// MOBILE NAVIGATION
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");

function closeMenu() {
  if (!navigation || !menuButton) return;
  navigation.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });
}

// OPTIONAL HOME PAGE REGISTER BUTTON
const registerButton = document.querySelector("#register-button");
const registrationMessage = document.querySelector("#registration-message");

if (registerButton && registrationMessage) {
  registerButton.addEventListener("click", () => {
    registrationMessage.hidden = false;
  });
}

// REGISTRATION FORM
const form = document.querySelector("#registration-form");

if (form) {
  const stepOne = document.querySelector("#step-1");
  const stepTwo = document.querySelector("#step-2");
  const nextButton = document.querySelector(".next-button");
  const backButton = document.querySelector("#back-button");
  const message = document.querySelector("#form-message");
  const progressBar = document.querySelector("#progress-bar");
  const progressNumber = document.querySelector("#progress-number");
  const progressTrack = document.querySelector("#progress-track");
  const stepLabel = document.querySelector("#step-label");

  let currentStep = 1;

  function showStep(step) {
    currentStep = step;

    stepOne.classList.toggle("active", step === 1);
    stepTwo.classList.toggle("active", step === 2);

    const progress = step === 1 ? 50 : 100;

    progressBar.style.width = `${progress}%`;
    progressNumber.textContent = `${progress}%`;
    progressTrack.setAttribute("aria-valuenow", String(progress));

    stepLabel.textContent = step === 1
      ? "Step 1 of 2 — About You"
      : "Step 2 of 2 — Your Preferences";

    message.textContent = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // CHECK ONLY THE VISIBLE STEP
  function validateStep(stepElement) {
    const fields = [...stepElement.querySelectorAll(
      "input, select, textarea"
    )].filter(field => !field.disabled);

    for (const field of fields) {
      if (!field.checkValidity()) {
        field.reportValidity();
        field.focus();
        return false;
      }
    }

    return true;
  }

  // CHECK USER IS AT LEAST 18
  function isAtLeast18(birthdayValue) {
    if (!birthdayValue) return false;

    const birthday = new Date(`${birthdayValue}T00:00:00`);
    const today = new Date();

    let age = today.getFullYear() - birthday.getFullYear();

    const birthdayHasNotOccurred =
      today.getMonth() < birthday.getMonth() ||
      (today.getMonth() === birthday.getMonth() &&
       today.getDate() < birthday.getDate());

    if (birthdayHasNotOccurred) age--;

    return age >= 18;
  }

  nextButton.addEventListener("click", () => {
    if (!validateStep(stepOne)) return;

    const birthday = form.elements.birthday.value;

    if (!isAtLeast18(birthday)) {
      form.elements.birthday.setCustomValidity(
        "You must be at least 18 years old to register."
      );
      form.elements.birthday.reportValidity();
      form.elements.birthday.setCustomValidity("");
      return;
    }

    showStep(2);
  });

  backButton.addEventListener("click", () => {
    showStep(1);
  });

  // SHOW/HIDE TIME FIELDS FOR EACH SELECTED DAY
  document.querySelectorAll('input[name="workdays"]').forEach(dayCheckbox => {
    dayCheckbox.addEventListener("change", () => {
      const item = dayCheckbox.closest(".workday-item");
      const timeFields = item.querySelector(".time-fields");
      const inputs = timeFields.querySelectorAll("input");

      timeFields.hidden = !dayCheckbox.checked;

      inputs.forEach(input => {
        input.disabled = !dayCheckbox.checked;
        input.required = dayCheckbox.checked;

        if (!dayCheckbox.checked) {
          input.value = "";
          input.setCustomValidity("");
        }
      });
    });
  });

  // END TIME MUST BE AFTER START TIME
  function validateWorkdayTimes() {
    const selectedDays = document.querySelectorAll(
      'input[name="workdays"]:checked'
    );

    for (const dayCheckbox of selectedDays) {
      const day = dayCheckbox.value;
      const start = form.elements[`start_${day}`];
      const end = form.elements[`end_${day}`];

      start.setCustomValidity("");
      end.setCustomValidity("");

      if (!start.value || !end.value) {
        const missing = !start.value ? start : end;
        missing.setCustomValidity("Please enter both start and end times.");
        missing.reportValidity();
        missing.focus();
        return false;
      }

      if (end.value <= start.value) {
        end.setCustomValidity("End time must be later than start time.");
        end.reportValidity();
        end.focus();
        return false;
      }
    }

    return true;
  }

  // FINAL SUBMISSION
  form.addEventListener("submit", event => {
    event.preventDefault();

    if (currentStep === 1) {
      if (!validateStep(stepOne)) return;
      showStep(2);
      return;
    }

    if (!validateStep(stepTwo)) return;

    if (!validateWorkdayTimes()) return;

    const birthday = form.elements.birthday.value;

    if (!isAtLeast18(birthday)) {
      showStep(1);
      form.elements.birthday.setCustomValidity(
        "You must be at least 18 years old to register."
      );
      form.elements.birthday.reportValidity();
      form.elements.birthday.setCustomValidity("");
      return;
    }

    // Collect form values for future backend integration.
    const formData = new FormData(form);
    const registrationData = Object.fromEntries(formData.entries());

    registrationData.workdays = [...form.querySelectorAll(
      'input[name="workdays"]:checked'
    )].map(day => ({
      day: day.value,
      start: form.elements[`start_${day.value}`].value,
      end: form.elements[`end_${day.value}`].value
    }));

    // This is a frontend demonstration only.
    // No database or phone verification is connected yet.
    console.log("Registration information:", registrationData);

    message.textContent =
      "Your information passed validation. Registration is not yet saved because a backend has not been connected.";
    message.classList.add("success-message");
  });

  showStep(1);
}
