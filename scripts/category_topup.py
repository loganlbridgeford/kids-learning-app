"""Extra school questions so each visible category can reach its floor.

Facts are original sentences for this app. They are not copied from a textbook.
"""

from __future__ import annotations

US_IMG = "assets/images/maps/united-states.svg"
CONT_IMG = "assets/images/maps/continents.svg"
OCEAN_IMG = "assets/images/maps/oceans.svg"
COMPASS_IMG = "assets/images/maps/compass.svg"

CONTINENTS = [
    "Africa", "Antarctica", "Asia", "Australia", "Europe", "North America", "South America",
]
OCEANS = [
    "Pacific Ocean", "Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Southern Ocean",
]

REGIONS = {
    "Northeast": [
        "Connecticut", "Maine", "Massachusetts", "New Hampshire", "Rhode Island",
        "Vermont", "New Jersey", "New York", "Pennsylvania",
    ],
    "Midwest": [
        "Illinois", "Indiana", "Michigan", "Ohio", "Wisconsin", "Iowa", "Kansas",
        "Minnesota", "Missouri", "Nebraska", "North Dakota", "South Dakota",
    ],
    "South": [
        "Delaware", "Florida", "Georgia", "Maryland", "North Carolina", "South Carolina",
        "Virginia", "West Virginia", "Alabama", "Kentucky", "Mississippi", "Tennessee",
        "Arkansas", "Louisiana", "Oklahoma", "Texas",
    ],
    "West": [
        "Arizona", "Colorado", "Idaho", "Montana", "Nevada", "New Mexico", "Utah",
        "Wyoming", "Alaska", "California", "Hawaii", "Oregon", "Washington",
    ],
}
REGION_OF = {state: region for region, states in REGIONS.items() for state in states}

CAPITALS = {
    "Alabama": "Montgomery", "Alaska": "Juneau", "Arizona": "Phoenix", "Arkansas": "Little Rock",
    "California": "Sacramento", "Colorado": "Denver", "Connecticut": "Hartford", "Delaware": "Dover",
    "Florida": "Tallahassee", "Georgia": "Atlanta", "Hawaii": "Honolulu", "Idaho": "Boise",
    "Illinois": "Springfield", "Indiana": "Indianapolis", "Iowa": "Des Moines", "Kansas": "Topeka",
    "Kentucky": "Frankfort", "Louisiana": "Baton Rouge", "Maine": "Augusta", "Maryland": "Annapolis",
    "Massachusetts": "Boston", "Michigan": "Lansing", "Minnesota": "St. Paul", "Mississippi": "Jackson",
    "Missouri": "Jefferson City", "Montana": "Helena", "Nebraska": "Lincoln", "Nevada": "Carson City",
    "New Hampshire": "Concord", "New Jersey": "Trenton", "New Mexico": "Santa Fe", "New York": "Albany",
    "North Carolina": "Raleigh", "North Dakota": "Bismarck", "Ohio": "Columbus",
    "Oklahoma": "Oklahoma City", "Oregon": "Salem", "Pennsylvania": "Harrisburg",
    "Rhode Island": "Providence", "South Carolina": "Columbia", "South Dakota": "Pierre",
    "Tennessee": "Nashville", "Texas": "Austin", "Utah": "Salt Lake City", "Vermont": "Montpelier",
    "Virginia": "Richmond", "Washington": "Olympia", "West Virginia": "Charleston",
    "Wisconsin": "Madison", "Wyoming": "Cheyenne",
}

# country, capital or None, continent or None, extra fact
PLACES = [
    ("France", "Paris", "Europe", "The Eiffel Tower stands in Paris."),
    ("Mexico", "Mexico City", "North America", "Mexico is the country just south of the United States."),
    ("Canada", "Ottawa", "North America", "Canada is the country just north of the United States."),
    ("Japan", "Tokyo", "Asia", "Japan is a country of islands in the Pacific Ocean."),
    ("China", "Beijing", "Asia", "The Great Wall is in China."),
    ("Italy", "Rome", "Europe", "The city of Rome is in Italy."),
    ("Egypt", "Cairo", "Africa", "The Nile River runs through Egypt."),
    ("Kenya", "Nairobi", "Africa", "Kenya is a country in East Africa."),
    ("Brazil", "Brasilia", "South America", "Brazil is the largest country in South America."),
    ("Spain", "Madrid", "Europe", "Spain is in southwestern Europe."),
    ("England", "London", "Europe", "London is the capital of England."),
    ("Germany", "Berlin", "Europe", "Berlin is the capital of Germany."),
    ("India", "New Delhi", "Asia", "India is a large country in southern Asia."),
    ("Australia", "Canberra", "Australia", "Canberra is the capital of Australia, not Sydney."),
    ("Greece", "Athens", "Europe", "Athens is a famous city in Greece."),
    ("Argentina", "Buenos Aires", "South America", "Argentina is in the southern part of South America."),
    ("Peru", "Lima", "South America", "Peru is on the west coast of South America."),
    ("Ireland", "Dublin", "Europe", "Ireland is an island country northwest of mainland Europe."),
    ("Norway", "Oslo", "Europe", "Norway is a country in northern Europe."),
    ("Sweden", "Stockholm", "Europe", "Sweden is a country in northern Europe."),
    ("Portugal", "Lisbon", "Europe", "Portugal sits on the Atlantic side of Spain."),
    ("Poland", "Warsaw", "Europe", "Poland is a country in central Europe."),
    ("South Korea", "Seoul", "Asia", "South Korea is a country in East Asia."),
    ("Nigeria", "Abuja", "Africa", "Nigeria is a country on the west coast of Africa."),
    ("Morocco", "Rabat", "Africa", "Morocco is in northwest Africa."),
    ("Chile", "Santiago", "South America", "Chile is a long country on the west coast of South America."),
    ("Colombia", "Bogota", "South America", "Colombia is in the northwest of South America."),
    ("Ecuador", "Quito", "South America", "Ecuador is on the west coast of South America."),
    ("Venezuela", "Caracas", "South America", "Venezuela is on the north coast of South America."),
    ("Cuba", "Havana", "North America", "Cuba is an island in the Caribbean Sea, which is part of North America."),
    ("Panama", "Panama City", "North America", "Panama is in Central America, which is part of North America."),
    ("Saudi Arabia", "Riyadh", "Asia", "Saudi Arabia is a country on the Arabian Peninsula."),
    ("Russia", "Moscow", None, "Moscow is the capital of Russia, which stretches across Europe and Asia."),
    ("Turkey", "Ankara", None, "Ankara is the capital of Turkey. Istanbul is larger, but it is not the capital."),
    ("South Africa", None, "Africa", "South Africa is at the southern end of Africa."),
]

VISIBLE = {
    "prek": {
        "english": ["words", "spelling", "sentences"],
        "history": ["community", "holidays", "maps"],
    },
    "grade1": {
        "english": ["words", "spelling", "sentences", "parts"],
        "history": ["community", "holidays", "maps"],
    },
    "grade2": {
        "english": ["words", "spelling", "sentences", "parts"],
        "history": ["civics", "us", "world", "geography"],
        "science": ["living", "earth", "matter"],
    },
}
for _grade in ("grade3", "grade4", "grade5", "grade6"):
    VISIBLE[_grade] = {
        "math": ["addition", "subtraction", "multiplication", "division", "number"],
        "english": ["words", "spelling", "sentences", "parts"],
        "history": ["civics", "us", "world", "geography"],
        "science": ["living", "earth", "matter"],
    }


def others(correct, pool, salt=0):
    choices = []
    for item in pool:
        if item != correct and item not in choices:
            choices.append(item)
    if len(choices) < 3:
        raise ValueError(f"not enough distractors for {correct!r}")
    start = salt % len(choices)
    picked = []
    step = 0
    while len(picked) < 3 and step < len(choices) * 2:
        item = choices[(start + step) % len(choices)]
        step += 1
        if item not in picked:
            picked.append(item)
    return picked


def make(category, question, correct, wrongs, fact, image=None):
    wrongs = [str(item) for item in wrongs]
    correct = str(correct)
    if len(wrongs) != 3 or len({correct, *wrongs}) != 4:
        raise ValueError(f"bad options for {question!r}: {correct!r} {wrongs!r}")
    question = " ".join(str(question).split())
    fact = " ".join(str(fact).split())
    if len(fact) < 40:
        raise ValueError(f"short fact ({len(fact)}): {fact}")
    row = {
        "category": category,
        "question": question,
        "correct": correct,
        "wrongs": wrongs,
        "fact": fact,
    }
    if image:
        row["image"] = image
    return row


def dedupe(rows):
    seen = set()
    out = []
    for row in rows:
        key = row["question"].strip().lower()
        if key in seen:
            continue
        seen.add(key)
        out.append(row)
    return out


SPELL_OVERRIDE = {
    "separate": ["seperate", "seprate", "separete"],
    "February": ["Febuary", "Febrary", "Febraury"],
    "library": ["libary", "librery", "libarry"],
    "surprise": ["suprise", "surprize", "surprice"],
    "neighbor": ["nieghbor", "neighber", "naighbor"],
    "calendar": ["calender", "calander", "calandar"],
    "necessary": ["necesary", "neccessary", "neccesary"],
    "definitely": ["definately", "definitly", "deffinitely"],
    "occurred": ["occured", "ocurred", "occurrred"],
    "receive": ["recieve", "receeve", "receve"],
    "believe": ["beleive", "belive", "beleave"],
    "rhythm": ["rythm", "rhythym", "rhytm"],
    "embarrass": ["embarass", "embarras", "emberass"],
    "guarantee": ["garantee", "guarentee", "guarrantee"],
    "privilege": ["priviledge", "privelege", "privilige"],
    "conscience": ["concience", "consciense", "conscence"],
    "maintenance": ["maintainance", "maintenence", "maintanance"],
    "occurrence": ["occurence", "ocurrance", "occurance"],
    "through": ["throug", "thorugh", "thrugh"],
    "enough": ["enogh", "enouph", "enugh"],
    "answer": ["anser", "answr", "anwser"],
    "because": ["becaus", "becuse", "becuase"],
    "friend": ["freind", "frend", "friand"],
    "school": ["scool", "schol", "schooll"],
    "people": ["pepole", "peple", "poeple"],
    "would": ["woud", "wuold", "wuld"],
    "again": ["agin", "agian", "agiann"],
    "right": ["rite", "riht", "rigt"],
    "there": ["thier", "ther", "theer"],
    "where": ["wher", "weree", "whre"],
    "could": ["coud", "cuold", "cood"],
    "every": ["evry", "everey", "evrey"],
    "until": ["untill", "unitl", "untl"],
    "tomorrow": ["tommorow", "tommorrow", "tomorow"],
    "beautiful": ["beutiful", "beatiful", "beautifull"],
    "different": ["diffrent", "diferent", "differant"],
    "important": ["importent", "importnat", "impotant"],
    "knowledge": ["knowlege", "knolledge", "knowlidge"],
    "it's": ["its", "ites", "itts"],
    "its": ["itz", "iits", "itt"],
    "you're": ["youre", "your'e", "youar"],
    "your": ["yore", "yor", "youre"],
    "they're": ["theyre", "theyr'e", "theyare"],
    "their": ["thier", "theer", "thair"],
    "than": ["thn", "thaen", "thaan"],
    "then": ["thenn", "thn", "theen"],
    "weather": ["wether", "weater", "weathr"],
    "whether": ["wether", "wheather", "wheter"],
    "loose": ["lousee", "loos", "looss"],
    "lose": ["loos", "lsoe", "losee"],
    "quiet": ["quiit", "qiet", "quiiet"],
    "quite": ["quit", "quitte", "qiute"],
    "affect": ["afect", "affact", "affekt"],
    "effect": ["efect", "effact", "effekt"],
    "accept": ["acept", "accapt", "akcept"],
    "except": ["exept", "excpet", "excapt"],
    "advice": ["advise", "advize", "advis"],
    "advise": ["advis", "advize", "advisee"],
    "describe": ["discribe", "descrbe", "describle"],
    "exercise": ["excercise", "exercize", "exersize"],
    "favorite": ["favorit", "faverite", "favouritee"],
    "address": ["adress", "addres", "addrress"],
    "although": ["allthough", "althoug", "althow"],
    "bicycle": ["bycicle", "bicicle", "bicycl"],
    "careful": ["carful", "carefull", "cairful"],
    "business": ["bussiness", "busness", "buisness"],
    "argument": ["arguement", "argumant", "arguemant"],
    "committee": ["comittee", "commitee", "comitee"],
    "curiosity": ["curiousity", "curiocity", "curiosety"],
    "environment": ["enviroment", "enviornment", "environmant"],
    "familiar": ["familar", "familier", "familliar"],
    "immediate": ["imediate", "immediat", "immidiate"],
    "lightning": ["lightening", "litning", "lightnig"],
    "opinion": ["opion", "opinon", "opinnion"],
    "government": ["goverment", "governmant", "govement"],
    "restaurant": ["restarant", "restraunt", "restaraunt"],
    "sincerely": ["sincerly", "sincerley", "sincereley"],
    "thorough": ["thorogh", "thourough", "thoro"],
    "vacuum": ["vaccuum", "vacume", "vaccum"],
    "weird": ["wierd", "weerd", "wirde"],
    "height": ["heigth", "hieght", "heigt"],
    "foreign": ["foriegn", "foregn", "forign"],
    "excellent": ["excelent", "excellant", "exelent"],
    "experience": ["experiance", "expirience", "experence"],
    "interrupt": ["interupt", "interuppt", "intterupt"],
    "jewelry": ["jewelery", "jewlery", "jewellry"],
    "leisure": ["liesure", "leasure", "leisur"],
    "mischievous": ["mischievious", "mischevious", "mischivous"],
    "noticeable": ["noticable", "noticeble", "noticible"],
    "occasion": ["ocassion", "ocasion", "occassion"],
    "persuade": ["pursuade", "perswade", "persuad"],
    "possession": ["posession", "possesion", "possesson"],
    "recommend": ["recomend", "reccommend", "recommed"],
    "secretary": ["secratary", "secretery", "secratery"],
    "temperature": ["temprature", "temperture", "temperatre"],
    "vegetable": ["vegtable", "vegetible", "vegitable"],
    "villain": ["villan", "villian", "vilain"],
    "achieve": ["acheive", "achive", "acheeve"],
    "apparent": ["aparent", "apparant", "aparrent"],
    "beginning": ["begining", "beggining", "biginning"],
    "category": ["catagory", "categry", "catigory"],
    "existence": ["existance", "existense", "exsistence"],
    "exaggerate": ["exagerrate", "exagerate", "exaggerat"],
    "disappearance": ["dissapearance", "disappearence", "disapeareance"],
    "independent": ["independant", "indepedent", "independint"],
    "particular": ["particuler", "particuular", "particlar"],
    "parallel": ["paralell", "parrallel", "parralel"],
    "anonymous": ["anonimous", "anonymus", "anonnymous"],
    "camouflage": ["camoflauge", "camouflague", "camoflage"],
    "changeable": ["changable", "changeble", "changible"],
    "controversy": ["contraversy", "controvrsy", "controversey"],
    "beneficial": ["benefical", "benificial", "benefitial"],
    "discipline": ["disipline", "disciplin", "dissipline"],
    "extraordinary": ["extrordinary", "extraordinery", "extrordinery"],
    "indispensable": ["indespensable", "indispensible", "indespensible"],
    "acquaintance": ["acquaintence", "aquaintance", "acquantance"],
    "achievement": ["acheivement", "achievment", "achivement"],
}


