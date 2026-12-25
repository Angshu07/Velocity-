## User-Requierments:
- user can upload a vidieo to the website.
- user can chnage the language at same time while uploading the vidieo.
- user can lisetn the voice at last or read the processed text what they choose.

## class:
- MinioStorageService
- VidieoTranslater
- LanguageTranslater
- VoiceTranlater


# LanguageTranslater supported tranlation languages : {
  ['acehnese', 'afrikaans', 'akan', 'albanian', 'amharic', 'antigua and barbuda creole english', 'arabic', 'arabic egyptian', 'aragonese', 'armenian', 'assamese', 'asturian', 'austrian german', 'awadhi', 'ayacucho quechua', 'azerbaijani', 'bahamas creole english', 'bajan', 'balinese', 'balkan gipsy', 'bambara', 'banjar', 'bashkir', 'basque', 'belarusian', 'belgian french', 'bemba', 'bengali', 'bhojpuri', 'bihari', 'bislama', 'borana', 'bosnian', 'bosnian (cyrillic)', 'breton', 'buginese', 'bulgarian', 'burmese', 'catalan', 'catalan valencian', 'cebuano', 'central atlas tamazight', 'central aymara', 'central kanuri (latin script)', 'chadian arabic', 'chamorro', 'cherokee', 'chhattisgarhi', 'chinese simplified', 'chinese trad. (hong kong)', 'chinese traditional', 'chinese traditional macau', 'chittagonian', 'chokwe', 'classical greek', 'comorian ngazidja', 'coptic', 'crimean tatar', 'crioulo upper guinea', 'croatian', 'czech', 'danish', 'dari', 'dimli', 'dutch', 'dyula', 'dzongkha', 'eastern yiddish', 'emakhuwa', 'english', 'english australia', 'english canada', 'english india', 'english ireland', 'english new zealand', 'english singapore', 'english south africa', 'english us', 'esperanto', 'estonian', 'ewe', 'fanagalo', 'faroese', 'fijian', 'filipino', 'finnish', 'flemish', 'fon', 'french', 'french canada', 'french swiss', 'friulian', 'fula', 'galician', 'gamargu', 'garo', 'georgian', 'german', 'gilbertese', 'glavda', 'greek', 'grenadian creole english', 'guarani', 'gujarati', 'guyanese creole english', 'haitian creole french', 'halh mongolian', 'hausa', 'hawaiian', 'hebrew', 'higi', 'hiligaynon', 'hill mari', 'hindi', 'hmong', 'hungarian', 'icelandic', 'igbo ibo', 'igbo ig', 'ilocano', 'indonesian', 'inuktitut greenlandic', 'irish gaelic', 'italian', 'italian swiss', 'jamaican creole english', 'japanese', 'javanese', 'jingpho', "k'iche'", 'kabiyè', 'kabuverdianu', 'kabylian', 'kalenjin', 'kamba', 'kannada', 'kanuri', 'karen', 'kashmiri (devanagari script)', 'kashmiri (arabic script)', 'kazakh', 'khasi', 'khmer', 'kikuyu kik', 'kikuyu ki', 'kimbundu', 'kinyarwanda', 'kirundi', 'kisii', 'kongo', 'konkani', 'korean', 'northern kurdish', 'kurdish sorani', 'kyrgyz', 'lao', 'latgalian', 'latin', 'latvian', 'ligurian', 'limburgish', 'lingala', 'lithuanian', 'lombard', 'luba-kasai', 'luganda', 'luhya', 'luo', 'luxembourgish', 'maa', 'macedonian', 'magahi', 'maithili', 'malagasy', 'malay', 'malayalam', 'maldivian', 'maltese', 'mandara', 'manipuri', 'manx gaelic', 'maori', 'marathi', 'margi', 'mari', 'marshallese', 'mende', 'meru', 'mijikenda', 'minangkabau', 'mizo', 'mongolian', 'montenegrin', 'morisyen', 'moroccan arabic', 'mossi', 'ndau', 'ndebele', 'nepali', 'nigerian fulfulde', 'niuean', 'north azerbaijani', 'sesotho', 'northern uzbek', 'norwegian bokmål', 'norwegian nynorsk', 'nuer', 'nyanja', 'occitan', 'occitan aran', 'odia', 'oriya', 'urdu', 'palauan', 'pali', 'pangasinan', 'papiamentu', 'pashto', 'persian', 'pijin', 'plateau malagasy', 'polish', 'portuguese', 'portuguese brazil', 'potawatomi', 'punjabi', 'punjabi (pakistan)', 'quechua', 'rohingya', 'rohingyalish', 'romanian', 'romansh', 'rundi', 'russian', 'saint lucian creole french', 'samoan', 'sango', 'sanskrit', 'santali', 'sardinian', 'scots gaelic', 'sena', 'serbian cyrillic', 'serbian latin', 'seselwa creole french', 'setswana (south africa)', 'shan', 'shona', 'sicilian', 'silesian', 'sindhi snd', 'sindhi sd', 'sinhala', 'slovak', 'slovenian', 'somali', 'sotho southern', 'south azerbaijani', 'southern pashto', 'southwestern dinka', 'spanish', 'spanish argentina', 'spanish colombia', 'spanish latin america', 'spanish mexico', 'spanish united states', 'sranan tongo', 'standard latvian', 'standard malay', 'sundanese', 'swahili', 'swati', 'swedish', 'swiss german', 'syriac (aramaic)', 'tagalog', 'tahitian', 'tajik', 'tamashek (tuareg)', 'tamasheq', 'tamil india', 'tamil sri lanka', 'taroko', 'tatar', 'telugu', 'tetum', 'thai', 'tibetan', 'tigrinya', 'tok pisin', 'tokelauan', 'tongan', 'tosk albanian', 'tsonga', 'tswa', 'tswana', 'tumbuka', 'turkish', 'turkmen', 'tuvaluan', 'twi', 'udmurt', 'ukrainian', 'uma', 'umbundu', 'uyghur uig', 'uyghur ug', 'uzbek', 'venetian', 'vietnamese', 'vincentian creole english', 'virgin islands creole english', 'wallisian', 'waray (philippines)', 'welsh', 'west central oromo', 'western persian', 'wolof', 'xhosa', 'yiddish', 'yoruba', 'zulu']

  Here is the **complete combined voice list**, grouped by language and country, with voice name, locale, and gender.

