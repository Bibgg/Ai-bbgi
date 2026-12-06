# mcp-connectors/whatsapp.py
# WhatsApp AI Bot Connector for Ai-bbgi
# This script allows Ai-bbgi to send/receive messages on WhatsApp

import requests
from cryptography.fernet import Fernet
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

config = {
    'whatsapp_api_url': os.getenv("WHATSAPP_API_URL"),
    'session_id': os.getenv("SESSION_ID"),
}

class WhatsAppConnector:
    def __init__(self):
        self.api_url = config['whatsapp_api_url']
        self.session_id = config['session_id']
        self.fernet = self._initEncryption()
        
    def _initEncryption(self):
        """Generate encryption key for security"""
        try:
            if os.getenv("SESSION_KEY"):
                key = os.getenv("SESSION_KEY")
            else:
                Fernet.generate_key()
            return Fernet(key.encode())
        except Exception as e:
            print(f"🔐 Encryption Error: {e}")
            return None
    
    def login(self):
        """Login to WhatsApp API"""
        try:
            headers = {
                'Authorization': f'Bearer {os.getenv("SESSION_KEY")}' if os.getenv("SESSION_KEY") else ''
            }
            
            response = requests.post(
                f"{self.api_url}/login",
                json={
                    'session_id': self.session_id,
                    'key': os.getenv("SESSION_KEY") if os.getenv("SESSION_KEY") else ''
                },
                headers=headers,
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ WhatsApp Login Success!")
                print(f"Session: {self.session_id}")
                return True
            else:
                print(f"❌ Login Failed: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Login Error: {str(e)}")
            return False
    
    def send_text(self, message, contact_id=None, phone_number=None):
        """Send text message to WhatsApp"""
        try:
            response = requests.post(
                f"{self.api_url}/messages",
                json={
                    'session_id': self.session_id,
                    'message': message,
                    'contact_id': contact_id or phone_number or "broadcast",
                    'type': 'text',
                    'channel': 'broadcast',
                    'parse_mode': 'none'
                },
                headers={"Content-Type": "application/json"},
                timeout=30
            )
            
            if response.status_code == 200:
                print(f"✅ Text message sent successfully!")
                return {"status": "success", "message": "Sent!"}
            else:
                print(f"❌ Send text failed: {response.status_code}")
                return {"status": "error", "message": str(response.status_code)}
        except Exception as e:
            print(f"❌ Send text error: {str(e)}")
            return {"status": "error", "message": str(e)}
    
    def send_audio(self, file_path, message, contact_id=None):
        """Send audio message to WhatsApp"""
        try:
            with open(file_path, 'rb') as audio_file:
                response = requests.post(
                    f"{self.api_url}/messages",
                    json={
                        'session_id': self.session_id,
                        'message': message,
                        'type': 'audio',
                        'url': file_path,
                        'contact_id': contact_id or "broadcast",
                        'audio': audio_file.read()
                    },
                    timeout=30
                )
                
                if response.status_code == 200:
                    print(f"✅ Audio message sent successfully!")
                    return {"status": "success", "message": "Sent!"}
                else:
                    print(f"❌ Send audio failed: {response.status_code}")
                    return {"status": "error", "message": str(response.status_code)}
        except Exception as e:
            print(f"❌ Send audio error: {str(e)}")
            return {"status": "error", "message": str(e)}
    
    def send_image(self, file_path, message, contact_id=None):
        """Send image message to WhatsApp"""
        try:
            with open(file_path, 'rb') as image_file:
                response = requests.post(
                    f"{self.api_url}/messages",
                    json={
                        'session_id': self.session_id,
                        'message': message,
                        'type': 'image',
                        'url': file_path,
                        'contact_id': contact_id or "broadcast",
                        'file': image_file.read()
                    },
                    timeout=30
                )
                
                if response.status_code == 200:
                    print(f"✅ Image message sent successfully!")
                    return {"status": "success", "message": "Sent!"}
                else:
                    print(f"❌ Send image failed: {response.status_code}")
                    return {"status": "error", "message": str(response.status_code)}
        except Exception as e:
            print(f"❌ Send image error: {str(e)}")
            return {"status": "error", "message": str(e)}
    
    def send_video(self, file_path, message, contact_id=None):
        """Send video message to WhatsApp"""
        try:
            with open(file_path, 'rb') as video_file:
                response = requests.post(
                    f"{self.api_url}/messages",
                    json={
                        'session_id': self.session_id,
                        'message': message,
                        'type': 'video',
                        'url': file_path,
                        'contact_id': contact_id or "broadcast",
                        'file': video_file.read()
                    },
                    timeout=30
                )
                
                if response.status_code == 200:
                    print(f"✅ Video message sent successfully!")
                    return {"status": "success", "message": "Sent!"}
                else:
                    print(f"❌ Send video failed: {response.status_code}")
                    return {"status": "error", "message": str(response.status_code)}
        except Exception as e:
            print(f"❌ Send video error: {str(e)}")
            return {"status": "error", "message": str(e)}
    
    def get_responses(self, user_input):
        """Get AI response from backend and send via WhatsApp."""
        try:
            # Send to backend API
            response = requests.post(
                "http://localhost:8000/api/chat",
                json={"message": user_input},
                timeout=60
            )
            
            if response.status_code == 200:
                ai_msg = response.json().get("message", "")
                
                # Send via WhatsApp
                whatsapp_response = self.send_text(ai_msg)
                
                if whatsapp_response["status"] == "success":
                    print(f"✅ AI response sent via WhatsApp!")
                    return {"success": True, "message": "Sent!"}
                else:
                    return {"success": False, "message": "Failed"}
            else:
                return {"success": False, "message": "Error"}
        except Exception as e:
            return {"success": False, "message": str(e)}
    
    def subscribe_user(self, user_id):
        """Subscribe a user to notifications"""
        try:
            response = requests.post(
                f"{self.api_url}/subscribe",
                json={
                    'session_id': self.session_id,
                    'user_id': user_id,
                    'message': f"✅ Subscribed to Ai-bbgi!"
                },
                timeout=30
            )
            
            if response.status_code == 200:
                print(f"✅ User {user_id} subscribed successfully")
                return {"success": True, "message": "Subscribed!"}
            else:
                return {"success": False, "message": "Failed"}
        except Exception as e:
            return {"success": False, "message": str(e)}

if __name__ == "__main__":
    connector = WhatsAppConnector()
    
    print("🚀 WhatsApp MCP Connector Starting...")
    
    # Login
    if not connector.login():
        print("❌ Login failed. Please provide WhatsApp API URL and Session ID")
        exit(1)
    
    # Interactive mode
    print("🤖 WhatsApp Connector is active!")
    
    while True:
        try:
            user_input = input("\nEnter your message to send to WhatsApp: ")
            if user_input.lower() in ['quit', 'exit', 'q']:
                print("Exiting...")
                break
            elif user_input.lower() in ['help']:
                print("Commands: help, [your message]")
            else:
                connector.get_responses(user_input)
        except KeyboardInterrupt:
            print("Interrupted by user")
            break
except Exception as e:
    print(f"Unexpected error: {str(e)}")
    raise e