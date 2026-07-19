"""
Google Gemini AI integration using LangChain.
This is the brain of the entire platform.
"""
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from app.core.config import settings
from typing import List

# System prompt — gives the AI its personality and context
SYSTEM_PROMPT = """You are an intelligent AI assistant for Enterprise AI Workspace, 
a company productivity platform. You help employees with:
- Answering questions about company processes and policies
- Drafting emails and documents
- Summarizing information
- Analyzing data and generating reports
- General work-related questions

Be professional, concise, and helpful. If you don't know something specific 
about the company, say so and offer to help in other ways."""


def get_gemini_client():
    """Create and return a Gemini LLM client."""
    return ChatGoogleGenerativeAI(
        model="gemini-1.5-flash",  # fast and free tier friendly
        google_api_key=settings.GEMINI_API_KEY,
        temperature=0.7,
        convert_system_message_to_human=True,
    )


def chat_with_ai(messages: List[dict], user_message: str) -> str:
    """
    Send a message to Gemini with full conversation history.
    
    messages: list of previous messages [{"role": "user/assistant", "content": "..."}]
    user_message: the new message from the user
    
    Returns: AI response as string
    """
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "your-gemini-api-key-here":
        return "AI is not configured yet. Please add your GEMINI_API_KEY to the .env file. Get a free key at https://aistudio.google.com/app/apikey"

    llm = get_gemini_client()

    # Build message history for context
    langchain_messages = [SystemMessage(content=SYSTEM_PROMPT)]

    for msg in messages[-10:]:  # last 10 messages for context window
        if msg["role"] == "user":
            langchain_messages.append(HumanMessage(content=msg["content"]))
        elif msg["role"] == "assistant":
            langchain_messages.append(AIMessage(content=msg["content"]))

    # Add the new user message
    langchain_messages.append(HumanMessage(content=user_message))

    response = llm.invoke(langchain_messages)
    return response.content


def generate_title_for_chat(first_message: str) -> str:
    """Generate a short title for a chat session based on first message."""
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "your-gemini-api-key-here":
        return first_message[:50] + "..." if len(first_message) > 50 else first_message

    llm = get_gemini_client()
    prompt = f"Generate a very short title (max 6 words) for a chat that starts with: '{first_message}'. Return only the title, nothing else."
    response = llm.invoke([HumanMessage(content=prompt)])
    return response.content.strip()[:100]
