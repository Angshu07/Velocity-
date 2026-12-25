import pyttsx3
import edge_tts
import logfire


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

    async def text_to_speach(self, text: str):
        try:
            communicate = edge_tts.Communicate(
                text=text,
                voice="en-US-EmmaMultilingualNeural"
            )
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    yield chunk["data"]
        except Exception as error:
            logfire.error(error)
            yield Exception(f"Error while converting text to speech")
