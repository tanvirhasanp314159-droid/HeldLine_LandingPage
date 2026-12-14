/* =========================================
   THE HELD LINE - JAVASCRIPT
========================================= */

/* MOBILE NAVIGATION */

const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
        navigation.classList.toggle("open");
    });

    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navigation.classList.remove("open");
        });
    });
}


/* =========================================
   REGISTRATION FORM
========================================= */

const registrationForm = document.getElementById("registration-form");

if (registrationForm) {

    const stepOne = document.getElementById("step-1");
    const stepTwo = document.getElementById("step-2");

    const nextButton = document.querySelector(".next-button");
    const backButton = document.getElementById("back-button");

    const stepLabel = document.getElementById("step-label");
    const progressNumber = document.getElementById("progress-number");
    const progressBar = document.getElementById("progress-bar");
    const progressTrack = document.getElementById("progress-track");

    const formMessage = document.getElementById("form-message");
    const birthdayInput = document.getElementById("birthday");

    let currentStep = 1;


    /* SHOW STEP */

    function showStep(step) {

        currentStep = step;

        stepOne.classList.toggle("active", step === 1);
        stepTwo.classList.toggle("active", step === 2);

        if (step === 1) {
            stepLabel.textContent = "Step 1 of 2 — About You";
            progressNumber.textContent = "50%";
            progressBar.style.width = "50%";
            progressTrack.setAttribute("aria-valuenow", "50");
        } else {
            stepLabel.textContent = "Step 2 of 2 — Preferences";
            progressNumber.textContent = "100%";
            progressBar.style.width = "100%";
            progressTrack.setAttribute("aria-valuenow", "100");
        }

        formMessage.textContent = "";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }


    /* VALIDATE CURRENT STEP */

    function validateStep(step) {

        const activeStep = step === 1 ? stepOne : stepTwo;

        const fields = activeStep.querySelectorAll(
            "input, select, textarea"
        );

        for (const field of fields) {

            if (field.disabled) {
                continue;
            }

            if (!field.checkValidity()) {
                field.reportValidity();
                return false;
            }
        }

        return true;
    }


    /* AGE VALIDATION */

    function isAtLeast18(birthday) {

        if (!birthday) {
            return false;
        }

        const birthDate = new Date(birthday + "T00:00:00");
        const today = new Date();

        let age = today.getFullYear() - birthDate.getFullYear();

        const monthDifference =
            today.getMonth() - birthDate.getMonth();

        if (
            monthDifference < 0 ||
            (
                monthDifference === 0 &&
                today.getDate() < birthDate.getDate()
            )
        ) {
            age--;
        }

        return age >= 18;
    }


    /* NEXT BUTTON */

    nextButton.addEventListener("click", () => {

        if (!validateStep(1)) {
            return;
        }

        if (!isAtLeast18(birthdayInput.value)) {
            birthdayInput.setCustomValidity(
                "You must be at least 18 years old to register."
            );

            birthdayInput.reportValidity();
            birthdayInput.setCustomValidity("");

            return;
        }

        showStep(2);
    });


    /* BACK BUTTON */

    backButton.addEventListener("click", () => {
        showStep(1);
    });


    /* WORKDAY TIME FIELDS */

    const workdayItems = document.querySelectorAll(".workday-item");

    workdayItems.forEach(item => {

        const checkbox = item.querySelector(
            'input[type="checkbox"]'
        );

        const timeFields = item.querySelector(".time-fields");
        const timeInputs = timeFields.querySelectorAll(
            'input[type="time"]'
        );

        checkbox.addEventListener("change", () => {

            const selected = checkbox.checked;

            timeFields.hidden = !selected;

            timeInputs.forEach(input => {
                input.disabled = !selected;
                input.required = selected;

                if (!selected) {
                    input.value = "";
                }
            });
        });
    });


    /* CHECK THAT END TIME IS AFTER START TIME */

    function validateWorkdayTimes() {

        const selectedDays = document.querySelectorAll(
            'input[name="workdays"]:checked'
        );

        for (const day of selectedDays) {

            const dayName = day.value;

            const startInput = document.querySelector(
                `[name="start_${dayName}"]`
            );

            const endInput = document.querySelector(
                `[name="end_${dayName}"]`
            );

            if (!startInput.value || !endInput.value) {
                continue;
            }

            if (endInput.value <= startInput.value) {

                endInput.setCustomValidity(
                    "End time must be later than start time."
                );

                endInput.reportValidity();
                endInput.setCustomValidity("");

                return false;
            }
        }

        return true;
    }


    /* FORM SUBMISSION */

    registrationForm.addEventListener("submit", event => {

        event.preventDefault();

        if (currentStep !== 2) {
            return;
        }

        if (!validateStep(2)) {
            return;
        }

        if (!validateWorkdayTimes()) {
            return;
        }

        const formData = new FormData(registrationForm);

        const registrationData = {};

        formData.forEach((value, key) => {

            if (registrationData[key]) {

                if (!Array.isArray(registrationData[key])) {
                    registrationData[key] = [
                        registrationData[key]
                    ];
                }

                registrationData[key].push(value);

            } else {
                registrationData[key] = value;
            }
        });

        console.log("Registration information:", registrationData);

        formMessage.textContent =
            "Your information has been validated successfully. Database submission has not been connected yet.";

        formMessage.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });

}
