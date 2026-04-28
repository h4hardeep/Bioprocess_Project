# ⚗️ AI Mass Balance Checker

> **Professor-Level Evaluation Simulator for Bioprocess Engineering**  
> Built with Flask · Groq API (LLaMA 3.3 70B) · KaTeX · Vanilla JS

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue?logo=python)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-3.x-black?logo=flask)](https://flask.palletsprojects.com)
[![Groq](https://img.shields.io/badge/Groq-LLaMA_3.3_70B-orange)](https://groq.com)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## 📌 Overview

The **AI Mass Balance Checker** is a full-stack web application that acts as an automated engineering tutor. Students enter a process scenario (e.g., an evaporator, mixer, or bioreactor problem) and their hand-written mass balance attempt. The system evaluates the submission using a large language model and returns:

- ✅ / ⚠️ / ❌ **Verdict** — `CORRECT`, `PARTIAL`, or `INCORRECT`
- 🎯 **Score** out of 100
- 🔍 **Identified Errors** with specific feedback
- 🧠 **AI Reasoning** explaining the evaluation
- 📐 **Step-by-step Correct Solution** with LaTeX math rendering

---

## 🗂️ Project Structure

```
Bioprocess_Project/
├── app.py                    # Flask backend — proxies to Groq API
├── requirements.txt          # Python dependencies
├── .gitignore                # Excludes .env and junk files
├── README.md                 # This file
├── Report_Hardeep_Singh.md   # Technical evaluation report
│
├── templates/
│   └── index.html            # Jinja2 HTML template
│
└── static/
    ├── app.js                # Frontend logic + KaTeX rendering
    └── styles.css            # Glassmorphism dark-mode UI
```

---

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/h4hardeep/mass-balance.git
cd mass-balance
```

### 2. Create a Virtual Environment
```bash
python -m venv venv
venv\Scripts\activate      # Windows
# source venv/bin/activate  # macOS/Linux
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure Your API Key
Create a `.env` file in the project root:
```
GROQ_API_KEY=your_groq_api_key_here
```
> 🔑 Get a free API key at [console.groq.com](https://console.groq.com)

### 5. Run the App
```bash
python app.py
```
Open your browser at **http://localhost:5000**

---

## 🛠️ Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Backend    | Python 3, Flask, Flask-CORS       |
| AI Engine  | Groq API — `llama-3.3-70b-versatile` |
| Frontend   | Vanilla JS, HTML5                 |
| Math       | KaTeX (LaTeX rendering)           |
| Icons      | Phosphor Icons                    |
| Fonts      | Google Fonts — Inter, Outfit      |

---

## ✨ Features

- 📝 **Live LaTeX Preview** — math renders in real-time as you type
- ⌨️ **Keyboard Shortcut** — `Ctrl+Enter` to submit
- 📋 **Copy Solution** — one-click copy of the AI's derivation
- 🎨 **Glassmorphism UI** — animated dark-mode design
- 🔒 **Secure** — API key never exposed to the client

---

## 📄 Assignment Report

A formal technical report (`Report_Hardeep_Singh.md`) is included, covering:
1. **Technical Limitations** — Stoichiometric complexity, VLE, unit parsing failures
2. **Pedagogical Reflection** — Insights from building the checker
3. **Professional Extensions** — MFA, elemental balancing, SCADA/OsiSoft PI integration

---

## 👨‍🎓 Author

**Hardeep Singh** — Roll No. 25111021  
Department of Biotechnology  
Supervisor: Dr. Prangya Ranjan Rout
