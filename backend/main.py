from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import os
import faiss
import numpy as np
import logging
import time
import threading
from collections import deque
from sentence_transformers import SentenceTransformer
from groq import Groq

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("chatbot-backend")

app = FastAPI(title="ChatBot RAG Backend")

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for rate limiting
rate_limit_lock = threading.Lock()
chat_timestamps = deque()

# Global variables to hold the model, index, and corpus
embedder = None
index = None
corpus = []
client = None

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]

class ChatResponse(BaseModel):
    answer: str

def split_text(text: str, max_tokens: int = 600) -> List[str]:
    paragraphs = text.split("\n\n")
    chunks = []
    current = ""
    for para in paragraphs:
        if len(para.strip()) == 0:
            continue
        if len(current.split()) + len(para.split()) < max_tokens:
            current += para + "\n\n"
        else:
            chunks.append(current.strip())
            current = para + "\n\n"
    if current:
        chunks.append(current.strip())
    return chunks

def get_groq_api_key() -> str:
    key = os.getenv("GROQ_API_KEY")
    if key:
        logger.info("Groq API key loaded from environment variable.")
        return key
    return ""

@app.on_event("startup")
def startup_event():
    global embedder, index, corpus, client
    
    logger.info("Initializing backend server...")
    
    # 1. Initialize Groq client
    api_key = get_groq_api_key()
    if not api_key:
        logger.warning("GROQ_API_KEY is not set. LLM requests will fail.")
    client = Groq(api_key=api_key)

    # 2. Load embedder
    logger.info("Loading SentenceTransformer model...")
    embedder = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')

    # 3. Read and index data corpus
    data_dir = os.getenv("DATA_DIR", "data")
    if not os.path.exists(data_dir):
        logger.warning(f"Data directory '{data_dir}' does not exist! Starting with empty corpus.")
        # Create an empty dummy index
        index = faiss.IndexFlatL2(384) # MiniLM embedding size is 384
        return

    logger.info(f"Reading txt files from data directory: {data_dir}")
    chunks = []
    for filename in os.listdir(data_dir):
        if filename.endswith(".txt"):
            filepath = os.path.join(data_dir, filename)
            logger.info(f"Indexing file: {filepath}")
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    text = f.read()
                    chunks += split_text(text)
            except Exception as e:
                logger.error(f"Error reading {filepath}: {e}")

    if not chunks:
        logger.warning("No data found in txt files. Starting with empty corpus.")
        index = faiss.IndexFlatL2(384)
        return

    corpus = chunks
    logger.info(f"Total chunks created: {len(corpus)}")

    # 4. Create FAISS index
    logger.info("Encoding corpus and building FAISS index...")
    corpus_embeddings = embedder.encode(corpus, convert_to_tensor=False)
    corpus_embeddings = np.array(corpus_embeddings).astype("float32")

    index = faiss.IndexFlatL2(corpus_embeddings.shape[1])
    index.add(corpus_embeddings)
    logger.info("FAISS index successfully built!")

@app.post("/chat", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest):
    global embedder, index, corpus, client
    
    # Rate Limit Check (Max 10 calls per minute)
    with rate_limit_lock:
        current_time = time.time()
        while chat_timestamps and chat_timestamps[0] < current_time - 60:
            chat_timestamps.popleft()
        
        if len(chat_timestamps) >= 10:
            logger.warning("Global rate limit hit: 10 requests per minute exceeded.")
            raise HTTPException(
                status_code=429, 
                detail="Rate limit exceeded. Please limit your questions to 10 per minute."
            )
        chat_timestamps.append(current_time)
    
    if not request.messages:
        raise HTTPException(status_code=400, detail="Messages list cannot be empty.")
    
    # Get the user's latest query
    user_query = request.messages[-1].content
    
    try:
        # 1. Embed the query and retrieve closest document chunks from FAISS
        logger.info(f"Received query: {user_query}")
        question_embedding = embedder.encode([user_query])[0].astype("float32")
        
        # Search index
        if index.ntotal > 0:
            k = min(2, index.ntotal)
            D, I = index.search(np.array([question_embedding]), k=k)
            retrieved_chunks = [corpus[i] for i in I[0] if i >= 0]
        else:
            retrieved_chunks = []

        context = "\n".join(retrieved_chunks)
        prompt = f"Answer the following question based on the context:\n\nContext:\n{context}\n\nQuestion: {user_query}\nAnswer:"

        # 2. Build history to pass to Groq
        history = [msg.dict() for msg in request.messages]
        
        full_context = [
            {"role": "system", "content": "You are a helpful assistant trained to talk like Daniel Nudelman and answer questions about his background, projects, and thesis. If you are asked about GPA or grades look in my Resume. Be nice and polite."},
            *history,
            {"role": "user", "content": prompt}
        ]

        # 3. Query Groq
        logger.info("Sending request to Groq LLM...")
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=full_context
        )
        answer = completion.choices[0].message.content
        logger.info("Received reply from Groq.")
        
    except Exception as e:
        logger.error(f"Error handling query: {e}")
        answer = "Something went wrong with the LLM request. Please try again in a minute."

    return ChatResponse(answer=answer)

@app.get("/health")
def health_check():
    return {"status": "ok", "index_size": index.ntotal if index else 0}
