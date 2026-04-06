# 🛡️ Real-Time Hate Speech Detection System

An end-to-end Machine Learning web application designed to automatically detect, assess, and moderate toxic language, hate speech, threats, and insults in real-time. Built with a **React (Vite) + Tailwind CSS** frontend and a **FastAPI** Python backend powered by the [Detoxify](https://github.com/unitaryai/detoxify) BERT model.

This project was built to demonstrate how automated machine learning models can be seamlessly integrated into modern web infrastructure (like live comment sections and moderation dashboards) to help maintain safe and respectful digital environments.

---

## ✨ Features and Capabilities

The platform consists of three distinct modules operating in real-time:

1. **Analysis Sandbox (Home Page)**
   - Allows users to type raw text or insert sample payloads.
   - Provides an immediate breakdown of granular toxicity metrics (identity attacks, insults, threats, obscenities) through dynamic progress bars.
   - Outputs the maximum toxicity score and dominant classification.

2. **Simulation Environment (Video Demo Page)**
   - Simulates a YouTube-style video player environment with a live comment section.
   - Implements **active moderation**: If a user submits a comment with a toxicity score exceeding `0.85`, it is instantaneously blocked. 
   - Clean, safe comments merge smoothly into the public comment feed.

3. **Analytics Dashboard (Moderation Page)**
   - Serves as the "Admin Backend" providing top-level statistics.
   - **Recharts Integration:** Features Pie Charts (Approved vs. Rejected ratios) and Bar Charts (Dominant toxic categories).
   - **Comment Log Matrix:** An exhaustive, sortable table storing every payload that hit the backend, highlighting rejected queries indicating exactly when and why they failed.

---

## 🛠️ Technology Stack

**Frontend:**
- [React 19](https://react.dev/) (via [Vite](https://vitejs.dev/))
- [Tailwind CSS v3](https://tailwindcss.com/) for beautiful, responsive utility-first design.
- [React Router v7](https://reactrouter.com/) for flawless client-side routing.
- [Recharts](https://recharts.org/) for beautiful, interactive SVG charts.

**Backend:**
- [FastAPI](https://fastapi.tiangolo.com/) for a lightning-fast asynchronous Python API serving.
- [Detoxify](https://github.com/unitaryai/detoxify) which utilizes the HuggingFace `transformers` library to run the Jigsaw BERT model.
- [PyTorch](https://pytorch.org/) backend tensor engine.

---

## 🚀 Getting Started

Follow the instructions below to run the application on your local machine.

### 1. Start the Machine Learning Backend

First, open your primary terminal and navigate into the backend folder. It is recommended to use a Python virtual environment.

```bash
cd backend

# Create and activate a virtual environment (optional but recommended)
python -m venv venv
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

# Install the Python dependencies (FastAPI, Detoxify, PyTorch, etc.)
pip install -r requirements.txt

# Run the FastAPI server via Uvicorn
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
> **Note:** The very first time the backend receives a request, the `transformers` library will silently download the pre-trained `original` BERT weights (a few hundred megabytes) into your cache. Subsequent boots will be instantaneous.

### 2. Start the React Frontend

Open a **second** terminal window and run the Vite architecture.

```bash
cd frontend

# Install Node modules dependencies
npm install

# Start the Vite development server
npm run dev
```

The application will now be running correctly! Open your browser and navigate to `http://localhost:5173`. 

---

## 🧠 Note on Model Bias
NLP pipelines like the one demonstrated here are trained on massive public datasets. As an automated toxicity detector, the model may occasionally exhibit biases by incorrectly flagging neutral text containing specific regional or identity vocabulary. This codebase is built purely for educational demonstration, indicating how one could plug ML models securely into production. It should not be used defensively in isolation without human-in-the-loop (HITL) manual reviews.