def misspell(word):
    if word in SPELL_OVERRIDE:
        wrongs = [item for item in SPELL_OVERRIDE[word] if item.lower() != word.lower()]
    else:
        wrongs = []
    chars = list(word)
    if len(chars) >= 4:
        swapped = chars[:]
        swapped[1], swapped[2] = swapped[2], swapped[1]
        wrongs.append("".join(swapped))
        wrongs.append(word[0] + word[2:])
        mid = len(word) // 2
        wrongs.append(word[:mid] + word[mid] + word[mid:])
    for index, char in enumerate(word):
        if char.lower() in "aeiou":
            replacement = "o" if char.lower() != "o" else "a"
            wrongs.append(word[:index] + replacement + word[index + 1:])
            break
    wrongs.append(word + "e")
    out = []
    for item in wrongs:
        if item and item.lower() != word.lower() and item not in out:
            out.append(item)
    while len(out) < 3:
        extra = word + ("e" * (len(out) + 1))
        if extra not in out:
            out.append(extra)
    return out[:3]


WORDS = {
    "prek": [
        ("cat", "a pet that meows"), ("dog", "a pet that barks"), ("sun", "the star we see in the day"),
        ("hat", "something worn on the head"), ("pig", "a farm animal that oinks"), ("bus", "a big vehicle that carries many riders"),
        ("map", "a drawing that shows a place"), ("red", "the color of a stop sign"), ("mom", "a name for a mother"),
        ("dad", "a name for a father"), ("bed", "the furniture used for sleep"), ("cup", "a small container for drinking"),
        ("fish", "an animal with fins that lives in water"), ("book", "pages of writing fastened together"),
        ("tree", "a tall plant with a trunk"), ("run", "to move fast on foot"), ("sit", "to rest on a chair"),
        ("top", "the highest part of something"), ("big", "not small"), ("hop", "a small jump"),
        ("wet", "covered with water"), ("box", "a container with straight sides"), ("pen", "a tool used for writing"),
        ("jam", "a sweet spread made from fruit"),
    ],
    "grade1": [
        ("ship", "a large boat"), ("cake", "a sweet baked dessert"), ("rain", "water that falls from clouds"),
        ("play", "to take part in a game"), ("jump", "to spring up off the ground"), ("flag", "a cloth that stands for a country"),
        ("home", "the place where a person lives"), ("milk", "a white drink from a cow"), ("bird", "an animal with feathers"),
        ("star", "a point of light in the night sky"), ("frog", "a small animal that hops and croaks"),
        ("hand", "the part of the arm that holds things"), ("king", "a man who rules a country"),
        ("song", "music that is sung"), ("boat", "something that floats and carries people"),
        ("moon", "the bright body we see in the night sky"), ("lake", "a body of water with land around it"),
        ("game", "an activity with rules and a goal"), ("seed", "the part a plant grows from"),
        ("time", "when something happens"), ("beach", "the sandy edge of the ocean"), ("train", "a line of cars that runs on tracks"),
        ("sheep", "a farm animal that gives wool"), ("light", "what lets us see in the dark"),
    ],
    "grade2": [
        ("because", "for the reason that"), ("friend", "a person you like and trust"), ("school", "the place where students learn"),
        ("people", "human beings"), ("again", "one more time"), ("would", "a helping word in 'I would like'"),
        ("house", "a building where a family lives"), ("water", "the liquid we drink"), ("after", "later than something else"),
        ("small", "not large"), ("great", "very good or very large"), ("place", "a spot or location"),
        ("sound", "something you hear"), ("story", "a telling of events"), ("night", "the dark time after sunset"),
        ("found", "the past tense of find"), ("right", "correct, or the opposite of left"), ("could", "was able to"),
        ("there", "in that place"), ("where", "in what place"), ("every", "each one"), ("under", "below something"),
        ("around", "on every side"), ("before", "earlier than something else"),
    ],
    "grade3": [
        ("enough", "as much as needed"), ("through", "from one side to the other"), ("answer", "a reply to a question"),
        ("caught", "the past tense of catch"), ("build", "to make by putting parts together"), ("early", "before the usual time"),
        ("island", "land with water all around it"), ("often", "many times"), ("busy", "having a lot to do"),
        ("young", "not old"), ("money", "coins and bills used to buy things"), ("family", "parents, children, and other relatives"),
        ("picture", "a drawing or photograph"), ("garden", "a place where people grow plants"), ("winter", "the coldest season"),
        ("country", "a nation with its own land and laws"), ("morning", "the early part of the day"),
        ("nothing", "not anything"), ("animal", "a living thing that is not a plant"), ("listen", "to pay attention to a sound"),
        ("thought", "the past tense of think"), ("brought", "the past tense of bring"), ("bought", "the past tense of buy"),
        ("taught", "the past tense of teach"), ("laugh", "to make a happy sound"), ("half", "one of two equal parts"),
        ("walk", "to move on foot at a normal pace"), ("talk", "to speak"), ("write", "to put words on paper"),
        ("knew", "the past tense of know"), ("once", "one time"), ("does", "a form of do, as in 'she does'"),
        ("gone", "no longer here"), ("sure", "certain"), ("sugar", "a sweet substance used in food"),
        ("color", "red, blue, and green are examples"), ("hour", "sixty minutes"), ("earth", "the planet we live on"),
        ("heart", "the organ that pumps blood"), ("heard", "the past tense of hear"), ("whole", "all of something, not a part"),
        ("piece", "a part that was cut from a larger thing"), ("break", "to snap into pieces"),
        ("great", "very good or large"), ("clothes", "things people wear"), ("woman", "an adult female person"),
        ("women", "more than one woman"), ("child", "a young person"), ("children", "more than one child"),
        ("city", "a large town"), ("river", "a large stream of water"), ("mountain", "a very high hill"),
        ("ocean", "a huge body of salt water"), ("planet", "a large body that orbits a star"),
        ("science", "the study of how the world works"), ("history", "the study of past events"),
    ],
    "grade4": [
        ("separate", "to set something apart"), ("February", "the second month of the year"),
        ("library", "a place that lends books"), ("surprise", "something unexpected"),
        ("neighbor", "a person who lives nearby"), ("calendar", "a chart of days and months"),
        ("address", "the writing that tells where a place is"), ("although", "even though"),
        ("bicycle", "a two-wheeled vehicle you pedal"), ("careful", "taking care to avoid harm"),
        ("describe", "to tell what something is like"), ("exercise", "activity that strengthens the body"),
        ("favorite", "the one you like best"), ("important", "mattering a great deal"),
        ("knowledge", "what a person knows"), ("beautiful", "very pleasing to see or hear"),
        ("different", "not the same"), ("interesting", "holding a person's attention"),
        ("paragraph", "a group of sentences about one idea"), ("sentence", "a group of words that tells a whole thought"),
        ("question", "a sentence that asks something"), ("alphabet", "the set of letters used to write"),
        ("consonant", "a letter that is not a vowel"), ("vowel", "the letters a, e, i, o, u, and sometimes y"),
        ("syllable", "a beat in a spoken word"), ("prefix", "a word part added at the beginning"),
        ("suffix", "a word part added at the end"), ("plural", "the form that means more than one"),
        ("singular", "the form that means one"), ("adjective", "a word that describes a noun"),
        ("adverb", "a word that describes a verb"), ("comma", "the punctuation mark that looks like a small curve"),
        ("period", "the dot that ends a statement"), ("capital", "an uppercase letter"),
        ("continue", "to keep going"), ("weather", "outdoor conditions such as rain or sun"),
        ("whether", "the word used to talk about if something will happen"),
        ("their", "belonging to them"), ("there", "in that place"), ("they're", "they are, written as a contraction"),
        ("its", "belonging to it"), ("it's", "the contraction for it is"),
        ("your", "belonging to you"), ("you're", "the contraction for you are"),
        ("then", "at that time, or next"), ("than", "the word used when comparing two things"),
        ("loose", "not tight"), ("lose", "to fail to keep something"),
        ("quiet", "making little noise"), ("quite", "very, or completely"),
        ("affect", "to change something, used as a verb"), ("effect", "a result, used as a noun"),
        ("accept", "to receive something willingly"), ("except", "not including"),
        ("advice", "a suggestion, used as a noun"), ("advise", "to give a suggestion, used as a verb"),
    ],
    "grade5": [
        ("necessary", "needed"), ("definitely", "without doubt"), ("occurred", "happened"),
        ("receive", "to get something that is given"), ("believe", "to accept something as true"),
        ("rhythm", "a pattern of beats"), ("argument", "a reason given, or a disagreement"),
        ("business", "a company that sells goods or services"), ("committee", "a group chosen to do a job"),
        ("curiosity", "a desire to learn"), ("environment", "the surroundings of a living thing"),
        ("familiar", "well known"), ("immediate", "happening at once"), ("lightning", "a flash of electricity in a storm"),
        ("opinion", "what a person thinks"), ("average", "a typical amount"), ("bargain", "a good deal on a price"),
        ("cemetery", "a burial ground"), ("convenient", "easy to use or reach"), ("desperate", "in great need"),
        ("excellent", "extremely good"), ("foreign", "from another country"), ("government", "the group that runs a country"),
        ("humorous", "funny"), ("interrupt", "to break in while someone else is speaking"),
        ("jewelry", "ornaments such as rings"), ("leisure", "free time"), ("marriage", "the state of being married"),
        ("mischievous", "playfully naughty"), ("noticeable", "easy to notice"), ("occasion", "a particular time or event"),
        ("persuade", "to convince someone"), ("recommend", "to suggest as a good choice"),
        ("restaurant", "a place that serves meals"), ("secretary", "a person who keeps records and writes letters"),
        ("sincerely", "in an honest way"), ("thorough", "complete and careful"), ("tomorrow", "the day after today"),
        ("vegetable", "a plant grown for food"), ("villain", "a wicked character in a story"),
        ("weird", "strange"), ("amateur", "a person who does an activity for pleasure, not as a paid job"),
        ("calendar", "a chart of the days"), ("neighbor", "a person who lives next door or nearby"),
        ("library", "a building where people borrow books"), ("knowledge", "understanding gained by learning"),
        ("surprise", "an unexpected event"), ("separate", "set apart from the rest"),
        ("February", "the shortest month"), ("address", "where a letter is sent"),
        ("describe", "to tell about something in words"), ("exercise", "body activity that builds strength"),
        ("important", "having great meaning or value"), ("beautiful", "lovely to look at"),
        ("different", "unlike another thing"), ("beginning", "the start of something"),
    ],
    "grade6": [
        ("conscience", "a person's sense of right and wrong"), ("privilege", "a special advantage"),
        ("embarrass", "to make someone feel ashamed"), ("guarantee", "a promise that something will be done"),
        ("maintenance", "work that keeps something in good shape"), ("occurrence", "something that happens"),
        ("achievement", "something accomplished by effort"), ("beneficial", "helpful"),
        ("discipline", "training or self-control"), ("extraordinary", "far beyond the ordinary"),
        ("indispensable", "so needed that one cannot do without it"), ("acquaintance", "a person you know slightly"),
        ("anonymous", "not named"), ("camouflage", "coloring or covering that hides something"),
        ("changeable", "likely to change"), ("controversy", "a serious public disagreement"),
        ("disappearance", "the act of vanishing"), ("exaggerate", "to make something seem bigger than it is"),
        ("familiar", "known from before"), ("foreign", "belonging to another country"),
        ("government", "the system that makes and carries out laws"), ("height", "how tall something is"),
        ("immediate", "without delay"), ("independent", "not controlled by another"),
        ("knowledge", "information and understanding"), ("library", "a collection of books people can borrow"),
        ("lightning", "the bright flash in a thunderstorm"), ("neighbor", "someone who lives near you"),
        ("occur", "to happen"), ("parallel", "side by side and staying the same distance apart"),
        ("particular", "one specific item or kind"), ("persuade", "to win someone over by reasons"),
        ("possession", "something a person owns"), ("receive", "to take what is offered"),
        ("recommend", "to name something as a good choice"), ("restaurant", "a business that cooks meals for customers"),
        ("rhythm", "the beat in music or poetry"), ("separate", "to keep things apart"),
        ("sincerely", "with honesty"), ("thorough", "not leaving parts undone"),
        ("tomorrow", "the day following today"), ("vacuum", "a space with the air removed, or a cleaning machine"),
        ("weird", "odd or uncanny"), ("achieve", "to succeed in doing something"),
        ("apparent", "easy to see or understand"), ("beginning", "the first part"),
        ("category", "a group of the same kind"), ("existence", "the state of being real"),
        ("experience", "what a person has lived through"), ("interrupt", "to stop someone in the middle of speaking"),
        ("jewelry", "decorative items worn on the body"), ("leisure", "time free from work"),
        ("noticeable", "able to be seen"), ("occasion", "a time when something happens"),
        ("secretary", "an office worker who handles letters and records"),
        ("temperature", "how hot or cold something is"), ("until", "up to the time of"),
        ("vegetable", "food that comes from a plant"), ("villain", "the evil character in a story"),
        ("excellent", "of the highest quality"), ("curiosity", "eagerness to find something out"),
    ],
}

