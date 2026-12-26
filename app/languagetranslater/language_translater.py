from deep_translator import GoogleTranslator, MyMemoryTranslator
import logfire

# Normalization map for regional names to clean translator targets
LANGUAGE_ALIASES = {
    "english": "english",
    "english india": "english",
    "english us": "english",
    "english australia": "english",
    "english canada": "english",
    "english ireland": "english",
    "english new zealand": "english",
    "english singapore": "english",
    "english south africa": "english",
    "en": "english",
    "en-in": "english",
    "en-us": "english",
    "en-gb": "english",
    "tamil india": "tamil",
    "tamil sri lanka": "tamil",
    "bengali": "bengali",
    "hindi": "hindi",
    "chinese simplified": "chinese (simplified)",
    "chinese traditional": "chinese (traditional)",
    "odia": "odia (oriya)",
    "oriya": "odia (oriya)",
}


class LanguageTranslater:

    def translate(self, text: str, target_lang: str = "english") -> str:
        """
        Translates recognized English text into the user's selected target language.
        """
        clean_text = (text or "").strip()
        if not clean_text:
            return ""

        raw_target = (target_lang or "english").strip().lower()
        normalized = LANGUAGE_ALIASES.get(raw_target, raw_target)

        # No external API roundtrip needed if target is English
        if normalized == "english":
            logfire.info("Target language is English; returning recognized text directly.")
            return clean_text

        # Primary: GoogleTranslator (fast, accurate Unicode for Indian & global scripts)
        try:
            gt_result = GoogleTranslator(source="en", target=normalized).translate(clean_text)
            if gt_result:
                logfire.info("language translated successfully via GoogleTranslator")
                return gt_result.strip()
        except Exception as gt_err:
            logfire.warning(f"GoogleTranslator fallback triggered for '{raw_target}': {gt_err}")

        # Secondary: MyMemoryTranslator (supports full 300+ regional dialect names)
        try:
            mm_result = MyMemoryTranslator(
                source="english",
                target=raw_target,
            ).translate(text=clean_text)
            logfire.info("language tranlated sucessfully via MyMemoryTranslator")
            return (mm_result or clean_text).strip()
        except Exception as error:
            logfire.exception("Can't tranlate language")
            raise RuntimeError(f"Error while translating text to '{target_lang}': {error}")
