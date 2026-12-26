import pyttsx3
import edge_tts
import logfire


class VoiceTranlater:
    def text_to_voicetranlater(self, text: str):
        """
        Converts the given text to speech locally using pyttsx3.
        """
        try:
            engine = pyttsx3.init()
            engine.setProperty("rate", 160)
            engine.say(text)
            engine.runAndWait()
        except Exception as error:
            raise RuntimeError(f"Error while converting text to voice: {error}")

    async def text_to_speach(
        self,
        text: str,
        voice: str = "en-US-EmmaMultilingualNeural",
    ):
        selected_voice = (voice or "en-US-EmmaMultilingualNeural").strip()
        try:
            communicate = edge_tts.Communicate(
                text=text,
                voice=selected_voice,
            )
            yielded_any = False
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    yielded_any = True
                    yield chunk["data"]
            if yielded_any:
                return
        except Exception as primary_err:
            logfire.warning(
                f"Voice '{selected_voice}' failed ({primary_err}); falling back to EmmaMultilingualNeural"
            )

        # Automatic fallback to multilingual neural voice so speech never breaks
        communicate_fallback = edge_tts.Communicate(
            text=text,
            voice="en-US-EmmaMultilingualNeural",
        )
        async for chunk in communicate_fallback.stream():
            if chunk["type"] == "audio":
                yield chunk["data"]