ANTONYMS = [
    ("hot", "cold"), ("big", "small"), ("up", "down"), ("fast", "slow"), ("happy", "sad"),
    ("day", "night"), ("open", "closed"), ("full", "empty"), ("early", "late"), ("noisy", "quiet"),
    ("begin", "end"), ("strong", "weak"), ("clean", "dirty"), ("smooth", "rough"), ("ancient", "modern"),
    ("brave", "fearful"), ("polite", "rude"), ("scarce", "plentiful"), ("arrive", "depart"), ("victory", "defeat"),
    ("sharp", "dull"), ("heavy", "light"), ("deep", "shallow"), ("public", "private"),
]

SYNONYMS = [
    ("happy", "glad"), ("big", "large"), ("small", "tiny"), ("fast", "quick"), ("begin", "start"),
    ("end", "finish"), ("look", "see"), ("shy", "timid"), ("angry", "mad"), ("smart", "clever"),
    ("quiet", "silent"), ("error", "mistake"), ("help", "assist"), ("buy", "purchase"), ("kid", "child"),
    ("rock", "stone"), ("sofa", "couch"), ("autumn", "fall"), ("ill", "sick"), ("cap", "hat"),
]

BITS = [
    ("a dog running home", "The dog ran home", "The dog", "ran home"),
    ("birds singing", "Birds sing in the trees", "Birds", "sing in the trees"),
    ("a child reading", "The child read a book", "The child", "read a book"),
    ("rain falling", "Rain fell on the roof", "Rain", "fell on the roof"),
    ("a baker mixing", "The baker mixed the dough", "The baker", "mixed the dough"),
    ("a pony trotting", "The pony trotted past", "The pony", "trotted past"),
    ("students writing", "The students wrote letters", "The students", "wrote letters"),
    ("a sailor waving", "The sailor waved from the deck", "The sailor", "waved from the deck"),
    ("leaves falling", "Red leaves fell down", "Red leaves", "fell down"),
    ("a kitten napping", "The kitten napped quietly", "The kitten", "napped quietly"),
    ("friends laughing", "The friends laughed together", "The friends", "laughed together"),
    ("a farmer planting", "The farmer planted corn", "The farmer", "planted corn"),
    ("the bell ringing", "The bell rang at noon", "The bell", "rang at noon"),
    ("a pilot landing", "The pilot landed the plane", "The pilot", "landed the plane"),
    ("soup cooking", "The soup cooked slowly", "The soup", "cooked slowly"),
    ("a rabbit hopping", "The rabbit hopped away", "The rabbit", "hopped away"),
    ("the choir singing", "The choir sang a song", "The choir", "sang a song"),
    ("a coach cheering", "The coach cheered loudly", "The coach", "cheered loudly"),
    ("snow melting", "The snow melted fast", "The snow", "melted fast"),
    ("a baby smiling", "The baby smiled wide", "The baby", "smiled wide"),
]

PAIRS = [
    ("dog", "slept"), ("teacher", "waved"), ("river", "froze"), ("apple", "fell"),
    ("farmer", "planted"), ("bird", "sang"), ("child", "laughed"), ("wagon", "rolled"),
    ("friend", "called"), ("garden", "grew"), ("pony", "trotted"), ("sailor", "shouted"),
    ("baby", "smiled"), ("baker", "mixed"), ("pilot", "landed"), ("kitten", "napped"),
    ("student", "wrote"), ("rabbit", "hopped"), ("captain", "steered"), ("artist", "painted"),
    ("dancer", "twirled"), ("coach", "cheered"),
]
ADJECTIVES = ["red", "small", "quiet", "bright", "tall", "soft", "brave", "tiny", "golden", "swift", "round", "silent"]
ADVERBS = ["quickly", "softly", "slowly", "carefully", "loudly", "gently", "quietly", "bravely"]


def spelling_rows(grade):
    rows = []
    for word, clue in WORDS[grade]:
        rows.append(make(
            "spelling",
            f"Which spelling means {clue}?",
            word,
            misspell(word),
            f"The correct spelling is {word}. It means {clue}.",
        ))
    return rows


def sentence_rows(grade):
    rows = []
    for hint, full, subject, predicate in BITS:
        if grade == "grade6":
            rows.append(make(
                "sentences",
                f"Which line is a run-on about {hint}?",
                f"{full} it was late.",
                [f"{full}.", f"{full}. It was late.", "Please wait here."],
                f'A run-on jams two thoughts together with no joining word and no end mark. "{full} it was late." is a run-on. "{full}." is one complete sentence.',
            ))
            rows.append(make(
                "sentences",
                f"Which line is a fragment about {hint}?",
                f"{subject}.",
                [f"{full}.", "Did you see it happen?", f"Please look at {subject[0].lower() + subject[1:]}."],
                f'A fragment does not tell a whole thought. "{subject}." has no verb. "{full}." has a subject and a verb, so it is a complete sentence.',
            ))
            continue
        if grade in ("grade3", "grade4", "grade5"):
            wrongs = []
            for choice in (predicate, "Yesterday", "Quickly", predicate.split()[-1]):
                if choice != subject and choice not in wrongs:
                    wrongs.append(choice)
            rows.append(make(
                "sentences",
                f'Which group is the complete subject in "{full}."?',
                subject,
                wrongs[:3],
                f'The complete subject of "{full}." is "{subject}." The predicate "{predicate}" tells what happened.',
            ))
        lower = full[0].lower() + full[1:]
        rows.append(make(
            "sentences",
            f"Which sentence about {hint} uses a capital letter and a period?",
            f"{full}.",
            [f"{lower}.", full, lower],
            f'A statement starts with a capital letter and ends with a period. "{full}." follows that rule.',
        ))
    if grade in ("grade2", "grade3", "grade4"):
        kinds = [
            ("a dog running home", "Did the dog run home?", "The dog ran home.", "Run home now.", "The dog ran home!"),
            ("birds in the trees", "Are the birds singing?", "The birds are singing.", "Listen to the birds.", "The birds sound wonderful!"),
            ("planting corn", "Did the farmer plant corn?", "The farmer planted corn.", "Plant the corn.", "The corn grew fast!"),
        ]
        for hint, question, statement, command, exclaim in kinds:
            rows.append(make(
                "sentences",
                f"Which sentence about {hint} is a question?",
                question,
                [statement, command, exclaim],
                f'A question asks something and ends with a question mark. "{question}" is a question.',
            ))
    return rows


def parts_rows(grade):
    # Kindergarten English is capitals, end marks, rhymes, and opposites, not parts of speech.
    if grade == "prek":
        return []
    rows = []
    for noun, verb in PAIRS:
        rows.append(make(
            "parts",
            f'In the sentence "The {noun} {verb}.", which word is the noun?',
            noun,
            ["The", verb, "away"],
            f'A noun names a person, place, or thing. In "The {noun} {verb}.", the noun is {noun}.',
        ))
        rows.append(make(
            "parts",
            f'In the sentence "The {noun} {verb}.", which word is the verb?',
            verb,
            [noun, "The", "away"],
            f'A verb tells the action. In "The {noun} {verb}.", the verb is {verb}.',
        ))
    if grade not in ("prek", "grade1"):
        for index, adjective in enumerate(ADJECTIVES):
            noun, verb = PAIRS[index % len(PAIRS)]
            rows.append(make(
                "parts",
                f'In the sentence "The {adjective} {noun} {verb}.", which word is the adjective?',
                adjective,
                [noun, verb, "The"],
                f'An adjective describes a noun. In "The {adjective} {noun} {verb}.", {adjective} describes {noun}.',
            ))
        for index, adverb in enumerate(ADVERBS):
            noun, verb = PAIRS[index % len(PAIRS)]
            rows.append(make(
                "parts",
                f'In the sentence "The {noun} {verb} {adverb}.", which word is the adverb?',
                adverb,
                [noun, verb, "The"],
                f'An adverb can tell how an action is done. In "The {noun} {verb} {adverb}.", the adverb is {adverb}.',
            ))
    if grade not in ("prek", "grade1", "grade2"):
        pronouns = [
            ("She found the map.", "She", ["found", "the", "map"]),
            ("They built a fort.", "They", ["built", "a", "fort"]),
            ("He fed the horse.", "He", ["fed", "the", "horse"]),
            ("We read a poem.", "We", ["read", "a", "poem"]),
            ("I carried the water.", "I", ["carried", "the", "water"]),
        ]
        for sentence, answer, wrongs in pronouns:
            rows.append(make(
                "parts",
                f'In the sentence "{sentence}", which word is the pronoun?',
                answer,
                wrongs,
                f'A pronoun takes the place of a noun. In "{sentence}", the pronoun is {answer}.',
            ))
        conjunctions = [
            ("I wanted soup, but the pot was empty.", "but", ["wanted", "soup", "empty"]),
            ("The rain fell, and the street got wet.", "and", ["rain", "fell", "wet"]),
            ("Stay here, or come with me.", "or", ["Stay", "here", "come"]),
        ]
        for sentence, answer, wrongs in conjunctions:
            rows.append(make(
                "parts",
                f'In the sentence "{sentence}", which word is the conjunction?',
                answer,
                wrongs,
                f'A conjunction joins words or sentence parts. In "{sentence}", the conjunction is {answer}.',
            ))
    if grade in ("grade4", "grade5", "grade6"):
        preps = [
            ("The book is on the desk.", "on", ["book", "is", "desk"]),
            ("The bird flew over the lake.", "over", ["bird", "flew", "lake"]),
            ("We walked through the gate.", "through", ["walked", "We", "gate"]),
            ("The cat hid under the porch.", "under", ["cat", "hid", "porch"]),
            ("She sat beside her friend.", "beside", ["sat", "She", "friend"]),
        ]
        for sentence, answer, wrongs in preps:
            rows.append(make(
                "parts",
                f'In the sentence "{sentence}", which word is the preposition?',
                answer,
                wrongs,
                f'A preposition shows a relationship such as place. In "{sentence}", the preposition is {answer}.',
            ))
    return rows


def word_rows():
    rows = []
    answers = [pair[1] for pair in ANTONYMS]
    for index, (word, opposite) in enumerate(ANTONYMS):
        rows.append(make(
            "words",
            f"Which word is an antonym of {word}?",
            opposite,
            others(opposite, answers, salt=index),
            f"{opposite.capitalize()} is an antonym of {word}. Antonyms are words with opposite meanings.",
        ))
    syn_answers = [pair[1] for pair in SYNONYMS]
    for index, (word, same) in enumerate(SYNONYMS):
        rows.append(make(
            "words",
            f"Which word is a synonym of {word}?",
            same,
            others(same, syn_answers, salt=index + 3),
            f"{same.capitalize()} is a synonym of {word}. Synonyms are words with almost the same meaning.",
        ))
    return rows


def english_rows(grade):
    return spelling_rows(grade) + sentence_rows(grade) + parts_rows(grade) + word_rows()


