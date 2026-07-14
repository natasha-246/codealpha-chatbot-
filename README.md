# 🤖 AI Chatbot Assistant

A modern, feature-rich, and privacy-focused AI Chatbot built with **React**, **Node.js**, and **Groq API (Llama 3.3)**. This project features a clean ChatGPT-like UI, multi-language support, and advanced chat management tools. 

Built as part of the **CodeAlpha Internship Program**.

---

## ✨ Features

### 💬 Chat & Message Management
- **Search Chats:** Instantly find past conversations using the sidebar search.
- **Date Grouping:** Chats are automatically organized by Today, Yesterday, Previous 7 Days, etc.
- **Toggle Chat List:** Hide/Show the chat history for a distraction-free experience.
- **Edit Messages:** Edit your sent messages and regenerate the AI response.
- **Copy to Clipboard:** One-click copy for both user and AI messages.
- **Regenerate Response:** Get a new AI response if the previous one wasn't perfect.
- **Export Chats:** Download your entire conversation as a **TXT** or **PDF** file.

### 🧠 AI & Intelligence
- **Multi-Language Support:** Automatically detects and replies in the user's language (English, Urdu/Hindi, etc.).
- **Persona Switcher:** Change the AI's behavior (Assistant, Teacher, Coding Expert, Comedian, Professional).
- **Markdown & Code Highlighting:** AI responses are beautifully formatted with syntax-highlighted code blocks.
- **Context Memory:** Remembers the last 20 messages for accurate, context-aware replies.

### 🔒 Privacy & Security
- **User-Specific Storage:** Uses a unique User ID to store chats in `localStorage`. Your chats are completely private and won't mix with other users on the same device.
- **Clear All Chats:** One-click button to wipe all local data.

### 📎 Media & File Support
- **Image Upload:** Upload and view images directly in the chat.
- **Document Upload:** Support for `.txt`, `.pdf`, and `.docx` files.

---

## 🛠️ Tech Stack

### Frontend
- **React.js** (Vite)
- **Tailwind CSS** (for styling)
- **Lucide React** (for icons)
- **React Markdown** & **React Syntax Highlighter** (for formatting)
- **React Hot Toast** (for notifications)
- **jsPDF** (for PDF export)

### Backend
- **Node.js** & **Express.js**
- **Groq SDK** (for fast AI inference)
- **Dotenv** (for environment variables)

### AI Model
- **Llama 3.3 70B Versatile** (via Groq API)

---

## 📁 Project Structure

```text
faq-chatbot/
├── public/                 # Static assets
├── server/                 # Backend (Node.js + Express)
│   ├── routes/             # API endpoints (chat.js)
│   ├── server.js           # Express server entry point
│   ├── .env                # API Keys (DO NOT COMMIT)
│   └── package.json
├── src/                    # Frontend (React + Vite)
│   ├── App.jsx             # Main application logic
│   ├── main.jsx            # React entry point
│   └── index.css           # Tailwind imports
├── .gitignore
├── package.json
└── README.md

### github link
https://github.com/natasha-246/codealpha-chatbot-.git