import requests
from deep_translator import MyMemoryTranslator
import logfire


class LanguageTranslater:

    def translate(self, text: str, target_lang: str = str):
        """
        Translates the given text to the specified target language using MyMemoryTranslator.
        """
        try:
            translated = MyMemoryTranslator(
                source="english",
                target=target_lang
            )
            logfire.info("language tranlated sucessfully")
            return translated.translate(text=text)
        except Exception as error:
            logfire.exception("Can't tranlate language")
            raise Exception(f"Error while translating text: {error}")