HOLIDAYS = [
    ("New Year's Day in the United States falls on which date?", "January 1", ["July 4", "December 25", "November 11"],
     "New Year's Day is January 1. It marks the first day of the calendar year."),
    ("Christmas Day is celebrated on which date?", "December 25", ["January 1", "July 4", "October 31"],
     "Christmas Day is December 25. Many families mark the day with worship, gifts, or a shared meal."),
    ("Martin Luther King Jr. Day honors a leader who worked for what?", "Fair treatment for people", ["A new ocean map", "The first airplane", "A recipe for bread"],
     "Martin Luther King Jr. Day honors a pastor and leader who worked so people would be treated fairly under the law."),
    ("Presidents Day especially remembers George Washington and which other president?", "Abraham Lincoln", ["King George", "A pharaoh", "A sports captain"],
     "Presidents Day honors presidents of the United States. George Washington and Abraham Lincoln are the two most often named."),
    ("Memorial Day honors people who did what?", "Died while serving the country", ["Drew the first maps", "Invented paper", "Started a new school year"],
     "Memorial Day honors men and women who died while serving in the United States military. Veterans Day honors everyone who served."),
    ("Flag Day in the United States is on which date?", "June 14", ["July 4", "January 1", "May 1"],
     "Flag Day is June 14. It remembers June 14, 1777, when Congress adopted the Stars and Stripes."),
    ("Labor Day honors which group of people?", "Workers", ["Map makers", "Ocean fish", "Cloud shapes"],
     "Labor Day, on the first Monday in September, honors people who work."),
    ("How many stripes are on the United States flag?", "13", ["50", "10", "7"],
     "The United States flag has 13 stripes for the first 13 colonies and 50 stars for the 50 states."),
    ("How many stars are on the United States flag today?", "50", ["13", "48", "20"],
     "The flag has 50 stars, one for each state. The 13 stripes remember the original colonies."),
    ("The stars on the United States flag stand for what?", "The states", ["The oceans", "The seasons", "The planets"],
     "Each star stands for one state. There are 50 states, so the flag has 50 stars."),
    ("The stripes on the United States flag stand for what?", "The first 13 colonies", ["The Great Lakes", "The planets", "The months"],
     "The 13 stripes stand for the first 13 colonies that became the United States."),
    ("The bald eagle is a symbol of which country?", "The United States", ["France", "Brazil", "Egypt"],
     "The bald eagle is a national symbol of the United States. It appears on the Great Seal."),
    ("The Liberty Bell is kept in which city?", "Philadelphia", ["Paris", "Rome", "Cairo"],
     "The Liberty Bell is in Philadelphia. It is a symbol of American freedom from the Revolutionary era."),
    ("The Statue of Liberty stands in which harbor?", "New York Harbor", ["San Francisco Bay", "The Gulf of Mexico", "Lake Michigan"],
     "The Statue of Liberty stands in New York Harbor. France gave the statue to the United States."),
    ("In which month does the United States celebrate Thanksgiving?", "November", ["July", "January", "April"],
     "Thanksgiving is in November. It is a day for giving thanks, and many families share a meal."),
    ("Veterans Day is observed in which month?", "November", ["July", "December", "March"],
     "Veterans Day is November 11. It honors people who have served in the United States military."),
    ("The colors of the United States flag are red, white, and what?", "Blue", ["Green", "Orange", "Purple"],
     "The United States flag is red, white, and blue. The stars are white on a blue field."),
    ("Independence Day remembers the Declaration of Independence from which year?", "1776", ["1492", "1865", "1969"],
     "Independence Day is July 4. It remembers 1776, when the colonies adopted the Declaration of Independence."),
]

EARLY_MAPS = [
    ("A globe is shaped like what?", "A ball, like Earth", ["A stop sign", "A book page", "A pair of shoes"],
     "A globe is round because Earth is round. A flat map has to stretch that round shape onto paper."),
    ("On many maps, the color blue stands for what?", "Water", ["Deserts", "Cities", "Roads"],
     "On many maps, blue stands for water such as oceans, lakes, and rivers.", OCEAN_IMG),
    ("A map key, also called a legend, tells you what?", "What the symbols mean", ["The time of day", "How to cook a meal", "The words of a song"],
     "A map key explains the symbols. It might show that a star marks a capital or that a line marks a road.", US_IMG),
    ("The four main directions are north, south, east, and what?", "West", ["Up", "Down", "Center"],
     "The four main directions are north, south, east, and west. A compass rose shows them on a map.", COMPASS_IMG),
    ("If you face north, which direction is on your right?", "East", ["West", "South", "Down"],
     "When you face north, east is on your right and west is on your left.", COMPASS_IMG),
    ("If you face north, which direction is on your left?", "West", ["East", "South", "Up"],
     "When you face north, west is on your left and east is on your right.", COMPASS_IMG),
    ("Which direction is the opposite of north?", "South", ["East", "West", "Up"],
     "South is the opposite of north. East is the opposite of west.", COMPASS_IMG),
    ("Which direction is the opposite of east?", "West", ["North", "South", "Down"],
     "West is the opposite of east. A compass rose shows both of them.", COMPASS_IMG),
    ("On a compass rose, the letter N stands for which direction?", "North", ["South", "East", "West"],
     "N stands for north. On most maps the north arrow points toward the top of the page.", COMPASS_IMG),
    ("How many continents does a usual world map show?", "7", ["4", "5", "8"],
     "A usual world map shows seven continents: Africa, Antarctica, Asia, Australia, Europe, North America, and South America.", CONT_IMG),
    ("Which continent is directly south of North America?", "South America", ["Europe", "Asia", "Australia"],
     "South America is the continent directly south of North America. They are connected by Central America.", CONT_IMG),
    ("Which ocean is on the west side of North America?", "The Pacific Ocean", ["The Atlantic Ocean", "The Indian Ocean", "The Arctic Ocean"],
     "The Pacific Ocean lies on the west side of North America. The Atlantic Ocean is on the east side.", OCEAN_IMG),
    ("Which ocean is on the east side of North America?", "The Atlantic Ocean", ["The Pacific Ocean", "The Indian Ocean", "The Southern Ocean"],
     "The Atlantic Ocean lies on the east side of North America, between the Americas and Europe and Africa.", OCEAN_IMG),
    ("Which continent is farthest south on a world map?", "Antarctica", ["Europe", "Asia", "North America"],
     "Antarctica is the continent at the southern end of Earth. World maps usually draw it along the bottom.", CONT_IMG),
    ("A simple neighborhood map can show which of these?", "Streets and buildings", ["The inside of a stomach", "Every spelling word", "Next year's weather"],
     "A neighborhood map shows places close to home, such as streets, a school, or a park.", US_IMG),
    ("Which of these is a continent?", "Africa", ["Ohio", "The Pacific Ocean", "London"],
     "Africa is one of the seven continents. Ohio is a state, London is a city, and the Pacific is an ocean.", CONT_IMG),
    ("If you live in the United States, which continent is your home on?", "North America", ["Africa", "Europe", "Australia"],
     "The United States is on the continent of North America. Canada and Mexico are on that continent too.", CONT_IMG),
    ("Hawaii is a state made of islands in which ocean?", "The Pacific Ocean", ["The Atlantic Ocean", "The Indian Ocean", "The Arctic Ocean"],
     "Hawaii is a chain of islands in the Pacific Ocean. It is one of the fifty states.", OCEAN_IMG),
    ("A compass rose is drawn on a map to show what?", "Directions", ["The price of food", "A song", "A math fact"],
     "A compass rose shows directions such as north, south, east, and west.", COMPASS_IMG),
    ("Which continent is both a country and a continent?", "Australia", ["Texas", "Egypt", "The Atlantic Ocean"],
     "Australia is a country, and it is also the smallest continent.", CONT_IMG),
]

G2_WORLD = [
    ("Which country is on the northern border of the United States?", "Canada", ["Mexico", "Brazil", "Egypt"],
     "Canada is the country north of the United States. The two countries share a long border."),
    ("Which country is on the southern border of the United States?", "Mexico", ["Canada", "France", "Japan"],
     "Mexico is the country south of the United States. The Rio Grande is part of the border."),
    ("The Eiffel Tower stands in which country?", "France", ["Japan", "Kenya", "Brazil"],
     "The Eiffel Tower is an iron tower in Paris, the capital of France."),
    ("The Great Wall stands in which country?", "China", ["Italy", "Mexico", "Norway"],
     "The Great Wall is a long wall in China. It was built to help defend the land."),
    ("Wild kangaroos live in which country?", "Australia", ["Norway", "Egypt", "Canada"],
     "Kangaroos are wild animals of Australia. Australia is both a country and a continent."),
    ("Brazil is a large country on which continent?", "South America", ["Europe", "Asia", "Antarctica"],
     "Brazil is the largest country in South America. Most people there speak Portuguese."),
    ("Kenya is a country on which continent?", "Africa", ["Europe", "South America", "Australia"],
     "Kenya is a country in East Africa. Its capital is Nairobi."),
    ("London is a famous city in which country?", "England", ["Mexico", "Egypt", "Japan"],
     "London is the capital city of England. England is part of the United Kingdom."),
    ("Rome is a famous city in which country?", "Italy", ["China", "Brazil", "Canada"],
     "Rome is the capital of Italy. It was also the great city of the ancient Romans."),
    ("The stone pyramids most people picture stand in which country?", "Egypt", ["Canada", "Norway", "Japan"],
     "The famous stone pyramids stand in Egypt, beside the Nile River in Africa."),
    ("Japan is a country made mostly of what?", "Islands", ["One dry desert", "A single ice sheet", "Underground caves"],
     "Japan is a country of islands in the Pacific Ocean. Tokyo is its capital."),
    ("Most people in Mexico speak which language?", "Spanish", ["Japanese", "French", "Swahili"],
     "Spanish is the main language of Mexico. Mexico is the country south of the United States."),
    ("Most people in France speak which language?", "French", ["Spanish", "Chinese", "Arabic"],
     "French is the main language of France. Paris is the country's capital."),
    ("India is a large country on which continent?", "Asia", ["South America", "Europe", "Antarctica"],
     "India is a large country in southern Asia. New Delhi is its capital."),
    ("A globe is a round model of what?", "Earth", ["The moon", "A school bus", "A flag"],
     "A globe is a round model of Earth. It shows continents and oceans without flattening them."),
    ("Madrid is the capital of which country?", "Spain", ["China", "Kenya", "Canada"],
     "Madrid is the capital city of Spain, a country in southwestern Europe."),
    ("Beijing is the capital of which country?", "China", ["Italy", "Brazil", "France"],
     "Beijing is the capital of China. The Great Wall is also in China."),
    ("Cairo is the capital of which country?", "Egypt", ["Mexico", "Japan", "Norway"],
     "Cairo is the capital of Egypt. The Nile River flows through Egypt."),
    ("Nairobi is the capital of which country?", "Kenya", ["France", "Spain", "Canada"],
     "Nairobi is the capital of Kenya, a country in East Africa."),
    ("Paris is the capital of which country?", "France", ["India", "Peru", "Australia"],
     "Paris is the capital of France. The Eiffel Tower stands there."),
    ("The Amazon rainforest is mainly on which continent?", "South America", ["Europe", "Australia", "Antarctica"],
     "The Amazon rainforest grows mainly in South America, especially in Brazil."),
    ("The Sahara is a huge hot desert on which continent?", "Africa", ["Europe", "South America", "Australia"],
     "The Sahara is a vast hot desert in northern Africa."),
    ("Norway is a country on which continent?", "Europe", ["Africa", "South America", "Australia"],
     "Norway is a country in northern Europe. Its capital is Oslo."),
    ("People in different countries often speak different what?", "Languages", ["Oceans", "Compass letters", "State capitals"],
     "People around the world speak many languages. A neighbor country may speak Spanish, French, or another language."),
]

G2_GEO = [
    ("Which ocean is the largest?", "The Pacific Ocean", ["The Arctic Ocean", "The Indian Ocean", "The Southern Ocean"],
     "The Pacific Ocean is the largest ocean. It lies west of the Americas and east of Asia.", OCEAN_IMG),
    ("Which continent is the largest?", "Asia", ["Europe", "Australia", "Antarctica"],
     "Asia is the largest continent. Europe, Africa, and the Pacific Ocean border parts of it.", CONT_IMG),
    ("Which continent is the smallest?", "Australia", ["Asia", "Africa", "North America"],
     "Australia is the smallest continent. It is also a country.", CONT_IMG),
    ("The sun appears to rise in which direction?", "East", ["West", "North", "South"],
     "The sun appears to rise in the east and set in the west because Earth is turning.", COMPASS_IMG),
    ("The sun appears to set in which direction?", "West", ["East", "North", "South"],
     "The sun appears to set in the west. East is the opposite direction, where it appears to rise.", COMPASS_IMG),
    ("Which ocean lies between Africa and Australia?", "The Indian Ocean", ["The Arctic Ocean", "The Atlantic Ocean", "The Mediterranean Sea"],
     "The Indian Ocean lies between Africa and Australia.", OCEAN_IMG),
    ("Which ocean surrounds the North Pole?", "The Arctic Ocean", ["The Indian Ocean", "The Southern Ocean", "The Atlantic Ocean"],
     "The Arctic Ocean is the cold ocean around the North Pole.", OCEAN_IMG),
    ("Which ocean surrounds Antarctica?", "The Southern Ocean", ["The Arctic Ocean", "The Indian Ocean", "The Mediterranean Sea"],
     "The Southern Ocean is the ocean around Antarctica, the continent farthest south.", OCEAN_IMG),
    ("Europe is on which side of the Atlantic from North America?", "The east side", ["The west side", "The south pole", "Under the ground"],
     "Europe is east of North America, across the Atlantic Ocean.", OCEAN_IMG),
    ("Africa is connected by land to which continent at the Sinai area?", "Asia", ["South America", "Australia", "Antarctica"],
     "Africa touches Asia at the Sinai Peninsula. The two continents meet near Egypt.", CONT_IMG),
    ("A world map usually puts north toward which edge of the page?", "The top", ["The bottom", "The left", "The right"],
     "Most world maps put north at the top. A compass rose lets you check.", COMPASS_IMG),
    ("Which of these is an ocean, not a continent?", "The Atlantic", ["Europe", "Africa", "Asia"],
     "The Atlantic is an ocean. Europe, Africa, and Asia are continents.", OCEAN_IMG),
    ("Which of these is a continent, not an ocean?", "Europe", ["The Pacific", "The Arctic", "The Indian"],
     "Europe is a continent. The Pacific, Arctic, and Indian are oceans.", CONT_IMG),
    ("South America is connected to North America by which narrow land?", "Central America", ["The Sahara", "The Alps", "Antarctica"],
     "Central America is the narrow land that connects North America and South America.", CONT_IMG),
    ("Antarctica is covered mostly by what?", "Ice", ["Hot sand", "City streets", "Cornfields"],
     "Antarctica is the cold continent at the south end of Earth. A thick sheet of ice covers most of it.", CONT_IMG),
    ("The equator is an imaginary line around which part of Earth?", "The middle", ["The North Pole", "The South Pole", "One city"],
     "The equator is the imaginary line halfway between the North Pole and the South Pole.", CONT_IMG),
]

