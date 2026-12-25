from deep_translator import MyMemoryTranslator
from app.languagetranslater.language_translater import LanguageTranslater
import logfire
from app.utils.config import settings
logfire.configure(api_key=settings.LOGFIRE_API_KEY)


respones = MyMemoryTranslator(source='english', target="english").translate(
    text="hi my name is shovan")
print(respones)
