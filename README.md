# CodePilot AI 

CodePilot AI is a context-aware, intelligent coding assistant designed to integrate directly with LeetCode.

Unlike traditional AI chatbots that require manual copy-pasting, CodePilot AI runs inside your browser, automatically extracts problem descriptions and your active code, and injects optimized, interview-ready solutions directly into the LeetCode Monaco editor.

---

## Project Purpose

Technical interview preparation and competitive programming can be intense and time-consuming. CodePilot AI bridges the gap between getting stuck and discovering optimal solutions.

With a multi-mode intelligent engine, developers can:

* Instantly generate auto-typed solutions to complex algorithmic problems
* Receive structured conceptual hints without spoilers (simulating real interviews)
* Learn optimal time and space complexity strategies with academic-style explanations
* Understand patterns such as sliding window, DP, graph traversal, binary search, and more

---

## Architecture Overview

CodePilot AI follows a modern, decoupled architecture consisting of a lightweight Chrome extension frontend and a high-performance Python backend.

### 1️⃣ Chrome Extension (Frontend)

Built using **Manifest V3**, the extension:

* Uses a waterfall DOM scraping mechanism to reliably extract:

  * Problem title
  * Problem description
  * Selected programming language
* Reads starter code directly from LeetCode's hidden Monaco `textarea`
* Injects AI-generated solutions seamlessly back into the editor
* Works natively inside LeetCode's dynamic React UI

This ensures zero manual copying and a frictionless workflow.

---

### 2️⃣ FastAPI Server (Backend)

The backend is powered by an asynchronous FastAPI server.

It:

* Receives structured problem data from the extension
* Performs intelligent prompt routing
* Formats strict system prompts
* Sends requests to an LLM via Hugging Face Inference API
* Returns clean, compilable responses

#### 🔀 Prompt Routing Modes

Depending on the selected mode, the backend changes AI behavior dynamically:

* **Fast Mode** → Outputs raw, production-ready code
* **Interview Mode** → Provides structured hints like an interviewer
* **Learning Mode** → Explains algorithm patterns step-by-step
* **Optimal Mode** → Focuses strictly on achieving best possible time/space complexity

---

### 3️⃣ LLM Processing

The backend connects securely to the Hugging Face Inference API using models such as:

* Meta-Llama-3-8B-Instruct

The response is cleaned to:

* Remove markdown artifacts
* Avoid unnecessary commentary
* Ensure directly executable output

---

## How to Run the Project

### ✅ Prerequisites

* Google Chrome
* Python 3.9+
* Hugging Face account
* Hugging Face API Token

---

## 🔧 Step 1: Backend Setup

1. Clone the repository and navigate to the backend folder:

```bash
cd backend
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Create a `.env` file inside the `backend/` directory:

```
HF_API_TOKEN=your_huggingface_token_here
```

4. Start the FastAPI development server:

```bash
fastapi dev main.py
```

The server will start at:

```
http://127.0.0.1:8000
```

---

## Step 2: Chrome Extension Setup

1. Open Chrome and navigate to:

```
chrome://extensions/
```

2. Enable **Developer Mode** (top-right corner)
3. Click **Load Unpacked**
4. Select the `extension/` folder from this repository

The extension will now appear in your Chrome toolbar.

---

## Step 3: Usage

1. Navigate to any LeetCode problem
2. Click the CodePilot AI extension icon
3. Select your desired mode
4. Click **Analyze & Solve**
5. Watch the AI generate the solution directly inside the editor

---

## Deployment

The backend is designed for seamless cloud deployment.

### Deploying on Render

1. Connect your GitHub repository to Render
2. Create a new Web Service
3. Set:

   * **Build Command:**

     ```bash
     pip install -r requirements.txt
     ```
   * **Start Command:**

     ```bash
     uvicorn main:app --host 0.0.0.0 --port 10000
     ```
4. Add your environment variable:

   * `HF_API_TOKEN`

Your API will then be live and accessible to the extension.

---

## Project Structure

```
CodePilot-AI/
│
├── backend/
│   ├── main.py
│   ├── routes/
│   ├── services/
│   ├── prompts/
│   ├── requirements.txt
│   └── .env
│
├── extension/
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.js
│   ├── content.js
│   └── styles.css
│
└── README.md
```

---

## Security Notes

* API tokens are stored securely using environment variables
* No tokens are exposed in frontend code
* All requests are routed through the backend

---

## Future Improvements

* Support for multiple LLM providers
* Adaptive model selection based on problem difficulty
* Local LLM fallback mode
* Performance analytics dashboard
* Code quality scoring system

---

## Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Submit a pull request

---

## License

This project is intended for educational purposes.