G4_EVENTS = [
    ("Christopher Columbus sailed west in 1492 for which country?", "Spain", ["Japan", "Brazil", "Kenya"],
     "Christopher Columbus sailed west across the Atlantic in 1492 for the king and queen of Spain."),
    ("The first lasting English settlement in Virginia was which town?", "Jamestown", ["Rome", "Cairo", "Beijing"],
     "Jamestown, founded in 1607, was the first lasting English settlement in what became the United States."),
    ("The Pilgrims settled in 1620 at which place?", "Plymouth", ["Paris", "Lima", "Tokyo"],
     "The Pilgrims left England on the Mayflower and settled at Plymouth in 1620."),
    ("French explorers claimed land along which great river in North America?", "The Mississippi River", ["The Nile", "The Amazon", "The Thames"],
     "French explorers and traders claimed land along the Mississippi River and in parts of Canada."),
    ("In 1803 the United States bought the Louisiana Territory from which country?", "France", ["Japan", "Mexico", "Australia"],
     "In 1803 the United States bought the Louisiana Territory from France. The deal is called the Louisiana Purchase."),
    ("Spanish explorers claimed which of these lands in North America?", "Florida", ["Japan", "Norway", "Australia"],
     "Spanish explorers claimed Florida and parts of the American Southwest before those lands became states."),
    ("The United States and Britain fought which war that began in 1812?", "The War of 1812", ["World War II", "The Civil War", "The French and Indian War"],
     "The War of 1812 was fought between the United States and Britain. It began in 1812."),
    ("World War I was fought mostly during which years?", "1914 to 1918", ["1775 to 1783", "1861 to 1865", "1492 to 1500"],
     "World War I began in 1914 and ended in 1918. Fighting took place in Europe and in other parts of the world."),
    ("World War II began in Europe in which year?", "1939", ["1776", "1861", "1492"],
     "World War II began in Europe in 1939 when Germany invaded Poland. The war lasted until 1945."),
    ("The United States entered World War II after an attack on which place?", "Pearl Harbor", ["London", "Paris", "Rome"],
     "Japan attacked Pearl Harbor in Hawaii on December 7, 1941. The United States then entered World War II."),
    ("Pearl Harbor is in which U.S. state?", "Hawaii", ["Alaska", "Texas", "Maine"],
     "Pearl Harbor is a naval base in Hawaii, a chain of islands in the Pacific Ocean."),
    ("Adolf Hitler led which country during World War II?", "Germany", ["Canada", "Brazil", "Mexico"],
     "Adolf Hitler was the dictator who led Germany during World War II. Germany fought as one of the Axis powers."),
    ("During World War II, the Allies included the United States, Britain, and which other large country?", "The Soviet Union", ["Nazi Germany", "Japan", "Italy"],
     "The main Allied powers in World War II included the United States, Britain, and the Soviet Union."),
    ("D-Day in 1944 was a landing of Allied troops in which country?", "France", ["Brazil", "India", "Australia"],
     "On D-Day, June 6, 1944, Allied soldiers landed on the beaches of Normandy in France."),
    ("The name America comes from which explorer?", "Amerigo Vespucci", ["Genghis Khan", "Confucius", "Mansa Musa"],
     "Mapmakers took the name America from Amerigo Vespucci, an explorer who sailed along South America."),
    ("Ferdinand Magellan's crew completed which kind of voyage?", "A voyage around the world", ["A trip up the Nile", "A crossing of Australia by camel", "A sail along the Mississippi"],
     "Magellan's crew left Spain in 1519 and finished the first voyage around the world. Magellan died in the Philippine Islands before the ships returned."),
    ("Which ocean did Columbus cross on the way to the Americas?", "The Atlantic Ocean", ["The Indian Ocean", "The Arctic Ocean", "The Southern Ocean"],
     "Columbus sailed west from Europe across the Atlantic Ocean toward the Americas."),
    ("For many years the thirteen colonies were ruled by which country?", "Britain", ["France", "Mexico", "China"],
     "Before independence, the thirteen colonies along the Atlantic coast were under British rule."),
    ("The Declaration of Independence said the colonies were free from which country?", "Britain", ["France", "Mexico", "China"],
     "In 1776 the Declaration of Independence said the thirteen colonies were free from Britain."),
    ("Which world war lasted from 1939 to 1945?", "World War II", ["The American Revolution", "The War of 1812", "The Civil War"],
     "World War II lasted from 1939 to 1945. The United States entered the war after the attack on Pearl Harbor in 1941."),
    ("Most people in Brazil speak which language?", "Portuguese", ["Japanese", "German", "Arabic"],
     "Portuguese is the main language of Brazil because Portugal, not Spain, colonized that land."),
    ("The Eiffel Tower is in which city?", "Paris", ["London", "Rome", "Cairo"],
     "The Eiffel Tower is an iron tower in Paris, the capital of France."),
    ("Which country ruled the thirteen colonies before they declared independence?", "Britain", ["Spain", "Russia", "Japan"],
     "Britain ruled the thirteen colonies. In 1776 those colonies declared that they were an independent country."),
    ("Japan is a nation of islands in which ocean?", "The Pacific Ocean", ["The Atlantic Ocean", "The Arctic Ocean", "The Mediterranean Sea"],
     "Japan is a country of islands in the Pacific Ocean. It fought the United States in World War II."),
]

G5_EVENTS = [
    ("Ancient Egypt grew up along which river?", "The Nile", ["The Amazon", "The Mississippi", "The Thames"],
     "Ancient Egypt grew along the Nile River. The river's yearly flood left soil that farmers could plant."),
    ("The Nile River is on which continent?", "Africa", ["Europe", "Australia", "South America"],
     "The Nile is a long river in Africa. Ancient Egypt depended on its water."),
    ("Pharaohs were the rulers of which ancient land?", "Egypt", ["Japan", "Norway", "Peru"],
     "Pharaohs were the kings of ancient Egypt. They ruled the land along the Nile."),
    ("The great stone pyramids at Giza were built in which country?", "Egypt", ["Italy", "Mexico", "France"],
     "The great pyramids at Giza were tombs for Egyptian pharaohs. They still stand beside the Nile."),
    ("Hieroglyphs were a kind of writing used in which ancient land?", "Egypt", ["England", "Norway", "Canada"],
     "Hieroglyphs were picture writing used in ancient Egypt. Scribes carved them on stone and wrote them on papyrus."),
    ("Mesopotamia was the land between which two rivers?", "The Tigris and the Euphrates", ["The Nile and the Amazon", "The Mississippi and the Missouri", "The Thames and the Seine"],
     "Mesopotamia means the land between the rivers. Those rivers are the Tigris and the Euphrates."),
    ("Hammurabi is remembered for putting what into writing?", "A code of laws", ["The Great Wall", "The printing press", "A map of the Americas"],
     "Hammurabi, a king of Babylon, is remembered for a written code of laws. The laws were carved in stone."),
    ("Athens is a famous city in which country?", "Greece", ["Egypt", "China", "Mexico"],
     "Athens is a city in Greece. In ancient times it was a powerful city-state."),
    ("Athens is remembered for an early form of which kind of government?", "Democracy", ["Rule by a pharaoh", "A Chinese empire", "A castle system"],
     "Athens practiced an early democracy in which free male citizens could take part. Women, foreigners, and enslaved people could not."),
    ("The Greek city of Sparta was especially known for what?", "Its army", ["Its pyramids", "Its printing press", "Its Great Wall"],
     "Sparta was a Greek city-state famous for its army and for training boys as soldiers."),
    ("The ancient Olympic games began in which land?", "Greece", ["Egypt", "China", "Mexico"],
     "The ancient Olympic games began in Greece. Cities sent athletes to compete."),
    ("Alexander the Great came from which kingdom just north of Greece?", "Macedonia", ["Egypt", "China", "Spain"],
     "Alexander the Great came from Macedonia, north of Greece. His armies conquered a huge empire."),
    ("The city of Rome is in which modern country?", "Italy", ["Greece", "Egypt", "Spain"],
     "Rome is a city in Italy. It was the center of the Roman Empire."),
    ("Latin was the language of which ancient empire?", "Rome", ["China", "Mali", "Japan"],
     "Latin was the language of Rome. Roman laws and many later books were written in Latin."),
    ("Who is usually called the first emperor of Rome?", "Augustus", ["Alexander the Great", "Hammurabi", "Confucius"],
     "Augustus is usually called the first Roman emperor. He ruled after the Roman Republic fell into civil war."),
    ("Julius Caesar was a famous leader of which ancient power?", "Rome", ["China", "Mali", "Japan"],
     "Julius Caesar was a Roman general and leader. He was killed in Rome in 44 B.C."),
    ("The Colosseum, a huge stone arena, still stands in which city?", "Rome", ["Athens", "Cairo", "Beijing"],
     "The Colosseum is a giant arena in Rome. Romans gathered there for public games."),
    ("Roman roads mainly helped the empire do what?", "Move people, armies, and goods", ["Stop Earth from turning", "Freeze the sea", "Build the Great Wall"],
     "Roman roads let armies, traders, and messengers move across the empire."),
    ("Mount Vesuvius buried which Roman city in ash?", "Pompeii", ["Athens", "Babylon", "Timbuktu"],
     "In A.D. 79 Mount Vesuvius erupted and buried the Roman city of Pompeii under ash."),
    ("The Great Wall was built in which country?", "China", ["Italy", "Egypt", "Greece"],
     "The Great Wall was built across northern China to help defend the country."),
    ("The Silk Road connected China with lands in which direction?", "To the west", ["The South Pole", "The moon", "The bottom of the sea"],
     "The Silk Road was a set of trade routes that carried silk and other goods between China and lands to the west."),
    ("Confucius was a famous teacher in which country?", "China", ["Greece", "Egypt", "Mali"],
     "Confucius was a Chinese teacher. His sayings about duty and respect shaped later Chinese life."),
    ("Stone castles of the Middle Ages were built mostly in which part of the world?", "Europe", ["Antarctica", "The Pacific islands", "The Sahara"],
     "In the Middle Ages, lords in Europe built stone castles for defense and as homes."),
    ("In medieval Europe, a knight promised service to a what?", "Lord", ["Printing press", "Pharaoh", "Planet"],
     "In medieval Europe a knight served a lord, and the lord gave him protection or land. That system is called feudalism."),
    ("The Magna Carta was signed in 1215 in which country?", "England", ["China", "Egypt", "Peru"],
     "In 1215 English nobles forced King John to accept the Magna Carta at Runnymede. It limited the king's power."),
    ("The Magna Carta limited the power of which person?", "The king", ["The pharaoh of Egypt", "The emperor of China", "A state governor"],
     "The Magna Carta said even the English king had to obey certain laws. Later people pointed to it when they talked about rights."),
    ("Johannes Gutenberg developed a printing press in which country?", "Germany", ["Japan", "Peru", "Australia"],
     "Around 1440 Johannes Gutenberg developed a printing press with movable type in Germany. It made copying books much faster."),
    ("Gutenberg's press made it easier to do what?", "Copy books", ["Sail around Africa", "Build pyramids", "Dig a canal in Panama"],
     "The printing press could copy a page many times. Books that once took months to copy by hand could be printed."),
    ("Christopher Columbus sailed west for which country in 1492?", "Spain", ["China", "Mali", "Japan"],
     "In 1492 Columbus sailed west across the Atlantic for Spain and reached islands in the Americas."),
    ("In what year did Columbus's first voyage reach the Americas?", "1492", ["1776", "1066", "476"],
     "Columbus's first voyage reached the Americas in 1492. He was sailing for Spain."),
    ("Vasco da Gama sailed around Africa and reached which land?", "India", ["Iceland", "Peru", "Australia"],
     "In 1498 Vasco da Gama sailed from Portugal around Africa and reached India."),
    ("The Renaissance, a rebirth of art and learning, began in which country?", "Italy", ["Japan", "Mexico", "Norway"],
     "The Renaissance began in the cities of Italy and then spread across Europe. Artists and scholars studied old Greek and Roman works."),
    ("Michelangelo and Leonardo da Vinci were artists of which age?", "The Renaissance", ["The Stone Age", "The Space Age", "The age of the dinosaurs"],
     "Michelangelo and Leonardo da Vinci were Italian artists of the Renaissance. Leonardo also filled notebooks with studies of nature and machines."),
    ("Martin Luther posted the Ninety-five Theses in which country?", "Germany", ["Egypt", "Peru", "Japan"],
     "In 1517 Martin Luther, a German church reformer, posted his Ninety-five Theses in Wittenberg. That protest helped begin the Reformation."),
    ("William Shakespeare wrote his plays in which country?", "England", ["China", "Brazil", "Egypt"],
     "William Shakespeare wrote plays and poems in England in the late 1500s and early 1600s."),
    ("The Industrial Revolution, with new machines and factories, began in which country?", "Britain", ["Peru", "Egypt", "Japan"],
     "The Industrial Revolution began in Britain in the 1700s. New machines and factories changed how cloth and other goods were made."),
    ("Napoleon was a famous military leader of which country?", "France", ["China", "Mali", "Norway"],
     "Napoleon Bonaparte was a French general who became the ruler of France and fought wars across Europe."),
    ("The kingdom of Kush, also called Nubia, lay south of which country along the Nile?", "Egypt", ["France", "Japan", "Norway"],
     "Kush, or Nubia, was a kingdom south of Egypt along the Nile. Its rulers sometimes governed Egypt itself."),
    ("Great Zimbabwe was a stone city in which part of Africa?", "Southern Africa", ["Northern Europe", "The Arctic", "Central Australia"],
     "Great Zimbabwe was a stone city in southern Africa. The modern country of Zimbabwe takes its name from that city."),
    ("The West African empire of Mali was famous for trade in which metal?", "Gold", ["Plastic", "Aluminum cans", "Rubber tires"],
     "The empire of Mali in West Africa grew rich by trading gold and salt across the Sahara."),
    ("Mansa Musa was a wealthy ruler of which African empire?", "Mali", ["Rome", "Japan", "Spain"],
     "Mansa Musa ruled Mali in the 1300s. He was famous for Mali's gold and for a long journey to Mecca."),
    ("The Maya built cities in Mexico and which nearby region?", "Central America", ["Scandinavia", "Antarctica", "Japan"],
     "The Maya built cities in southern Mexico and Central America. They studied the stars and wrote with glyphs."),
    ("The Aztec capital Tenochtitlan stood where which modern city is now?", "Mexico City", ["London", "Cairo", "Beijing"],
     "The Aztecs built Tenochtitlan on islands in a lake. Mexico City now stands on that site."),
    ("The Inca Empire was centered in which mountain range?", "The Andes", ["The Alps", "The Himalayas", "The Appalachians"],
     "The Inca Empire ruled lands along the Andes Mountains in South America. Its roads tied the empire together."),
    ("Machu Picchu, an Inca city, is in which modern country?", "Peru", ["Egypt", "France", "Norway"],
     "Machu Picchu is an Inca city high in the Andes in Peru."),
    ("Samurai were warriors in which country?", "Japan", ["Egypt", "Mali", "Norway"],
     "Samurai were warriors who served lords in Japan. They followed a strict code of honor."),
    ("The Taj Mahal, a famous marble tomb, was built in which country?", "India", ["Italy", "Mexico", "Norway"],
     "The Taj Mahal was built in India in the 1600s as a tomb of white marble."),
    ("Constantinople was the capital of which empire?", "The Byzantine Empire", ["The Inca Empire", "The Mali Empire", "The Aztec Empire"],
     "Constantinople, now called Istanbul, was the capital of the Byzantine Empire, the eastern part of the old Roman world."),
    ("Paper was invented in which country?", "China", ["England", "Peru", "Norway"],
     "Paper was invented in China, long before printing presses spread across Europe."),
    ("Roman aqueducts were built mainly to carry what?", "Water", ["Sand to the Sahara", "Ice from Antarctica", "Letters to the moon"],
     "Roman aqueducts carried fresh water into cities. Some of the stone channels still stand."),
    ("Historians often use the year 476 for the fall of which empire in the west?", "The Roman Empire", ["The Inca Empire", "The Mali Empire", "The Aztec Empire"],
     "Many historians use 476, when the last western Roman emperor was removed, as a date for the fall of the western Roman Empire. The eastern empire continued."),
    ("Joan of Arc led soldiers for which country?", "France", ["Japan", "Egypt", "Peru"],
     "Joan of Arc, a young woman from France, led French soldiers during the Hundred Years' War in the 1400s."),
    ("The Hundred Years' War was fought mainly between England and which country?", "France", ["China", "Mali", "Mexico"],
     "The Hundred Years' War was a long series of wars between England and France in the 1300s and 1400s."),
    ("Marco Polo traveled from Europe to which country and later described its court?", "China", ["Peru", "Australia", "Norway"],
     "Marco Polo traveled from Venice to the court of Kublai Khan in China. He later described the journey."),
    ("In the 1300s the plague called the Black Death killed millions of people in the towns of which continent?", "Europe", ["Antarctica", "Australia", "South America"],
     "In the 1300s the Black Death spread through Europe's towns, including places in England and Italy, and killed millions of people."),
    ("Babylon was a famous city in which ancient region?", "Mesopotamia", ["The Andes", "Japan", "Scandinavia"],
     "Babylon was a great city in Mesopotamia, the land between the Tigris and the Euphrates."),
]

