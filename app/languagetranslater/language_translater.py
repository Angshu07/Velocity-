from deep_translator import GoogleTranslator
import logfire


class LanguageTranslater:

    def translate(self, text: str, target_lang: str = 'en', source_lang: str = 'auto'):
        try:
            translator = GoogleTranslator(
                source=source_lang, target=target_lang
            )
            logfire.info("language tranlated sucessfully")
            translator.get_supported_languages(as_dict=True)
            return translator.translate(text=text)
        except Exception as error:
            logfire.exception("Can't tranlate language")
            raise Exception(f"Error while translating text: {error}")
