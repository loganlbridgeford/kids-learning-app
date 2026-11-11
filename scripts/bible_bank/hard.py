"""Hard Bible Trivia. Paraphrased facts. References follow ESV verse numbers."""

from bible_bank.common import rows

ITEMS = rows("hard", r"""
books|3|John's Gospel opens by calling Jesus the Word. In the Protestant order, which book comes immediately before John?|Luke|Mark|Acts|Matthew|Luke is the Gospel just before John. John then begins with the Word who was in the beginning.|John 1:1|Word|before:John
books|3|Which New Testament book comes immediately after the Gospel that starts with the Word?|Acts|Romans|Hebrews|Revelation|John says the Word was with God. The next book, Acts, continues the story of Jesus' followers.|John 1:1|Word|after:John
books|2|Paul's letter to Philemon is about a man named Onesimus. Which book comes right after that short letter?|Hebrews|James|Titus|Jude|Philemon appeals for Onesimus. In this order the next book is Hebrews.|Philemon 1:10|Onesimus|after:Philemon
books|3|Which letter, placed just before James, says God has spoken by his Son?|Hebrews|Romans|1 Peter|Jude|Hebrews opens by saying that in these last days God has spoken by his Son.|Hebrews 1:2|Son|before:James
books|2|James writes to the twelve tribes. Which letter comes immediately after James?|1 Peter|2 Peter|1 John|Jude|James addresses the twelve tribes. The next letter is 1 Peter.|James 1:1|tribes|after:James
books|3|The elder writes to Gaius in a very short letter. Which book is that?|3 John|2 John|Philemon|Jude|3 John is the letter from the elder to the beloved Gaius.|3 John 1:1|Gaius|
books|2|Which book tells seven churches in Asia what the risen Jesus says to them?|Revelation|Acts|Hebrews|Romans|Revelation is addressed to the seven churches that are in Asia.|Revelation 1:4|seven|
books|3|Which Gospel traces a genealogy all the way back to Adam?|Luke|Matthew|John|Mark|Luke's genealogy continues back until it names Adam, the son of God.|Luke 3:38|Adam|
books|2|Which Gospel alone begins, in the beginning was the Word?|John|Matthew|Mark|Luke|John's first sentence says that in the beginning was the Word, and the Word was with God.|John 1:1|Word|
books|3|Lamentations sits between two major prophets. Which book comes immediately after Lamentations?|Ezekiel|Daniel|Isaiah|Hosea|Ezekiel follows Lamentations. The word of the Lord came to Ezekiel the priest.|Ezekiel 1:3|Ezekiel|after:Lamentations
books|3|Which short prophetic book comes immediately after Hosea?|Joel|Amos|Jonah|Micah|Joel follows Hosea. It opens with the word of the Lord that came to Joel.|Joel 1:1|Joel|after:Hosea
books|3|Which book comes immediately after Joel?|Amos|Obadiah|Jonah|Micah|Amos follows Joel. Amos is among the shepherds of Tekoa.|Amos 1:1|Tekoa|after:Joel
books|3|Which book comes immediately after Amos?|Obadiah|Jonah|Micah|Nahum|Obadiah follows Amos. It is the vision of Obadiah.|Obadiah 1:1|Obadiah|after:Amos
books|2|Which book comes immediately after Obadiah?|Jonah|Micah|Nahum|Habakkuk|Jonah follows Obadiah. The word of the Lord came to Jonah the son of Amittai.|Jonah 1:1|Jonah|after:Obadiah
books|3|Which book comes immediately after Micah?|Nahum|Habakkuk|Zephaniah|Haggai|Nahum follows Micah. It is an oracle concerning Nineveh, the book of the vision of Nahum.|Nahum 1:1|Nahum|after:Micah
books|3|Which book comes immediately after Nahum?|Habakkuk|Zephaniah|Haggai|Zechariah|Habakkuk follows Nahum. It is the oracle that Habakkuk the prophet saw.|Habakkuk 1:1|Habakkuk|after:Nahum
books|3|Which book comes immediately after Habakkuk?|Zephaniah|Haggai|Zechariah|Malachi|Zephaniah follows Habakkuk. The word of the Lord came to Zephaniah in the days of Josiah.|Zephaniah 1:1|Josiah|after:Habakkuk
books|2|Which book comes immediately after Zephaniah?|Haggai|Zechariah|Malachi|Ezra|Haggai follows Zephaniah. The word of the Lord came by Haggai the prophet.|Haggai 1:1|Haggai|after:Zephaniah
books|3|Which book comes immediately after Haggai?|Zechariah|Malachi|Ezra|Nehemiah|Zechariah follows Haggai. The word of the Lord came to Zechariah the prophet.|Zechariah 1:1|Zechariah/Zacharias|after:Haggai
books|2|Which book comes immediately after Zechariah?|Malachi|Haggai|Matthew|Ezra|Malachi follows Zechariah and is the last book of the Old Testament in this order.|Malachi 1:1|Malachi|after:Zechariah
characters|3|Melchizedek brought out two things for Abram. What were they?|Bread and wine|Manna and quail|A calf and oil|Gold and frankincense|Melchizedek king of Salem brought out bread and wine, and he blessed Abram.|Genesis 14:18|bread;wine
characters|3|Mephibosheth was disabled in which part of his body?|Both feet|One hand|His eyes|His ears|Mephibosheth was lame in both feet. David showed him kindness for Jonathan's sake.|2 Samuel 9:13|feet
characters|2|What did Hannah ask God for at the tabernacle?|A son|A crown|Rain|A vineyard|Hannah prayed and asked the Lord for a son, and she vowed to give him to the Lord.|1 Samuel 1:11|child/son/boy
characters|3|Why was Naaman angry when Elisha did not come out to him?|He expected the prophet to wave his hand and call on the Lord|He wanted a chariot|He had been told to go to Egypt|He wanted to see the ark|Naaman was angry and said he thought the prophet would come out, wave his hand, and heal the leprosy.|2 Kings 5:11|angry/wroth
characters|2|What was Cornelius doing when an angel appeared to him?|Praying|Sleeping on a ship|Building an altar to Baal|Reading Esther|Cornelius saw an angel of God coming to him about the ninth hour of the day.|Acts 10:3|angel
characters|3|Who worked with Aquila as a tentmaker and traveled with him?|Priscilla|Lydia|Phoebe|Dorcas|Paul found Aquila and his wife Priscilla, and they were tentmakers.|Acts 18:2-3|Priscilla/Prisca|
characters|2|Who sang hymns with Paul in the Philippian jail?|Silas|Timothy|Luke|Barnabas|About midnight Paul and Silas were praying and singing hymns to God.|Acts 16:25|Silas
characters|3|Who was an eloquent man, competent in the Scriptures, from Alexandria?|Apollos|Stephen|Philip|Demetrius|A Jew named Apollos, a native of Alexandria, came to Ephesus. He was an eloquent man, competent in the Scriptures.|Acts 18:24|Apollos
characters|2|What was the name of Timothy's mother?|Eunice|Lois|Priscilla|Lydia|Paul remembers the sincere faith that dwelt first in Timothy's grandmother Lois and in his mother Eunice.|2 Timothy 1:5|Eunice
characters|3|What was the name of Timothy's grandmother?|Lois|Eunice|Hannah|Ruth|Paul names Lois as Timothy's grandmother and Eunice as his mother.|2 Timothy 1:5|Lois
characters|2|Who does Paul call the beloved physician?|Luke|Mark|Silas|Tychicus|Paul says Luke, the beloved physician, and Demas greet the Colossians.|Colossians 4:14|physician
characters|3|Who does Paul say deserted him because he loved this present world?|Demas|Luke|Onesimus|Titus|Demas forsook Paul, having loved this present world, and departed to Thessalonica.|2 Timothy 4:10|Demas
characters|2|Who argued sharply with Paul about taking John Mark on the second journey?|Barnabas|Silas|Peter|James|Barnabas wanted to take John Mark, and the contention with Paul was so sharp that they parted.|Acts 15:37-39|Barnabas
characters|2|Who was chosen among the seven to serve, and later saw heaven opened?|Stephen|Philip|Nicolas|Prochorus|Stephen was chosen among the seven. Later he looked up and saw the heavens opened.|Acts 6:5; Acts 7:55-56|Stephen
characters|3|Who explained Isaiah to the Ethiopian official?|Philip|Peter|Apollos|Barnabas|Philip ran to the chariot and asked the Ethiopian if he understood what he was reading from Isaiah.|Acts 8:30|Philip
characters|2|Who laid hands on Saul in Damascus so he could see again?|Ananias|Peter|Barnabas|Philip|The Lord told Ananias to go to the street called Straight and ask for Saul of Tarsus.|Acts 9:10-17|Ananias
characters|3|Who lied about the price of a field and died, along with his wife Sapphira?|Ananias|Nicodemus|Joseph of Arimathea|Gamaliel|Ananias kept back part of the price, and Sapphira agreed. After Peter confronted them, each one fell down dead.|Acts 5:1-10|Sapphira
characters|2|Who was gathered with Annas the high priest when Peter and John were questioned?|Caiaphas|Gamaliel|Felix|Agrippa|Peter and John were set before Annas the high priest, and Caiaphas was with him.|Acts 4:6|Caiaphas
characters|3|Who was the Roman governor who trembled when Paul spoke about righteousness and judgment?|Felix|Festus|Pilate|Gallio|As Paul reasoned about righteousness, self-control, and the judgment to come, Felix was afraid.|Acts 24:25|Felix
characters|2|Who succeeded Felix and heard Paul's case?|Festus|Gallio|Agrippa|Claudius Lysias|Felix left Paul in prison, and Festus came into Felix's place.|Acts 24:27|Festus
characters|3|Which king answered Paul by asking if Paul was trying to make him a Christian?|Agrippa|Felix|Festus|Herod the Great|King Agrippa answered Paul with a question about being persuaded to become a Christian. He did not say that he had become one.|Acts 26:28|Agrippa
characters|2|Who quieted the Ephesus riot and warned the crowd about being charged with disorder?|The town clerk|Demetrius|Alexander|Gallio|The town clerk quieted the crowd and said they were in danger of being called to account for the uproar.|Acts 19:35|clerk
characters|3|Who was Paul's nephew who warned the tribune about a plot?|The son of Paul's sister|Timothy|Silas|Luke|The son of Paul's sister heard of the ambush and entered the barracks to tell Paul.|Acts 23:16|sister
""")

