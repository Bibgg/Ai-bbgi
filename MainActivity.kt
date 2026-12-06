package com.bibgg.aibbgi

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import android.view.View
import android.widget.Toast
import com.bibgg.aibbgi.api.ChatBot
import com.bibgg.aibbgi.model.Message

class MainActivity : AppCompatActivity() {

    private lateinit var chatBot: ChatBot
    private fun setupView() {
        setContentView(R.layout.activity_main)
    }

    fun sendMessage(view: View): Boolean {
        val messageEditText = findViewById<EditText>(R.id.messageInput)
        val message = messageEditText.text.toString()
        
        if (message.isEmpty()) {
            Toast.makeText(this, "Please enter a message", Toast.LENGTH_SHORT).show()
            return false
        }
        
        val response = chatBot.sendMessage(message)
        
        messageEditText.text = ""
        
        return response != null
    }

    fun clearChat(view: View): Boolean {
        findViewById<LinearLayout>(R.id.chatContainer).visibility = View.GONE
        return true
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        setupView()
        
        chatBot = ChatBot()
        
        findViewById<Button>(R.id.sendButton).setOnClickListener {
            sendMessage(it)
            findViewById<Button>(R.id.sendButton).isEnabled = false
        }
    }
}