G6_WORLD = [
    ("What is the capital of Canada?", "Ottawa", ["Toronto", "Montreal", "Vancouver"],
     "Ottawa is the capital of Canada. Toronto and Montreal are larger cities, but they are not the capital."),
    ("What is the capital of Mexico?", "Mexico City", ["Cancun", "Guadalajara", "Acapulco"],
     "Mexico City is the capital of Mexico. It stands where the Aztec city of Tenochtitlan once stood."),
    ("Which country has the largest land area in South America?", "Brazil", ["Argentina", "Peru", "Chile"],
     "Brazil covers more land than any other country in South America."),
    ("The Amazon River flows through which continent?", "South America", ["Europe", "Australia", "Antarctica"],
     "The Amazon River flows across northern South America. Much of its basin is rainforest."),
    ("The Andes Mountains run along which edge of South America?", "The west coast", ["The east coast", "The North Pole", "The middle of the Atlantic"],
     "The Andes run along the west coast of South America. They are the longest mountain chain on land."),
    ("The Maya built cities in southern Mexico and which region just south of it?", "Central America", ["Scandinavia", "The Sahara", "Japan"],
     "Maya cities stood in southern Mexico and in Central America. The Maya wrote with glyphs and tracked the stars."),
    ("Tenochtitlan was the capital of which empire?", "The Aztec Empire", ["The Roman Empire", "The Mali Empire", "The British Empire"],
     "Tenochtitlan was the Aztec capital. Spanish forces and their allies captured it in 1521, and Mexico City grew on the site."),
    ("The Inca Empire ruled people who lived in which mountains?", "The Andes", ["The Appalachians", "The Alps", "The Urals"],
     "The Inca ruled a long empire in the Andes. Roads and rope bridges connected its cities."),
    ("Machu Picchu is in which modern country?", "Peru", ["Canada", "Egypt", "France"],
     "Machu Picchu is an Inca site in the mountains of Peru."),
    ("The Panama Canal connects which two oceans?", "The Atlantic and the Pacific", ["The Arctic and the Indian", "The Mediterranean and the Red Sea", "The Great Lakes and the Gulf of Mexico"],
     "The Panama Canal crosses Panama in Central America and lets ships pass between the Atlantic and Pacific Oceans."),
    ("Most people in Brazil speak which language?", "Portuguese", ["French", "Dutch", "Japanese"],
     "Most people in Brazil speak Portuguese because the land was a colony of Portugal."),
    ("Most people in Mexico speak which language?", "Spanish", ["Portuguese", "English", "Italian"],
     "Spanish is the main language of Mexico. Spain ruled the land for about three hundred years."),
    ("Which country shares the longest border with the United States?", "Canada", ["Mexico", "Russia", "Cuba"],
     "Canada shares the longest international border with the United States. Mexico shares the southern border."),
    ("Besides English, which language is official across Canada?", "French", ["Spanish", "Portuguese", "Japanese"],
     "Canada's official languages are English and French. French is especially important in the province of Quebec."),
    ("Quebec is a province of which country?", "Canada", ["Mexico", "Brazil", "France"],
     "Quebec is a province of Canada. French is the main language spoken there."),
    ("Mexico won independence from which European country?", "Spain", ["France", "Britain", "Portugal"],
     "Mexico fought for independence from Spain and became independent in 1821."),
    ("Simon Bolivar is remembered for leading independence movements in which region?", "South America", ["Japan", "Australia", "Scandinavia"],
     "Simon Bolivar led independence wars against Spanish rule in northern South America. The country of Bolivia is named for him."),
    ("The Galapagos Islands belong to which country?", "Ecuador", ["Brazil", "Mexico", "Canada"],
     "The Galapagos Islands belong to Ecuador. They lie in the Pacific Ocean off South America."),
    ("The Atacama Desert, one of the driest places on Earth, is mainly in which country?", "Chile", ["Canada", "Norway", "Ireland"],
     "The Atacama Desert is in northern Chile, along the west coast of South America."),
    ("What is the capital of Argentina?", "Buenos Aires", ["Lima", "Quito", "Bogota"],
     "Buenos Aires is the capital of Argentina. The country is in the southern part of South America."),
    ("What is the capital of Peru?", "Lima", ["Santiago", "Caracas", "Ottawa"],
     "Lima is the capital of Peru. Peru was the heartland of the Inca Empire."),
    ("What is the capital of Colombia?", "Bogota", ["Brasilia", "Havana", "Madrid"],
     "Bogota is the capital of Colombia, a country in northwest South America."),
    ("What is the capital of Chile?", "Santiago", ["Lima", "Quito", "Sucre"],
     "Santiago is the capital of Chile, the long country on the west side of South America."),
    ("The Rocky Mountains are on which continent?", "North America", ["Africa", "Europe", "Australia"],
     "The Rocky Mountains run through western North America, including the western United States and Canada."),
    ("Which sea lies east of Central America?", "The Caribbean Sea", ["The Mediterranean Sea", "The Red Sea", "The Sea of Japan"],
     "The Caribbean Sea lies east of Central America. Many island countries are in that sea."),
    ("Cuba is an island country in which sea?", "The Caribbean Sea", ["The Mediterranean Sea", "The North Sea", "The Black Sea"],
     "Cuba is the largest island in the Caribbean Sea. It is south of Florida."),
    ("The St. Lawrence River is a major waterway in which country?", "Canada", ["Brazil", "Egypt", "Japan"],
     "The St. Lawrence River flows from the Great Lakes toward the Atlantic through Canada."),
    ("Portugal's large colony in South America became which modern country?", "Brazil", ["Mexico", "Canada", "Peru"],
     "Portugal's colony in South America became Brazil. That is why Portuguese, not Spanish, is Brazil's main language."),
    ("The wide grasslands called the pampas are mainly in which country?", "Argentina", ["Canada", "Egypt", "Japan"],
     "The pampas are wide grassy plains in Argentina. Ranchers have raised cattle there for generations."),
    ("Angel Falls, one of the world's tallest waterfalls, is in which country?", "Venezuela", ["France", "Norway", "Egypt"],
     "Angel Falls drops from a flat-topped mountain in Venezuela. It is one of the tallest waterfalls on Earth."),
    ("Bolivia is named for which independence leader?", "Simon Bolivar", ["Christopher Columbus", "Julius Caesar", "Confucius"],
     "Bolivia is named for Simon Bolivar, a leader in South America's wars for independence from Spain."),
    ("Panama is a country in which region of the Americas?", "Central America", ["Scandinavia", "The Arabian Peninsula", "The British Isles"],
     "Panama is in Central America. The Panama Canal crosses the country between two oceans."),
    ("Rio de Janeiro, famous for Carnival, is a city in which country?", "Brazil", ["Mexico", "Canada", "Portugal"],
     "Rio de Janeiro is a coastal city in Brazil. Carnival there is a huge yearly festival."),
]

US_EXTRAS = [
    ("In what year did the Wright brothers fly a powered airplane at Kitty Hawk?", "1903", ["1492", "1776", "1865"],
     "In 1903 Orville and Wilbur Wright flew a powered airplane at Kitty Hawk, North Carolina."),
    ("Alexander Graham Bell received a United States patent for a practical telephone in which year?", "1876", ["1620", "1787", "1945"],
     "Alexander Graham Bell received a United States patent for a practical telephone in 1876."),
    ("The 13th Amendment to the Constitution did what?", "Abolished slavery", ["Gave women the vote", "Created the first flag", "Bought Louisiana"],
     "The 13th Amendment, ratified in 1865, abolished slavery in the United States."),
    ("The 19th Amendment protected whose right to vote?", "Women", ["Soldiers as a group", "Children under ten", "Visitors from other countries"],
     "The 19th Amendment, ratified in 1920, says the right to vote cannot be denied because a person is a woman."),
    ("President Jefferson sent Lewis and Clark to explore which land purchase?", "The Louisiana Purchase", ["The Gadsden Purchase", "The Alaska Purchase", "The Panama Canal"],
     "President Jefferson sent Lewis and Clark to explore the Louisiana Purchase and find a route toward the Pacific."),
    ("The United States Constitution was written in which year?", "1787", ["1492", "1776", "1861"],
     "The Constitution was written in Philadelphia in 1787. It is the plan for the United States government."),
    ("The Bill of Rights is which part of the Constitution?", "The first 10 amendments", ["The Declaration of Independence", "A state flag", "The list of presidents"],
     "The Bill of Rights is the first 10 amendments to the Constitution. It lists freedoms such as speech, religion, and a fair trial."),
    ("Susan B. Anthony spent decades working for what?", "Women's right to vote", ["A canal through Panama", "The purchase of Alaska", "A new calendar"],
     "Susan B. Anthony worked for decades so women could vote. The 19th Amendment later protected that right."),
    ("Thomas Edison and his team are remembered for developing a practical version of what?", "The light bulb", ["The airplane", "The Declaration of Independence", "The Great Wall"],
     "Thomas Edison and his team developed a practical light bulb in 1879. Other inventors had tried electric lights before them."),
    ("The Constitution begins with which three words?", "We the People", ["Four score and", "I have a", "Give me liberty"],
     "The Constitution begins \"We the People.\" Those words say the government's power comes from the people of the United States."),
    ("The Civil War in the United States began in which year?", "1861", ["1776", "1812", "1917"],
     "The Civil War began in 1861 and ended in 1865. It was fought between the Union and the Confederacy."),
    ("The United States bought Alaska in 1867 from which country?", "Russia", ["France", "Spain", "Britain"],
     "The United States bought Alaska from Russia in 1867. Alaska later became the 49th state."),
    ("The Golden Gate Bridge is in which California city?", "San Francisco", ["Los Angeles", "Sacramento", "San Diego"],
     "The Golden Gate Bridge crosses the entrance to San Francisco Bay in California."),
    ("Harriet Tubman guided people to freedom on which network?", "The Underground Railroad", ["The Pony Express", "The Erie Canal", "The Silk Road"],
     "Harriet Tubman escaped slavery and then guided other people to freedom on the Underground Railroad."),
    ("Who issued the Emancipation Proclamation in 1863?", "Abraham Lincoln", ["George Washington", "Thomas Jefferson", "Andrew Jackson"],
     "Abraham Lincoln issued the Emancipation Proclamation in 1863. It declared that enslaved people in the rebelling Confederate states were free."),
    ("The 15th Amendment says the right to vote cannot be denied because of what?", "Race", ["A person's height", "The day of the week", "A favorite food"],
     "The 15th Amendment says the right to vote cannot be denied because of race or color. For many years, states still found ways to block Black voters."),
]

