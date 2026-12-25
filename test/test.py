import requests
from deep_translator import MyMemoryTranslator
from app.languagetranslater.language_translater import LanguageTranslater
import logfire
from app.utils.config import settings
logfire.configure(api_key=settings.LOGFIRE_API_KEY)


text = "Hello, how are you doing today?"
# 'auto' detects the source language; 'hi' translates to Hindi
translated = MyMemoryTranslator(source='english', target='bengali')
respones = translated.translate(text)

print(respones)  # Output: नमस्ते, आज आप कैसे हैं?
