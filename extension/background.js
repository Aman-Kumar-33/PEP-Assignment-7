// extension/background.js

console.log("CodePilot AI: Background service worker initialized.");

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // Listen for the specific action sent by dom_extractor.js
  if (request.action === "PROBLEM_EXTRACTED") {
    console.log("Background: Received problem payload", request.payload);

    // Forward the data to your local FastAPI backend
    fetch("http://127.0.0.1:8000/api/solve", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request.payload),
    })
      .then((response) => response.json())
      .then((data) => {
        console.log("Background: Received response from FastAPI!", data);

        // Send a success message back
        sendResponse({ status: "success", backend_data: data });
      })
      .catch((error) => {
        console.error(
          "Background: Failed to connect to FastAPI server.",
          error,
        );
        sendResponse({ status: "error", message: "Backend unreachable." });
      });

    // Return true to indicate we will send the response asynchronously (after the fetch completes)
    return true;
  }
});
