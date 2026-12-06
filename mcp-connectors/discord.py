# mcp-connectors/discord.py
# Discord Bot Connector for Ai-bbgi
# Usage: python mcp-connectors/discord.py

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
DISCORD_BOT_TOKEN = os.getenv("DISCORD_BOT_TOKEN")
DISCORD_APPLICATION_ID = os.getenv("DISCORD_APPLICATION_ID")
BASE_URL = "https://discord.com/api"
SESSION_ID = os.getenv("SESSION_ID", "default_session_id")

if not DISCORD_BOT_TOKEN:
    logger.error("DISCORD_BOT_TOKEN not found in .env file")
    exit(1)
    
class DiscordConnector:
    """Discord Bot Connector for Ai-bbgi"""
    
    def __init__(self):
        self.bot_token = DISCORD_BOT_TOKEN
        self.application_id = DISCORD_APPLICATION_ID
        self.session_id = SESSION_ID
        
    def login(self):
        """Login to Discord API"""
        try:
            url = f"{BASE_URL}/applications/{self.application_id}/oauth2/tokens"
            data = {
                "grant_type": "application_credentials",
                "client_id": self.application_id
            }
            
            response = requests.post(url, json=data, timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                self.access_token = data.get('access_token')
                logger.info(f"Logged in as Discord Bot")
                return True
            else:
                logger.error(f"Login failed: {response.status_code}")
                return False
        except Exception as e:
            logger.error(f"Login error: {str(e)}")
            return False
    
    def send_message(self, channel_id, text):
        """Send a text message to Discord channel"""
        try:
            url = f"{BASE_URL}/channels/{channel_id}/messages"
            data = {
                "content": text,
                "allowed_mentions": {
                    "users": [],
                    "roles": []
                }
            }
            
            response = requests.post(url, json=data, headers={"Authorization": f"Bot {self.access_token}"}, timeout=30)
            
            if response.status_code == 200:
                logger.info(f"Message sent to channel {channel_id}")
                return True
            else:
                logger.error(f"Failed to send message: {response.status_code}")
                return False
        except Exception as e:
            logger.error(f"Send message error: {str(e)}")
            return False
    
    def send_audio(self, file_path, channel_id, caption):
        """Send audio file to Discord channel"""
        try:
            # Upload audio to Discord
            with open(file_path, 'rb') as f:
                file_data = f.read()
            
            files = {
                "file": ("audio.mp3", file_data, "audio/mpeg")
            }
            
            url = f"{BASE_URL}/channels/{channel_id}/messages"
            data = {
                "ssm_content_type": "audio/mpeg",
                "ssm_is_streaming": False,
                "ssm_stream_opaque_id": "1",
                "ssm_stream_content_length": str(len(file_data)),
                "ssm_stream_content": file_data
            }
            
            response = requests.put(url, data=data, headers={"Authorization": f"Bot {self.access_token}"}, timeout=60)
            
            if response.status_code == 200:
                logger.info(f"Audio sent to channel {channel_id}")
                return True
            else:
                logger.error(f"Failed to send audio: {response.status_code}")
                return False
        except Exception as e:
            logger.error(f"Send audio error: {str(e)}")
            return False
    
    def get_responses(self, user_input):
        """Get AI response and send to Discord"""
        try:
            # Send to Ai-bbgi backend
            response = requests.post(
                "http://localhost:8000/api/chat",
                json={"message": user_input},
                timeout=60
            )
            
            if response.status_code == 200:
                ai_response = response.json().get("message", "Error")
                self.send_message("YOUR_CHANNEL_ID", ai_response)
                return True
            else:
                logger.error(f"Failed to get AI response: {response.status_code}")
                return False
        except Exception as e:
            logger.error(f"Get responses error: {str(e)}")
            return False
    
    def subscribe_user(self, user_id):
        """Add user to subscription list"""
        try:
            url = f"{BASE_URL}/channels/{user_id}/subscribers"
            data = {"subscribed_channels": ["YOUR_CHANNEL_ID"]}
            
            response = requests.put(url, json=data, headers={"Authorization": f"Bot {self.access_token}"}, timeout=30)
            
            if response.status_code == 200:
                logger.info(f"User {user_id} subscribed successfully")
                return True
            else:
                return False
        except Exception as e:
            logger.error(f"Add subscription error: {str(e)}")
            return False

# Main execution
if __name__ == "__main__":
    connector = DiscordConnector()
    
    # Login
    if not connector.login():
        logger.error("Failed to login to Discord API")
        exit(1)
    
    # Interactive mode
    logger.info("🤖 Ai-bbgi Discord Connector Started!")
    
    while True:
        try:
            user_input = input("\nEnter your message to send to Discord: ")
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