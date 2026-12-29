from deep_translator import GoogleTranslator, MyMemoryTranslator
import logfire

# Comprehensive normalization map covering all 320+ frontend languages & dialects
# so GoogleTranslator (~0.25s) handles every major global & Indian language cleanly.
LANGUAGE_ALIASES = {
    # English variants
    "english": "english",
    "english india": "english",
    "english us": "english",
    "english australia": "english",
    "english canada": "english",
    "english ireland": "english",
    "english new zealand": "english",
    "english singapore": "english",
    "english south africa": "english",
    "antigua and barbuda creole english": "english",
    "bahamas creole english": "english",
    "grenadian creole english": "english",
    "guyanese creole english": "english",
    "jamaican creole english": "english",
    "vincentian creole english": "english",
    "virgin islands creole english": "english",
    "en": "english",
    "en-in": "english",
    "en-us": "english",
    "en-gb": "english",

    # Indian & South Asian languages
    "bengali": "bengali",
    "chittagonian": "bengali",
    "hindi": "hindi",
    "awadhi": "hindi",
    "bihari": "bhojpuri",
    "bhojpuri": "bhojpuri",
    "chhattisgarhi": "hindi",
    "magahi": "hindi",
    "maithili": "maithili",
    "tamil": "tamil",
    "tamil india": "tamil",
    "tamil sri lanka": "tamil",
    "telugu": "telugu",
    "marathi": "marathi",
    "gujarati": "gujarati",
    "kannada": "kannada",
    "malayalam": "malayalam",
    "urdu": "urdu",
    "punjabi": "punjabi",
    "punjabi (pakistan)": "punjabi",
    "odia": "odia (oriya)",
    "oriya": "odia (oriya)",
    "assamese": "assamese",
    "nepali": "nepali",
    "sanskrit": "sanskrit",
    "konkani": "konkani",
    "manipuri": "meiteilon (manipuri)",
    "mizo": "mizo",
    "sindhi": "sindhi",
    "sindhi snd": "sindhi",
    "sindhi sd": "sindhi",
    "sinhala": "sinhala",
    "maldivian": "dhivehi",
    "burmese": "myanmar",
    "dzongkha": "nepali",

    # French & European variants
    "french": "french",
    "french canada": "french",
    "belgian french": "french",
    "french swiss": "french",
    "haitian creole french": "haitian creole",
    "saint lucian creole french": "haitian creole",
    "seselwa creole french": "french",
    "morisyen": "french",
    "spanish": "spanish",
    "spanish argentina": "spanish",
    "spanish colombia": "spanish",
    "spanish latin america": "spanish",
    "spanish mexico": "spanish",
    "spanish united states": "spanish",
    "portuguese": "portuguese",
    "portuguese brazil": "portuguese",
    "german": "german",
    "austrian german": "german",
    "swiss german": "german",
    "italian": "italian",
    "italian swiss": "italian",
    "dutch": "dutch",
    "flemish": "dutch",
    "greek": "greek",
    "classical greek": "greek",
    "irish gaelic": "irish",
    "scots gaelic": "scots gaelic",
    "norwegian bokmål": "norwegian",
    "norwegian nynorsk": "norwegian",
    "serbian cyrillic": "serbian",
    "serbian latin": "serbian",
    "bosnian (cyrillic)": "bosnian",
    "catalan valencian": "catalan",
    "standard latvian": "latvian",
    "latgalian": "latvian",
    "tosk albanian": "albanian",
    "eastern yiddish": "yiddish",

    # Asian, Middle Eastern & African variants
    "chinese simplified": "chinese (simplified)",
    "chinese traditional": "chinese (traditional)",
    "chinese trad. (hong kong)": "chinese (traditional)",
    "chinese traditional macau": "chinese (traditional)",
    "arabic": "arabic",
    "arabic egyptian": "arabic",
    "chadian arabic": "arabic",
    "moroccan arabic": "arabic",
    "persian": "persian",
    "western persian": "persian",
    "dari": "persian",
    "southern pashto": "pashto",
    "northern kurdish": "kurdish (kurmanji)",
    "kurdish sorani": "kurdish (sorani)",
    "north azerbaijani": "azerbaijani",
    "south azerbaijani": "azerbaijani",
    "northern uzbek": "uzbek",
    "uyghur uig": "uyghur",
    "uyghur ug": "uyghur",
    "halh mongolian": "mongolian",
    "standard malay": "malay",
    "tagalog": "filipino",
    "filipino": "filipino",
    "igbo ibo": "igbo",
    "igbo ig": "igbo",
    "kikuyu kik": "swahili",
    "kikuyu ki": "swahili",
    "nyanja": "chichewa",
    "sotho southern": "sesotho",
    "setswana (south africa)": "sesotho",
    "west central oromo": "oromo",
    "central aymara": "aymara",
}