from bible_bank.hard_rest import MORE
from bible_bank.hard_upgrade import UPGRADE
ITEMS.extend(MORE)

def _order_question(item):
    text = item["question"].lower()
    return (
        "comes immediately" in text
        or "comes right after" in text
        or "comes right before" in text
        or "comes immediately before" in text
        or "book comes" in text
        or "letter comes" in text
    )

_needed = {}
for _item in UPGRADE:
    _needed[_item["topic"]] = _needed.get(_item["topic"], 0) + 1
_removed = {topic: 0 for topic in _needed}
_kept = []
_later = []
for _item in ITEMS:
    if _removed.get(_item["topic"], 0) < _needed.get(_item["topic"], 0) and _order_question(_item):
        _removed[_item["topic"]] = _removed.get(_item["topic"], 0) + 1
        continue
    _later.append(_item)
_later.sort(key=lambda item: item["difficulty"])
for _item in _later:
    if _removed.get(_item["topic"], 0) < _needed.get(_item["topic"], 0):
        _removed[_item["topic"]] = _removed.get(_item["topic"], 0) + 1
        continue
    _item["difficulty"] = 2
    _kept.append(_item)
for _item in UPGRADE:
    _item["difficulty"] = 3
_kept.extend(UPGRADE)
ITEMS = _kept
