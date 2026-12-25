// Complete LanguageTranslater (MyMemoryTranslator) & Edge-TTS Voice Catalogue

export const FEATURED_LANGUAGES = [
  // Indian Languages
  { value: 'bengali', label: 'Bengali (বাংলা)', shortLabel: 'Bengali', locale: 'bn-IN', group: 'Indian Languages' },
  { value: 'hindi', label: 'Hindi (हिन्दी)', shortLabel: 'Hindi', locale: 'hi-IN', group: 'Indian Languages' },
  { value: 'english india', label: 'English (India)', shortLabel: 'English (IN)', locale: 'en-IN', group: 'Indian Languages' },
  { value: 'tamil india', label: 'Tamil (தமிழ்)', shortLabel: 'Tamil', locale: 'ta-IN', group: 'Indian Languages' },
  { value: 'telugu', label: 'Telugu (తెలుగు)', shortLabel: 'Telugu', locale: 'te-IN', group: 'Indian Languages' },
  { value: 'marathi', label: 'Marathi (मराठी)', shortLabel: 'Marathi', locale: 'mr-IN', group: 'Indian Languages' },
  { value: 'gujarati', label: 'Gujarati (ગુજરાતી)', shortLabel: 'Gujarati', locale: 'gu-IN', group: 'Indian Languages' },
  { value: 'kannada', label: 'Kannada (ಕನ್ನಡ)', shortLabel: 'Kannada', locale: 'kn-IN', group: 'Indian Languages' },
  { value: 'malayalam', label: 'Malayalam (മലയാളം)', shortLabel: 'Malayalam', locale: 'ml-IN', group: 'Indian Languages' },
  { value: 'urdu', label: 'Urdu (اردو)', shortLabel: 'Urdu', locale: 'ur-IN', group: 'Indian Languages' },
  { value: 'punjabi', label: 'Punjabi (ਪੰਜਾਬੀ)', shortLabel: 'Punjabi', locale: 'hi-IN', group: 'Indian Languages' },
  { value: 'odia', label: 'Odia (ଓଡ଼ିଆ)', shortLabel: 'Odia', locale: 'en-IN', group: 'Indian Languages' },
  { value: 'assamese', label: 'Assamese (অসমীয়া)', shortLabel: 'Assamese', locale: 'bn-IN', group: 'Indian Languages' },
  { value: 'nepali', label: 'Nepali (नेपाली)', shortLabel: 'Nepali', locale: 'ne-NP', group: 'Indian Languages' },
  { value: 'sanskrit', label: 'Sanskrit (संस्कृतम्)', shortLabel: 'Sanskrit', locale: 'hi-IN', group: 'Indian Languages' },

  // Global Languages
  { value: 'english', label: 'English (US / Global)', shortLabel: 'English', locale: 'en-US', group: 'Global Languages' },
  { value: 'spanish', label: 'Spanish (Español)', shortLabel: 'Spanish', locale: 'es-ES', group: 'Global Languages' },
  { value: 'french', label: 'French (Français)', shortLabel: 'French', locale: 'fr-FR', group: 'Global Languages' },
  { value: 'german', label: 'German (Deutsch)', shortLabel: 'German', locale: 'de-DE', group: 'Global Languages' },
  { value: 'arabic', label: 'Arabic (العربية)', shortLabel: 'Arabic', locale: 'ar-SA', group: 'Global Languages' },
  { value: 'japanese', label: 'Japanese (日本語)', shortLabel: 'Japanese', locale: 'ja-JP', group: 'Global Languages' },
  { value: 'korean', label: 'Korean (한국어)', shortLabel: 'Korean', locale: 'ko-KR', group: 'Global Languages' },
  { value: 'chinese simplified', label: 'Chinese Simplified (简体中文)', shortLabel: 'Chinese', locale: 'zh-CN', group: 'Global Languages' },
  { value: 'portuguese', label: 'Portuguese (Português)', shortLabel: 'Portuguese', locale: 'pt-BR', group: 'Global Languages' },
  { value: 'russian', label: 'Russian (Русский)', shortLabel: 'Russian', locale: 'ru-RU', group: 'Global Languages' },
  { value: 'italian', label: 'Italian (Italiano)', shortLabel: 'Italian', locale: 'it-IT', group: 'Global Languages' },
  { value: 'dutch', label: 'Dutch (Nederlands)', shortLabel: 'Dutch', locale: 'nl-NL', group: 'Global Languages' },
  { value: 'turkish', label: 'Turkish (Türkçe)', shortLabel: 'Turkish', locale: 'tr-TR', group: 'Global Languages' },
  { value: 'vietnamese', label: 'Vietnamese (Tiếng Việt)', shortLabel: 'Vietnamese', locale: 'vi-VN', group: 'Global Languages' },
  { value: 'thai', label: 'Thai (ไทย)', shortLabel: 'Thai', locale: 'th-TH', group: 'Global Languages' },
  { value: 'indonesian', label: 'Indonesian (Bahasa Indonesia)', shortLabel: 'Indonesian', locale: 'id-ID', group: 'Global Languages' },
  { value: 'malay', label: 'Malay (Bahasa Melayu)', shortLabel: 'Malay', locale: 'ms-MY', group: 'Global Languages' },
  { value: 'filipino', label: 'Filipino (Tagalog)', shortLabel: 'Filipino', locale: 'fil-PH', group: 'Global Languages' },
  { value: 'sinhala', label: 'Sinhala (සිංහල)', shortLabel: 'Sinhala', locale: 'si-LK', group: 'Global Languages' },
  { value: 'burmese', label: 'Burmese (မြန်မာ)', shortLabel: 'Burmese', locale: 'my-MM', group: 'Global Languages' },
  { value: 'persian', label: 'Persian (فارسی)', shortLabel: 'Persian', locale: 'fa-IR', group: 'Global Languages' },
  { value: 'swahili', label: 'Swahili (Kiswahili)', shortLabel: 'Swahili', locale: 'sw-KE', group: 'Global Languages' },
];

