const endings = {
  '?': {
    instruction: 'Finish the question.',
    reason: 'A question asks for an answer, so it ends with a question mark.',
    example: '“Can you swim?” asks for a yes or a no. Look at the curved mark at the end.',
  },
  '.': {
    instruction: 'Finish this calm statement.',
    reason: 'A calm statement tells us something and ends with a full stop.',
    example: '“The water is blue.” gives a fact. The little dot shows where to stop.',
  },
  '!': {
    instruction: 'Show a strong feeling or a shout.',
    reason: 'An exclamation mark helps us hear a strong feeling or an urgent shout.',
    example: 'Compare “Stop.” with “Stop!” The tall mark gives the second one a louder voice.',
  },
}

function ending(prompt, answer, hint, art) {
  const { instruction, reason, example } = endings[answer]
  return {
    type: 'choice', prompt: `${prompt} ___`, instruction, art,
    options: ['.', '?', '!'], answer, hint, example,
    labels: { '.': 'Full stop', '?': 'Question mark', '!': 'Exclamation mark' },
    success: `“${prompt}${answer}” ${reason}`,
    retry: `${hint} ${reason}`,
  }
}

function capital(prompt, word, why, art) {
  const lower = word.toLowerCase()
  const upper = word[0].toUpperCase() + word.slice(1)
  const letter = word === lower ? `a small ${word[0]}` : `a capital ${word[0]}`
  let example = 'In “I met Finn.” the name Finn needs a capital F, even in the middle of a sentence.'
  if (prompt.startsWith('___')) {
    example = '“Boats can float.” starts with a big B, even though “boats” usually has a small b.'
  } else if (word === lower) {
    example = 'In “I saw a fish.” the word “fish” names a kind of animal, not a special name like Finn.'
  }
  return {
    type: 'choice', prompt, art, instruction: 'Choose the missing word.',
    options: [lower, upper],
    labels: { [upper]: `${upper} with a capital ${upper[0]}`, [lower]: `${lower} with a small ${lower[0]}` },
    answer: word, example,
    hint: `Look at the first letter of “${lower}”. ${why}`,
    success: `“${prompt.replace('___', word)}” ${why} That’s why we use ${letter}.`,
    retry: `${why} Try the spelling with ${letter}.`,
  }
}

function writing(prompt, art, hint, example, goal, endingCheck) {
  return {
    type: 'writing', prompt, art, hint, example,
    instruction: 'Write a sentence of your own.',
    feedback: 'Read your sentence aloud. What would you like to keep or change?',
    checklist: ['Did I start with a capital letter?', goal, endingCheck],
  }
}

const question = 'Did I finish my question with a question mark?'
const statement = 'Does my sentence end with a full stop?'
const shout = 'Could an exclamation mark help the reader hear my voice?'

