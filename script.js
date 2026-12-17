const form = document.querySelector("#estimate-form");
const ageField = document.querySelector("#age");
const coverageField = document.querySelector("#coverage");
const businessTypeField = document.querySelector("#business-type");
const ageError = document.querySelector("#age-error");
const coverageError = document.querySelector("#coverage-error");
const businessTypeError = document.querySelector("#business-type-error");
const result = document.querySelector("#result");
const startOverButton = document.querySelector("#start-over");

function showError(field, errorParagraph, message) {
  errorParagraph.textContent = message;
  field.setAttribute("aria-invalid", "true");
}

function clearMessages() {
  ageError.textContent = "";
  coverageError.textContent = "";
  businessTypeError.textContent = "";
  ageField.removeAttribute("aria-invalid");
  coverageField.removeAttribute("aria-invalid");
  businessTypeField.removeAttribute("aria-invalid");
  result.textContent = "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const ageText = ageField.value;
  const coverageText = coverageField.value;
  const businessType = businessTypeField.value;

  clearMessages();

  const age = Number(ageText);
  const coverage = Number(coverageText);
  let hasError = false;

  if (ageText === "") {
    showError(ageField, ageError, "Enter your age.");
    hasError = true;
  } else if (!Number.isInteger(age) || age < 18 || age > 100) {
    showError(ageField, ageError, "Age must be a whole number from 18 to 100.");
    hasError = true;
  }

  if (coverageText === "") {
    showError(coverageField, coverageError, "Enter a coverage amount.");
    hasError = true;
  } else if (Number.isNaN(coverage) || coverage < 10000 || coverage > 1000000) {
    showError(
      coverageField,
      coverageError,
      "Coverage must be from 10,000 to 1,000,000 dollars.",
    );
    hasError = true;
  }

  if (businessType === "") {
    showError(businessTypeField, businessTypeError, "Choose a business type.");
    hasError = true;
  }

  if (hasError) {
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }
  const rates = { bakery: 2, cafe: 3, roofing: 9 };

  let ageFactor = 1;
  if (age <= 24) {
    ageFactor = 1.5;
  } else if (age >= 60) {
    ageFactor = 1.25;
  }

  const premium = Math.round(
    (coverage / 1000) * rates[businessType] * ageFactor,
  );
  result.textContent = `Estimated yearly premium: $${premium}`;
});

startOverButton.addEventListener("click", () => {
  form.reset();
  clearMessages();
  ageField.focus();
});