MAP_SKILLS = [
    ("Lines of latitude run in which direction?", "East and west", ["Up and down a flagpole", "In circles around one city", "North and south from pole to pole"],
     "Lines of latitude run east and west. They measure how far north or south a place is from the equator.", COMPASS_IMG),
    ("Lines of longitude run in which direction?", "North and south", ["East and west around the equator", "Along one river", "In squares"],
     "Lines of longitude run from the North Pole toward the South Pole. They measure distance east or west of the prime meridian.", COMPASS_IMG),
    ("The equator is which line?", "0 degrees latitude", ["0 degrees longitude", "The prime meridian", "The border of Texas"],
     "The equator is 0 degrees latitude. It circles Earth halfway between the North Pole and the South Pole.", CONT_IMG),
    ("The prime meridian is which line?", "0 degrees longitude", ["0 degrees latitude", "The equator", "The Arctic Circle"],
     "The prime meridian is 0 degrees longitude. It passes through Greenwich, in England.", CONT_IMG),
    ("A map scale helps you figure out what?", "Real distance on Earth", ["The name of a president", "How to spell a word", "The time of sunset"],
     "A map scale compares a distance measured on the map with the real distance on Earth.", US_IMG),
    ("A map legend explains what?", "The symbols on the map", ["The words of the national anthem", "A recipe", "A times table"],
     "A map legend, also called a key, tells what the symbols and colors on the map mean.", US_IMG),
    ("How many main time zones cross the lower 48 states?", "4", ["1", "2", "10"],
     "The lower 48 states use four main time zones: Eastern, Central, Mountain, and Pacific. Alaska and Hawaii have their own."),
    ("Which state has the largest land area?", "Alaska", ["Texas", "California", "Montana"],
     "Alaska has the largest land area of any state. Texas is the largest of the lower 48 states.", US_IMG),
    ("Which state has the smallest land area?", "Rhode Island", ["Delaware", "Connecticut", "Hawaii"],
     "Rhode Island has the smallest land area of the fifty states.", US_IMG),
    ("Denali, the highest peak in the United States, is in which state?", "Alaska", ["Colorado", "California", "Washington"],
     "Denali, in Alaska, is the highest mountain in the United States.", US_IMG),
    ("Which Great Lake lies entirely inside the United States?", "Lake Michigan", ["Lake Superior", "Lake Ontario", "Lake Erie"],
     "Lake Michigan is the only one of the five Great Lakes that does not share a shoreline with Canada.", US_IMG),
    ("The five Great Lakes are Superior, Michigan, Huron, Erie, and what?", "Ontario", ["Tahoe", "Okeechobee", "Powell"],
     "The five Great Lakes are Superior, Michigan, Huron, Erie, and Ontario. Their names are sometimes remembered as HOMES.", US_IMG),
    ("Which river is the longest in the United States?", "The Missouri River", ["The Nile", "The Amazon", "The Thames"],
     "The Missouri River is the longest river in the United States. It flows into the Mississippi River.", US_IMG),
    ("The Appalachian Mountains are mainly in which part of the United States?", "The East", ["The West", "Hawaii", "The Great Plains"],
     "The Appalachian Mountains run through the eastern United States. They are older and lower than the Rockies.", US_IMG),
    ("The Rocky Mountains are mainly in which part of the United States?", "The West", ["The East", "Florida", "New England"],
     "The Rocky Mountains rise in the western United States and continue north into Canada.", US_IMG),
    ("The Mississippi River empties into which body of water?", "The Gulf of Mexico", ["The Great Salt Lake", "Hudson Bay", "The Mediterranean Sea"],
     "The Mississippi River flows south and empties into the Gulf of Mexico.", US_IMG),
    ("The west coast of the lower 48 states faces which ocean?", "The Pacific Ocean", ["The Atlantic Ocean", "The Indian Ocean", "The Arctic Ocean"],
     "The Pacific Ocean borders the west coast of the United States. The Atlantic borders the east coast.", OCEAN_IMG),
    ("The east coast of the United States faces which ocean?", "The Atlantic Ocean", ["The Pacific Ocean", "The Indian Ocean", "The Southern Ocean"],
     "The Atlantic Ocean borders the east coast of the United States.", OCEAN_IMG),
    ("On a world map, which continent contains the country of France?", "Europe", ["Africa", "South America", "Australia"],
     "France is a country in Europe. Paris is its capital.", CONT_IMG),
    ("Mount Everest, the highest mountain above sea level, is in which range?", "The Himalayas", ["The Andes", "The Rockies", "The Alps"],
     "Mount Everest is in the Himalayas, on the border of Nepal and China. It is the highest mountain above sea level."),
    ("The Sahara is known as what kind of desert?", "The largest hot desert", ["A cold ice sheet", "A freshwater lake", "A mountain of salt"],
     "The Sahara in northern Africa is the largest hot desert on Earth. Antarctica is an even larger cold desert."),
    ("How many oceans do many school maps name?", "5", ["3", "7", "12"],
     "Many school maps name five oceans: Pacific, Atlantic, Indian, Arctic, and Southern.", OCEAN_IMG),
]

LIVING = [
    ("Which body covering do birds have that no other animal group has?", "Feathers", ["Fur", "Wet slimy skin", "Hard outer shells"],
     "Birds are the animals with feathers. Feathers help many of them fly and help them stay warm."),
    ("Fish take oxygen from water with which body part?", "Gills", ["Lungs", "Feathers", "Roots"],
     "Fish use gills to take oxygen from water. People use lungs to take oxygen from air."),
    ("How many legs does an insect have?", "6", ["8", "4", "2"],
     "Insects have six legs and three body parts: the head, the thorax, and the abdomen."),
    ("How many legs does a spider have?", "8", ["6", "4", "10"],
     "Spiders have eight legs. They are not insects. Insects have six legs."),
    ("A frog belongs to which group of animals?", "Amphibians", ["Birds", "Fish", "Reptiles"],
     "Frogs are amphibians. Young frogs begin life in water, and many adults can live on land."),
    ("A snake belongs to which group of animals?", "Reptiles", ["Amphibians", "Birds", "Mammals"],
     "Snakes are reptiles. Reptiles have dry scales and breathe with lungs."),
    ("Green plants use which of these to make their food?", "Sunlight", ["Moonlight", "Rocks", "Sound"],
     "Green plants use sunlight, along with water and air, to make food. That process is called photosynthesis."),
    ("What green substance in leaves captures sunlight?", "Chlorophyll", ["Blood", "Sand", "Feathers"],
     "Chlorophyll is the green substance in leaves. It captures sunlight so the plant can make food."),
    ("Which organ pumps blood through the body?", "The heart", ["The stomach", "The lungs", "The skin"],
     "The heart is a muscle that pumps blood through the body. The blood carries food and oxygen to the cells."),
    ("Which organs bring air into the human body?", "The lungs", ["The kidneys", "The ears", "The bones"],
     "The lungs take air into the body. Oxygen from that air passes into the blood."),
    ("An animal that eats plants is called what?", "An herbivore", ["A carnivore", "A mineral", "A fossil"],
     "An herbivore eats plants. A cow is an herbivore. A carnivore eats other animals."),
    ("An animal that eats other animals is called what?", "A carnivore", ["An herbivore", "A producer", "A mineral"],
     "A carnivore eats other animals. A lion is a carnivore. Plants are producers because they make their own food."),
    ("Plant roots take in which of these from the soil?", "Water", ["Feathers", "Sunlight", "Sound"],
     "Roots hold a plant in the ground and take in water and minerals from the soil."),
    ("A habitat is a place that gives a living thing which three needs?", "Food, water, and shelter", ["A flag, a map, and a song", "Paper, ink, and a pen", "A clock, a coin, and a bell"],
     "A habitat is the place where a living thing gets what it needs, including food, water, and shelter."),
    ("Animals that have a backbone are called what?", "Vertebrates", ["Clouds", "Minerals", "Fossils"],
     "Vertebrates are animals with a backbone. Fish, birds, reptiles, amphibians, and mammals are vertebrates."),
    ("Which trees keep their green leaves through the winter?", "Evergreens", ["Deciduous trees", "Mushrooms", "Cactuses that drop every leaf each fall"],
     "Evergreens, such as many pines, keep green leaves all year. Deciduous trees drop their leaves in the fall."),
    ("A seed can grow into what?", "A new plant", ["A new rock", "A new cloud", "A new metal"],
     "A seed holds a tiny plant and food for its start. With water and warmth it can grow into a new plant."),
    ("An insect's three body parts are the head, the thorax, and what?", "The abdomen", ["The tail fin", "The petal", "The lung"],
     "An insect's body has three parts: the head, the thorax, and the abdomen. Six legs are attached at the thorax."),
    ("A food chain begins with which living things?", "Producers such as plants", ["Rocks", "Clouds", "Magnets"],
     "A food chain begins with producers, usually green plants, because they make food from sunlight."),
    ("Which of these is a mammal?", "A whale", ["A goldfish", "A robin", "A frog"],
     "A whale is a mammal. It breathes air and the mother feeds milk to her young, even though whales live in the ocean."),
]

EARTH = [
    ("About how long does Earth take to orbit the sun one time?", "About 365 days", ["About 1 day", "About 30 days", "About 7 days"],
     "Earth travels around the sun once in about 365 days. That trip is one year."),
    ("What does the moon orbit?", "Earth", ["Mars", "A comet", "The ocean floor"],
     "The moon orbits Earth. Earth and the moon together orbit the sun."),
    ("Where does the moon's light come from?", "It reflects sunlight", ["It burns like the sun", "It is a hole in the sky", "City lights inside the moon"],
     "The moon does not make its own light. We see it because it reflects light from the sun."),
    ("The sun is which kind of object?", "A star", ["A planet", "A moon", "A comet"],
     "The sun is a star. It is much closer to Earth than the other stars, so it looks large and bright."),
    ("How many planets orbit our sun?", "8", ["5", "9", "12"],
     "Eight planets orbit our sun. Pluto is called a dwarf planet, not one of those eight."),
    ("Water turning into vapor and rising into the air is called what?", "Evaporation", ["Freezing", "Erosion", "Digestion"],
     "Evaporation is water turning into vapor and rising into the air. Heat from the sun speeds it up."),
    ("Water vapor cooling into tiny droplets to form clouds is called what?", "Condensation", ["Evaporation", "Eruption", "Photosynthesis"],
     "Condensation happens when water vapor cools and becomes tiny droplets. Those droplets make clouds."),
    ("Rain, snow, and hail falling from clouds is called what?", "Precipitation", ["Evaporation", "Rotation", "Friction"],
     "Precipitation is water falling from clouds as rain, snow, sleet, or hail."),
    ("Rock that forms when melted rock cools is called what?", "Igneous rock", ["Sedimentary rock", "A cloud", "A fossil"],
     "Igneous rock forms when melted rock cools and hardens. Lava from a volcano can become igneous rock."),
    ("Rock that forms from layers of sand, mud, or shells is called what?", "Sedimentary rock", ["Igneous rock", "A mammal", "Steam"],
     "Sedimentary rock forms when bits of sand, mud, or shells pile up in layers and harden."),
    ("Rock changed by great heat and pressure is called what?", "Metamorphic rock", ["A glacier", "A comet", "A habitat"],
     "Metamorphic rock is rock that heat and pressure have changed. Marble began as another kind of rock."),
    ("A trace of an ancient living thing saved in rock is called what?", "A fossil", ["A magnet", "A tide", "A comet"],
     "A fossil is the preserved trace of an ancient living thing, such as a shell, a bone, or a footprint in rock."),
    ("The usual pattern of weather in a place over many years is called what?", "Climate", ["One afternoon forecast", "A fossil", "A moon phase"],
     "Weather is what the air is doing now. Climate is the pattern of weather in a place over many years."),
    ("Why is it usually warmer near the equator than near the poles?", "Sunlight hits more directly", ["The moon is closer there", "The ground is on fire", "Earth stops turning there"],
     "Near the equator, sunlight hits Earth more directly, so those places are usually warmer than the poles."),
    ("Melted rock that reaches Earth's surface comes out of what?", "A volcano", ["A rainbow", "A compass", "A tide table"],
     "A volcano is an opening where melted rock, ash, and gases can reach Earth's surface."),
    ("The shaking of the ground when Earth's crust moves is called what?", "An earthquake", ["A rainbow", "Evaporation", "A habitat"],
     "An earthquake is the shaking that happens when blocks of Earth's crust suddenly move."),
    ("Why does Earth have seasons?", "Earth is tilted as it orbits the sun", ["The moon turns the lights off", "Clouds cover one half for six months", "The oceans boil each spring"],
     "Earth is tilted as it travels around the sun. That tilt gives each hemisphere its seasons."),
    ("What force pulls objects toward Earth?", "Gravity", ["Photosynthesis", "Evaporation", "A map legend"],
     "Gravity is the pull that draws objects toward Earth. It is why a dropped ball falls."),
    ("What causes day and night?", "Earth turning", ["The moon covering the sun every night", "Clouds painting the sky", "The oceans moving the sun"],
     "Earth turns once about every 24 hours. The side facing the sun has day, and the side turned away has night."),
    ("Clouds are made mostly of what?", "Tiny drops of water or ice", ["Rock dust", "Metal flakes", "Dry sand"],
     "Clouds are made of tiny drops of water or ice floating in the air."),
]