// Full 320+ LanguageTranslater supported translation language strings
export const ALL_SUPPORTED_TRANSLATION_LANGUAGES = [
  'acehnese', 'afrikaans', 'akan', 'albanian', 'amharic', 'antigua and barbuda creole english', 'arabic',
  'arabic egyptian', 'aragonese', 'armenian', 'assamese', 'asturian', 'austrian german', 'awadhi',
  'ayacucho quechua', 'azerbaijani', 'bahamas creole english', 'bajan', 'balinese', 'balkan gipsy',
  'bambara', 'banjar', 'bashkir', 'basque', 'belarusian', 'belgian french', 'bemba', 'bengali',
  'bhojpuri', 'bihari', 'bislama', 'borana', 'bosnian', 'bosnian (cyrillic)', 'breton', 'buginese',
  'bulgarian', 'burmese', 'catalan', 'catalan valencian', 'cebuano', 'central atlas tamazight',
  'central aymara', 'central kanuri (latin script)', 'chadian arabic', 'chamorro', 'cherokee',
  'chhattisgarhi', 'chinese simplified', 'chinese trad. (hong kong)', 'chinese traditional',
  'chinese traditional macau', 'chittagonian', 'chokwe', 'classical greek', 'comorian ngazidja',
  'coptic', 'crimean tatar', 'crioulo upper guinea', 'croatian', 'czech', 'danish', 'dari', 'dimli',
  'dutch', 'dyula', 'dzongkha', 'eastern yiddish', 'emakhuwa', 'english', 'english australia',
  'english canada', 'english india', 'english ireland', 'english new zealand', 'english singapore',
  'english south africa', 'english us', 'esperanto', 'estonian', 'ewe', 'fanagalo', 'faroese', 'fijian',
  'filipino', 'finnish', 'flemish', 'fon', 'french', 'french canada', 'french swiss', 'friulian', 'fula',
  'galician', 'gamargu', 'garo', 'georgian', 'german', 'gilbertese', 'glavda', 'greek',
  'grenadian creole english', 'guarani', 'gujarati', 'guyanese creole english', 'haitian creole french',
  'halh mongolian', 'hausa', 'hawaiian', 'hebrew', 'higi', 'hiligaynon', 'hill mari', 'hindi', 'hmong',
  'hungarian', 'icelandic', 'igbo ibo', 'igbo ig', 'ilocano', 'indonesian', 'inuktitut greenlandic',
  'irish gaelic', 'italian', 'italian swiss', 'jamaican creole english', 'japanese', 'javanese',
  'jingpho', "k'iche'", 'kabiyè', 'kabuverdianu', 'kabylian', 'kalenjin', 'kamba', 'kannada', 'kanuri',
  'karen', 'kashmiri (devanagari script)', 'kashmiri (arabic script)', 'kazakh', 'khasi', 'khmer',
  'kikuyu kik', 'kikuyu ki', 'kimbundu', 'kinyarwanda', 'kirundi', 'kisii', 'kongo', 'konkani', 'korean',
  'northern kurdish', 'kurdish sorani', 'kyrgyz', 'lao', 'latgalian', 'latin', 'latvian', 'ligurian',
  'limburgish', 'lingala', 'lithuanian', 'lombard', 'luba-kasai', 'luganda', 'luhya', 'luo',
  'luxembourgish', 'maa', 'macedonian', 'magahi', 'maithili', 'malagasy', 'malay', 'malayalam',
  'maldivian', 'maltese', 'mandara', 'manipuri', 'manx gaelic', 'maori', 'marathi', 'margi', 'mari',
  'marshallese', 'mende', 'meru', 'mijikenda', 'minangkabau', 'mizo', 'mongolian', 'montenegrin',
  'morisyen', 'moroccan arabic', 'mossi', 'ndau', 'ndebele', 'nepali', 'nigerian fulfulde', 'niuean',
  'north azerbaijani', 'sesotho', 'northern uzbek', 'norwegian bokmål', 'norwegian nynorsk', 'nuer',
  'nyanja', 'occitan', 'occitan aran', 'odia', 'oriya', 'urdu', 'palauan', 'pali', 'pangasinan',
  'papiamentu', 'pashto', 'persian', 'pijin', 'plateau malagasy', 'polish', 'portuguese',
  'portuguese brazil', 'potawatomi', 'punjabi', 'punjabi (pakistan)', 'quechua', 'rohingya',
  'rohingyalish', 'romanian', 'romansh', 'rundi', 'russian', 'saint lucian creole french', 'samoan',
  'sango', 'sanskrit', 'santali', 'sardinian', 'scots gaelic', 'sena', 'serbian cyrillic',
  'serbian latin', 'seselwa creole french', 'setswana (south africa)', 'shan', 'shona', 'sicilian',
  'silesian', 'sindhi snd', 'sindhi sd', 'sinhala', 'slovak', 'slovenian', 'somali', 'sotho southern',
  'south azerbaijani', 'southern pashto', 'southwestern dinka', 'spanish', 'spanish argentina',
  'spanish colombia', 'spanish latin america', 'spanish mexico', 'spanish united states', 'sranan tongo',
  'standard latvian', 'standard malay', 'sundanese', 'swahili', 'swati', 'swedish', 'swiss german',
  'syriac (aramaic)', 'tagalog', 'tahitian', 'tajik', 'tamashek (tuareg)', 'tamasheq', 'tamil india',
  'tamil sri lanka', 'taroko', 'tatar', 'telugu', 'tetum', 'thai', 'tibetan', 'tigrinya', 'tok pisin',
  'tokelauan', 'tongan', 'tosk albanian', 'tsonga', 'tswa', 'tswana', 'tumbuka', 'turkish', 'turkmen',
  'tuvaluan', 'twi', 'udmurt', 'ukrainian', 'uma', 'umbundu', 'uyghur uig', 'uyghur ug', 'uzbek',
  'venetian', 'vietnamese', 'vincentian creole english', 'virgin islands creole english', 'wallisian',
  'waray (philippines)', 'welsh', 'west central oromo', 'western persian', 'wolof', 'xhosa', 'yiddish',
  'yoruba', 'zulu',
];

