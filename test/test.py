import edge_tts
import requests
from deep_translator import MyMemoryTranslator
from app.languagetranslater.language_translater import LanguageTranslater
import logfire
import asyncio
from app.utils.config import settings
logfire.configure(api_key=settings.LOGFIRE_API_KEY)


async def get_supported_voices():
    voices = await edge_tts.list_voices()
    # Returns a list of dicts with 'ShortName', 'Gender', 'Locale', etc.
    return [{"voice": v["ShortName"], "locale": v["Locale"], "gender": v["Gender"]} for v in voices]


if __name__ == "__main__":
    # Example usage
    loop = asyncio.get_event_loop()
    voices = loop.run_until_complete(get_supported_voices())
    print(voices)
