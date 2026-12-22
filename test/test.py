from deep_translator import GoogleTranslator

translator = GoogleTranslator(source='auto', target='en')
respones = translator.get_supported_languages(as_dict=True)
print(respones)
