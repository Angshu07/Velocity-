import pyttsx3


class VoiceTranlater:
    def text_to_voicetranlater(text: str):
        """
        Converts the given text to speech using pyttsx3.
        """
        try:
            engine = pyttsx3.init()
            engine.setProperty("rate", 160)  # Speed of speech
            engine.say(text)
            engine.runAndWait()
        except Exception as error:
            raise Exception(f"Error while converting text to voice: {error}")