## **1. Indian languages**

| Language        | Locale  | Female voice             | Male voice |
| --------------- | ------- | ------------------------ | ---------- |
| English (India) | `en-IN` | Neerja, NeerjaExpressive | Prabhat    |
| Hindi           | `hi-IN` | Swara                    | Madhur     |
| Bengali (India) | `bn-IN` | Tanishaa                 | Bashkar    |
| Gujarati        | `gu-IN` | Dhwani                   | Niranjan   |
| Tamil           | `ta-IN` | Pallavi                  | Valluvar   |
| Telugu          | `te-IN` | Shruti                   | Mohan      |
| Kannada         | `kn-IN` | Sapna                    | Gagan      |
| Malayalam       | `ml-IN` | Sobhana                  | Midhun     |
| Marathi         | `mr-IN` | Aarohi                   | Manohar    |
| Urdu (India)    | `ur-IN` | Gul                      | Salman     |

## **2. English voices by country**

| Country        | Locale  | Female voice                          | Male voice                                            |
| -------------- | ------- | ------------------------------------- | ----------------------------------------------------- |
| United States  | `en-US` | Ava, Emma, Aria, Jenny, Michelle, Ana | Andrew, Brian, Christopher, Eric, Guy, Roger, Steffan |
| United Kingdom | `en-GB` | Hollie                                | Oliver                                                |
| Australia      | `en-AU` | Natasha                               | William                                               |
| Canada         | `en-CA` | Clara                                 | Liam                                                  |
| Ireland        | `en-IE` | Emily                                 | Connor                                                |
| New Zealand    | `en-NZ` | Molly                                 | Mitchell                                              |
| South Africa   | `en-ZA` | Leah                                  | Luke                                                  |
| Singapore      | `en-SG` | Luna                                  | Wayne                                                 |
| Hong Kong      | `en-HK` | Yan                                   | Sam                                                   |
| Philippines    | `en-PH` | Rosa                                  | James                                                 |
| Nigeria        | `en-NG` | Ezinne                                | Abeo                                                  |
| Kenya          | `en-KE` | Asilia                                | Chilemba                                              |

