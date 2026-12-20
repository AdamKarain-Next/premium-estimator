const form = document.querySelector("#estimate-form");
const ageField = document.querySelector("#age");
const coverageField = document.querySelector("#coverage");
const businessTypeField = document.querySelector("#business-type");
const zipField = document.querySelector("#zip");
const ageError = document.querySelector("#age-error");
const coverageError = document.querySelector("#coverage-error");
const businessTypeError = document.querySelector("#business-type-error");
const zipError = document.querySelector("#zip-error");
const result = document.querySelector("#result");
const startOverButton = document.querySelector("#start-over");
const submitButton = document.querySelector('button[type="submit"]');

function showError(field, errorParagraph, message) {
  errorParagraph.textContent = message;
  field.setAttribute("aria-invalid", "true");
}

function clearMessages() {
  ageError.textContent = "";
  coverageError.textContent = "";
  businessTypeError.textContent = "";
  zipError.textContent = "";
  ageField.removeAttribute("aria-invalid");
  coverageField.removeAttribute("aria-invalid");
  businessTypeField.removeAttribute("aria-invalid");
  zipField.removeAttribute("aria-invalid");
  result.textContent = "";
}

async function lookupPlace(zip) {
  const response = await fetch(`https://api.zippopotam.us/us/${zip}`);

  if (response.status === 404) {
    return null;
  } else if (!response.ok) {
    throw new Error(`ZIP service answered ${response.status}`);
  }

  const data = await response.json();
  const place = data.places[0];
  return {
    city: place["place name"],
    state: place["state abbreviation"],
  };
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const ageText = ageField.value;
  const coverageText = coverageField.value;
  const businessType = businessTypeField.value;
  const zipText = zipField.value.trim();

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

  if (zipText === "") {
    showError(zipField, zipError, "Enter your ZIP code.");
    hasError = true;
  } else if (!/^\d{5}$/.test(zipText)) {
    showError(zipField, zipError, "ZIP code must be 5 digits.");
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

  result.textContent = "Checking your ZIP code...";
  submitButton.disabled = true;
  startOverButton.disabled = true;

  try {
    const place = await lookupPlace(zipText);

    if (place === null) {
      result.textContent = "";
      showError(
        zipField,
        zipError,
        "We couldn't find that ZIP code. Check it and try again.",
      );
      zipField.focus();
      return;
    }

    result.textContent = `Estimated yearly premium: $${premium} for a business in ${place.city}, ${place.state}`;
  } catch (error) {
    console.error(error);
    result.textContent =
      "We couldn't check your ZIP code right now. Please try again.";
  } finally {
    submitButton.disabled = false;
    startOverButton.disabled = false;
  }
});

startOverButton.addEventListener("click", () => {
  form.reset();
  clearMessages();
  ageField.focus();
});
