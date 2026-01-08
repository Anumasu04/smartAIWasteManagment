function analyzeWaste() {
  const fileInput = document.getElementById("imageInput");
  const file = fileInput.files[0];
  const resultContainer = document.getElementById("result-container");
  const resultText = document.getElementById("result");
  const loader = document.getElementById("loader");

  if (!file) {
    alert("Please select an image");
    return;
  }

  // UI: Show loader, clear previous result
  resultContainer.classList.remove("hidden");
  loader.classList.remove("hidden");
  resultText.innerHTML = "";

  const formData = new FormData();
  formData.append("image", file);

  fetch("http://127.0.0.1:5000/predict", {
    method: "POST",
    body: formData
  })
    .then(response => response.json())
    .then(data => {
      // UI: Hide loader, show result
      loader.classList.add("hidden");

      // Check if error in response (e.g. 500 from server caught as json)
      if (data.error) {
        throw new Error(data.error);
      }

      resultText.innerHTML = `
      <div style="font-size: 0.9rem; color: var(--text-gray); margin-bottom: 0.25rem;">Detected Waste Type</div>
      <div style="font-size: 1.5rem; font-weight: 700; color: var(--primary); margin-bottom: 0.5rem;">${data.waste_type}</div>
      <div style="font-size: 0.875rem; color: var(--text-gray); background: rgba(0,0,0,0.05); display: inline-block; padding: 4px 12px; border-radius: 20px;">
        Confidence: ${(parseFloat(data.confidence) * 100).toFixed(1)}%
      </div>
    `;
    })
    .catch(error => {
      loader.classList.add("hidden");
      resultText.innerHTML = `
        <div style="color: #ef4444; font-weight: 500; display: flex; align-items: center; justify-content: center; gap: 8px;">
            <i class="fas fa-exclamation-circle"></i> 
            <span>Server Error: ${error.message || "Could not connect to AI"}</span>
        </div>
    `;
      console.error("Error:", error);
    });
}
