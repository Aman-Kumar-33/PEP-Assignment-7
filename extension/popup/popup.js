document.getElementById("generate-btn").addEventListener("click", async () => {
  const responsePanel = document.getElementById("response-panel");
  const loadingText = document.getElementById("loading");
  const mode = document.getElementById("mode-selector").value;

  responsePanel.style.display = "none";
  loadingText.style.display = "block";

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    // 1. Extract the data
    const injectionResults = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        // Check if the script exists on the page
        if (typeof scrapePageDirectly === "function") {
          return scrapePageDirectly();
        }
        return null;
      },
    });

    const problemData = injectionResults[0].result;

    // --- THE FIX ---
    // If problemData is null, throw a friendly error instead of crashing
    if (!problemData) {
      throw new Error(
        "Extension updated. Please refresh the LeetCode page and try again.",
      );
    }

    // Now it is safe to assign the mode
    problemData.mode = mode;

    // 2. Fetch the solution from FastAPI
    const response = await fetch("http://127.0.0.1:8000/api/solve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(problemData),
    });

    const backendData = await response.json();

    // 3. Display it in the popup
    loadingText.style.display = "none";
    responsePanel.style.display = "block";
    responsePanel.innerText = backendData.code || backendData.detail;

    // 4. Inject the code directly into the LeetCode editor
    // 4. THE MAGIC: Inject the code directly into the LeetCode editor
    // Only inject if the mode is meant to return raw code
    if (
      backendData.status === "success" &&
      (backendData.mode === "fast" || backendData.mode === "optimal")
    ) {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (generatedCode) => {
          const editorInput = document.querySelector(".monaco-editor textarea");
          if (editorInput) {
            editorInput.focus();
            editorInput.select();
            document.execCommand("insertText", false, generatedCode);
          }
        },
        args: [backendData.code],
      });
    }
  } catch (error) {
    loadingText.style.display = "none";
    responsePanel.style.display = "block";
    responsePanel.innerText = "Error: " + error.message;
  }
});