export const harbour = {
  title: 'Mystery Harbour',
  image: 'assets/wordwood.svg',
  mission: 'The Case of the Missing Punctuation',
  intro: 'The wind has blown the punctuation away! Find the missing marks or write your own part of the story.',
  activities: [
    {
      title: 'Punctuation Detective',
      art: 'detective',
      summary: 'Find the missing mark or capital letter.',
      preview: 'Which mark is missing? “Where is the lighthouse ___”',
      challenges: [
        ending('Where did the little boat go', '?', 'The captain wants to know where the boat went.', 'boat'),
        ending('A pink shell lies on the sand', '.', 'Read it quietly. It tells us where the shell is.', 'shell'),
        ending('Watch out for that wave', '!', 'Imagine shouting a warning across the water.', 'boat'),
        capital('___ stars are out tonight.', 'The', 'This is the first word in a new sentence.', 'star'),
        ending('Who left these footprints', '?', 'The detective needs someone to tell her a name.', 'detective'),
        ending('What a dazzling star', '!', 'Say it with wonder, not as a request for information.', 'star'),
        capital('I found a note from ___.', 'Navi', 'Navi is the name of a person.', 'writer'),
        ending('The ferry leaves at noon', '.', 'The timetable gives us a fact about the ferry.', 'boat'),
        ending('Can you hear the sea in this shell', '?', 'Could you reply with yes or no?', 'shell'),
        capital('We saw a ___ in the waves.', 'dolphin', 'Here “dolphin” tells us the kind of animal, not its name.', 'boat'),
        ending('Hooray, we found the map', '!', 'Cheer as if you have just found the missing map.', 'detective'),
        capital('___ is hiding in the boat?', 'Who', 'Even a question needs a capital at the start.', 'boat'),
        ending('The last page is blank', '.', 'The reader is simply describing a page.', 'book'),
        ending('How many points does a star have', '?', 'The answer would be a number.', 'star'),
        capital('Our ship is called ___.', 'Seaspray', 'Seaspray is the special name given to this ship.', 'boat'),
        ending('Yikes, a crab just pinched me', '!', 'Think about how surprised the speaker sounds.', 'shell'),
        ending('Navi writes a clue in his notebook', '.', 'This just tells us what Navi does.', 'writer'),
        ending('Is that a secret code', '?', 'Someone is waiting for you to confirm a guess.', 'detective'),
        capital('___ shell has tiny stripes.', 'My', 'The missing word begins the sentence.', 'shell'),
        ending('Quick, catch the flying pages', '!', 'The pages are blowing away. Call out urgently!', 'book'),
        ending('We sail home under the stars', '.', 'The narrator is calmly telling us how the journey ends.', 'star'),
        ending('Why is the anchor missing', '?', 'The sailor hopes to hear a reason.', 'boat'),
        capital('Navi found a ___ under the pier.', 'shell', 'Here “shell” is an ordinary word in the middle of a sentence.', 'shell'),
        ending('What a fantastic ending', '!', 'Read it with excitement about the end of the story.', 'book'),
      ],
    },
    {
      title: 'Bring the Story to Life',
      art: 'writer',
      summary: 'Write a sentence, then make it shine.',
      preview: 'A mermaid waves from the pier. What would you ask her?',
      challenges: [
        writing('A tiny boat arrives with no one aboard. Ask the harbour keeper about it.', 'boat',
          'Think about where the boat came from or who sent it.', '“Who tied that ribbon to the sail?” asks about one small detail.',
          'Have I asked about the mystery boat?', question),
        writing('A shell whispers a secret. Tell us what you hear.', 'shell',
          'Hold the shell to your ear. Imagine a quiet voice or a strange noise.', '“I hear a tiny bell under the sea.” The word “tiny” helps us hear it.',
          'Can the reader imagine the sound?', statement),
        writing('A star drops into your net. Shout out in surprise!', 'star',
          'What surprises you most about catching a star?', '“Wow, my net is glowing!” shows surprise with a word and a mark.',
          'Do my words show surprise?', shout),
        writing('The last page of the captain’s diary is missing. Ask the captain about it.', 'book',
          'Try starting with “When” to find out the last time the page was there.', '“When did you last open your diary?” asks about time.',
          'Could the captain answer my question?', question),
        writing('You spot a trail of wet footprints. Describe where they lead.', 'detective',
          'Start at the beach and choose a hiding place.', '“The muddy prints stop beside a green door.” Notice the exact place.',
          'Have I told the reader where the trail goes?', statement),
        writing('A wave is about to soak Navi’s notebook. Call out a warning!', 'writer',
          'Choose a quick action that could save the notebook.', '“Lift your book, Navi!” starts with something Navi can do.',
          'Would Navi know what to do?', shout),
        writing('A pearl is glowing inside a shell. Ask a scientist about it.', 'shell',
          'Try a “Why” or “How” question about the glow.', '“Why does it shine at night?” asks for a reason.',
          'Is it clear what I want to find out?', question),
        writing('Invent a name for your ship. Introduce it in a calm sentence.', 'boat',
          'Give your ship a special name with a capital letter.', '“My boat is called Bluebell.” Bluebell starts with a capital because it is a name.',
          'Does my ship’s name start with a capital?', statement),
        writing('You have cracked a secret code. Cheer for your team!', 'detective',
          'Imagine telling everyone the exciting news.', '“Hooray, the safe is open!” lets us hear the cheer.',
          'Can my team hear how happy I am?', shout),
        writing('A star offers you a wish. Ask what magic it can do.', 'star',
          'Think of a power you would like to have. Start with “Can”.', '“Can you help me breathe underwater?” invites a yes or no.',
          'Have I asked about a magical power?', question),
        writing('Write the first line of a story about a lost sailor.', 'book',
          'Tell us the sailor’s name and where the story begins.', '“Mira woke on an island.” We meet a character in a place.',
          'Can the reader picture my sailor or the setting?', statement),
        writing('A cheeky gull snatches your lunch. Tell it to stop!', 'boat',
          'Start with an action word for the gull.', '“Drop my sandwich!” is a short, sharp command.',
          'Does my command say what the gull should do?', shout),
        writing('You find a pencil that writes by itself. Ask it a question.', 'writer',
          'Imagine the pencil could write an answer. What are you curious about?', '“Who taught you to write?” could be answered with a name.',
          'Could the pencil give me an answer?', question),
        writing('Describe the shell you would keep as a souvenir.', 'shell',
          'Choose a colour, shape or texture you would remember.', '“It feels as smooth as glass.” A comparison helps us imagine touching it.',
          'Did I include one detail about my shell?', statement),
        writing('A sea dragon lights up the sky. Tell your friends how amazing it looks!', 'star',
          'Try beginning with “What a” and name something dazzling.', '“What a fiery tail!” shows excitement without asking a question.',
          'Can my friends tell what amazed me?', shout),
        writing('Leave a clue that tells Navi where the treasure is hidden.', 'detective',
          'Choose a landmark and a word like “under”, “behind” or “beside”.', '“The box is under the old bell.” The word “under” tells us where to look.',
          'Could Navi use my clue to find the treasure?', statement),
      ],
    },
  ],
}
