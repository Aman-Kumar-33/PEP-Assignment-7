import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from huggingface_hub import InferenceClient
from dotenv import load_dotenv

# Load the API key from the .env file
load_dotenv()

app = FastAPI()

# Enable CORS so the Chrome Extension can talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Define the exact structure we expect from the extension
class ProblemData(BaseModel):
    title: str
    language: str
    description: str
    url: str
    mode: str = "fast"
    current_code: str = ""

# Initialize the Hugging Face Client
HF_TOKEN = os.getenv("HF_API_TOKEN")
client = InferenceClient(
    model="meta-llama/Meta-Llama-3-8B-Instruct", 
    token=HF_TOKEN
)

@app.post("/api/solve")
async def solve_problem(data: ProblemData):
    print(f"Analyzing: {data.title} in {data.language} (Mode: {data.mode})...")
    
    # 1. Dynamic Prompt Routing based on user's selected mode
    match data.mode:
        case "fast":
            system_prompt = (
                "You are a Senior competitive programmer. Return strictly valid, compilable code. "
                "Do not include markdown blocks. Do not include explanations."
            )
            user_prompt = (
                f"Solve '{data.title}' in {data.language}.\n"
                f"Complete this template:\n{data.current_code}"
            )
            
        case "optimal":
            system_prompt = (
                "You are a performance optimization expert. Return strictly valid, compilable code. "
                "Optimize for the absolute best time and space complexity. Include brief comments "
                "inside the code explaining the $O(N)$ complexity. No conversational text."
            )
            user_prompt = (
                f"Provide the mathematically most optimal solution for '{data.title}' in {data.language}.\n"
                f"Complete this template:\n{data.current_code}"
            )
            
        case "interview":
            system_prompt = (
                "You are an expert technical interviewer. DO NOT write the final code. "
                "Provide conceptual hints, suggest data structures, and ask guiding questions "
                "about time complexity. Be conversational and encouraging."
            )
            user_prompt = (
                f"The candidate is trying to solve '{data.title}' in {data.language}.\n"
                f"Problem description: {data.description}\n"
                f"Current progress:\n{data.current_code}\n\n"
                f"Give them a structural hint to unblock them without revealing the exact syntax."
            )
            
        case "learning":
            system_prompt = (
                "You are a patient computer science professor. First, provide a step-by-step "
                "breakdown of the algorithmic pattern needed. Then, provide the final code."
            )
            user_prompt = (
                f"Explain the optimal approach for '{data.title}' in {data.language} as if teaching a student.\n"
                f"Then, complete this template:\n{data.current_code}"
            )
            
        case _:
            # Fallback
            system_prompt = "You are a helpful coding assistant. Provide the code."
            user_prompt = f"Solve '{data.title}' in {data.language}.\n{data.current_code}"

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt}
    ]
    
    try:
        response = client.chat_completion(messages=messages, max_tokens=1000)
        solution = response.choices[0].message.content.strip()
        
        # Clean markdown backticks for code-heavy modes
        if data.mode in ["fast", "optimal"] and solution.startswith("```"):
            lines = solution.split("\n")
            if len(lines) > 2:
                solution = "\n".join(lines[1:-1])
        
        return {
            "status": "success",
            "code": solution,
            "mode": data.mode # Send the mode back to the frontend
        }
        
    except Exception as e:
        print(f"CodePilot AI LLM Error: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate solution from Hugging Face.")