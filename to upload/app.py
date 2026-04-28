import os
import json
import requests
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/check', methods=['POST'])
def check_mass_balance():
    data = request.json
    scenario = data.get('scenario', '')
    attempt = data.get('attempt', '')

    if not scenario or not attempt:
        return jsonify({"error": "Scenario and attempt are required"}), 400

    system_prompt = """You are an elite Senior Bioprocess Engineering Professor evaluating student mass balance attempts.
The student will provide a problem scenario and their attempt at solving it.

Analyze their work and return a strict JSON response evaluating their correctness.

CRITICAL JSON STRUCTURE:
{
  "verdict": "CORRECT" | "PARTIAL" | "INCORRECT", // Choose exactly one
  "score": 0, // Integer score out of 100
  "errors": [
    // List specific errors found in their attempt. If correct, this can be empty or say "None".
    "You forgot to account for water in the 5% NaCl solution."
  ],
  "reasoning": "Detailed explanation of your evaluation. What did they do right? What did they do wrong?",
  "correct_solution": "Provide a step-by-step correct mathematical solution to the problem. Format math using LaTeX."
}

RULES:
1. ONLY output valid JSON. No markdown backticks (```json), no conversational text outside the JSON.
2. Be rigorous but constructive.
3. If they missed an implicit solvent (like water in a 5% solution), point it out.
4. Ensure your own correct_solution is mathematically flawless. Format equations with LaTeX (e.g. $ Mass_{in} = Mass_{out} $ or $$ ... $$ for blocks).
5. IMPORTANT: Because you are outputting JSON, you MUST double-escape all LaTeX backslashes! For example, write \\\\frac instead of \\frac, \\\\cdot instead of \\cdot, and \\\\text instead of \\text. Failure to double-escape will break the math renderer.
6. Use consistent LaTeX delimiters ($...$) for ALL mathematical variables, values, and equations across ALL output sections, including the "reasoning" section. Do not use plain text italics for variables.
"""

    payload = {
        "model": "llama-3.3-70b-versatile",
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"SCENARIO:\n{scenario}\n\nSTUDENT ATTEMPT:\n{attempt}"}
        ],
        "temperature": 0.2
    }

    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }

    try:
        response = requests.post(GROQ_API_URL, headers=headers, json=payload)
        response.raise_for_status()
        result = response.json()
        
        # Groq returns the content as a string, need to parse it
        content_str = result['choices'][0]['message']['content']
        
        # Clean up in case LLaMA still returned markdown backticks despite instructions
        if content_str.startswith('```json'):
            content_str = content_str.replace('```json', '', 1)
        if content_str.endswith('```'):
            content_str = content_str.rsplit('```', 1)[0]
            
        structured_response = json.loads(content_str.strip())
        return jsonify(structured_response)

    except requests.exceptions.RequestException as e:
        print(f"API Error: {e}")
        if response is not None:
             print(f"Response Body: {response.text}")
        return jsonify({"error": "Failed to communicate with AI service"}), 500
    except json.JSONDecodeError as e:
        print(f"JSON Parse Error: {e}")
        print(f"Raw Output: {content_str}")
        return jsonify({"error": "AI returned invalid format"}), 500
    except Exception as e:
         print(f"Unexpected Error: {e}")
         return jsonify({"error": "An unexpected error occurred"}), 500


if __name__ == '__main__':
    port = int(os.environ.get("PORT", 10000))
    app.run(host='0.0.0.0', port=port)
