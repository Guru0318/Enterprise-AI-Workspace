"""
Google Gemini AI integration using google-genai SDK.
"""
from google import genai
from google.genai import types
from app.core.config import settings
from typing import List

SYSTEM_PROMPT = """You are an intelligent AI assistant for Enterprise AI Workspace,
a company productivity platform. Help employees with work questions, 
drafting emails, summarizing information, and general productivity tasks.
Be professional, concise, and helpful."""


def chat_with_ai(messages: List[dict], user_message: str) -> str:
    """Send message to Gemini, return AI response string."""
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "your-gemini-api-key-here":
        return "⚠️ AI not configured. Add GEMINI_API_KEY to backend/.env file."

    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)

        # Build conversation history
        history = []
        for msg in messages[-10:]:
            if msg["role"] == "user":
                history.append(types.Content(role="user", parts=[types.Part(text=msg["content"])]))
            elif msg["role"] == "assistant":
                history.append(types.Content(role="model", parts=[types.Part(text=msg["content"])]))

        # Add current user message
        history.append(types.Content(role="user", parts=[types.Part(text=user_message)]))

        response = client.models.generate_content(
            model="gemini-1.5-flash-8b",
            contents=history,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                temperature=0.7,
            ),
        )
        return response.text

    except Exception as e:
        error_msg = str(e)
        if "API_KEY" in error_msg or "invalid" in error_msg.lower():
            return "⚠️ Invalid Gemini API key. Please check your .env file."
        if "quota" in error_msg.lower():
            return "⚠️ API quota exceeded. Try again in a minute."
        return f"⚠️ AI error: {error_msg[:200]}"


def generate_title_for_chat(first_message: str) -> str:
    """Generate a short title for a chat session."""
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "your-gemini-api-key-here":
        return first_message[:50] + ("..." if len(first_message) > 50 else "")
    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        response = client.models.generate_content(
            model="gemini-1.5-flash-8b",
            contents=f"Generate a very short title (max 5 words) for a chat starting with: '{first_message[:100]}'. Return only the title, nothing else.",
        )
        return response.text.strip()[:100]
    except Exception:
        return first_message[:50] + ("..." if len(first_message) > 50 else "")
