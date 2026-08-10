# Daniel Nudelman Chatbot (RAG & Groq LLM)

A modern, high-performance Retrieval-Augmented Generation (RAG) conversational agent and interactive portfolio dashboard. The project leverages **FastAPI**, **SentenceTransformers**, **FAISS vector indexing**, and **Groq LLM** on the backend, paired with a modern **React + Vite** glassmorphism user interface.

---

## 🌟 Key Features

- **Retrieval-Augmented Generation (RAG)**: Automatically ingests documents, chunks text, generates embeddings with `all-MiniLM-L6-v2`, and builds a vector index using **FAISS**.
- **LLM Integration**: Powered by **Groq API** running `llama-3.3-70b-versatile` for fast and contextually grounded responses.
- **Interactive Modern UI**: React-based frontend built with Vite, featuring custom glassmorphism design, interactive message streaming, rate-limit protection feedback, and an animated tech stack ticker.
- **Resource Downloads & Links**: Quick access to downloadable CV/Resume files, published papers, and social links (GitHub & LinkedIn).
- **Built-in Rate Limiting**: Server-side rate limiting (10 requests per minute) to ensure API safety and cost efficiency.
- **Dockerized Architecture**: Out-of-the-box support for multi-container deployment via Docker Compose.

---

## 🛠️ Tech Stack

### **Backend**
- **Framework**: FastAPI (Python 3.10)
- **Vector Search**: FAISS (`faiss-cpu`)
- **Embeddings**: `sentence-transformers/all-MiniLM-L6-v2` (PyTorch)
- **LLM Provider**: Groq SDK (`llama-3.3-70b-versatile`)
- **Server**: Uvicorn

### **Frontend**
- **Framework**: React 18 + Vite
- **Icons**: Lucide React
- **Styling**: Vanilla CSS (Glassmorphism design system)

### **Infrastructure**
- **Containerization**: Docker & Docker Compose

---

## 📁 Project Structure

```text
ChatBot/
├── backend/
│   ├── main.py              # FastAPI application server & RAG pipeline
│   ├── requirements.txt     # Python dependencies
│   ├── Dockerfile           # Backend container build script
│   └── .dockerignore
├── frontend/
│   ├── src/                 # React components and styling
│   ├── public/              # Static assets and sample documents
│   ├── package.json         # Node.js dependencies & scripts
│   ├── vite.config.js       # Vite build configuration
│   ├── Dockerfile           # Frontend container build script
│   └── .dockerignore
├── data/                    # Corpus text files for RAG indexing (.txt)
├── example/                 # Resume files and PDF references
├── docker-compose.yml       # Docker Compose service definition
├── .gitignore               # Git ignore rules
└── README.md                # Project documentation
```

---

## 🚀 Getting Started

### **Prerequisites**
- [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/) installed.
- A **Groq API Key** (Get one at [console.groq.com](https://console.groq.com/)).
- Optional for local development: Python 3.10+ and Node.js 18+.

---

## ⚡ Quick Start with Docker Compose (Recommended)

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd ChatBot
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory (or export the variable):
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```

3. **Start services with Docker Compose**:
   ```bash
   docker-compose up --build
   ```

4. **Access the application**:
   - **Frontend UI**: `http://localhost:8501`
   - **Backend API**: `http://localhost:8001` (or `http://localhost:8001/docs` for Swagger UI)

---

## 🔧 Local Development Setup (Without Docker)

### **1. Backend Setup**

```bash
# Navigate to backend directory
cd backend

# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set Groq API key
export GROQ_API_KEY="your_groq_api_key_here"  # On Windows PowerShell: $env:GROQ_API_KEY="your_groq_api_key_here"

# Run FastAPI server
uvicorn main:app --reload --port 8000
```

### **2. Frontend Setup**

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```

The frontend will run at `http://localhost:5173` or `http://localhost:8501`.

---

## 📡 API Reference

### **`POST /chat`**
Sends user chat history and gets a context-grounded response from RAG + Groq LLM.

- **Request Body**:
  ```json
  {
    "messages": [
      { "role": "user", "content": "What is Daniel's background?" }
    ]
  }
  ```
- **Response**:
  ```json
  {
    "answer": "Daniel is a Data Scientist and NLP Specialist..."
  }
  ```

### **`GET /health`**
Health check endpoint returning status and current indexed corpus size.

- **Response**:
  ```json
  {
    "status": "ok",
    "index_size": 42
  }
  ```

---

## 📚 Adding Custom Data to the RAG Pipeline

To add new documents or text corpus for the chatbot to index:
1. Place `.txt` files into the `data/` directory.
2. Restart the backend service. On startup, FastAPI will automatically chunk `.txt` files, generate embeddings, and re-build the FAISS vector index.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
