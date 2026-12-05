from fastapi import FastAPI, Form, File, UploadFile
from pydantic import BaseModel
from typing import Optional
import requests
import logging
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configuration
API_URL = "http://localhost:8000"
BASE_URL = f"{API_URL}/api"

# Enable logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Ai-bbgi Backend API",
    description="Backend API for Bibgg/Ai-bbgi with MCP connectors",
    version="1.0.0"
)

# Response models
class ChatResponse(BaseModel):
    message: str
    ai_message: str = ""
    timestamp: str = ""

class Response(BaseModel):
    response: str
    status: str

# AI Service wrapper
@app.get("/health")
def health_check():
    """Check if the API is running"""
    return {"status": "ok", "service": "Ai-bbgi"}

@app.post("/chat")
def chat(request: dict):
    """Send a message to the AI"""
    try:
        message = request.get("message", "You said: [No message provided]")
        
        # Get AI response
        response = requests.post(
            f"{BASE_URL}/chat",
            json={"message": message},
            timeout=60
        )
        
        if response.status_code == 200:
            data = response.json()
            ai_message = data.get("message", "Error")
            return {"ai_message": ai_message, "status": "success"}
        else:
            logger.error(f"Failed to get AI response: {response.status_code}")
            return {"ai_message": "Error", "status": "error"}
            
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        return {"ai_message": f"Error: {str(e)}", "status": "error"}

@app.post("/upload")
def upload_audio(file_url: str, message: str = Form(...)):
    """Upload audio file from URL"""
    try:
        response = requests.post(
            f"{BASE_URL}/upload",
            json={"url": file_url, "message": message},
            timeout=30
        )
        return response.json()
    except Exception as e:
        return {"error": str(e), "status": "error"}

@app.post("/stream")
def stream_audio(session_id: str, message: str = Form(...)):
    """Stream audio response with session ID"""
    try:
        response = requests.post(
            f"{BASE_URL}/stream",
            json={"session_id": session_id, "message": message},
            timeout=60
        )
        return response.json()
    except Exception as e:
        return {"error": str(e), "status": "error"}

@app.get("/api/models")
def list_models():
    """List available models"""
    try:
        response = requests.get(f"{BASE_URL}/models")
        return response.json()
    except Exception as e:
        return {"models": [], "error": str(e)}

@app.post("/api/generate")
def generate_text(prompt: str = Form()):
    """Generate text response"""
    try:
        response = requests.post(
            f"{BASE_URL}/generate",
            json={"prompt": prompt},
            timeout=60
        )
        return response.json()
    except Exception as e:
        return {"error": str(e), "status": "error"}

# MCP Connector Integration
@app.post("/mcp/telegram")
def telegram_mcp(message: str = Form(...)):
    """Send message via Telegram MCP connector"""
    try:
        from mcp_connectors.telegram import TelegramConnector
        connector = TelegramConnector()
        
        if connector.login():
            connector.get_responses(message)
            return {"status": "success", "message": f"Sent to @{connector.username}"}
        else:
            return {"status": "error", "message": "Telegram login failed"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.post("/mcp/whatsapp")
def whatsapp_mcp(message: str = Form(...)):
    """Send message via WhatsApp MCP connector"""
    try:
        from mcp_connectors.whatsapp import WhatsAppConnector
        connector = WhatsAppConnector()
        
        if connector.login():
            connector.get_responses(message)
            return {"status": "success", "message": "Sent via WhatsApp"}
        else:
            return {"status": "error", "message": "WhatsApp login failed"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)