## **3. Other languages**

| Language    | Locale                                |
| ----------- | ------------------------------------- |
| Afrikaans   | `af-ZA`                               |
| Albanian    | `sq-AL`                               |
| Amharic     | `am-ET`                               |
| Arabic      | Multiple locales                      |
| Azerbaijani | `az-AZ`                               |
| Bosnian     | `bs-BA`                               |
| Bulgarian   | `bg-BG`                               |
| Burmese     | `my-MM`                               |
| Catalan     | `ca-ES`                               |
| Chinese     | `zh-CN`, `zh-HK`, `zh-TW`             |
| Croatian    | `hr-HR`                               |
| Czech       | `cs-CZ`                               |
| Danish      | `da-DK`                               |
| Dutch       | `nl-NL`, `nl-BE`                      |
| Estonian    | `et-EE`                               |
| Filipino    | `fil-PH`                              |
| Finnish     | `fi-FI`                               |
| French      | `fr-FR`, `fr-CA`, `fr-BE`, `fr-CH`    |
| Georgian    | `ka-GE`                               |
| German      | `de-DE`, `de-AT`, `de-CH`             |
| Greek       | `el-GR`                               |
| Hebrew      | `he-IL`                               |
| Hungarian   | `hu-HU`                               |
| Icelandic   | `is-IS`                               |
| Indonesian  | `id-ID`                               |
| Irish       | `ga-IE`                               |
| Italian     | `it-IT`                               |
| Japanese    | `ja-JP`                               |
| Javanese    | `jv-ID`                               |
| Kazakh      | `kk-KZ`                               |
| Khmer       | `km-KH`                               |
| Korean      | `ko-KR`                               |
| Lao         | `lo-LA`                               |
| Latvian     | `lv-LV`                               |
| Lithuanian  | `lt-LT`                               |
| Macedonian  | `mk-MK`                               |
| Malay       | `ms-MY`                               |
| Maltese     | `mt-MT`                               |
| Mongolian   | `mn-MN`                               |
| Nepali      | `ne-NP`                               |
| Norwegian   | `nb-NO`                               |
| Pashto      | `ps-AF`                               |
| Persian     | `fa-IR`                               |
| Polish      | `pl-PL`                               |
| Portuguese  | `pt-BR`, `pt-PT`                      |
| Romanian    | `ro-RO`                               |
| Russian     | `ru-RU`                               |
| Serbian     | `sr-RS`                               |
| Sinhala     | `si-LK`                               |
| Slovak      | `sk-SK`                               |
| Slovenian   | `sl-SI`                               |
| Somali      | `so-SO`                               |
| Spanish     | `es-ES`, `es-MX`, `es-AR`, and others |
| Sundanese   | `su-ID`                               |
| Swahili     | `sw-KE`, `sw-TZ`                      |
| Swedish     | `sv-SE`                               |
| Thai        | `th-TH`                               |
| Turkish     | `tr-TR`                               |
| Ukrainian   | `uk-UA`                               |
| Uzbek       | `uz-UZ`                               |
| Vietnamese  | `vi-VN`                               |
| Welsh       | `cy-GB`                               |
| Zulu        | `zu-ZA`                               |
