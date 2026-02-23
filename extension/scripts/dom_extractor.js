console.log("CodePilot AI: Pure DOM Scraper Initialized.");

function scrapePageDirectly() {
  // 1. Get the exact page title (e.g., "1. Two Sum")
  let pageTitle = "Unknown Title";
  if (document.title) {
    pageTitle = document.title.split("-")[0].trim();
  }

  // 2. Target the description container using a waterfall method
  let descriptionText = "Description not found.";
  const descriptionSelectors = [
    'div[data-track-load="description_content"]', // Standard wrapper
    "div.elfjS", // Common obfuscated class for the content body
    "div.xFUwe", // Another common wrapper
  ];

  for (const selector of descriptionSelectors) {
    const element = document.querySelector(selector);
    if (element && element.innerText) {
      descriptionText = element.innerText.trim();
      break;
    }
  }

  // Structural Fallback for Description
  if (descriptionText === "Description not found.") {
    const allDivs = document.querySelectorAll("div");
    for (const div of allDivs) {
      if (
        div.innerText &&
        div.innerText.includes("Example 1:") &&
        div.innerText.length < 5000
      ) {
        descriptionText = div.innerText;
        break;
      }
    }
  }

  // 3. Get the selected language reliably from Local Storage
  let language = window.localStorage.getItem("global_lang");

  if (!language) {
    const langSelectors = ["button div.text-xs", 'div[data-cy="lang-select"]'];
    for (const selector of langSelectors) {
      const el = document.querySelector(selector);
      if (el && el.innerText && !el.innerText.includes("Choose")) {
        language = el.innerText;
        break;
      }
    }
  }

  if (!language || language.includes("Choose")) {
    language = "Unknown";
  }

  // 4. Extract the starter code from the Monaco Editor
  let currentCode = "";
  // LeetCode's Monaco editor keeps the actual text value in a hidden textarea
  const editorTextarea = document.querySelector(".monaco-editor textarea");
  if (editorTextarea) {
    currentCode = editorTextarea.value;
  }

  // 5. Build the final payload
  const problemData = {
    title: pageTitle,
    language: language,
    description: descriptionText,
    current_code: currentCode,
    url: window.location.href,
  };

  console.log("CodePilot AI Extracted Data:", problemData);
  return problemData;
}

// We no longer trigger this automatically on load.
// It is now strictly called by popup.js when the user clicks the button.
