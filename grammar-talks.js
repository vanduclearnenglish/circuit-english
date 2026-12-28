window.APP_DATA.grammarTalks = {
  "present-simple": [
    talk("ps-routine", "Morning routine", "A classmate asks about your weekday morning.", [
      ["Mai", "What time do you usually get up?"],
      ["You", "I usually get up at 6 a.m.", true],
      ["Mai", "Do you drink coffee every morning?"],
      ["You", "Yes, I drink coffee before class.", true],
    ], "Mai asks: Do you walk to school?", ["Yes, I walks to school.", "Yes, I walk to school every day.", "Yes, I walking to school."], 1, "Use the base verb after I: I walk."),
    talk("ps-habit", "Weekend habits", "A friend asks what you do on Sundays.", [
      ["Nam", "What do you do on Sundays?"],
      ["You", "I visit my grandparents and cook lunch.", true],
      ["Nam", "Does your sister cook too?"],
      ["You", "No, she doesn't cook. She washes the dishes.", true],
    ], "Nam asks: Does she like cooking?", ["No, she don't like cooking.", "No, she doesn't likes cooking.", "No, she doesn't like cooking."], 2, "Negative present simple: doesn't + base verb."),
    talk("ps-schedule", "Class schedule", "You tell a partner when the English class starts.", [
      ["Lan", "When does the class start?"],
      ["You", "It starts at 8 a.m. on Monday.", true],
      ["Lan", "Does the teacher give homework every week?"],
      ["You", "Yes, she gives us a short quiz on Friday.", true],
    ], "Lan asks: Do you study English every day?", ["Yes, I study English every day.", "Yes, I studies English every day.", "Yes, I am study English every day."], 0, "I study is present simple for a habit."),
  ],
  "present-continuous": [
    talk("pc-now", "Right now", "Someone calls while you are studying.", [
      ["Hoa", "What are you doing now?"],
      ["You", "I am reviewing grammar for tomorrow's quiz.", true],
      ["Hoa", "Is your brother watching TV?"],
      ["You", "No, he is cooking dinner.", true],
    ], "Hoa asks: Are you listening to music?", ["No, I am not listening to music.", "No, I not listening to music.", "No, I don't listening to music."], 0, "Present continuous negative: am not + V-ing."),
    talk("pc-look", "At the park", "You describe what you see.", [
      ["Minh", "Look! What are the children doing?"],
      ["You", "They are playing football near the gate.", true],
      ["Minh", "Is that dog running after them?"],
      ["You", "Yes, it is running after the ball.", true],
    ], "Minh says: Listen! The baby ___.", ["cries now", "is crying", "cry"], 1, "Use present continuous for an action happening now."),
    talk("pc-plan", "Tonight's plan", "A friend asks about a plan that is already arranged.", [
      ["An", "Are you free tonight?"],
      ["You", "Sorry, I am meeting my teacher at 7.", true],
      ["An", "What are you doing after that?"],
      ["You", "I am having dinner with my parents.", true],
    ], "An asks: Are you coming to the cinema tomorrow?", ["No, I meet my cousin tomorrow.", "No, I am meeting my cousin tomorrow.", "No, I meets my cousin tomorrow."], 1, "Present continuous can describe a near-future plan."),
  ],
  "present-perfect": [
    talk("pp-experience", "Travel talk", "A friend asks about places you have visited.", [
      ["Vy", "Have you ever been to Da Nang?"],
      ["You", "Yes, I have been there twice.", true],
      ["Vy", "Have you tried the seafood there?"],
      ["You", "Yes, I have tried it. It was delicious.", true],
    ], "Vy asks: Have you ever seen snow?", ["No, I never saw snow.", "No, I have never seen snow.", "No, I am never seen snow."], 1, "Use present perfect for life experience: have never seen."),
    talk("pp-just", "Just finished", "Your manager asks if a task is done.", [
      ["Lead", "Have you finished the report?"],
      ["You", "Yes, I have just sent it to you.", true],
      ["Lead", "Has Lan checked the numbers?"],
      ["You", "Yes, she has already checked them.", true],
    ], "The lead asks: Have you called the client yet?", ["Yes, I called him yesterday already.", "Yes, I have already called him.", "Yes, I am already called him."], 1, "Already with a recent result uses present perfect."),
    talk("pp-since", "How long", "You talk about something that started in the past and is still true.", [
      ["Khoa", "How long have you lived here?"],
      ["You", "I have lived here since 2022.", true],
      ["Khoa", "Have you made many friends?"],
      ["You", "Yes, I have made friends at school and at work.", true],
    ], "Khoa asks: How long have you studied English?", ["I study English for three years.", "I have studied English for three years.", "I am studied English since three years."], 1, "For + a period uses present perfect when the action continues to now."),
  ],
  "present-perfect-continuous": [
    talk("ppc-howlong", "Still studying", "A friend finds you still working.", [
      ["Trang", "How long have you been studying?"],
      ["You", "I have been studying for two hours.", true],
      ["Trang", "Have you been waiting for me?"],
      ["You", "Yes, I have been waiting since 6 o'clock.", true],
    ], "Trang asks: Have you been working all morning?", ["Yes, I have been working since 8.", "Yes, I working all morning.", "Yes, I have work since 8."], 0, "Have been + V-ing shows an action that started earlier and continues."),
    talk("ppc-result", "Tired today", "You explain why you look tired.", [
      ["Phuc", "You look tired. What have you been doing?"],
      ["You", "I have been preparing for the exam.", true],
      ["Phuc", "Has it been raining?"],
      ["You", "Yes, it has been raining all afternoon.", true],
    ], "Phuc asks: Why are your hands dirty?", ["I have been fixing my bike.", "I fix my bike yesterday only.", "I am fix my bike."], 0, "The continuous perfect explains a recent ongoing activity."),
    talk("ppc-recent", "At the gym", "You talk about a repeated recent activity.", [
      ["Coach", "Have you been practicing every day?"],
      ["You", "Yes, I have been practicing for three weeks.", true],
      ["Coach", "How long have you been running?"],
      ["You", "I have been running since January.", true],
    ], "The coach asks: Have you been sleeping well?", ["No, I haven't been sleeping well this week.", "No, I don't been sleeping well.", "No, I haven't sleep well this week."], 0, "Negative form: haven't been + V-ing."),
  ],
  "past-simple": [
    talk("past-yesterday", "Yesterday", "A friend asks what you did yesterday.", [
      ["Bao", "What did you do yesterday?"],
      ["You", "I visited my aunt and helped her cook.", true],
      ["Bao", "Did you go out in the evening?"],
      ["You", "Yes, I watched a movie with my friends.", true],
    ], "Bao asks: Did you finish your homework?", ["Yes, I finished it after dinner.", "Yes, I finish it after dinner.", "Yes, I finishing it after dinner."], 0, "Past simple uses the past form: finished."),
    talk("past-trip", "Last weekend", "You tell someone about a short trip.", [
      ["Chi", "Where did you go last weekend?"],
      ["You", "I went to Hue with my family.", true],
      ["Chi", "Did you take many photos?"],
      ["You", "Yes, we took photos at the old city.", true],
    ], "Chi asks: Did you enjoy the trip?", ["Yes, I enjoyed it a lot.", "Yes, I enjoy it a lot.", "Yes, I enjoying it a lot."], 0, "Enjoy becomes enjoyed in the past simple."),
    talk("past-negative", "A missed call", "You explain why you did not answer.", [
      ["Dung", "I called you last night. Why didn't you answer?"],
      ["You", "I didn't hear the phone. I was in the shower.", true],
      ["Dung", "Did you see my message?"],
      ["You", "No, I didn't see it until this morning.", true],
    ], "Dung asks: Did you call me back?", ["No, I didn't call you back.", "No, I didn't called you back.", "No, I not called you back."], 0, "Past negative: didn't + base verb."),
  ],
  "past-continuous": [
    talk("pcont-while", "While I was studying", "You explain what was happening at 8 p.m.", [
      ["Giang", "What were you doing at 8 last night?"],
      ["You", "I was studying English when you called.", true],
      ["Giang", "Was your sister sleeping?"],
      ["You", "No, she was watching a video.", true],
    ], "Giang asks: Were you cooking dinner then?", ["No, I wasn't cooking. I was studying.", "No, I didn't cooking.", "No, I not was cooking."], 0, "Past continuous: was/were + V-ing."),
    talk("pcont-when", "An interruption", "You describe an action in progress when something happened.", [
      ["Ha", "Why didn't you answer the door?"],
      ["You", "I was washing my hair when you knocked.", true],
      ["Ha", "Was it raining then?"],
      ["You", "Yes, it was raining hard.", true],
    ], "Ha asks: What were you doing when the lights went out?", ["I was reading a book.", "I read a book now.", "I am reading a book last night."], 0, "Use past continuous for the longer action."),
    talk("pcont-two", "Two actions", "You describe two actions happening at the same time.", [
      ["Khanh", "What were you and Nam doing at lunch?"],
      ["You", "I was eating, and Nam was talking on the phone.", true],
      ["Khanh", "Were the others waiting outside?"],
      ["You", "Yes, they were waiting near the gate.", true],
    ], "Khanh asks: Was Nam working then?", ["No, he wasn't working. He was talking.", "No, he didn't working.", "No, he not talking."], 0, "He wasn't + V-ing is the past continuous negative."),
  ],
  "past-perfect": [
    talk("ppf-before", "Before the meeting", "You explain what had already happened.", [
      ["Linh", "Did you read the notes before the meeting?"],
      ["You", "Yes, I had read them before the meeting started.", true],
      ["Linh", "Had Mai sent the file?"],
      ["You", "Yes, she had sent it the night before.", true],
    ], "Linh asks: Had you finished lunch when I arrived?", ["Yes, I had finished lunch.", "Yes, I have finished lunch yesterday before.", "Yes, I finished had lunch."], 0, "Past perfect shows the earlier past action."),
    talk("ppf-late", "The train", "You explain why you missed something.", [
      ["Quan", "Why did you miss the train?"],
      ["You", "The train had left before I reached the station.", true],
      ["Quan", "Had you bought a ticket?"],
      ["You", "Yes, I had bought it online.", true],
    ], "Quan asks: Had the shop closed?", ["Yes, it had closed before I got there.", "Yes, it has closed yesterday before.", "Yes, it closed had."], 0, "Had + past participle marks the earlier action."),
    talk("ppf-story", "A surprise", "You tell a short story with two past events.", [
      ["My", "What happened at the party?"],
      ["You", "When I arrived, they had already started.", true],
      ["My", "Had you met the host before?"],
      ["You", "No, I had never met her before that night.", true],
    ], "My asks: Had you eaten before the party?", ["Yes, I had eaten at home.", "Yes, I have eaten before the party yesterday.", "Yes, I ate had."], 0, "Use past perfect for the action completed before another past moment."),
  ],
  "past-perfect-continuous": [
    talk("ppfc-duration", "Before the break", "You say how long something had been happening.", [
      ["Nhi", "You looked tired yesterday. Why?"],
      ["You", "I had been working for six hours before the break.", true],
      ["Nhi", "Had you been waiting long?"],
      ["You", "Yes, I had been waiting for forty minutes.", true],
    ], "Nhi asks: Had it been raining before you left?", ["Yes, it had been raining all morning.", "Yes, it was been raining.", "Yes, it had rain all morning."], 0, "Had been + V-ing shows duration before a past point."),
    talk("ppfc-cause", "Wet shoes", "You explain a past result.", [
      ["Son", "Why were your shoes wet?"],
      ["You", "I had been walking in the rain.", true],
      ["Son", "Had you been running too?"],
      ["You", "Yes, I had been running to catch the bus.", true],
    ], "Son asks: Why was she out of breath?", ["She had been climbing the stairs.", "She climbing the stairs.", "She had climb the stairs."], 0, "The continuous perfect explains the earlier activity."),
    talk("ppfc-before", "Before the call", "You describe an activity that stopped when something happened.", [
      ["Tam", "What had you been doing before I called?"],
      ["You", "I had been cooking dinner.", true],
      ["Tam", "Had the children been playing outside?"],
      ["You", "Yes, they had been playing for an hour.", true],
    ], "Tam asks: How long had you been studying?", ["I had been studying for two hours.", "I was study for two hours.", "I had study two hours."], 0, "Use had been + V-ing for duration before another past event."),
  ],
  "future-simple": [
    talk("fs-plan", "Tomorrow", "A friend asks what you will do tomorrow.", [
      ["Uyen", "What will you do tomorrow?"],
      ["You", "I will review grammar and call my parents.", true],
      ["Uyen", "Will you come to the study group?"],
      ["You", "Yes, I will come after dinner.", true],
    ], "Uyen asks: Will it rain tomorrow?", ["I think it will rain in the afternoon.", "I think it rains will.", "I think it will raining."], 0, "Will + base verb."),
    talk("fs-offer", "An offer", "You offer to help.", [
      ["Van", "This bag is heavy."],
      ["You", "I will carry it for you.", true],
      ["Van", "Will you wait for me downstairs?"],
      ["You", "Yes, I will wait near the door.", true],
    ], "Van says: I can't open this file.", ["I will help you.", "I help will you.", "I will helping you."], 0, "Use will to offer help."),
    talk("fs-promise", "A promise", "You promise to finish something.", [
      ["Teacher", "Will you send the homework tonight?"],
      ["You", "Yes, I will send it before 9 p.m.", true],
      ["Teacher", "Will your partner join the call?"],
      ["You", "Yes, she will join at 8.", true],
    ], "The teacher asks: Will you be on time?", ["Yes, I will be on time.", "Yes, I will am on time.", "Yes, I be will on time."], 0, "Will be is future simple with be."),
  ],
  "future-continuous": [
    talk("fc-time", "This time tomorrow", "You say what you will be doing at a future time.", [
      ["Yen", "What will you be doing at 8 tomorrow?"],
      ["You", "I will be sitting in the English class.", true],
      ["Yen", "Will your brother be working then?"],
      ["You", "Yes, he will be working at the cafe.", true],
    ], "Yen asks: Will you be sleeping at midnight?", ["No, I will be studying.", "No, I will sleeping.", "No, I am will study."], 0, "Future continuous: will be + V-ing."),
    talk("fc-visit", "During the visit", "You describe an action in progress during a future visit.", [
      ["Host", "When you arrive, what will we be doing?"],
      ["You", "We will be preparing lunch.", true],
      ["Host", "Will the children be playing outside?"],
      ["You", "Yes, they will be playing in the yard.", true],
    ], "The host asks: Will you be using the kitchen at 6?", ["Yes, I will be cooking then.", "Yes, I will cook be then.", "Yes, I cooking will."], 0, "Will be cooking means the action will be in progress."),
    talk("fc-call", "A future call", "You warn a friend that you will be busy.", [
      ["Friend", "Can I call you at 3?"],
      ["You", "At 3 I will be taking a test.", true],
      ["Friend", "Will you be free at 5?"],
      ["You", "Yes, I will not be working then.", true],
    ], "Your friend asks: Will you be driving at noon?", ["Yes, I will be driving to Hue.", "Yes, I will driving.", "Yes, I be driving will."], 0, "Will be driving is future continuous."),
  ],
  "future-perfect": [
    talk("fp-by", "By Friday", "You say what will be finished before a future time.", [
      ["Lead", "Will you have finished the slides by Friday?"],
      ["You", "Yes, I will have finished them by Thursday night.", true],
      ["Lead", "Will Lan have sent the budget?"],
      ["You", "Yes, she will have sent it by noon.", true],
    ], "The lead asks: Will you have read the notes before the meeting?", ["Yes, I will have read them.", "Yes, I will have readed them.", "Yes, I will reading them already."], 0, "Future perfect: will have + past participle."),
    talk("fp-trip", "Before the trip", "You talk about preparation that will be complete.", [
      ["Dad", "Will you have packed before Saturday?"],
      ["You", "Yes, I will have packed by Friday evening.", true],
      ["Dad", "Will we have booked the tickets?"],
      ["You", "Yes, we will have booked them by tomorrow.", true],
    ], "Dad asks: Will you have finished homework by Sunday?", ["Yes, I will have finished it.", "Yes, I will finished it.", "Yes, I have will finish it."], 0, "Will have finished shows completion before a future point."),
    talk("fp-course", "End of the course", "You talk about progress by the end of the month.", [
      ["Tutor", "How many lessons will you have completed by June?"],
      ["You", "I will have completed twenty lessons.", true],
      ["Tutor", "Will you have learned the irregular verbs?"],
      ["You", "Yes, I will have learned the main ones.", true],
    ], "The tutor asks: Will you have taken the test by then?", ["Yes, I will have taken it.", "Yes, I will have took it.", "Yes, I will taking it by then."], 0, "Taken is the past participle of take."),
  ],
  "future-perfect-continuous": [
    talk("fpc-duration", "By next year", "You say how long an action will have continued.", [
      ["Friend", "How long will you have been studying here by June?"],
      ["You", "I will have been studying here for two years.", true],
      ["Friend", "Will you have been living in this city for long?"],
      ["You", "Yes, I will have been living here for five years.", true],
    ], "Your friend asks: By December, how long will you have been learning English?", ["I will have been learning English for four years.", "I will learning English for four years.", "I will have learn English four years."], 0, "Will have been + V-ing shows duration up to a future time."),
    talk("fpc-work", "A long project", "You describe ongoing work up to a future date.", [
      ["Lead", "By Friday, how long will you have been working on this?"],
      ["You", "I will have been working on it for ten days.", true],
      ["Lead", "Will the team have been testing it all week?"],
      ["You", "Yes, they will have been testing it since Monday.", true],
    ], "The lead asks: Will you have been waiting long by 5?", ["No, I will have been waiting for only ten minutes.", "No, I will waiting ten minutes.", "No, I have will been wait."], 0, "Use will have been waiting for duration."),
    talk("fpc-habit", "A long habit", "You talk about a habit that will continue until a future point.", [
      ["Coach", "By next month, how long will you have been training?"],
      ["You", "I will have been training for six months.", true],
      ["Coach", "Will you have been running every morning?"],
      ["You", "Yes, I will have been running before class.", true],
    ], "The coach asks: Will you have been practicing daily by the race?", ["Yes, I will have been practicing every day.", "Yes, I will practicing every day.", "Yes, I have will practice daily."], 0, "Will have been practicing is future perfect continuous."),
  ],
  "be-have-do": [
    talk("bhd-be", "Introductions", "You introduce yourself with be.", [
      ["New friend", "Are you a student?"],
      ["You", "Yes, I am a student. I am in class 12.", true],
      ["New friend", "Is your sister a nurse?"],
      ["You", "No, she isn't a nurse. She is a teacher.", true],
    ], "The friend asks: Are you tired?", ["Yes, I am a little tired.", "Yes, I is tired.", "Yes, I be tired."], 0, "Use am with I."),
    talk("bhd-have", "What you have", "You talk about things you have.", [
      ["Shop", "Do you have a student card?"],
      ["You", "Yes, I have my student card here.", true],
      ["Shop", "Does your friend have cash?"],
      ["You", "No, he doesn't have cash. He has a card.", true],
    ], "The shop asks: Do you have a pen?", ["Yes, I have a pen.", "Yes, I has a pen.", "Yes, I am have a pen."], 0, "I have, he has."),
    talk("bhd-do", "Daily actions", "You answer with do and does.", [
      ["Tutor", "Do you do your homework at night?"],
      ["You", "Yes, I do my homework after dinner.", true],
      ["Tutor", "Does Nam do the exercises too?"],
      ["You", "Yes, he does them every evening.", true],
    ], "The tutor asks: Do you understand the question?", ["Yes, I do.", "Yes, I does.", "Yes, I am do."], 0, "Short answer: Yes, I do."),
  ],
  "parts-of-speech": [
    talk("pos-noun", "Name the thing", "You talk about people, places, and things.", [
      ["Teacher", "What noun can you use for this place?"],
      ["You", "School is a noun. It is a place.", true],
      ["Teacher", "Is quickly a noun?"],
      ["You", "No, quickly is an adverb. It describes a verb.", true],
    ], "The teacher asks: Is happiness a noun?", ["Yes, happiness is a noun.", "Yes, happiness is a verb.", "Yes, happiness is an adverb."], 0, "Happiness names a thing or idea, so it is a noun."),
    talk("pos-verb", "What people do", "You identify the action word.", [
      ["Partner", "In “She reads every night,” what is the verb?"],
      ["You", "Reads is the verb. It shows the action.", true],
      ["Partner", "Is beautiful a verb?"],
      ["You", "No, beautiful is an adjective. It describes a noun.", true],
    ], "Your partner asks: What is the verb in “They walk home”?", ["Walk is the verb.", "Home is the verb.", "They is the verb."], 0, "The verb shows the action."),
    talk("pos-adj", "Describe it", "You use adjectives and adverbs in conversation.", [
      ["Friend", "How was the lesson?"],
      ["You", "It was useful. Useful is an adjective.", true],
      ["Friend", "Did the teacher speak clearly?"],
      ["You", "Yes, she spoke clearly. Clearly is an adverb.", true],
    ], "Your friend asks: Which word is an adjective?", ["Careful is an adjective.", "Carefully is an adjective.", "Care is an adjective."], 0, "An adjective describes a noun."),
  ],
  "plurals": [
    talk("pl-regular", "More than one", "You talk about more than one thing.", [
      ["Clerk", "How many books do you need?"],
      ["You", "I need three books and two notebooks.", true],
      ["Clerk", "Do you want these boxes too?"],
      ["You", "Yes, I want those boxes.", true],
    ], "The clerk asks: Is “childs” correct?", ["No, the plural is children.", "No, the plural is childs.", "No, the plural is childes."], 0, "Child becomes children."),
    talk("pl-es", "Words ending in ch", "You practice plurals that add -es.", [
      ["Teacher", "What is the plural of watch?"],
      ["You", "The plural is watches.", true],
      ["Teacher", "And the plural of class?"],
      ["You", "The plural is classes.", true],
    ], "The teacher asks: What is the plural of dish?", ["Dishes.", "Dishs.", "Dishies."], 0, "Words ending in sh add -es."),
    talk("pl-talk", "At the market", "You buy several items.", [
      ["Seller", "Do you want tomatoes or potatoes?"],
      ["You", "I want two tomatoes and three potatoes.", true],
      ["Seller", "How many mangoes?"],
      ["You", "I want four mangoes, please.", true],
    ], "The seller asks: One berry or two?", ["Two berries, please.", "Two berrys, please.", "Two berry, please."], 0, "Consonant + y becomes ies: berries."),
  ],
  "articles": [
    talk("art-a", "A or an", "You choose a or an.", [
      ["Friend", "I need a pen. Do you have one?"],
      ["You", "Yes, I have a blue pen and an eraser.", true],
      ["Friend", "Is it an easy exercise?"],
      ["You", "Yes, it is an easy exercise.", true],
    ], "Your friend asks: Do you want a apple or an apple?", ["An apple, please.", "A apple, please.", "The apple a, please."], 0, "Use an before a vowel sound."),
    talk("art-the", "The specific one", "You talk about something both people know.", [
      ["Host", "Please close the door."],
      ["You", "Okay, I will close the door.", true],
      ["Host", "The book on the table is yours."],
      ["You", "Thank you. I left the book there.", true],
    ], "The host says: Can you pass me ___ salt?", ["the salt", "a salt", "an salt"], 0, "Use the when both people know which one."),
    talk("art-zero", "No article", "You talk about things in general.", [
      ["Teacher", "Do you like music?"],
      ["You", "Yes, I like music, but I don't like loud music.", true],
      ["Teacher", "Is rice popular in Vietnam?"],
      ["You", "Yes, rice is a common food here.", true],
    ], "The teacher asks: Which sentence is correct?", ["I like tea.", "I like a tea always.", "I like the tea in general."], 0, "No article is used for things in general."),
  ],
  "pronouns": [
    talk("pro-subject", "Who does it", "You replace names with pronouns.", [
      ["Lan", "Where is Nam?"],
      ["You", "He is in the library. He is studying.", true],
      ["Lan", "Are Mai and Hoa coming?"],
      ["You", "Yes, they are coming after class.", true],
    ], "Lan asks: Is this bag yours?", ["Yes, it is mine.", "Yes, it is my.", "Yes, it is me."], 0, "Mine is a possessive pronoun."),
    talk("pro-object", "Who receives it", "You use object pronouns.", [
      ["Teacher", "Did you see Linh?"],
      ["You", "Yes, I saw her this morning.", true],
      ["Teacher", "Can you help Nam and me?"],
      ["You", "Yes, I can help you.", true],
    ], "The teacher asks: Did you call him?", ["Yes, I called him.", "Yes, I called he.", "Yes, I called his."], 0, "Him is the object pronoun."),
    talk("pro-possessive", "Whose is it", "You talk about possession.", [
      ["Friend", "Is this your notebook?"],
      ["You", "No, it is her notebook. Mine is at home.", true],
      ["Friend", "Are these their seats?"],
      ["You", "Yes, those seats are theirs.", true],
    ], "Your friend asks: Whose phone is this?", ["It is his.", "It is he.", "It is him phone is."], 0, "His can stand alone as a possessive pronoun."),
  ],
  "prepositions": [
    talk("prep-time", "At, on, in", "You talk about time.", [
      ["Friend", "When is the meeting?"],
      ["You", "It is at 9 a.m. on Monday.", true],
      ["Friend", "Do you study in the evening?"],
      ["You", "Yes, I study in the evening.", true],
    ], "Your friend asks: Is your birthday in May?", ["Yes, it is on May 12.", "Yes, it is in May 12.", "Yes, it is at May."], 0, "Use on with a date."),
    talk("prep-place", "Places", "You say where things are.", [
      ["Guest", "Where is the station?"],
      ["You", "It is next to the bank, across from the park.", true],
      ["Guest", "Is the cafe near here?"],
      ["You", "Yes, it is on the corner.", true],
    ], "The guest asks: Is the book on the table?", ["Yes, it is on the table.", "Yes, it is in the table.", "Yes, it is at the table on."], 0, "On is used for a surface."),
    talk("prep-move", "Movement", "You give simple directions.", [
      ["Visitor", "How do I get to the office?"],
      ["You", "Go straight, then turn left into the building.", true],
      ["Visitor", "Should I wait at the gate?"],
      ["You", "Yes, wait at the gate for five minutes.", true],
    ], "The visitor asks: Do I walk through the lobby?", ["Yes, walk through the lobby.", "Yes, walk at through lobby.", "Yes, walk on through the lobby in."], 0, "Through is used for moving from one side to the other."),
  ],
  "modals": [
    talk("mod-can", "Ability and permission", "You use can.", [
      ["Teacher", "Can you swim?"],
      ["You", "Yes, I can swim, but I can't dive.", true],
      ["Teacher", "Can I borrow your dictionary?"],
      ["You", "Yes, you can borrow it.", true],
    ], "The teacher asks: Can she speak English?", ["Yes, she can speak English.", "Yes, she can speaks English.", "Yes, she cans speak English."], 0, "After can, use the base verb."),
    talk("mod-must", "Rules", "You talk about rules.", [
      ["Guard", "Must I show my ID?"],
      ["You", "Yes, you must show your ID at the gate.", true],
      ["Guard", "Can we park here?"],
      ["You", "No, you mustn't park here.", true],
    ], "The guard asks: Must students wear a badge?", ["Yes, they must wear a badge.", "Yes, they must to wear a badge.", "Yes, they musts wear a badge."], 0, "Must + base verb."),
    talk("mod-should", "Advice", "You give advice.", [
      ["Friend", "I have a headache."],
      ["You", "You should rest and drink some water.", true],
      ["Friend", "Should I call a doctor?"],
      ["You", "Yes, you should call if it gets worse.", true],
    ], "Your friend asks: Should I study tonight?", ["Yes, you should review the lesson.", "Yes, you should to review.", "Yes, you should reviewing."], 0, "Should + base verb."),
  ],
  "gerund-infinitive": [
    talk("gi-enjoy", "Likes", "You talk about activities you enjoy.", [
      ["Friend", "Do you enjoy reading?"],
      ["You", "Yes, I enjoy reading short stories.", true],
      ["Friend", "Does Nam like to cook?"],
      ["You", "Yes, he likes cooking on Sundays.", true],
    ], "Your friend asks: Do you enjoy to swim?", ["No, I enjoy swimming.", "No, I enjoy to swimming.", "No, I enjoy swim."], 0, "Enjoy is followed by V-ing."),
    talk("gi-want", "Plans", "You talk about what you want to do.", [
      ["Parent", "What do you want to study?"],
      ["You", "I want to study English this summer.", true],
      ["Parent", "Do you hope to travel?"],
      ["You", "Yes, I hope to visit Da Lat.", true],
    ], "Your parent asks: Do you want go now?", ["No, I want to go later.", "No, I want going later.", "No, I want go later."], 0, "Want is followed by to + verb."),
    talk("gi-stop", "Stop and remember", "You notice a meaning change.", [
      ["Tutor", "Why did you stop smoking?"],
      ["You", "I stopped smoking last year.", true],
      ["Tutor", "Did you stop to buy water?"],
      ["You", "Yes, I stopped to buy water on the way.", true],
    ], "The tutor asks: Which sentence means you ended the habit?", ["I stopped smoking.", "I stopped to smoke.", "I stop for smoke."], 0, "Stop + V-ing means end that activity."),
  ],
  "quantifiers": [
    talk("q-some", "Some and any", "You offer and ask for things.", [
      ["Host", "Would you like some tea?"],
      ["You", "Yes, please. I would like some tea.", true],
      ["Host", "Do you need any sugar?"],
      ["You", "No, I don't need any sugar.", true],
    ], "The host asks: Do you have any questions?", ["Yes, I have some questions.", "Yes, I have any questions.", "Yes, I have much questions."], 0, "Use some in an affirmative sentence."),
    talk("q-much", "Much and many", "You talk about amounts.", [
      ["Shop", "How many apples do you want?"],
      ["You", "I want six apples, please.", true],
      ["Shop", "How much rice do you need?"],
      ["You", "I need two kilos of rice.", true],
    ], "The shop asks: How much water?", ["Not much, thank you.", "Not many water.", "Not much waters."], 0, "Much is used with uncountable nouns."),
    talk("q-few", "A few and a little", "You say there is a small amount.", [
      ["Friend", "Do you have many friends here?"],
      ["You", "I have a few friends in this class.", true],
      ["Friend", "Is there any milk left?"],
      ["You", "There is a little milk in the fridge.", true],
    ], "Your friend asks: Do you have many books?", ["I have a few books.", "I have a little books.", "I have much books."], 0, "A few is used with countable nouns."),
  ],
  "numbers": [
    talk("num-cardinal", "Counting", "You use cardinal numbers.", [
      ["Clerk", "How many tickets do you need?"],
      ["You", "I need two tickets, please.", true],
      ["Clerk", "What is your phone number?"],
      ["You", "It is 0901 234 567.", true],
    ], "The clerk asks: How many people are coming?", ["Twelve people are coming.", "Twelfth people are coming.", "Twelve person are coming."], 0, "Use a cardinal number to count."),
    talk("num-ordinal", "Order", "You use ordinal numbers.", [
      ["Guide", "Which floor is the office on?"],
      ["You", "It is on the third floor.", true],
      ["Guide", "Is this your first visit?"],
      ["You", "No, this is my second visit.", true],
    ], "The guide asks: Who finished first?", ["Lan finished first.", "Lan finished one.", "Lan finished the one."], 0, "First is an ordinal number."),
    talk("num-date", "Dates", "You say a date.", [
      ["Friend", "When is the test?"],
      ["You", "It is on the fifth of May.", true],
      ["Friend", "Is today the twenty-first?"],
      ["You", "No, today is the twenty-second.", true],
    ], "Your friend asks: Is the meeting on the third?", ["Yes, it is on the third of June.", "Yes, it is on the three of June.", "Yes, it is on third June the."], 0, "Dates use ordinal numbers."),
  ],
  "passive": [
    talk("pass-present", "It is made", "You describe how something is done.", [
      ["Visitor", "Where is this rice grown?"],
      ["You", "It is grown in the Mekong Delta.", true],
      ["Visitor", "Is English spoken here?"],
      ["You", "Yes, English is spoken in this class.", true],
    ], "The visitor asks: Is the room cleaned every day?", ["Yes, it is cleaned every morning.", "Yes, it cleans every morning by itself.", "Yes, it is clean every morning by."], 0, "Present passive: is/are + past participle."),
    talk("pass-past", "It was built", "You talk about a past action when the doer is not the focus.", [
      ["Guide", "When was this bridge built?"],
      ["You", "It was built in 2018.", true],
      ["Guide", "Were these photos taken here?"],
      ["You", "Yes, they were taken last summer.", true],
    ], "The guide asks: Was the letter sent yesterday?", ["Yes, it was sent yesterday.", "Yes, it sent was yesterday.", "Yes, it was send yesterday."], 0, "Past passive: was/were + past participle."),
    talk("pass-modal", "It must be done", "You talk about a required action.", [
      ["Lead", "Must the form be signed?"],
      ["You", "Yes, it must be signed today.", true],
      ["Lead", "Can the file be shared?"],
      ["You", "Yes, it can be shared with the team.", true],
    ], "The lead asks: Should the door be locked?", ["Yes, it should be locked at night.", "Yes, it should lock be.", "Yes, it should been locked."], 0, "Modal passive: modal + be + past participle."),
  ],
  "conditionals": [
    talk("cond-zero", "General truth", "You talk about a result that is always true.", [
      ["Teacher", "What happens if you heat ice?"],
      ["You", "If you heat ice, it melts.", true],
      ["Teacher", "What do plants need?"],
      ["You", "If plants don't get water, they die.", true],
    ], "The teacher asks: What happens if water reaches 100°C?", ["If water reaches 100°C, it boils.", "If water reach 100°C, it boil.", "If water will reach 100°C, it boils."], 0, "Zero conditional: if + present, present."),
    talk("cond-first", "A real future", "You talk about a possible future result.", [
      ["Friend", "What will you do if it rains?"],
      ["You", "If it rains, I will stay at home.", true],
      ["Friend", "Will you call me if you are late?"],
      ["You", "Yes, if I am late, I will call you.", true],
    ], "Your friend asks: What will you do if you finish early?", ["If I finish early, I will help you.", "If I will finish early, I help you.", "If I finish early, I help will you."], 0, "First conditional: if + present, will + verb."),
    talk("cond-second", "An unreal idea", "You imagine a different situation.", [
      ["Friend", "What would you do if you had more time?"],
      ["You", "If I had more time, I would learn Japanese.", true],
      ["Friend", "If you were the teacher, would you give homework?"],
      ["You", "If I were the teacher, I would give short homework.", true],
    ], "Your friend asks: If you won a trip, where would you go?", ["If I won a trip, I would go to Japan.", "If I win a trip, I would went Japan.", "If I would win, I go Japan."], 0, "Second conditional: if + past, would + verb."),
  ],
  "questions": [
    talk("ques-yesno", "Yes or no", "You ask and answer yes/no questions.", [
      ["You", "Do you like English songs?", true],
      ["Mai", "Yes, I do."],
      ["You", "Does your brother play guitar?", true],
      ["Mai", "No, he doesn't."],
    ], "Mai asks: Are you ready?", ["Yes, I am.", "Yes, I do.", "Yes, I are."], 0, "Answer be questions with am/is/are."),
    talk("ques-wh", "Wh- questions", "You ask for information.", [
      ["You", "Where do you live?", true],
      ["Nam", "I live near the market."],
      ["You", "What time does the bus leave?", true],
      ["Nam", "It leaves at 7:30."],
    ], "Nam asks: Why are you late?", ["I missed the bus.", "Because I late.", "I am late why the bus."], 0, "Answer a why question with a reason."),
    talk("ques-indirect", "Polite questions", "You ask politely.", [
      ["You", "Could you tell me where the office is?", true],
      ["Staff", "It is on the second floor."],
      ["You", "Do you know what time it closes?", true],
      ["Staff", "It closes at 5 p.m."],
    ], "You need the time. Which question is polite and correct?", ["Could you tell me what time it is?", "Could you tell me what time is it?", "Could you tell me what time is?"], 0, "Indirect questions use statement order."),
  ],
  "reported-speech": [
    talk("rep-said", "She said", "You report what someone said.", [
      ["Lan", "Mai said, “I am tired.” What did she say?"],
      ["You", "She said that she was tired.", true],
      ["Lan", "Nam said, “I will call you.”"],
      ["You", "He said that he would call me.", true],
    ], "Lan asks you to report: “I like tea.”", ["She said that she liked tea.", "She said that she likes tea yesterday.", "She said that I like tea."], 0, "Present simple often shifts to past simple."),
    talk("rep-asked", "He asked", "You report a question.", [
      ["Teacher", "Hoa asked, “Are you ready?”"],
      ["You", "She asked if I was ready.", true],
      ["Teacher", "Nam asked, “Where do you live?”"],
      ["You", "He asked where I lived.", true],
    ], "The teacher asks you to report: “Did you finish?”", ["He asked if I had finished.", "He asked did I finish.", "He asked if did I finished."], 0, "Reported yes/no questions use if and statement order."),
    talk("rep-told", "She told me", "You report a command.", [
      ["Mom", "I said, “Open the window.” What did I tell you?"],
      ["You", "You told me to open the window.", true],
      ["Mom", "I said, “Don't be late.”"],
      ["You", "You told me not to be late.", true],
    ], "Mom asks you to report: “Please sit down.”", ["She asked me to sit down.", "She asked me sit down.", "She asked me sitting down."], 0, "Reported commands: asked/told + object + to verb."),
  ],
};

function talk(id, title, situation, lines, prompt, choices, answer, explain) {
  return {
    id,
    title,
    situation,
    lines: lines.map(([who, en, me]) => ({ who, en, me: Boolean(me) })),
    prompt,
    choices,
    answer,
    explain,
  };
}