_GOOGLE_SUPPORTED_SET = None


def _get_google_supported() -> set[str]:
    global _GOOGLE_SUPPORTED_SET
    if _GOOGLE_SUPPORTED_SET is None:
        try:
            langs = GoogleTranslator().get_supported_languages(as_dict=True)
            _GOOGLE_SUPPORTED_SET = set(langs.keys()) | set(langs.values())
        except Exception:
            _GOOGLE_SUPPORTED_SET = set()
    return _GOOGLE_SUPPORTED_SET


class LanguageTranslater:

    def resolve_google_target(self, raw_target: str) -> str:
        clean = (raw_target or "english").strip().lower()
        if clean in LANGUAGE_ALIASES:
            return LANGUAGE_ALIASES[clean]

        supported = _get_google_supported()
        if not supported or clean in supported:
            return clean

        # Strip parenthetical region/script qualifiers e.g. "kashmiri (devanagari script)" -> "kashmiri"
        no_paren = clean.split("(")[0].strip()
        if no_paren in LANGUAGE_ALIASES:
            return LANGUAGE_ALIASES[no_paren]
        if no_paren in supported:
            return no_paren

        # Match base language token if a regional dialect was chosen (e.g. "french ..." -> "french")
        parts = no_paren.split()
        for token in (parts[0], parts[-1]) if parts else ():
            if token in LANGUAGE_ALIASES:
                return LANGUAGE_ALIASES[token]
            if token in supported:
                return token

        return ""

    def translate(self, text: str, target_lang: str = "english", strict: bool = False) -> str:
        """
        Translates recognized English text into the user's selected target language.
        When strict=True, returns "" if neither GoogleTranslator nor MyMemoryTranslator
        directly supports a rare dialect so Gemini text translation can take over cleanly.
        """
        clean_text = (text or "").strip()
        if not clean_text:
            return ""

        raw_target = (target_lang or "english").strip().lower()
        google_target = self.resolve_google_target(raw_target)

        if google_target == "english":
            logfire.info("Target language is English; returning recognized text directly.")
            return clean_text

        # Primary: GoogleTranslator (ultra-fast ~0.25s, crisp Unicode for 133 global & Indian languages)
        if google_target:
            try:
                gt_result = GoogleTranslator(source="en", target=google_target).translate(clean_text)
                if gt_result and gt_result.strip():
                    logfire.info(f"Translated to '{google_target}' via GoogleTranslator")
                    return gt_result.strip()
            except Exception as gt_err:
                logfire.warning(f"GoogleTranslator fallback triggered for '{raw_target}' ({google_target}): {gt_err}")

        # Secondary: MyMemoryTranslator (supports 300+ regional dialect names)
        try:
            mm_result = MyMemoryTranslator(
                source="english",
                target=raw_target,
            ).translate(text=clean_text)
            if mm_result and mm_result.strip() and "MYMEMORY WARNING" not in mm_result.upper():
                logfire.info(f"Translated to '{raw_target}' via MyMemoryTranslator")
                return mm_result.strip()
        except Exception as mm_err:
            logfire.warning(f"MyMemoryTranslator fallback triggered for '{raw_target}': {mm_err}")

        if strict:
            return ""

        return clean_text
