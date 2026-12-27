type BusinessType = "bakery" | "cafe" | "roofing";

interface EstimateValues {
  age: number;
  coverage: number;
  businessType: BusinessType;
  zip: string;
}

interface Place {
  city: string;
  state: string;
}

interface ZipPlace {
  "place name": string;
  "state abbreviation": string;
}

interface ZipResponse {
  places: ZipPlace[];
}

function mustFind<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (element === null) {
    throw new Error(`Element not found: ${selector}`);
  }
  return element;
}

const form = mustFind<HTMLFormElement>("#estimate-form");
const ageField = mustFind<HTMLInputElement>("#age");
const coverageField = mustFind<HTMLInputElement>("#coverage");
const businessTypeField = mustFind<HTMLSelectElement>("#business-type");
const zipField = mustFind<HTMLInputElement>("#zip");
const ageError = mustFind<HTMLParagraphElement>("#age-error");
const coverageError = mustFind<HTMLParagraphElement>("#coverage-error");
const businessTypeError = mustFind<HTMLParagraphElement>(
  "#business-type-error",
);
const zipError = mustFind<HTMLParagraphElement>("#zip-error");
const result = mustFind<HTMLParagraphElement>("#result");
const startOverButton = mustFind<HTMLButtonElement>("#start-over");
const submitButton = mustFind<HTMLButtonElement>('button[type="submit"]');

function showError(
  field: HTMLInputElement | HTMLSelectElement,
  errorParagraph: HTMLParagraphElement,
  message: string,
): void {
  errorParagraph.textContent = message;
  field.setAttribute("aria-invalid", "true");
}

function clearMessages(): void {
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

function parseBusinessType(text: string): BusinessType | null {
  if (text === "bakery" || text === "cafe" || text === "roofing") {
    return text;
  }
  return null;
}

function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

async function lookupPlace(zip: string): Promise<Place | null> {
  const response = await fetch(`https://api.zippopotam.us/us/${zip}`);

  if (response.status === 404) {
    return null;
  } else if (!response.ok) {
    throw new Error(`ZIP service answered ${response.status}`);
  }

  const data: ZipResponse = await response.json();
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
  const businessType = parseBusinessType(businessTypeField.value);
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

  if (businessType === null) {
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
    const firstInvalid = form.querySelector<HTMLElement>(
      '[aria-invalid="true"]',
    );
    if (firstInvalid !== null) {
      firstInvalid.focus();
    }
    return;
  }

  if (businessType === null) {
    return;
  }

  const values: EstimateValues = { age, coverage, businessType, zip: zipText };

  const rates: Record<BusinessType, number> = {
    bakery: 2,
    cafe: 3,
    roofing: 9,
  };

  let ageFactor = 1;
  if (values.age <= 24) {
    ageFactor = 1.5;
  } else if (values.age >= 60) {
    ageFactor = 1.25;
  }

  const premium = Math.round(
    (values.coverage / 1000) * rates[values.businessType] * ageFactor,
  );

  result.textContent = "Checking your ZIP code...";
  submitButton.disabled = true;
  startOverButton.disabled = true;

  try {
    const place = await lookupPlace(values.zip);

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

    result.textContent = `Estimated yearly premium: ${formatPrice(premium)} for a business in ${place.city}, ${place.state}`;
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