MATTER = [
    ("Ice is water in which state?", "Solid", ["Gas", "Light", "Sound"],
     "Ice is solid water. The particles are held in a firm shape until the ice melts."),
    ("Water you can pour from a cup is in which state?", "Liquid", ["Solid", "A shadow", "A sound"],
     "Liquid water takes the shape of its container and can be poured. Ice is the solid form of the same substance."),
    ("Invisible water vapor is water in which state?", "Gas", ["Solid", "A rock", "A magnet"],
     "Water vapor is water in the gas state, and it is invisible. The white cloud above a kettle is tiny liquid droplets that formed when that vapor cooled."),
    ("Melting changes a solid into what?", "A liquid", ["A sound", "A shadow", "A direction on a map"],
     "Melting changes a solid into a liquid. Ice melting into water is a common example."),
    ("Freezing changes a liquid into what?", "A solid", ["A sound", "A shadow", "A map symbol"],
     "Freezing changes a liquid into a solid. Water left below its freezing point becomes ice."),
    ("A magnet attracts which of these materials?", "Iron", ["Wood", "Plastic", "Glass"],
     "A magnet attracts iron and some other metals. It does not attract wood, plastic, or glass."),
    ("A shadow forms when what happens?", "An object blocks light", ["Sound freezes", "A map is folded", "Water becomes a noun"],
     "Light travels in straight lines. When an object blocks the light, a shadow appears on the other side."),
    ("Sound is produced by what?", "Vibrations", ["Quiet colors", "Map symbols", "Plant roots"],
     "Sound is made by vibrations. A plucked string or a tapped drum moves back and forth and sends sound through the air."),
    ("The force that slows two surfaces sliding past each other is called what?", "Friction", ["Photosynthesis", "Evaporation", "A fossil"],
     "Friction is the force that resists sliding. Rough surfaces usually make more friction than smooth ones."),
    ("A lever is an example of what?", "A simple machine", ["A planet", "A fossil", "A continent"],
     "A lever is a simple machine. A bar that turns on a fulcrum can help lift a load."),
    ("Which material lets electricity flow easily?", "A metal wire", ["A rubber eraser", "A wooden stick", "A glass cup"],
     "Metals are conductors, so electricity flows easily through a metal wire. Rubber, wood, and glass are insulators."),
    ("The amount of matter in an object is called what?", "Mass", ["The time of day", "The name of a color", "The scale of a map"],
     "Mass is the amount of matter in an object. A bowling ball has more mass than a foam ball of the same size."),
    ("Which simple machine is a sloping surface used to raise a load?", "An inclined plane", ["A constellation", "A fossil", "A peninsula"],
     "An inclined plane is a ramp. Pushing a load up a ramp can be easier than lifting it straight up."),
    ("Which state of matter has a definite shape and a definite volume?", "Solid", ["Gas", "Light", "Shadow"],
     "A solid has a definite shape and volume. A liquid has a definite volume but takes the shape of its container."),
    ("A mixture of sand and water can often be separated by what?", "Filtering or letting the sand settle", ["Burning the sand into sound", "Painting the water", "Folding a map"],
     "Sand and water make a mixture. The sand can settle to the bottom, or a filter can separate it from the water."),
]


def pack(category, triples, image=None):
    rows = []
    for question, correct, wrongs, fact, *rest in triples:
        picture = rest[0] if rest else image
        rows.append(make(category, question, correct, wrongs, fact, picture))
    return rows


def region_rows():
    rows = []
    names = ["Northeast", "South", "Midwest", "West"]
    for state, region in REGION_OF.items():
        if state == "Hawaii":
            fact = "Hawaii is a chain of islands in the Pacific Ocean. On a simple four-region map of the United States, it is grouped with the West."
        elif state == "Alaska":
            fact = "Alaska is the large state northwest of the lower forty-eight states. On a simple four-region map of the United States, it is grouped with the West."
        else:
            fact = f"On a simple four-region map of the United States, {state} is grouped with the {region}."
        rows.append(make(
            "geography",
            f"On a simple map that groups the states into Northeast, South, Midwest, and West, which group includes {state}?",
            region,
            [name for name in names if name != region],
            fact,
            US_IMG,
        ))
    return rows


def capital_rows():
    rows = []
    pool = list(CAPITALS.values())
    for index, (state, capital) in enumerate(CAPITALS.items()):
        rows.append(make(
            "geography",
            f"What is the capital of {state}?",
            capital,
            others(capital, pool, salt=index),
            f"{capital} is the capital city of the state of {state}.",
            US_IMG,
        ))
    return rows


def inverse_capital_rows():
    rows = []
    pool = list(CAPITALS)
    for index, (state, capital) in enumerate(CAPITALS.items()):
        rows.append(make(
            "geography",
            f"Which state has {capital} as its capital city?",
            state,
            others(state, pool, salt=index + 2),
            f"{capital} is the capital city of the state of {state}.",
            US_IMG,
        ))
    return rows


def place_world(grade):
    rows = []
    countries = [item[0] for item in PLACES]
    capitals = [item[1] for item in PLACES if item[1]]
    for index, (country, capital, continent, note) in enumerate(PLACES):
        if grade == "grade3" and capital:
            rows.append(make(
                "world",
                f"What is the capital of {country}?",
                capital,
                others(capital, capitals, salt=index),
                f"{capital} is the capital of {country}. {note}",
            ))
        if grade == "grade3" and continent:
            rows.append(make(
                "world",
                f"Which continent is {country} on?",
                continent,
                others(continent, CONTINENTS, salt=index),
                f"{country} is on the continent of {continent}. {note}",
                CONT_IMG,
            ))
        if grade == "grade4" and continent:
            rows.append(make(
                "world",
                f"Which continent is home to the country of {country}?",
                continent,
                others(continent, CONTINENTS, salt=index + 1),
                f"{country} is on the continent of {continent}. {note}",
                CONT_IMG,
            ))
        if grade == "grade4" and capital:
            rows.append(make(
                "world",
                f"Which country has {capital} as its capital city?",
                country,
                others(country, countries, salt=index),
                f"{capital} is the capital city of {country}. {note}",
            ))
        if grade == "grade5" and continent:
            rows.append(make(
                "geography",
                f"On a world map, which continent contains {country}?",
                continent,
                others(continent, CONTINENTS, salt=index + 4),
                f"On a world map, {country} is on the continent of {continent}. {note}",
                CONT_IMG,
            ))
        if grade == "grade5" and capital:
            rows.append(make(
                "geography",
                f"What is the capital city of the country of {country}?",
                capital,
                others(capital, capitals, salt=index + 5),
                f"{capital} is the capital city of {country}. {note}",
            ))
    return rows


def g3_land_rows():
    return pack("geography", [
        ("The Great Lakes lie along the northern United States next to which country?", "Canada", ["Mexico", "Brazil", "France"],
         "The Great Lakes lie along the border between the northern United States and Canada.", US_IMG),
        ("The Rio Grande forms part of the border between the United States and which country?", "Mexico", ["Canada", "France", "Japan"],
         "The Rio Grande forms part of the border between Texas and Mexico.", US_IMG),
        ("The Mississippi River flows south into which body of water?", "The Gulf of Mexico", ["Lake Superior", "The Pacific Ocean", "The Mediterranean Sea"],
         "The Mississippi River flows south through the middle of the country and empties into the Gulf of Mexico.", US_IMG),
        ("The Rocky Mountains rise mainly in which part of the United States?", "The West", ["The East", "New England", "Florida"],
         "The Rocky Mountains rise in the western United States.", US_IMG),
        ("The Appalachian Mountains rise mainly in which part of the United States?", "The East", ["The West", "Alaska", "Hawaii"],
         "The Appalachian Mountains run through the eastern United States.", US_IMG),
        ("Which state is a chain of islands in the Pacific Ocean?", "Hawaii", ["Kansas", "Iowa", "Ohio"],
         "Hawaii is a chain of islands in the Pacific Ocean. It became a state in 1959.", US_IMG),
        ("Which state is separated from the lower forty-eight states by Canada?", "Alaska", ["Florida", "Maine", "Texas"],
         "Alaska is northwest of the lower forty-eight states. Canada lies between Alaska and Washington.", US_IMG),
        ("Washington, D.C., is the capital of which country?", "The United States", ["Canada", "Mexico", "France"],
         "Washington, D.C., is the capital of the United States. It is not inside any one of the fifty states.", US_IMG),
        ("Which ocean borders the east coast of the United States?", "The Atlantic Ocean", ["The Pacific Ocean", "The Indian Ocean", "The Southern Ocean"],
         "The Atlantic Ocean borders the east coast of the United States.", OCEAN_IMG),
        ("Which ocean borders the west coast of the United States?", "The Pacific Ocean", ["The Atlantic Ocean", "The Indian Ocean", "The Arctic Ocean"],
         "The Pacific Ocean borders the west coast of the United States.", OCEAN_IMG),
    ])


def history_rows(grade):
    if grade in ("prek", "grade1"):
        return pack("holidays", HOLIDAYS) + pack("maps", EARLY_MAPS)
    if grade == "grade2":
        return pack("world", G2_WORLD) + pack("geography", G2_GEO) + pack("us", US_EXTRAS)
    if grade == "grade3":
        return region_rows() + g3_land_rows() + place_world("grade3") + pack("us", US_EXTRAS)
    if grade == "grade4":
        return pack("world", G4_EVENTS) + place_world("grade4") + capital_rows() + pack("us", US_EXTRAS)
    if grade == "grade5":
        world_skills = [row for row in pack("geography", MAP_SKILLS) if not _us_map_question(row["question"])]
        return pack("world", G5_EVENTS) + world_skills + place_world("grade5")
    if grade == "grade6":
        return pack("world", G6_WORLD) + pack("geography", MAP_SKILLS) + inverse_capital_rows() + pack("us", US_EXTRAS)
    return []


def science_rows(grade):
    if grade in ("prek", "grade1"):
        return []
    return pack("living", LIVING) + pack("earth", EARTH) + pack("matter", MATTER)


def rows_for(grade, subject):
    if subject == "english":
        built = english_rows(grade)
    elif subject == "history":
        built = history_rows(grade)
    elif subject == "science":
        built = science_rows(grade)
    else:
        built = []
    return dedupe(built)


def below_floor(grade, subject, items, floor):
    wanted = VISIBLE.get(grade, {}).get(subject, [])
    short = []
    for category in wanted:
        have = sum(1 for item in items if item.get("category") == category)
        if have < floor:
            short.append(f"{grade} {subject} {category} {have}<{floor}")
    return short


def _us_map_question(question):
    low = question.lower()
    keys = (
        "united states", "u.s.", "state", "great lake", "alaska", "time zone",
        "denali", "missouri", "appalachian", "rocky", "mississippi", "lower 48",
        "rhode island", "hawaii",
    )
    return any(key in low for key in keys)


def attach_maps(items):
    state_names = sorted(REGION_OF, key=len, reverse=True)
    misleading = (
        "largest land", "smallest land", "time zone", "latitude", "longitude",
        "prime meridian", "equator", "globe is shaped",
    )
    for item in items:
        low = (item.get("question") or "").lower()
        if any(phrase in low for phrase in misleading):
            item.pop("image", None)
            continue
        image = item.get("image") or ""
        if "capital" in low and image.endswith("continents.svg"):
            item.pop("image", None)
        if item.get("image"):
            continue
        category = item.get("category")
        if category not in ("geography", "maps", "world"):
            continue
        if "ocean" in low:
            item["image"] = OCEAN_IMG
        elif "continent" in low:
            item["image"] = CONT_IMG
        elif category in ("geography", "maps") and ("compass" in low or "direction" in low):
            item["image"] = COMPASS_IMG
        elif category in ("geography", "maps") and (
            "united states" in low or "state" in low or any(name.lower() in low for name in state_names)
        ):
            item["image"] = US_IMG


def _sanity():
    if len(REGION_OF) != 50 or set(REGION_OF) != set(CAPITALS):
        raise SystemExit("state lists do not match")
    for grade in VISIBLE:
        for subject in ("english", "history", "science"):
            rows_for(grade, subject)


if __name__ == "__main__":
    _sanity()
    print("category_topup ok")
