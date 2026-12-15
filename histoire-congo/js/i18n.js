/* ==========================================================================
   MULTILINGUE : l'interface en 23 langues + traduction automatique du contenu
   - Les menus, boutons et grands titres sont traduits par le dictionnaire
     ci-dessous (clé = texte français, sans l'emoji de tête).
   - Le contenu (récits, dossiers) est écrit en français ; il peut être traduit
     automatiquement par le navigateur (API Translator de Chrome) ou par Google
     Traduction quand la page est en ligne.
   - Les traductions marquées « à relire » (langues congolaises et des Grands
     Lacs) doivent être vérifiées par des locuteurs natifs : toute correction
     se fait ici, ligne par ligne.
   Chargé après app.js.
   ========================================================================== */
(function (W) {
  var KEYS = ["Accueil", "Frise", "Grands dossiers", "Royaumes", "Personnalités", "Présidents", "Carte", "Provinces", "Tourisme", "Richesses", "Patrimoine", "Cours", "Symboles", "Quiz", "Sources", "Menu", "Enfant", "De l'os d'Ishango à nos jours", "L'histoire du Congo, racontée par ses enfants, pour le monde entier.", "Commencer le voyage", "Pose ta question sur le Congo", "Répondre", "Pour les enfants", "Le saviez-vous ?", "Pourquoi c'est important pour nous", "Le mot du professeur", "Pour aller plus loin", "Rechercher", "Langue", "Carte interactive", "Tous les dossiers", "Pose ta question", "Mode documentaire automatique", "Le cours du professeur", "Votre voyage dans le temps", "Les grands dossiers du professeur", "Patrimoine, nature et tourisme", "Le Congo, province par province", "Royaumes et empires d'avant la colonisation", "Encyclopédie de l'histoire du Congo", "République démocratique du Congo · De l'os d'Ishango à nos jours", "Atlas", "L’Atlas interactif", "L'Atlas", "L'Atlas de l'histoire du Congo", "Index de A à Z", "L'index de A à Z", "Comment citer cette page", "Copier la citation"];
  var L = {
    en: ["Home", "Timeline", "Major files", "Kingdoms", "Personalities", "Presidents", "Map", "Provinces", "Tourism", "Natural wealth", "Heritage", "Course", "Symbols", "Quiz", "Sources", "Menu", "Child", "From the Ishango bone to today", "The history of Congo, told by its children, for the whole world.", "Start the journey", "Ask your question about Congo", "Answer", "For children", "Did you know?", "Why it matters to us", "The teacher's word", "To go further", "Search", "Language", "Interactive map", "All files", "Ask your question", "Automatic documentary mode", "The teacher's course", "Your journey through time", "The teacher's major files", "Heritage, nature and tourism", "Congo, province by province", "Kingdoms and empires before colonisation", "Encyclopedia of the History of Congo", "Democratic Republic of the Congo · From the Ishango bone to today", "Atlas", "The interactive Atlas", "The Atlas", "The Atlas of the History of Congo", "A–Z index", "The A–Z index", "How to cite this page", "Copy the citation"],
    es: ["Inicio", "Cronología", "Grandes expedientes", "Reinos", "Personalidades", "Presidentes", "Mapa", "Provincias", "Turismo", "Riquezas", "Patrimonio", "Curso", "Símbolos", "Quiz", "Fuentes", "Menú", "Niño", "Del hueso de Ishango a nuestros días", "La historia del Congo, contada por sus hijos, para el mundo entero.", "Comenzar el viaje", "Haz tu pregunta sobre el Congo", "Responder", "Para los niños", "¿Sabías que…?", "Por qué es importante para nosotros", "La palabra del profesor", "Para saber más", "Buscar", "Idioma", "Mapa interactivo", "Todos los expedientes", "Haz tu pregunta", "Modo documental automático", "El curso del profesor", "Tu viaje en el tiempo", "Los grandes expedientes del profesor", "Patrimonio, naturaleza y turismo", "El Congo, provincia por provincia", "Reinos e imperios antes de la colonización", "Enciclopedia de la historia del Congo", "República Democrática del Congo · Del hueso de Ishango a nuestros días", "Atlas", "El Atlas interactivo", "El Atlas", "El Atlas de la historia del Congo", "Índice de la A a la Z", "El índice de la A a la Z", "Cómo citar esta página", "Copiar la cita"],
    pt: ["Início", "Cronologia", "Grandes dossiês", "Reinos", "Personalidades", "Presidentes", "Mapa", "Províncias", "Turismo", "Riquezas", "Património", "Curso", "Símbolos", "Quiz", "Fontes", "Menu", "Criança", "Do osso de Ishango aos nossos dias", "A história do Congo, contada pelos seus filhos, para o mundo inteiro.", "Começar a viagem", "Faz a tua pergunta sobre o Congo", "Responder", "Para as crianças", "Sabias que…?", "Porque é importante para nós", "A palavra do professor", "Para saber mais", "Pesquisar", "Língua", "Mapa interativo", "Todos os dossiês", "Faz a tua pergunta", "Modo documentário automático", "O curso do professor", "A tua viagem no tempo", "Os grandes dossiês do professor", "Património, natureza e turismo", "O Congo, província a província", "Reinos e impérios antes da colonização", "Enciclopédia da história do Congo", "República Democrática do Congo · Do osso de Ishango aos nossos dias", "Atlas", "O Atlas interativo", "O Atlas", "O Atlas da história do Congo", "Índice de A a Z", "O índice de A a Z", "Como citar esta página", "Copiar a citação"],
    it: ["Home", "Cronologia", "Grandi dossier", "Regni", "Personalità", "Presidenti", "Mappa", "Province", "Turismo", "Ricchezze", "Patrimonio", "Corso", "Simboli", "Quiz", "Fonti", "Menu", "Bambini", "Dall'osso di Ishango ai giorni nostri", "La storia del Congo, raccontata dai suoi figli, per il mondo intero.", "Inizia il viaggio", "Fai la tua domanda sul Congo", "Rispondi", "Per i bambini", "Lo sapevi?", "Perché è importante per noi", "La parola del professore", "Per saperne di più", "Cerca", "Lingua", "Mappa interattiva", "Tutti i dossier", "Fai la tua domanda", "Modalità documentario automatica", "Il corso del professore", "Il tuo viaggio nel tempo", "I grandi dossier del professore", "Patrimonio, natura e turismo", "Il Congo, provincia per provincia", "Regni e imperi prima della colonizzazione", "Enciclopedia della storia del Congo", "Repubblica Democratica del Congo · Dall'osso di Ishango ai giorni nostri", "Atlante", "L'Atlante interattivo", "L'Atlante", "L'Atlante della storia del Congo", "Indice dalla A alla Z", "L'indice dalla A alla Z", "Come citare questa pagina", "Copia la citazione"],
    de: ["Startseite", "Zeitleiste", "Große Dossiers", "Königreiche", "Persönlichkeiten", "Präsidenten", "Karte", "Provinzen", "Tourismus", "Reichtümer", "Kulturerbe", "Kurs", "Symbole", "Quiz", "Quellen", "Menü", "Kind", "Vom Ishango-Knochen bis heute", "Die Geschichte des Kongo, erzählt von seinen Kindern, für die ganze Welt.", "Die Reise beginnen", "Stell deine Frage zum Kongo", "Antworten", "Für Kinder", "Wusstest du?", "Warum es für uns wichtig ist", "Das Wort des Lehrers", "Weiterführendes", "Suchen", "Sprache", "Interaktive Karte", "Alle Dossiers", "Stell deine Frage", "Automatischer Dokumentarmodus", "Der Kurs des Lehrers", "Deine Reise durch die Zeit", "Die großen Dossiers des Lehrers", "Kulturerbe, Natur und Tourismus", "Der Kongo, Provinz für Provinz", "Königreiche und Reiche vor der Kolonisierung", "Enzyklopädie der Geschichte des Kongo", "Demokratische Republik Kongo · Vom Ishango-Knochen bis heute", "Atlas", "Der interaktive Atlas", "Der Atlas", "Der Atlas der Geschichte des Kongo", "Register A–Z", "Das Register A–Z", "So zitieren Sie diese Seite", "Zitat kopieren"],
    nb: ["Hjem", "Tidslinje", "Store temaer", "Kongeriker", "Personligheter", "Presidenter", "Kart", "Provinser", "Turisme", "Rikdommer", "Kulturarv", "Kurs", "Symboler", "Quiz", "Kilder", "Meny", "Barn", "Fra Ishango-beinet til i dag", "Kongos historie, fortalt av sine barn, for hele verden.", "Start reisen", "Still ditt spørsmål om Kongo", "Svar", "For barn", "Visste du?", "Hvorfor det er viktig for oss", "Lærerens ord", "Les mer", "Søk", "Språk", "Interaktivt kart", "Alle temaer", "Still ditt spørsmål", "Automatisk dokumentarmodus", "Lærerens kurs", "Din reise gjennom tiden", "Lærerens store temaer", "Kulturarv, natur og turisme", "Kongo, provins for provins", "Kongeriker og imperier før koloniseringen", "Leksikon over Kongos historie", "Den demokratiske republikken Kongo · Fra Ishango-beinet til i dag", "Atlas", "Det interaktive atlaset", "Atlaset", "Atlas over Kongos historie", "Register A–Å", "Registeret A–Å", "Slik siterer du denne siden", "Kopier sitatet"],
    nl: ["Home", "Tijdlijn", "Grote dossiers", "Koninkrijken", "Persoonlijkheden", "Presidenten", "Kaart", "Provincies", "Toerisme", "Rijkdommen", "Erfgoed", "Cursus", "Symbolen", "Quiz", "Bronnen", "Menu", "Kind", "Van het Ishango-bot tot vandaag", "De geschiedenis van Congo, verteld door zijn kinderen, voor de hele wereld.", "Begin de reis", "Stel je vraag over Congo", "Antwoorden", "Voor kinderen", "Wist je dat?", "Waarom het belangrijk is voor ons", "Het woord van de leraar", "Meer weten", "Zoeken", "Taal", "Interactieve kaart", "Alle dossiers", "Stel je vraag", "Automatische documentairemodus", "De cursus van de leraar", "Jouw reis door de tijd", "De grote dossiers van de leraar", "Erfgoed, natuur en toerisme", "Congo, provincie per provincie", "Koninkrijken en rijken vóór de kolonisatie", "Encyclopedie van de geschiedenis van Congo", "Democratische Republiek Congo · Van het Ishango-bot tot vandaag", "Atlas", "De interactieve atlas", "De atlas", "De atlas van de geschiedenis van Congo", "Index A–Z", "De index A–Z", "Hoe deze pagina te citeren", "Citaat kopiëren"],
    ru: ["Главная", "Хронология", "Большие досье", "Королевства", "Личности", "Президенты", "Карта", "Провинции", "Туризм", "Богатства", "Наследие", "Курс", "Символы", "Викторина", "Источники", "Меню", "Ребёнок", "От кости Ишанго до наших дней", "История Конго, рассказанная его детьми, для всего мира.", "Начать путешествие", "Задай вопрос о Конго", "Ответить", "Для детей", "Знаете ли вы?", "Почему это важно для нас", "Слово учителя", "Узнать больше", "Поиск", "Язык", "Интерактивная карта", "Все досье", "Задай вопрос", "Автоматический документальный режим", "Курс учителя", "Твоё путешествие во времени", "Большие досье учителя", "Наследие, природа и туризм", "Конго, провинция за провинцией", "Королевства и империи до колонизации", "Энциклопедия истории Конго", "Демократическая Республика Конго · От кости Ишанго до наших дней", "Атлас", "Интерактивный атлас", "Атлас", "Атлас истории Конго", "Указатель A–Z", "Указатель A–Z", "Как цитировать эту страницу", "Скопировать ссылку"],
    ar: ["الرئيسية", "الخط الزمني", "الملفات الكبرى", "الممالك", "الشخصيات", "الرؤساء", "الخريطة", "المقاطعات", "السياحة", "الثروات", "التراث", "الدرس", "الرموز", "اختبار", "المصادر", "القائمة", "طفل", "من عظمة إيشانغو إلى يومنا هذا", "تاريخ الكونغو، يرويه أبناؤه، للعالم أجمع.", "ابدأ الرحلة", "اطرح سؤالك عن الكونغو", "أجب", "للأطفال", "هل تعلم؟", "لماذا هذا مهم لنا", "كلمة الأستاذ", "لمعرفة المزيد", "بحث", "اللغة", "خريطة تفاعلية", "كل الملفات", "اطرح سؤالك", "وضع الوثائقي التلقائي", "درس الأستاذ", "رحلتك عبر الزمن", "الملفات الكبرى للأستاذ", "التراث والطبيعة والسياحة", "الكونغو، مقاطعة تلو الأخرى", "الممالك والإمبراطوريات قبل الاستعمار", "موسوعة تاريخ الكونغو", "جمهورية الكونغو الديمقراطية · من عظمة إيشانغو إلى يومنا هذا", "الأطلس", "الأطلس التفاعلي", "الأطلس", "أطلس تاريخ الكونغو", "فهرس A–Z", "فهرس A–Z", "كيف تستشهد بهذه الصفحة", "انسخ الاستشهاد"],
    hi: ["मुखपृष्ठ", "समयरेखा", "मुख्य फ़ाइलें", "राज्य", "व्यक्तित्व", "राष्ट्रपति", "नक्शा", "प्रांत", "पर्यटन", "संपदा", "विरासत", "पाठ", "प्रतीक", "प्रश्नोत्तरी", "स्रोत", "मेनू", "बच्चे", "इशांगो की हड्डी से आज तक", "कांगो का इतिहास, उसके बच्चों की ज़ुबानी, पूरी दुनिया के लिए।", "यात्रा शुरू करें", "कांगो के बारे में अपना प्रश्न पूछें", "उत्तर दें", "बच्चों के लिए", "क्या आप जानते हैं?", "यह हमारे लिए क्यों महत्वपूर्ण है", "शिक्षक की बात", "और जानें", "खोजें", "भाषा", "इंटरैक्टिव नक्शा", "सभी फ़ाइलें", "अपना प्रश्न पूछें", "स्वचालित वृत्तचित्र मोड", "शिक्षक का पाठ्यक्रम", "समय में आपकी यात्रा", "शिक्षक की मुख्य फ़ाइलें", "विरासत, प्रकृति और पर्यटन", "कांगो, प्रांत दर प्रांत", "उपनिवेशवाद से पहले के राज्य और साम्राज्य", "कांगो के इतिहास का विश्वकोश", "कांगो लोकतांत्रिक गणराज्य · इशांगो की हड्डी से आज तक", "एटलस", "इंटरैक्टिव एटलस", "एटलस", "कांगो के इतिहास का एटलस", "A–Z अनुक्रमणिका", "A–Z अनुक्रमणिका", "इस पृष्ठ का उद्धरण कैसे दें", "उद्धरण कॉपी करें"],
    bn: ["হোম", "সময়রেখা", "প্রধান নথি", "রাজ্যসমূহ", "ব্যক্তিত্ব", "রাষ্ট্রপতি", "মানচিত্র", "প্রদেশ", "পর্যটন", "সম্পদ", "ঐতিহ্য", "পাঠ", "প্রতীক", "কুইজ", "সূত্র", "মেনু", "শিশু", "ইশাঙ্গো হাড় থেকে আজ পর্যন্ত", "কঙ্গোর ইতিহাস, তার সন্তানদের মুখে, সারা বিশ্বের জন্য।", "যাত্রা শুরু করুন", "কঙ্গো সম্পর্কে আপনার প্রশ্ন করুন", "উত্তর দিন", "শিশুদের জন্য", "আপনি কি জানেন?", "কেন এটি আমাদের কাছে গুরুত্বপূর্ণ", "শিক্ষকের কথা", "আরও জানুন", "খুঁজুন", "ভাষা", "ইন্টারঅ্যাক্টিভ মানচিত্র", "সব নথি", "আপনার প্রশ্ন করুন", "স্বয়ংক্রিয় তথ্যচিত্র মোড", "শিক্ষকের পাঠ", "সময়ের মধ্য দিয়ে আপনার যাত্রা", "শিক্ষকের প্রধান নথি", "ঐতিহ্য, প্রকৃতি ও পর্যটন", "কঙ্গো, প্রদেশ ধরে ধরে", "ঔপনিবেশিক যুগের আগের রাজ্য ও সাম্রাজ্য", "কঙ্গোর ইতিহাসের বিশ্বকোষ", "গণতান্ত্রিক কঙ্গো প্রজাতন্ত্র · ইশাঙ্গো হাড় থেকে আজ পর্যন্ত", "অ্যাটলাস", "ইন্টারঅ্যাক্টিভ অ্যাটলাস", "অ্যাটলাস", "কঙ্গোর ইতিহাসের অ্যাটলাস", "A–Z সূচি", "A–Z সূচি", "এই পৃষ্ঠাটি কীভাবে উদ্ধৃত করবেন", "উদ্ধৃতি কপি করুন"],
    zh: ["首页", "时间轴", "专题档案", "王国", "人物", "总统", "地图", "省份", "旅游", "自然资源", "文化遗产", "课程", "国家象征", "测验", "资料来源", "菜单", "儿童", "从伊尚戈骨到今天", "刚果的历史，由它的孩子讲述，献给全世界。", "开始旅程", "提出你关于刚果的问题", "回答", "给孩子们", "你知道吗？", "为什么这对我们很重要", "老师的话", "深入了解", "搜索", "语言", "互动地图", "所有专题", "提出你的问题", "自动纪录片模式", "老师的课程", "你的时间之旅", "老师的专题档案", "遗产、自然与旅游", "刚果，一省一省看", "殖民前的王国与帝国", "刚果历史百科全书", "刚果民主共和国 · 从伊尚戈骨到今天", "地图集", "互动地图集", "地图集", "刚果历史地图集", "A–Z 索引", "A–Z 索引", "如何引用本页", "复制引用"],
    ja: ["ホーム", "年表", "特集", "王国", "人物", "大統領", "地図", "州", "観光", "天然資源", "遺産", "講義", "国の象徴", "クイズ", "出典", "メニュー", "子ども", "イシャンゴの骨から今日まで", "コンゴの歴史を、その子どもたちが世界に語ります。", "旅を始める", "コンゴについて質問しよう", "答える", "子どもたちへ", "知っていましたか？", "なぜ私たちにとって大切なのか", "先生の言葉", "さらに詳しく", "検索", "言語", "インタラクティブ地図", "すべての特集", "質問しよう", "自動ドキュメンタリーモード", "先生の講義", "時をめぐる旅", "先生の特集", "遺産・自然・観光", "州ごとに見るコンゴ", "植民地化以前の王国と帝国", "コンゴ史百科事典", "コンゴ民主共和国 · イシャンゴの骨から今日まで", "地図帳", "インタラクティブ地図帳", "地図帳", "コンゴ史地図帳", "A–Z 索引", "A–Z 索引", "このページの引用方法", "引用をコピー"],
    id: ["Beranda", "Linimasa", "Berkas utama", "Kerajaan", "Tokoh", "Presiden", "Peta", "Provinsi", "Pariwisata", "Kekayaan alam", "Warisan", "Pelajaran", "Simbol", "Kuis", "Sumber", "Menu", "Anak", "Dari tulang Ishango hingga hari ini", "Sejarah Kongo, diceritakan oleh anak-anaknya, untuk seluruh dunia.", "Mulai perjalanan", "Ajukan pertanyaanmu tentang Kongo", "Jawab", "Untuk anak-anak", "Tahukah kamu?", "Mengapa ini penting bagi kita", "Kata guru", "Selengkapnya", "Cari", "Bahasa", "Peta interaktif", "Semua berkas", "Ajukan pertanyaanmu", "Mode dokumenter otomatis", "Kursus guru", "Perjalananmu menembus waktu", "Berkas utama sang guru", "Warisan, alam, dan pariwisata", "Kongo, provinsi demi provinsi", "Kerajaan dan kekaisaran sebelum penjajahan", "Ensiklopedia Sejarah Kongo", "Republik Demokratik Kongo · Dari tulang Ishango hingga hari ini", "Atlas", "Atlas interaktif", "Atlas", "Atlas Sejarah Kongo", "Indeks A–Z", "Indeks A–Z", "Cara mengutip halaman ini", "Salin kutipan"],
    tr: ["Ana sayfa", "Zaman çizelgesi", "Büyük dosyalar", "Krallıklar", "Şahsiyetler", "Cumhurbaşkanları", "Harita", "İller", "Turizm", "Zenginlikler", "Miras", "Ders", "Semboller", "Bilgi yarışması", "Kaynaklar", "Menü", "Çocuk", "Ishango kemiğinden günümüze", "Kongo'nun tarihi, çocukları tarafından, tüm dünya için anlatılıyor.", "Yolculuğa başla", "Kongo hakkında sorunu sor", "Yanıtla", "Çocuklar için", "Biliyor muydunuz?", "Bizim için neden önemli", "Öğretmenin sözü", "Daha fazlası", "Ara", "Dil", "Etkileşimli harita", "Tüm dosyalar", "Sorunu sor", "Otomatik belgesel modu", "Öğretmenin dersi", "Zaman içinde yolculuğun", "Öğretmenin büyük dosyaları", "Miras, doğa ve turizm", "Kongo, il il", "Sömürge öncesi krallıklar ve imparatorluklar", "Kongo Tarihi Ansiklopedisi", "Kongo Demokratik Cumhuriyeti · Ishango kemiğinden günümüze", "Atlas", "Etkileşimli Atlas", "Atlas", "Kongo Tarihi Atlası", "A–Z dizin", "A–Z dizin", "Bu sayfaya nasıl atıf yapılır", "Alıntıyı kopyala"],
    sw: ["Mwanzo", "Mfuatano wa matukio", "Faili kuu", "Falme", "Watu mashuhuri", "Marais", "Ramani", "Mikoa", "Utalii", "Utajiri", "Urithi", "Somo", "Alama za taifa", "Chemsha bongo", "Vyanzo", "Menyu", "Mtoto", "Kutoka mfupa wa Ishango hadi leo", "Historia ya Kongo, inayosimuliwa na watoto wake, kwa ulimwengu mzima.", "Anza safari", "Uliza swali lako kuhusu Kongo", "Jibu", "Kwa watoto", "Je, unajua?", "Kwa nini ni muhimu kwetu", "Neno la mwalimu", "Kwa maelezo zaidi", "Tafuta", "Lugha", "Ramani shirikishi", "Faili zote", "Uliza swali lako", "Hali ya filamu ya kiotomatiki", "Somo la mwalimu", "Safari yako katika wakati", "Faili kuu za mwalimu", "Urithi, mazingira na utalii", "Kongo, mkoa kwa mkoa", "Falme na himaya kabla ya ukoloni", "Ensaiklopidia ya historia ya Kongo", "Jamhuri ya Kidemokrasia ya Kongo · Kutoka mfupa wa Ishango hadi leo", "Atlasi", "Atlasi shirikishi", "Atlasi", "Atlasi ya historia ya Kongo", "Faharasa A–Z", "Faharasa A–Z", "Jinsi ya kunukuu ukurasa huu", "Nakili nukuu"],
    ln: ["Ebandeli", "Molɔngɔ ya ntango", "Mikanda minene", "Makonzi", "Bato ya lokumu", "Baprezida", "Kartɛ", "Bituka", "Botambwisi", "Bomengo", "Libula", "Liteya", "Bilembo", "Mituna", "Maziba", "Menu", "Mwana", "Uta na mokuwa ya Ishango tii lelo", "Lisolo ya Kongo, oyo bana na yango bazali kobeta mpo na mokili mobimba.", "Banda mobembo", "Tuna motuna na yo na ntina ya Kongo", "Yanola", "Mpo na bana", "Oyebaki?", "Mpo na nini ezali na ntina mpo na biso", "Liloba ya molakisi", "Mpo na koyeba mingi", "Luka", "Lokota", "Kartɛ ya kosimba", "Mikanda nyonso", "Tuna motuna na yo", "", "", "", "", "", "", "", "", "Republiki Demokratiki ya Kongo · Uta na mokuwa ya Ishango tii lelo", "", "", "", "", "", "", "", ""],
    lua: ["", "", "", "Bukalenge", "", "", "", "", "", "", "", "Dilongesha", "", "", "", "", "Muana", "", "", "", "Ela lukonko luebe bua Kongo", "Andamuna", "Bua bana", "Uvua mumanye?", "", "Diyi dia mulongeshi", "", "Keba", "Muakulu", "", "", "Ela lukonko luebe", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
    kg: ["", "", "", "Bimfumu", "", "", "", "", "", "", "", "Malongi", "", "", "", "", "Mwana", "", "", "", "Yula ngiufula na nge sambu na Kongo", "Vutula", "Sambu na bana", "Nge zabaka?", "", "Ndinga ya mulongi", "", "Sosa", "Ndinga", "", "", "Yula ngiufula na nge", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
    rw: ["Ahabanza", "Urutonde rw'ibihe", "Amadosiye makuru", "Ubwami", "Abantu b'ingenzi", "Abaperezida", "Ikarita", "Intara", "Ubukerarugendo", "Umutungo kamere", "Umurage", "Isomo", "Ibirango", "Ibibazo", "Inkomoko", "Menu", "Umwana", "Kuva ku igufwa rya Ishango kugeza uyu munsi", "Amateka ya Kongo, avugwa n'abana bayo, ku isi yose.", "Tangira urugendo", "Baza ikibazo cyawe kuri Kongo", "Subiza", "Ku bana", "Wari ubizi?", "Impamvu ari ingenzi kuri twe", "Ijambo rya mwarimu", "Kumenya byinshi", "Shakisha", "Ururimi", "Ikarita ikoreshwa", "Amadosiye yose", "Baza ikibazo cyawe", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
    rn: ["Intango", "", "Amadosiye makuru", "Ubwami", "Abantu bahambaye", "Abaperezida", "Ikarata", "Intara", "Ubukerarugendo", "Itunga kamere", "", "Ivyigwa", "Ibimenyetso", "Ibibazo", "Inkomoko", "Menu", "Umwana", "", "", "Tangura urugendo", "Baza ikibazo cawe kuri Kongo", "Ishura", "Ku bana", "Wari ubizi?", "", "Ijambo ry'umwigisha", "Kumenya vyinshi", "Rondera", "Ururimi", "", "Amadosiye yose", "Baza ikibazo cawe", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
    lg: ["Awaka", "", "Fayiro enkulu", "Obwakabaka", "Abantu ab'amannya", "Abapulezidenti", "Maapu", "Ebitundu", "Obulambuzi", "Obugagga", "Obusika", "Essomo", "Obubonero", "Ebibuuzo", "Ensibuko", "Menu", "Omwana", "", "", "Tandika olugendo", "Buuza ekibuuzo kyo ku Congo", "Ddamu", "Eri abaana", "Wali okimanyi?", "", "Ekigambo ky'omusomesa", "Manya ebisingawo", "Noonya", "Olulimi", "", "Fayiro zonna", "Buuza ekibuuzo kyo", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""]
  };
  /* Rubrique « Culture et sports » (ajoutée en décembre 2026) */
  (function () {
    var X = { "Culture": { en: "Culture", es: "Cultura", pt: "Cultura", it: "Cultura", de: "Kultur", nb: "Kultur", nl: "Cultuur", ru: "Культура", ar: "الثقافة", hi: "संस्कृति", bn: "সংস্কৃতি", zh: "文化", ja: "文化", id: "Budaya", tr: "Kültür", sw: "Utamaduni", rw: "Umuco", rn: "Umuco", lg: "Obuwangwa" }, "Culture et sports": { en: "Culture & sports", es: "Cultura y deportes", pt: "Cultura e desporto", it: "Cultura e sport", de: "Kultur und Sport", nb: "Kultur og idrett", nl: "Cultuur en sport", ru: "Культура и спорт", ar: "الثقافة والرياضة", hi: "संस्कृति और खेल", bn: "সংস্কৃতি ও খেলাধুলা", zh: "文化与体育", ja: "文化とスポーツ", id: "Budaya dan olahraga", tr: "Kültür ve spor", sw: "Utamaduni na michezo", rw: "Umuco na siporo", rn: "Umuco na siporo", lg: "Obuwangwa n'emizannyo" } };
    Object.keys(X).forEach(function (k) { KEYS.push(k); Object.keys(L).forEach(function (lg) { while (L[lg].length < KEYS.length - 1) L[lg].push(""); L[lg].push(X[k][lg] || ""); }); });
  })();
  var LANGUES = [["fr", "Français"], ["en", "English"], ["ln", "Lingála"], ["sw", "Kiswahili"], ["lua", "Tshiluba"], ["kg", "Kikongo"], ["es", "Español"], ["pt", "Português"], ["it", "Italiano"], ["de", "Deutsch"], ["nb", "Norsk"], ["nl", "Nederlands"], ["ru", "Русский"], ["ar", "العربية"], ["hi", "हिन्दी"], ["bn", "বাংলা"], ["zh", "中文"], ["ja", "日本語"], ["id", "Bahasa Indonesia"], ["tr", "Türkçe"], ["rw", "Ikinyarwanda"], ["rn", "Ikirundi"], ["lg", "Luganda"]];
  var ARELIRE = { ln: 1, lua: 1, kg: 1, rw: 1, rn: 1, lg: 1 };
  /* Codes pour la traduction automatique (Chrome, Google) */
  var CODE_MT = { nb: "no", lua: "lua", kg: "kg", rn: "rn", lg: "lg" };
  var cle = "cmh-langue", cur = "fr";
  try { cur = localStorage.getItem(cle) || (navigator.language || "fr").slice(0, 2); } catch (e) {}
  if (!LANGUES.some(function (l) { return l[0] === cur; })) cur = "fr";
  var DICT = {}, ORIG = new WeakMap(), occupe = false;
  var RE = /^(\s*[^A-Za-zÀ-ÿ0-9«"'(]*)([\s\S]*?)(\s*[→›]?\s*)$/;
  function preparer() { DICT = {}; var a = L[cur] || []; KEYS.forEach(function (k, i) { if (a[i]) DICT[k] = a[i]; }); }
  function trad(txt) { var m = txt.match(RE); if (!m || !m[2]) return null; var t = DICT[m[2]]; return t ? m[1] + t + m[3] : null; }
  function noeudTexte(n) {
    var o = ORIG.has(n) ? ORIG.get(n) : n.nodeValue;
    if (cur === "fr") { if (ORIG.has(n) && n.nodeValue !== o) n.nodeValue = o; return; }
    var t = trad(o); if (t === null) return;
    if (!ORIG.has(n)) ORIG.set(n, o);
    if (n.nodeValue !== t) n.nodeValue = t;
  }
  function attributs(el) {
    ["placeholder", "title", "aria-label"].forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var k = "data-fr-" + a, o = el.getAttribute(k); if (o === null) { o = el.getAttribute(a); el.setAttribute(k, o); }
      var t = cur === "fr" ? o : trad(o); el.setAttribute(a, t === null ? o : t);
    });
  }
  function passe(racine) {
    occupe = true;
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; return p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
    var n; while ((n = w.nextNode())) if (n.nodeValue.trim()) noeudTexte(n);
    Array.prototype.forEach.call(racine.querySelectorAll ? racine.querySelectorAll("[placeholder],[title],[aria-label]") : [], attributs);
    occupe = false;
  }
  var dejaTraduit = false;
  function tout() {
    if (cur !== "fr") dejaTraduit = true;
    if (dejaTraduit) passe(document.body);
    var barre = document.querySelector(".barre"), app = document.getElementById("app");
    if (barre) { barre.setAttribute("lang", cur); barre.setAttribute("dir", cur === "ar" ? "rtl" : "ltr"); }
    if (app) { var lgApp = auto() ? cur : "fr"; app.setAttribute("lang", lgApp); app.setAttribute("dir", lgApp === "ar" ? "rtl" : "ltr"); }
    bandeauLangue(); if (auto()) traduireContenu();
  }
  /* ---------- Traduction automatique du contenu ---------- */
  function auto() { try { return cur !== "fr" && localStorage.getItem("cmh-auto") === "1"; } catch (e) { return false; } }
  var traducteur = null, langTrad = "", cache = {}, enCours = false;
  function apiDispo() { return "Translator" in W; }
  function traduireContenu() {
    if (!apiDispo() || enCours) return;
    var cible = CODE_MT[cur] || cur;
    enCours = true;
    var pret = traducteur && langTrad === cible ? Promise.resolve(traducteur) : W.Translator.create({ sourceLanguage: "fr", targetLanguage: cible }).then(function (t) { traducteur = t; langTrad = cible; return t; });
    pret.then(function (t) {
      var app = document.getElementById("app"); if (!app) return;
      var w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT), liste = [], n;
      while ((n = w.nextNode())) if (/[A-Za-zÀ-ÿ]{2}/.test(n.nodeValue) && !ORIG.has(n) && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) liste.push(n);
      var c = cache[cible] || (cache[cible] = {});
      return liste.reduce(function (p, nd) {
        return p.then(function () {
          var o = nd.nodeValue; if (!nd.isConnected) return;
          var fin = function (tx) { occupe = true; ORIG.set(nd, o); nd.nodeValue = tx; occupe = false; };
          if (c[o]) return fin(c[o]);
          return t.translate(o).then(function (tx) { c[o] = tx; if (cur !== "fr") fin(tx); }).catch(function () {});
        });
      }, Promise.resolve());
    }).catch(function () { toastL("La traduction automatique n'est pas disponible pour cette langue dans ce navigateur."); }).then(function () { enCours = false; });
  }
  function toastL(m) { var t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3500); }
  function bandeauLangue() {
    var b = document.getElementById("bandeau-langue");
    if (cur === "fr") { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("div"); b.id = "bandeau-langue"; var r = document.querySelector(".ruban"); (r || document.body.firstChild).parentNode.insertBefore(b, r ? r.nextSibling : document.body.firstChild); }
    var nom = LANGUES.filter(function (l) { return l[0] === cur; })[0][1], enLigne = /^https?:/.test(location.protocol) && !/claude|anthropic|localhost|127\.0\.0\.1/.test(location.hostname);
    var html = "🌐 <b>" + nom + "</b> — menus traduits / menus translated" + (ARELIRE[cur] ? " (traduction partielle, à relire par des locuteurs natifs)" : "") + ". Les textes sont en français / texts are in French. ";
    if (apiDispo()) html += '<button type="button" class="chip" id="btn-auto">' + (auto() ? "✅ Traduction automatique activée / Auto-translation on" : "⚡ Traduire tout le contenu / Translate all content") + "</button> ";
    if (enLigne) html += '<a class="chip" target="_blank" rel="noopener" href="https://translate.google.com/translate?sl=fr&tl=' + (CODE_MT[cur] || cur) + "&u=" + encodeURIComponent(location.href) + '">Google Traduction ↗</a> ';
    if (!apiDispo() && !enLigne) html += "<small>Astuce / Tip : clic droit → Traduire / right-click → Translate.</small>";
    html += '<button type="button" class="chip" id="btn-fr"><span class="flotte-emoji">🇨🇩</span> Français</button>';
    occupe = true; b.innerHTML = html; occupe = false;
    var ba = document.getElementById("btn-auto"); if (ba) ba.onclick = function () { try { localStorage.setItem("cmh-auto", auto() ? "0" : "1"); } catch (e) {} if (auto()) { traduireContenu(); tout(); } else changer(cur); if (W.choisirVoixCMH) W.choisirVoixCMH(); };
    document.getElementById("btn-fr").onclick = function () { changer("fr"); };
  }
  function changer(l) {
    var avant = cur; cur = l; try { localStorage.setItem(cle, l); } catch (e) {}
    preparer();
    var s = document.getElementById("choix-langue"); if (s) s.value = l;
    if (avant !== "fr") {
      /* Restaurer le français d'origine avant d'appliquer la nouvelle langue */
      occupe = true;
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) if (ORIG.has(n)) { n.nodeValue = ORIG.get(n); ORIG.delete(n); }
      occupe = false;
    }
    tout();
    if (W.choisirVoixCMH) W.choisirVoixCMH();
  }
  function installer() {
    preparer();
    var outils = document.querySelector(".outils");
    if (outils && !document.getElementById("choix-langue")) {
      var s = document.createElement("select"); s.id = "choix-langue"; s.className = "btn-ico choix-langue"; s.setAttribute("aria-label", "Langue"); s.title = "Langue / Language";
      s.innerHTML = LANGUES.map(function (l) { return '<option value="' + l[0] + '">' + (l[0] === "fr" ? "🌐 " : "") + l[1] + (ARELIRE[l[0]] ? " *" : "") + "</option>"; }).join("");
      s.value = cur; s.onchange = function () { changer(s.value); };
      outils.insertBefore(s, outils.firstChild.nextSibling);
    }
    var minuterie = null;
    if ("MutationObserver" in W) new MutationObserver(function () { if (occupe) return; clearTimeout(minuterie); minuterie = setTimeout(tout, 30); }).observe(document.body, { childList: true, subtree: true });
    tout();
  }
  W.LANGUES_CMH = LANGUES;
  W.langueLectureCMH = function () { return auto() ? (CODE_MT[cur] === "no" ? "nb" : cur) : "fr"; };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installer); else installer();
})(window);