const featuredSet = new Set(FEATURED_LANGUAGES.map((l) => l.value));

export const EXTRA_LANGUAGES = ALL_SUPPORTED_TRANSLATION_LANGUAGES.filter(
  (lang) => !featuredSet.has(lang)
).map((lang) => ({
  value: lang,
  label: lang.replace(/\b\w/g, (c) => c.toUpperCase()),
  shortLabel: lang.replace(/\b\w/g, (c) => c.toUpperCase()),
  locale: 'en-US',
  group: 'More Languages (A–Z)',
}));

// Complete Combined Voice List (Indian Languages, English by Country, International Locales)
export const VOICE_CATALOGUE = [
  // 1. Indian Languages
  { id: 'bn-IN-TanishaaNeural', name: 'Tanishaa', gender: 'Female', locale: 'bn-IN', language: 'Bengali (India)', group: 'Indian Voices' },
  { id: 'bn-IN-BashkarNeural', name: 'Bashkar', gender: 'Male', locale: 'bn-IN', language: 'Bengali (India)', group: 'Indian Voices' },
  { id: 'hi-IN-SwaraNeural', name: 'Swara', gender: 'Female', locale: 'hi-IN', language: 'Hindi', group: 'Indian Voices' },
  { id: 'hi-IN-MadhurNeural', name: 'Madhur', gender: 'Male', locale: 'hi-IN', language: 'Hindi', group: 'Indian Voices' },
  { id: 'en-IN-NeerjaNeural', name: 'Neerja', gender: 'Female', locale: 'en-IN', language: 'English (India)', group: 'Indian Voices' },
  { id: 'en-IN-NeerjaExpressiveNeural', name: 'NeerjaExpressive', gender: 'Female', locale: 'en-IN', language: 'English (India)', group: 'Indian Voices' },
  { id: 'en-IN-PrabhatNeural', name: 'Prabhat', gender: 'Male', locale: 'en-IN', language: 'English (India)', group: 'Indian Voices' },
  { id: 'gu-IN-DhwaniNeural', name: 'Dhwani', gender: 'Female', locale: 'gu-IN', language: 'Gujarati', group: 'Indian Voices' },
  { id: 'gu-IN-NiranjanNeural', name: 'Niranjan', gender: 'Male', locale: 'gu-IN', language: 'Gujarati', group: 'Indian Voices' },
  { id: 'ta-IN-PallaviNeural', name: 'Pallavi', gender: 'Female', locale: 'ta-IN', language: 'Tamil', group: 'Indian Voices' },
  { id: 'ta-IN-ValluvarNeural', name: 'Valluvar', gender: 'Male', locale: 'ta-IN', language: 'Tamil', group: 'Indian Voices' },
  { id: 'te-IN-ShrutiNeural', name: 'Shruti', gender: 'Female', locale: 'te-IN', language: 'Telugu', group: 'Indian Voices' },
  { id: 'te-IN-MohanNeural', name: 'Mohan', gender: 'Male', locale: 'te-IN', language: 'Telugu', group: 'Indian Voices' },
  { id: 'kn-IN-SapnaNeural', name: 'Sapna', gender: 'Female', locale: 'kn-IN', language: 'Kannada', group: 'Indian Voices' },
  { id: 'kn-IN-GaganNeural', name: 'Gagan', gender: 'Male', locale: 'kn-IN', language: 'Kannada', group: 'Indian Voices' },
  { id: 'ml-IN-SobhanaNeural', name: 'Sobhana', gender: 'Female', locale: 'ml-IN', language: 'Malayalam', group: 'Indian Voices' },
  { id: 'ml-IN-MidhunNeural', name: 'Midhun', gender: 'Male', locale: 'ml-IN', language: 'Malayalam', group: 'Indian Voices' },
  { id: 'mr-IN-AarohiNeural', name: 'Aarohi', gender: 'Female', locale: 'mr-IN', language: 'Marathi', group: 'Indian Voices' },
  { id: 'mr-IN-ManoharNeural', name: 'Manohar', gender: 'Male', locale: 'mr-IN', language: 'Marathi', group: 'Indian Voices' },
  { id: 'ur-IN-GulNeural', name: 'Gul', gender: 'Female', locale: 'ur-IN', language: 'Urdu (India)', group: 'Indian Voices' },
  { id: 'ur-IN-SalmanNeural', name: 'Salman', gender: 'Male', locale: 'ur-IN', language: 'Urdu (India)', group: 'Indian Voices' },

  // 2. English Voices by Country
  { id: 'en-US-EmmaMultilingualNeural', name: 'Emma (Multilingual)', gender: 'Female', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-AvaNeural', name: 'Ava', gender: 'Female', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-AriaNeural', name: 'Aria', gender: 'Female', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-JennyNeural', name: 'Jenny', gender: 'Female', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-MichelleNeural', name: 'Michelle', gender: 'Female', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-AnaNeural', name: 'Ana', gender: 'Female', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-AndrewNeural', name: 'Andrew', gender: 'Male', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-BrianNeural', name: 'Brian', gender: 'Male', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-ChristopherNeural', name: 'Christopher', gender: 'Male', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-EricNeural', name: 'Eric', gender: 'Male', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-GuyNeural', name: 'Guy', gender: 'Male', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-RogerNeural', name: 'Roger', gender: 'Male', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-US-SteffanNeural', name: 'Steffan', gender: 'Male', locale: 'en-US', language: 'English (US)', group: 'English Voices by Country' },
  { id: 'en-GB-HollieNeural', name: 'Hollie', gender: 'Female', locale: 'en-GB', language: 'English (UK)', group: 'English Voices by Country' },
  { id: 'en-GB-OliverNeural', name: 'Oliver', gender: 'Male', locale: 'en-GB', language: 'English (UK)', group: 'English Voices by Country' },
  { id: 'en-AU-NatashaNeural', name: 'Natasha', gender: 'Female', locale: 'en-AU', language: 'English (Australia)', group: 'English Voices by Country' },
  { id: 'en-AU-WilliamNeural', name: 'William', gender: 'Male', locale: 'en-AU', language: 'English (Australia)', group: 'English Voices by Country' },
  { id: 'en-CA-ClaraNeural', name: 'Clara', gender: 'Female', locale: 'en-CA', language: 'English (Canada)', group: 'English Voices by Country' },
  { id: 'en-CA-LiamNeural', name: 'Liam', gender: 'Male', locale: 'en-CA', language: 'English (Canada)', group: 'English Voices by Country' },
  { id: 'en-IE-EmilyNeural', name: 'Emily', gender: 'Female', locale: 'en-IE', language: 'English (Ireland)', group: 'English Voices by Country' },
  { id: 'en-IE-ConnorNeural', name: 'Connor', gender: 'Male', locale: 'en-IE', language: 'English (Ireland)', group: 'English Voices by Country' },
  { id: 'en-NZ-MollyNeural', name: 'Molly', gender: 'Female', locale: 'en-NZ', language: 'English (New Zealand)', group: 'English Voices by Country' },
  { id: 'en-NZ-MitchellNeural', name: 'Mitchell', gender: 'Male', locale: 'en-NZ', language: 'English (New Zealand)', group: 'English Voices by Country' },
  { id: 'en-ZA-LeahNeural', name: 'Leah', gender: 'Female', locale: 'en-ZA', language: 'English (South Africa)', group: 'English Voices by Country' },
  { id: 'en-ZA-LukeNeural', name: 'Luke', gender: 'Male', locale: 'en-ZA', language: 'English (South Africa)', group: 'English Voices by Country' },
  { id: 'en-SG-LunaNeural', name: 'Luna', gender: 'Female', locale: 'en-SG', language: 'English (Singapore)', group: 'English Voices by Country' },
  { id: 'en-SG-WayneNeural', name: 'Wayne', gender: 'Male', locale: 'en-SG', language: 'English (Singapore)', group: 'English Voices by Country' },
  { id: 'en-HK-YanNeural', name: 'Yan', gender: 'Female', locale: 'en-HK', language: 'English (Hong Kong)', group: 'English Voices by Country' },
  { id: 'en-HK-SamNeural', name: 'Sam', gender: 'Male', locale: 'en-HK', language: 'English (Hong Kong)', group: 'English Voices by Country' },
  { id: 'en-PH-RosaNeural', name: 'Rosa', gender: 'Female', locale: 'en-PH', language: 'English (Philippines)', group: 'English Voices by Country' },
  { id: 'en-PH-JamesNeural', name: 'James', gender: 'Male', locale: 'en-PH', language: 'English (Philippines)', group: 'English Voices by Country' },
  { id: 'en-NG-EzinneNeural', name: 'Ezinne', gender: 'Female', locale: 'en-NG', language: 'English (Nigeria)', group: 'English Voices by Country' },
  { id: 'en-NG-AbeoNeural', name: 'Abeo', gender: 'Male', locale: 'en-NG', language: 'English (Nigeria)', group: 'English Voices by Country' },
  { id: 'en-KE-AsiliaNeural', name: 'Asilia', gender: 'Female', locale: 'en-KE', language: 'English (Kenya)', group: 'English Voices by Country' },
  { id: 'en-KE-ChilembaNeural', name: 'Chilemba', gender: 'Male', locale: 'en-KE', language: 'English (Kenya)', group: 'English Voices by Country' },

  // 3. Other International Locales
  { id: 'es-ES-ElviraNeural', name: 'Spanish (es-ES)', gender: 'Female', locale: 'es-ES', language: 'Spanish', group: 'International Locales' },
  { id: 'fr-FR-DeniseNeural', name: 'French (fr-FR)', gender: 'Female', locale: 'fr-FR', language: 'French', group: 'International Locales' },
  { id: 'de-DE-KatjaNeural', name: 'German (de-DE)', gender: 'Female', locale: 'de-DE', language: 'German', group: 'International Locales' },
  { id: 'ar-SA-ZariyahNeural', name: 'Arabic (ar-SA)', gender: 'Female', locale: 'ar-SA', language: 'Arabic', group: 'International Locales' },
  { id: 'ja-JP-NanamiNeural', name: 'Japanese (ja-JP)', gender: 'Female', locale: 'ja-JP', language: 'Japanese', group: 'International Locales' },
  { id: 'ko-KR-SunHiNeural', name: 'Korean (ko-KR)', gender: 'Female', locale: 'ko-KR', language: 'Korean', group: 'International Locales' },
  { id: 'zh-CN-XiaoxiaoNeural', name: 'Chinese (zh-CN)', gender: 'Female', locale: 'zh-CN', language: 'Chinese', group: 'International Locales' },
  { id: 'pt-BR-FranciscaNeural', name: 'Portuguese (pt-BR)', gender: 'Female', locale: 'pt-BR', language: 'Portuguese', group: 'International Locales' },
  { id: 'ru-RU-SvetlanaNeural', name: 'Russian (ru-RU)', gender: 'Female', locale: 'ru-RU', language: 'Russian', group: 'International Locales' },
  { id: 'it-IT-ElsaNeural', name: 'Italian (it-IT)', gender: 'Female', locale: 'it-IT', language: 'Italian', group: 'International Locales' },
  { id: 'ne-NP-HemkalaNeural', name: 'Nepali (ne-NP)', gender: 'Female', locale: 'ne-NP', language: 'Nepali', group: 'International Locales' },
  { id: 'si-LK-ThiliniNeural', name: 'Sinhala (si-LK)', gender: 'Female', locale: 'si-LK', language: 'Sinhala', group: 'International Locales' },
  { id: 'my-MM-NilarNeural', name: 'Burmese (my-MM)', gender: 'Female', locale: 'my-MM', language: 'Burmese', group: 'International Locales' },
  { id: 'tr-TR-EmelNeural', name: 'Turkish (tr-TR)', gender: 'Female', locale: 'tr-TR', language: 'Turkish', group: 'International Locales' },
  { id: 'vi-VN-HoaiMyNeural', name: 'Vietnamese (vi-VN)', gender: 'Female', locale: 'vi-VN', language: 'Vietnamese', group: 'International Locales' },
  { id: 'th-TH-PremwadeeNeural', name: 'Thai (th-TH)', gender: 'Female', locale: 'th-TH', language: 'Thai', group: 'International Locales' },
  { id: 'id-ID-GadisNeural', name: 'Indonesian (id-ID)', gender: 'Female', locale: 'id-ID', language: 'Indonesian', group: 'International Locales' },
];

export function getLanguageMeta(langValue) {
  const normalized = (langValue || 'bengali').toLowerCase();
  return (
    FEATURED_LANGUAGES.find((l) => l.value === normalized) ||
    EXTRA_LANGUAGES.find((l) => l.value === normalized) || {
      value: normalized,
      label: normalized.replace(/\b\w/g, (c) => c.toUpperCase()),
      shortLabel: normalized.replace(/\b\w/g, (c) => c.toUpperCase()),
      locale: 'en-US',
    }
  );
}

export function getVoiceMeta(voiceId) {
  return (
    VOICE_CATALOGUE.find((v) => v.id === voiceId) || VOICE_CATALOGUE[0]
  );
}

export function getBestVoiceForLanguage(langValue, preferredGender = 'Female') {
  const meta = getLanguageMeta(langValue);
  const matchingLocale = VOICE_CATALOGUE.filter((v) => v.locale === meta.locale);
  if (matchingLocale.length > 0) {
    return (
      matchingLocale.find((v) => v.gender === preferredGender) ||
      matchingLocale[0]
    ).id;
  }
  return 'en-US-EmmaMultilingualNeural';
}
