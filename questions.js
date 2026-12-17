// Question bank for Outlier.
// Each prompt lists its accepted answers grouped by rarity tier, from most
// obvious (tier 0) to rarest (tier 5). Inside an entry, "|" separates the
// display name from extra spellings that also count.
// Tiers are hand-estimated guesses at how often people would say each answer.

window.OUTLIER_PROMPTS = [
  {
    q: "Name a U.S. state",
    tiers: [
      ["California", "Texas", "Florida", "New York|ny"],
      ["Washington", "Ohio", "Illinois", "Georgia", "Michigan", "Pennsylvania", "Arizona", "Colorado", "Nevada", "Hawaii", "Alaska", "New Jersey|nj"],
      ["Oregon", "Massachusetts", "Virginia", "North Carolina", "Tennessee", "Louisiana", "Minnesota", "Utah", "Oklahoma", "Kentucky", "Alabama", "Indiana", "Maryland", "Wisconsin", "Missouri"],
      ["South Carolina", "Kansas", "Iowa", "Arkansas", "Mississippi", "Connecticut", "Maine", "New Mexico", "Idaho", "Nebraska", "Montana", "West Virginia"],
      ["Wyoming", "Vermont", "New Hampshire", "Rhode Island", "Delaware", "North Dakota", "South Dakota"],
      []
    ]
  },
  {
    q: "Name a country in Africa",
    tiers: [
      ["Egypt", "South Africa", "Nigeria", "Kenya"],
      ["Morocco", "Ethiopia", "Ghana", "Madagascar", "Somalia", "Sudan", "Algeria", "Libya"],
      ["Tunisia", "Uganda", "Tanzania", "Zimbabwe", "Rwanda", "Congo|republic of the congo|congo brazzaville", "Democratic Republic of the Congo|drc|dr congo|congo kinshasa", "Senegal", "Cameroon", "Angola", "Mali"],
      ["Namibia", "Botswana", "Zambia", "Mozambique", "Ivory Coast|cote d'ivoire|cote divoire", "Liberia", "Sierra Leone", "Niger", "Chad", "South Sudan", "Malawi", "Eritrea"],
      ["Burkina Faso", "Benin", "Togo", "Guinea", "Gambia|the gambia", "Gabon", "Mauritania", "Lesotho", "Eswatini|swaziland", "Burundi", "Djibouti", "Central African Republic|car", "Mauritius", "Seychelles"],
      ["Equatorial Guinea", "Guinea-Bissau|guinea bissau", "Cape Verde|cabo verde", "Comoros", "Sao Tome and Principe|sao tome"]
    ]
  },
  {
    q: "Name a planet or dwarf planet in our solar system",
    tiers: [
      ["Mars", "Earth", "Jupiter"],
      ["Saturn", "Venus", "Pluto"],
      ["Mercury", "Neptune", "Uranus"],
      ["Ceres"],
      ["Eris"],
      ["Haumea", "Makemake"]
    ]
  },
  {
    q: "Name a noble gas",
    tiers: [
      ["Helium", "Neon"],
      ["Argon"],
      ["Krypton"],
      ["Xenon"],
      ["Radon"],
      ["Oganesson"]
    ]
  },
  {
    q: "Name a U.S. president",
    tiers: [
      ["Abraham Lincoln|lincoln|abe lincoln", "George Washington|washington", "Donald Trump|trump"],
      ["Barack Obama|obama", "Joe Biden|biden", "John F. Kennedy|kennedy|jfk|john kennedy", "Franklin D. Roosevelt|fdr|franklin roosevelt|roosevelt", "Ronald Reagan|reagan", "Thomas Jefferson|jefferson"],
      ["Theodore Roosevelt|teddy roosevelt|theodore roosevelt", "Bill Clinton|clinton", "George W. Bush|george w bush|bush|w bush", "Richard Nixon|nixon", "Jimmy Carter|carter", "John Adams|adams", "Ulysses S. Grant|grant|ulysses grant"],
      ["George H. W. Bush|george hw bush|bush senior|george bush sr", "Harry Truman|truman", "Dwight Eisenhower|eisenhower|ike", "Andrew Jackson|jackson", "Lyndon B. Johnson|lbj|lyndon johnson|johnson", "Gerald Ford|ford", "James Madison|madison", "Woodrow Wilson|wilson"],
      ["James Monroe|monroe", "John Quincy Adams|jqa", "Herbert Hoover|hoover", "William McKinley|mckinley", "Calvin Coolidge|coolidge", "William Howard Taft|taft", "Grover Cleveland|cleveland", "James K. Polk|polk", "Andrew Johnson"],
      ["Martin Van Buren|van buren", "William Henry Harrison|harrison", "John Tyler|tyler", "Zachary Taylor|taylor", "Millard Fillmore|fillmore", "Franklin Pierce|pierce", "James Buchanan|buchanan", "Rutherford B. Hayes|hayes", "James Garfield|garfield", "Chester A. Arthur|arthur|chester arthur", "Benjamin Harrison", "Warren G. Harding|harding"]
    ]
  },
  {
    q: "Name a play by William Shakespeare",
    tiers: [
      ["Romeo and Juliet", "Hamlet"],
      ["Macbeth", "Othello"],
      ["A Midsummer Night's Dream|midsummer nights dream|midsummer", "King Lear", "Julius Caesar"],
      ["The Tempest", "Much Ado About Nothing", "Twelfth Night", "The Merchant of Venice", "The Taming of the Shrew"],
      ["Richard III", "Henry V", "As You Like It", "Antony and Cleopatra", "The Winter's Tale", "Titus Andronicus", "Henry IV|henry iv part 1|henry iv part 2", "Richard II", "Coriolanus", "The Comedy of Errors"],
      ["Measure for Measure", "All's Well That Ends Well", "Troilus and Cressida", "Cymbeline", "Pericles", "Timon of Athens", "Love's Labour's Lost|loves labors lost", "The Two Gentlemen of Verona", "The Merry Wives of Windsor", "King John", "Henry VI|henry vi part 1|henry vi part 2|henry vi part 3", "Henry VIII", "The Two Noble Kinsmen"]
    ]
  },
  {
    q: "Name one of the Greek Olympian gods",
    tiers: [
      ["Zeus"],
      ["Poseidon", "Athena"],
      ["Aphrodite", "Apollo", "Hades", "Ares", "Hermes"],
      ["Hera", "Artemis", "Dionysus"],
      ["Hephaestus", "Demeter"],
      ["Hestia"]
    ]
  },
  {
    q: "Name a sign of the Western zodiac",
    tiers: [
      ["Leo", "Scorpio"],
      ["Aries", "Gemini", "Virgo"],
      ["Cancer", "Taurus", "Pisces"],
      ["Libra", "Sagittarius"],
      ["Aquarius"],
      ["Capricorn"]
    ]
  },
  {
    q: "Name a word from the NATO phonetic alphabet",
    tiers: [
      ["Alpha", "Bravo", "Charlie"],
      ["Delta", "Echo", "Foxtrot", "Tango"],
      ["Zulu", "Victor", "Oscar", "Romeo", "Sierra"],
      ["Golf", "Hotel", "Kilo", "Lima", "Whiskey|whisky", "X-ray|xray"],
      ["India", "Juliett|juliet", "Mike", "Papa", "Yankee", "November"],
      ["Quebec", "Uniform"]
    ]
  },
  {
    q: "Name a member of The Beatles (ever)",
    tiers: [
      ["John Lennon|lennon|john"],
      ["Paul McCartney|mccartney|paul"],
      ["Ringo Starr|ringo|starr"],
      ["George Harrison|harrison|george"],
      ["Pete Best|best"],
      ["Stuart Sutcliffe|sutcliffe|stuart|stu sutcliffe"]
    ]
  },
  {
    q: "Name a capital city in Europe",
    tiers: [
      ["Paris", "London"],
      ["Rome", "Berlin", "Madrid"],
      ["Amsterdam", "Vienna", "Athens", "Dublin", "Moscow", "Lisbon", "Brussels"],
      ["Prague", "Stockholm", "Oslo", "Copenhagen", "Warsaw", "Budapest", "Bern", "Helsinki", "Kyiv|kiev", "Edinburgh", "Reykjavik"],
      ["Bucharest", "Belgrade", "Sofia", "Zagreb", "Bratislava", "Ljubljana", "Tallinn", "Riga", "Vilnius", "Minsk", "Luxembourg", "Monaco", "Valletta", "Cardiff", "Belfast", "Sarajevo", "Tirana"],
      ["Skopje", "Podgorica", "Chisinau", "Vaduz", "San Marino", "Andorra la Vella", "Vatican City", "Nicosia", "Pristina"]
    ]
  },
  {
    q: "Name a breed of dog",
    tiers: [
      ["Labrador Retriever|labrador|lab", "Golden Retriever|golden", "German Shepherd", "Poodle"],
      ["Bulldog|english bulldog", "French Bulldog|frenchie", "Beagle", "Chihuahua", "Pug", "Husky|siberian husky", "Dachshund|wiener dog|sausage dog", "Pit Bull|pitbull|american pit bull terrier"],
      ["Rottweiler", "Boxer", "Corgi|pembroke welsh corgi|welsh corgi", "Shih Tzu", "Yorkshire Terrier|yorkie", "Great Dane", "Border Collie", "Doberman|doberman pinscher", "Pomeranian", "Australian Shepherd|aussie", "Dalmatian", "Maltese", "Greyhound"],
      ["Saint Bernard|st bernard", "Bernese Mountain Dog", "Cocker Spaniel", "Shiba Inu", "Akita", "Bichon Frise", "Basset Hound", "Collie|rough collie", "Bloodhound", "Mastiff", "Schnauzer|miniature schnauzer", "Jack Russell Terrier|jack russell", "Cavalier King Charles Spaniel|cavalier", "Newfoundland", "Weimaraner", "Samoyed", "Chow Chow", "Whippet", "Shar Pei", "Bull Terrier", "Boston Terrier", "Malamute|alaskan malamute", "Papillon", "Vizsla", "Irish Setter"],
      ["Basenji", "Afghan Hound", "Borzoi", "Rhodesian Ridgeback", "Lhasa Apso", "Pekingese", "Westie|west highland white terrier", "Scottish Terrier|scottie", "Airedale Terrier|airedale", "Irish Wolfhound", "Great Pyrenees", "Bull Mastiff|bullmastiff", "Cane Corso", "Belgian Malinois|malinois", "Shetland Sheepdog|sheltie", "Old English Sheepdog", "Springer Spaniel|english springer spaniel", "Brittany", "Italian Greyhound", "Havanese", "Keeshond", "Saluki", "Leonberger", "Anatolian Shepherd", "Australian Cattle Dog|blue heeler|heeler", "Coonhound", "Pointer|german shorthaired pointer"],
      ["Xoloitzcuintli|xolo", "Komondor", "Puli", "Otterhound", "Bergamasco", "Mudi", "Azawakh", "Lagotto Romagnolo", "Norwegian Lundehund", "Kooikerhondje", "Sloughi", "Catahoula", "Peruvian Inca Orchid", "Chinook", "Dandie Dinmont Terrier", "Bedlington Terrier", "Thai Ridgeback", "Tibetan Mastiff", "Plott Hound", "Spinone Italiano", "Pharaoh Hound", "Affenpinscher", "Schipperke"]
    ]
  },
  {
    q: "Name a Pixar feature film",
    tiers: [
      ["Toy Story", "Finding Nemo"],
      ["Up", "The Incredibles", "Cars", "Monsters, Inc.|monsters inc", "Inside Out", "Coco"],
      ["WALL-E|wall e|walle", "Ratatouille", "Toy Story 2", "Toy Story 3", "Finding Dory", "Toy Story 4", "Incredibles 2", "Inside Out 2", "Soul"],
      ["A Bug's Life|a bugs life", "Brave", "Monsters University", "Cars 2", "Cars 3", "Luca", "Turning Red", "Elemental", "Toy Story 5"],
      ["The Good Dinosaur", "Onward", "Lightyear", "Hoppers"],
      ["Elio"]
    ]
  },
  {
    q: "Name a fruit",
    tiers: [
      ["Apple", "Banana", "Orange"],
      ["Strawberry", "Grape", "Watermelon", "Mango", "Pineapple", "Peach", "Pear", "Cherry", "Blueberry", "Lemon"],
      ["Kiwi", "Raspberry", "Plum", "Lime", "Coconut", "Cantaloupe", "Grapefruit", "Pomegranate", "Blackberry", "Apricot", "Papaya", "Avocado", "Tomato", "Nectarine", "Honeydew"],
      ["Fig", "Date", "Cranberry", "Tangerine", "Clementine", "Passion Fruit|passionfruit", "Dragon Fruit|dragonfruit|pitaya", "Lychee|litchi", "Guava", "Persimmon", "Mandarin", "Starfruit|carambola", "Olive", "Cucumber", "Kumquat", "Gooseberry", "Elderberry", "Mulberry"],
      ["Jackfruit", "Durian", "Rambutan", "Quince", "Plantain", "Boysenberry", "Huckleberry", "Tamarind", "Loquat", "Yuzu", "Currant|blackcurrant|redcurrant", "Acai", "Pawpaw", "Ugli Fruit|ugli", "Soursop|guanabana", "Physalis|ground cherry|cape gooseberry", "Pomelo", "Breadfruit", "Cherimoya|custard apple", "Feijoa", "Salak|snake fruit", "Longan", "Mangosteen", "Pepino"],
      ["Medlar", "Cloudberry", "Jabuticaba", "Ackee", "Sapodilla", "Rambai", "Marula", "Salmonberry", "Bilberry", "Lingonberry", "Kiwano|horned melon", "Mamey", "Langsat", "Miracle Fruit|miracle berry", "Buddha's Hand|buddhas hand", "Finger Lime", "Santol", "Jujube", "Noni", "Calamansi", "Cupuacu"]
    ]
  },
  {
    q: "Name a Canadian province or territory",
    tiers: [
      ["Ontario", "Quebec"],
      ["British Columbia|bc", "Alberta"],
      ["Manitoba", "Nova Scotia", "Saskatchewan"],
      ["Newfoundland and Labrador|newfoundland", "Yukon", "New Brunswick"],
      ["Prince Edward Island|pei", "Northwest Territories|nwt"],
      ["Nunavut"]
    ]
  },
  {
    q: "Name a bird that can't fly",
    tiers: [
      ["Penguin", "Ostrich"],
      ["Emu", "Kiwi"],
      ["Dodo", "Chicken"],
      ["Cassowary", "Turkey"],
      ["Rhea", "Kakapo", "Moa"],
      ["Takahe", "Weka", "Flightless Cormorant|galapagos cormorant", "Inaccessible Island Rail", "Steamer Duck", "Great Auk", "Elephant Bird"]
    ]
  },
  {
    q: "Name a studio album by Taylor Swift",
    tiers: [
      ["1989", "Red"],
      ["Folklore", "Midnights", "Reputation", "Lover"],
      ["Fearless", "The Tortured Poets Department|ttpd|tortured poets department", "Evermore", "Speak Now"],
      ["The Life of a Showgirl|life of a showgirl"],
      ["Taylor Swift|self titled|debut"],
      []
    ]
  },
  {
    q: "Name a country that shares a land border with China",
    tiers: [
      ["Russia", "India"],
      ["North Korea", "Mongolia"],
      ["Vietnam", "Nepal", "Pakistan"],
      ["Kazakhstan", "Laos", "Myanmar|burma", "Bhutan"],
      ["Afghanistan", "Kyrgyzstan"],
      ["Tajikistan"]
    ]
  },
  {
    q: "Name an instrument you'd find in a symphony orchestra",
    tiers: [
      ["Violin", "Cello"],
      ["Flute", "Trumpet", "Drums", "Piano", "Clarinet"],
      ["Viola", "Trombone", "Harp", "Tuba", "French Horn|horn", "Double Bass|bass|upright bass|contrabass", "Oboe"],
      ["Bassoon", "Timpani|kettle drum|kettledrum", "Piccolo", "Cymbals", "Triangle", "Xylophone", "Snare Drum"],
      ["Glockenspiel", "English Horn|cor anglais", "Celesta", "Tubular Bells|chimes", "Bass Drum", "Gong|tam tam|tamtam", "Marimba", "Bass Clarinet", "Organ", "Saxophone"],
      ["Contrabassoon|double bassoon", "Bass Trombone", "Wagner Tuba", "Castanets", "Crotales", "Vibraphone", "Wood Block|woodblock", "Tambourine", "Harpsichord", "Euphonium", "Cornet"]
    ]
  },
  {
    q: "Name a U.S. state capital",
    tiers: [
      ["Sacramento", "Austin", "Boston"],
      ["Atlanta", "Denver", "Honolulu", "Phoenix", "Nashville", "Albany", "Tallahassee"],
      ["Salt Lake City", "Indianapolis", "Columbus", "Richmond", "Annapolis", "Baton Rouge", "Juneau", "Raleigh", "Oklahoma City", "Providence", "Olympia", "Springfield", "Lansing", "Harrisburg"],
      ["Santa Fe", "Carson City", "Madison", "Saint Paul|st paul", "Des Moines", "Little Rock", "Hartford", "Trenton", "Columbia", "Montgomery", "Jackson", "Frankfort", "Salem", "Boise", "Topeka", "Lincoln", "Cheyenne", "Charleston"],
      ["Dover", "Augusta", "Montpelier", "Concord", "Bismarck", "Pierre", "Helena", "Jefferson City"],
      []
    ]
  },
  {
    q: "Name one of the Seven Wonders of the Ancient World",
    tiers: [
      ["Great Pyramid of Giza|great pyramid|pyramids|pyramid of giza|pyramids of giza"],
      ["Hanging Gardens of Babylon|hanging gardens"],
      ["Colossus of Rhodes|colossus"],
      ["Lighthouse of Alexandria|pharos of alexandria|pharos|lighthouse"],
      ["Statue of Zeus at Olympia|statue of zeus", "Temple of Artemis at Ephesus|temple of artemis"],
      ["Mausoleum at Halicarnassus|mausoleum of halicarnassus|mausoleum"]
    ]
  },
  {
    q: "Name a Pokémon type",
    tiers: [
      ["Fire", "Water", "Grass"],
      ["Electric", "Psychic", "Normal"],
      ["Ice", "Flying", "Ghost", "Dragon", "Rock", "Ground"],
      ["Poison", "Bug", "Fighting", "Fairy"],
      ["Dark"],
      ["Steel"]
    ]
  },
  {
    q: "Name an organ in the human body",
    tiers: [
      ["Heart", "Brain", "Lungs|lung"],
      ["Liver", "Kidney|kidneys", "Stomach", "Skin"],
      ["Intestines|intestine|small intestine|large intestine|colon|bowel", "Pancreas", "Appendix", "Bladder|urinary bladder", "Spleen", "Eyes|eye"],
      ["Gallbladder", "Esophagus|oesophagus", "Uterus|womb", "Thyroid", "Tongue", "Ovary|ovaries", "Prostate"],
      ["Adrenal Gland|adrenal glands|adrenals", "Thymus", "Pituitary Gland|pituitary", "Testes|testicles|testis", "Larynx|voice box", "Trachea|windpipe", "Pineal Gland|pineal"],
      ["Mesentery", "Parathyroid|parathyroid gland", "Hypothalamus", "Duodenum", "Pharynx", "Epiglottis", "Rectum", "Ureter|ureters", "Urethra"]
    ]
  },
  {
    q: "Name one of the 88 official constellations",
    tiers: [
      ["Orion", "Ursa Major"],
      ["Ursa Minor", "Cassiopeia", "Scorpius|scorpio", "Leo", "Taurus", "Gemini"],
      ["Aries", "Cancer", "Virgo", "Libra", "Sagittarius", "Capricornus|capricorn", "Aquarius", "Pisces", "Pegasus", "Andromeda", "Draco", "Cygnus", "Hercules", "Perseus"],
      ["Canis Major", "Canis Minor", "Lyra", "Aquila", "Crux|southern cross", "Centaurus", "Hydra", "Boötes|bootes", "Ophiuchus", "Auriga", "Cepheus", "Phoenix", "Lupus", "Corona Borealis", "Delphinus", "Lynx", "Cetus", "Monoceros", "Serpens"],
      ["Carina", "Vela", "Puppis", "Eridanus", "Columba", "Lepus", "Corvus", "Crater", "Sagitta", "Vulpecula", "Lacerta", "Triangulum", "Coma Berenices", "Canes Venatici", "Leo Minor", "Corona Australis", "Ara", "Pavo", "Grus", "Tucana", "Dorado", "Piscis Austrinus", "Scutum", "Equuleus", "Camelopardalis", "Indus", "Musca", "Chamaeleon", "Volans"],
      ["Antlia", "Apus", "Caelum", "Circinus", "Fornax", "Horologium", "Hydrus", "Mensa", "Microscopium", "Norma", "Octans", "Pictor", "Pyxis", "Reticulum", "Sculptor", "Sextans", "Telescopium", "Triangulum Australe"]
    ]
  },
  {
    q: "Name an actor who played James Bond in a film",
    tiers: [
      ["Sean Connery|connery"],
      ["Daniel Craig|craig"],
      ["Pierce Brosnan|brosnan", "Roger Moore|moore"],
      ["Timothy Dalton|dalton"],
      ["George Lazenby|lazenby"],
      ["David Niven|niven"]
    ]
  },
  {
    q: "Name a currency used somewhere in the world today",
    tiers: [
      ["Dollar|us dollar|usd", "Euro"],
      ["Pound|pound sterling|british pound|sterling", "Yen", "Peso"],
      ["Yuan|renminbi|rmb", "Rupee", "Franc|swiss franc", "Ruble|rouble", "Won"],
      ["Real", "Rand", "Krona", "Krone", "Lira", "Dinar", "Dirham", "Riyal|rial", "Baht", "Shekel"],
      ["Dong", "Ringgit", "Rupiah", "Zloty", "Forint", "Koruna", "Naira", "Shilling", "Kwacha", "Cedi", "Birr", "Taka", "Hryvnia", "Sol", "Bolivar", "Quetzal", "Colon", "Leu", "Lev", "Tenge"],
      ["Lari", "Dram", "Som", "Manat", "Cordoba", "Lempira", "Balboa", "Guarani", "Boliviano", "Kyat", "Kip", "Riel", "Afghani", "Ouguiya", "Ariary", "Dalasi", "Leone", "Loti", "Lilangeni", "Pula", "Kina", "Vatu", "Tala", "Pa'anga|paanga", "Rufiyaa", "Ngultrum", "Tugrik|togrog", "Denar", "Convertible Mark", "Gourde", "Somoni"]
    ]
  },
  {
    q: "Name a shape of pasta",
    tiers: [
      ["Spaghetti", "Penne", "Macaroni"],
      ["Fettuccine", "Lasagna|lasagne", "Ravioli", "Linguine", "Rigatoni", "Farfalle|bowtie|bow tie"],
      ["Rotini", "Tortellini", "Fusilli", "Angel Hair|capellini", "Ziti", "Shells|conchiglie", "Gnocchi", "Orzo", "Elbow"],
      ["Tagliatelle", "Pappardelle", "Bucatini", "Orecchiette", "Cavatappi", "Manicotti", "Cannelloni", "Vermicelli", "Ditalini", "Gemelli", "Radiatori"],
      ["Campanelle", "Cavatelli", "Paccheri", "Strozzapreti", "Trofie", "Casarecce", "Mafalde|mafaldine", "Agnolotti", "Tortelloni", "Stelline", "Acini di Pepe", "Anelli", "Lumache", "Pici", "Rotelle|wagon wheels"],
      ["Bigoli", "Corzetti", "Garganelli", "Lorighittas", "Malloreddus", "Sagnarelli", "Scialatielli", "Busiate", "Cappelletti", "Fregola", "Calamarata", "Tripolini", "Ziti Tagliati", "Trenette", "Reginette"]
    ]
  },
  {
    q: "Name a breed of cat",
    tiers: [
      ["Persian", "Siamese"],
      ["Maine Coon", "Sphynx", "Ragdoll", "Bengal"],
      ["British Shorthair", "Scottish Fold", "Russian Blue", "Tabby", "Calico", "Himalayan", "Munchkin", "Siberian"],
      ["Abyssinian", "Birman", "Burmese", "Devon Rex", "Cornish Rex", "Norwegian Forest Cat|norwegian forest", "Exotic Shorthair", "American Shorthair", "Manx", "Savannah", "Bombay", "Egyptian Mau"],
      ["Oriental Shorthair|oriental", "Tonkinese", "Turkish Angora", "Turkish Van", "Chartreux", "Balinese", "Somali", "Ocicat", "Havana Brown", "Korat", "Ragamuffin", "Selkirk Rex", "American Curl", "Japanese Bobtail", "Snowshoe", "Toyger"],
      ["Singapura", "LaPerm", "Lykoi", "Nebelung", "Pixie-bob|pixiebob", "Peterbald", "Donskoy", "Khao Manee", "Burmilla", "Chausie", "Sokoke", "Kurilian Bobtail", "Serengeti", "Minuet", "Cymric"]
    ]
  },
  {
    q: "Name an NFL team",
    tiers: [
      ["Dallas Cowboys|cowboys|dallas", "Kansas City Chiefs|chiefs|kansas city", "New England Patriots|patriots|pats|new england"],
      ["Green Bay Packers|packers|green bay", "Philadelphia Eagles|eagles|philadelphia", "Pittsburgh Steelers|steelers|pittsburgh", "San Francisco 49ers|49ers|niners|san francisco", "Baltimore Ravens|ravens|baltimore", "Buffalo Bills|bills|buffalo"],
      ["New York Giants|giants", "Chicago Bears|bears|chicago", "Denver Broncos|broncos|denver", "Seattle Seahawks|seahawks|seattle", "Miami Dolphins|dolphins|miami", "Detroit Lions|lions|detroit", "Las Vegas Raiders|raiders|las vegas|oakland raiders", "New York Jets|jets"],
      ["Los Angeles Rams|rams", "Cincinnati Bengals|bengals|cincinnati", "Minnesota Vikings|vikings|minnesota", "Tampa Bay Buccaneers|buccaneers|bucs|tampa bay", "New Orleans Saints|saints|new orleans", "Washington Commanders|commanders|washington", "Cleveland Browns|browns|cleveland", "Los Angeles Chargers|chargers"],
      ["Atlanta Falcons|falcons|atlanta", "Carolina Panthers|panthers|carolina", "Indianapolis Colts|colts|indianapolis", "Houston Texans|texans|houston", "Arizona Cardinals|cardinals|arizona", "Tennessee Titans|titans|tennessee"],
      ["Jacksonville Jaguars|jaguars|jags|jacksonville"]
    ]
  },
  {
    q: "Name a vegetable",
    tiers: [
      ["Carrot", "Broccoli", "Potato"],
      ["Lettuce", "Spinach", "Corn", "Onion", "Celery", "Cucumber", "Tomato", "Peas|pea", "Green Beans|green bean|string beans"],
      ["Cauliflower", "Cabbage", "Bell Pepper|pepper|peppers", "Zucchini|courgette", "Asparagus", "Kale", "Sweet Potato", "Mushroom", "Garlic", "Eggplant|aubergine", "Pumpkin", "Squash"],
      ["Brussels Sprouts|brussel sprouts|brussels sprout", "Radish", "Beet|beetroot", "Artichoke", "Leek", "Turnip", "Okra", "Arugula|rocket", "Bok Choy|pak choi", "Yam", "Parsnip", "Shallot", "Chard|swiss chard"],
      ["Rutabaga|swede", "Kohlrabi", "Fennel", "Jicama", "Endive", "Watercress", "Collard Greens|collards", "Radicchio", "Daikon", "Edamame", "Scallion|green onion|spring onion", "Celeriac", "Taro", "Cassava|yuca", "Snow Peas"],
      ["Salsify", "Romanesco", "Sunchoke|jerusalem artichoke", "Fiddlehead|fiddleheads", "Kai Lan|chinese broccoli|gai lan", "Mizuna", "Burdock", "Lotus Root", "Bitter Melon", "Cardoon", "Samphire", "Tatsoi", "Oca", "Skirret", "Chayote", "Nopales|nopal", "Ramps", "Sorrel", "Malanga", "Kabocha"]
    ]
  },
  {
    q: "Name a Great Lake or an ocean",
    tiers: [
      ["Pacific Ocean|pacific", "Atlantic Ocean|atlantic"],
      ["Indian Ocean|indian", "Lake Michigan|michigan"],
      ["Arctic Ocean|arctic", "Lake Superior|superior", "Lake Erie|erie"],
      ["Lake Huron|huron"],
      ["Lake Ontario|ontario"],
      ["Southern Ocean|southern|antarctic ocean"]
    ]
  },
  {
    q: "Name a chess piece",
    tiers: [
      ["King", "Queen"],
      ["Pawn"],
      ["Knight|horse"],
      ["Rook|castle"],
      ["Bishop"],
      []
    ]
  },
  {
    q: "Name a color of the rainbow (ROYGBIV)",
    tiers: [
      ["Red", "Blue"],
      ["Green", "Yellow"],
      ["Orange", "Purple"],
      ["Violet"],
      [],
      ["Indigo"]
    ]
  },
  {
    q: "Name a Harry Potter book (by its title)",
    tiers: [
      ["Harry Potter and the Sorcerer's Stone|sorcerers stone|philosophers stone|harry potter and the philosophers stone"],
      ["Harry Potter and the Deathly Hallows|deathly hallows"],
      ["Harry Potter and the Chamber of Secrets|chamber of secrets", "Harry Potter and the Goblet of Fire|goblet of fire"],
      ["Harry Potter and the Prisoner of Azkaban|prisoner of azkaban"],
      ["Harry Potter and the Order of the Phoenix|order of the phoenix"],
      ["Harry Potter and the Half-Blood Prince|half blood prince"]
    ]
  },
  {
    q: "Name a bone in the human body",
    tiers: [
      ["Femur", "Skull"],
      ["Rib|ribs", "Spine|vertebra|vertebrae|backbone", "Tibia", "Humerus|funny bone"],
      ["Fibula", "Radius", "Ulna", "Pelvis|hip bone|hip", "Clavicle|collarbone", "Sternum|breastbone", "Jaw|mandible|jawbone", "Kneecap|patella"],
      ["Scapula|shoulder blade", "Coccyx|tailbone", "Sacrum", "Phalanges|phalanx", "Cranium", "Maxilla", "Metatarsal|metatarsals", "Metacarpal|metacarpals"],
      ["Stapes|stirrup", "Hyoid", "Malleus|hammer", "Incus|anvil", "Tarsal|tarsals", "Carpal|carpals", "Calcaneus|heel bone", "Talus", "Atlas", "Axis", "Ilium", "Ischium", "Pubis"],
      ["Scaphoid", "Lunate", "Triquetrum", "Pisiform", "Trapezium", "Trapezoid", "Capitate", "Hamate", "Cuboid", "Navicular", "Cuneiform", "Ethmoid", "Sphenoid", "Zygomatic", "Lacrimal", "Vomer", "Palatine", "Occipital", "Parietal", "Temporal", "Frontal", "Nasal"]
    ]
  },
  {
    q: "Name a country in South America",
    tiers: [
      ["Brazil", "Argentina"],
      ["Colombia", "Peru", "Chile"],
      ["Venezuela", "Ecuador"],
      ["Bolivia", "Uruguay", "Paraguay"],
      ["Guyana"],
      ["Suriname"]
    ]
  }
];
