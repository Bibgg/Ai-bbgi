# mcp-connectors/telegram.py
# This script allows Ai-bbgi to communicate with Telegram bots
# Usage: python mcp-connectors/telegram.py

import requests
import os
from dotenv import load_dotenv
from datetime import datetime
import logging

# Enable logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# Configuration
TG_BOT_TOKEN = os.getenv("TG_BOT_TOKEN")
TG_API_URL = "https://api.telegram.org/bot"
BASE_URL = "http://localhost:8000/api"

if not TG_BOT_TOKEN:
    logger.error("TG_BOT_TOKEN not found in .env file")
    exit(1)
    
class TelegramConnector:
    """Telegram Bot Connector for Ai-bbgi"""
    
    def __init__(self):
        self.bot_token = TG_BOT_TOKEN
        self.meet_url = "http://localhost:8000"
        self.chat_id = ""
        self.username = ""
        
    def login(self):
        """Login to Telegram API"""
        try:
            response = requests.get(f"{TG_API_URL}/{self.bot_token}/getMe")
            if response.status_code == 200:
                data = response.json()
                self.username = data.get('username', 'Unknown')
                logger.info(f"Logged in as @{self.username}")
                return True
            else:
                logger.error(f"Login failed: {response.status_code}")
                return False
        except Exception as e:
            logger.error(f"Login error: {str(e)}")
            return False
    
    def get_chat_id(self):
        """Get the chat ID for a given username"""
        try:
            data = {
                "chat": self.username,
                "chat_id": self.chat_id
            }
            response = requests.post(f"{TG_API_URL}/{self.bot_token}/sendMessage", json=data)
            return response.status_code
        except Exception as e:
            logger.error(f"Get chat ID error: {str(e)}")
            return None
    
    def send_message(self, text):
        """Send a text message to Telegram"""
        try:
            response = requests.post(
                f"{TG_API_URL}/{self.bot_token}/sendMessage",
                json={
                    "chat_id": self.chat_id,
                    "text": text,
                    "parse_mode": "Markdown"
                }
            )
            if response.status_code == 200:
                logger.info(f"Message sent successfully")
                return True
            else:
                logger.error(f"Failed to send message: {response.status_code}, {response.text}")
                return False
        except Exception as e:
            logger.error(f"Send message error: {str(e)}")
            return False
    
    def send_audio(self, file_path, caption):
        """Send audio message to Telegram"""
        try:
            with open(file_path, 'rb') as audio_file:
                response = requests.post(
                    f"{TG_API_URL}/{self.bot_token}/sendAudio",
                    data={
                        "chat_id": self.chat_id,
                        "audio": (file_path, audio_file, "audio/mpeg"),
                        "caption": caption,
                        "parse_mode": "Markdown"
                    }
                )
            if response.status_code == 200:
                logger.info(f"Audio sent successfully to @{self.username}")
                return True
            else:
                logger.error(f"Failed to send audio: {response.status_code}")
                return False
        except Exception as e:
            logger.error(f"Send audio error: {str(e)}")
            return False
    
    def get_responses(self, user_input):
        """Get AI response and send to Telegram"""
        try:
            # Send to Ai-bbgi backend
            response = requests.post(
                f"{BASE_URL}/chat",
                json={"message": user_input},
                timeout=60
            )
            
            if response.status_code == 200:
                ai_response = response.json().get("message", "Error")
                self.send_message(ai_response)
                return True
            else:
                logger.error(f"Failed to get AI response: {response.status_code}")
                self.send_message("Error getting response from backend")
                return False
        except Exception as e:
            logger.error(f"Get responses error: {str(e)}")
            return False
    
    def subscription_add(self, username):
        """Add subscription for a user"""
        try:
            response = requests.post(
                f"{TG_API_URL}/{self.bot_token}/sendMessage",
                json={
                    "chat_id": self.chat_id,
                    "text": f"✅ Subscribed to Ai-bbgi @{username}!",
                    "parse_mode": "Markdown"
                }
            )
            if response.status_code == 200:
                logger.info(f"Subscription added successfully")
                return True
            else:
                return False
        except Exception as e:
            logger.error(f"Add subscription error: {str(e)}")
            return False

# Main execution
if __name__ == "__main__":
    connector = TelegramConnector()
    
    # Login
    if not connector.login():
        logger.error("Failed to login to Telegram API")
        exit(1)
    
    # Interactive mode
    logger.info("🤖 Ai-bbgi Telegram Connector Started!")
    logger.info(f"Connected to @{connector.username}")
    
    while True:
        try:
            user_input = input("\nEnter your message to send to Telegram: ")
            if user_input.lower() in ['quit', 'exit', 'q']:
                print("Exiting...")
                break
            elif user_input.lower() in ['help']:
                print("Commands: help, [your message]")
            else:
                logger.info(f"Original message: {user_input}")
                connector.get_responses(user_input)
        except KeyboardInterrupt:
            print("\nInterrupted by user")
            break
except Exception as e:
    logger.error(f"Unexpected error: {str(e)}")
    raise e