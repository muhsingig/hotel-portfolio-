/* ============================================================================
   THE WORDS AND NUMBERS

   This is the only file you need to edit. Change the text between the quote
   marks, save, and the whole site follows.

   A few things worth knowing:
   - `sample: true` puts a small "Sample" tag on an item. Change it to `false`
     once the item is real.
   - `confidential: true` hides the client name and shows results as ranges.
   - Write big numbers without commas: 3080000. The site adds the commas.
   - Never type a rate. Give the two figures and the site does the division.
   - If you do not know a number, delete that whole { ... } block. Do not guess.
   - An apostrophe inside 'single quotes' ends the text, so use "double quotes"
     around sentences that contain one.
   ========================================================================= */

import type { Site } from './types.ts';

export const site: Site = {
  /* The address the site will live at, without a slash at the end. */
  url: 'https://example.com',

  /* ---------------------------------------------------------------- YOU -- */
  person: {
    name: 'Alex Rowe',
    title: 'Influencer Marketing Specialist',
    pitch: 'I find the people your people already listen to.',
    email: 'hello@example.com',
    whatsapp: '', // e.g. '919800000000'. Empty means hidden.
    city: 'Mumbai',
    linkedin: '#',
    instagram: '#',
    lookingFor: 'both', // 'full-time', 'freelance' or 'both'
    summary:
      'I choose the creators, shape the idea with them, run the campaign and report what it did, including the parts that did not work.',
  },

  /* -------------------------------------------------------- THE STREET -- */
  street: {
    statement: "Influence isn't a billboard. It's the person next door whose taste you trust.",
    aside: '12 million followers. Nobody asked her for a restaurant.',
    boards: {
      billboard: 'LOOK AT ME', plaque: 'NEXT DOOR', shop: 'Good Evening Stores', cafe: 'Two Spoons Cafe',
      chemist: 'Evergreen Chemist', mess: 'Student Mess', meals: 'Full Meals, No Speeches', tailors: 'Pinto & Daughters, Tailors', copies: 'Xerox. Lamination.',
      rooms: 'Rooms With Rain', fish: 'Fish Today', film: 'THE NINTH TENANT', tonight: 'TONIGHT 9 PM', tickets: 'Tickets', tea: 'Tea & Bun', books: 'Second-Hand Books',
    },
  },

  /* ----------------------------------------------------- THE CAMPAIGNS -- */
  privateSpend: 'Kept private, like the exact figures',
  campaigns: [
    {
      sample: true,
      confidential: false,
      slug: 'four-oclock-face',
      brand: 'Saanjh Skin',
      brandWhenPrivate: 'A skincare brand',
      sign: 'Saanjh',
      name: "The Four O'Clock Face",
      field: 'Beauty',
      year: 2025,
      period: '3 March to 13 April 2025, six weeks',
      city: 'Mumbai, Hyderabad and Bengaluru',
      role: 'Campaign lead: strategy, casting, briefs, reporting',
      line: 'Everyone looks good in sunscreen at 8 am. We came back at four.',
      headline: { figure: '1,790', words: 'sunscreens sold on creator codes in six weeks' },
      building: 'A coral stucco apartment house with arched balconies',
      buildingAlt:
        'A miniature coral apartment house with arched balconies, pistachio shutters and a hand-painted sign on the roof that reads Saanjh.',
      spend: { amount: 1150000, on: 'creators and ads' },
      creatorsTotal: 11,
      weeks: [
        { label: 'Week 1', what: 'Ira posts first. Her 4 pm face has survived a Virar local.', posts: ['ira-fonseca'], lit: 12 },
        { label: 'Week 2', what: 'Tanvi films the same test in Hyderabad, in 38 degrees.', posts: ['tanvi-reddi'], lit: 30 },
        { label: 'Week 3', what: 'Eight more creators post. People start sending in their own 4 pm faces.', posts: [], lit: 58 },
        { label: 'Week 4', what: 'Rukhsar comes off a night shift. Her 4 pm is 4 am.', posts: ['rukhsar-shaikh'], lit: 78 },
        { label: 'Weeks 5 and 6', what: 'The four best videos run as ads from the creators’ own accounts.', posts: [], lit: 100 },
      ],
      story: {
        brief: {
          ask: 'Launch an SPF 50 sunscreen for brown skin, with codes, in one quarter.',
          problem:
            'Every sunscreen video is filmed at 8 am by a window, thirty seconds after applying. Everybody looks wonderful. The complaints, the grey cast and the slow slide down the nose, arrive at about four. So nobody believed the videos, including the people making them.',
        },
        audience: {
          who: 'Women of 22 to 34 who commute. Two trains, one bus, no touch-up.',
          trust: 'The colleague who says "you look tired" and means it kindly.',
          proof:
            'I read 1,200 comments under competitor videos. The most common question was not about SPF. It was "but how does it look later?"',
        },
        casting: {
          intro: 'Eleven creators. Nine had fewer than 100,000 followers, and every one of them had already complained about a sunscreen in public.',
          chosen: [
            { creator: 'ira-fonseca', why: 'Reviews a product as if she is about to return it. When she keeps one, her comments notice.' },
            { creator: 'tanvi-reddi', why: 'Tests everything outdoors, in Hyderabad, and shows the grey cast when there is one. Her viewers with deeper skin have been let down by enough sunscreens.' },
            { creator: 'rukhsar-shaikh', why: 'A night nurse, not a beauty creator. Twelve hours on shift tests the cast and the wear, not the SPF. No patients or wards on camera.' },
          ],
          others: 'Eight more, chosen the same way, in Hindi, Telugu, Kannada and English.',
          notChosen:
            'Bridal make-up artists. Their work is judged at the wedding, not at four on a Tuesday.',
        },
        idea: {
          idea: 'Film your face at 8 am. Live your day. Film it again at 4 pm, same window, no retouching.',
          brief: [
            'Same spot, same light, both times.',
            'Show the clock.',
            'Say what you did in between.',
            'Mark it as a paid partnership, on screen and in the caption.',
          ],
          freedom:
            'They could say what they disliked. Two of them did: Ira said it smells like "a swimming pool with ambitions". The client wanted that line cut. I asked them to wait a week. It became the most repeated comment of the campaign.',
        },
        films: [
          {
            file: '01', creator: 'ira-fonseca', title: 'After the Virar local',
            alt: 'A woman at a train window. The light changes from morning to late afternoon and a clock moves from eight to four.',
            captions: ['Eight in the morning. Everyone is gorgeous at eight.', 'Two trains, one argument, one samosa.', 'Four o’clock. Come closer. This is the actual face.'],
          },
          {
            file: '02', creator: 'tanvi-reddi', title: '38 degrees, no mercy',
            alt: 'A woman under a ceiling fan on a hot balcony while the sun climbs and drops behind her.',
            captions: ['Hyderabad, 38 degrees. The fan is for decoration.', 'I have not touched my face. My mother has, twice.', 'Four pm. No grey. I checked in the lift mirror.'],
          },
          {
            file: '03', creator: 'rukhsar-shaikh', title: 'My 4 pm is 4 am',
            alt: 'A nurse walks along a night corridor past lit windows, then stands in the first morning light.',
            captions: ['My shift starts when your day ends.', 'Twelve hours of tube light. Nobody is flattered by tube light.', 'Outside at last. This is what is left.'],
          },
        ],
        contentNote: '19 videos from 11 creators. Three are shown here.',
        results: [
          { kind: 'count', label: 'Views', value: 1840000, basis: 'organic and paid', note: '620,000 organic and 1,220,000 paid.' },
          { kind: 'rate', label: 'Average organic views per video', top: 620000, bottom: 19, show: 'number', how: 'organic views, divided by 19 videos', basis: 'organic' },
          { kind: 'rate', label: 'Engagement rate', top: 42160, bottom: 620000, show: 'percent', how: 'likes + comments + saves + shares, divided by views', basis: 'organic' },
          { kind: 'count', label: 'Saves and shares', value: 16700, basis: 'organic', note: '10,400 saves and 6,300 shares.' },
          { kind: 'rate', label: 'Cost per view', top: 1150000, bottom: 1840000, show: 'rupees', how: 'creator fees + ad spend, divided by all views', basis: 'organic and paid' },
          { kind: 'count', label: 'Clicks to the shop', value: 22700, basis: 'organic and paid', note: 'Story links, bio links and ad clicks.' },
          { kind: 'count', label: 'Sold on creator codes', value: 1790, after: ' units', basis: 'organic and paid', note: 'Codes only. Anyone who bought without a code is not in this number.' },
          { kind: 'rate', label: 'Cost per sale', top: 1150000, bottom: 1790, show: 'rupees', how: 'creator fees + ad spend, divided by units sold on codes', basis: 'organic and paid', note: 'A tube sells for ₹549, so a first sale costs more than it brings in. It pays only if people come back, and I do not have the repeat orders.' },
        ],
        resultsNote: 'Views and engagement come from each creator’s own insights, collected seven days after posting. Sales come from the brand’s shop.',
        rooftop: {
          mine: ['Found the idea in the comments and wrote the strategy', 'Shortlisted 46 creators and cast 11', 'Wrote the brief and reviewed every first cut', 'Argued for the swimming pool line', 'Built the report'],
          differently:
            'I would agree ad rights with all eleven creators at the start, with a separate fee and an end date. The best performing video in week three was from someone whose rights we had not agreed, and it took nine days to sort out.',
        },
      },
    },

    {
      sample: true,
      confidential: false,
      slug: 'mess-food-rescue',
      brand: 'Badi Barni',
      brandWhenPrivate: 'A pickle maker',
      sign: 'Badi Barni',
      name: 'Mess Food Rescue',
      field: 'Food',
      year: 2024,
      period: '8 to 30 July 2024, 23 days',
      city: 'Pune, Bengaluru and Manipal',
      role: 'Did all of it, with two sisters and a courier',
      line: 'A pickle, thirteen hostel rooms, one mother and the worst dal in Pune.',
      headline: { figure: '2,310', words: 'jars sold out in 23 days, on ₹1.6 lakh before my fee' },
      building: 'A small wooden chawl with shared galleries',
      buildingAlt:
        'A miniature chawl, three floors of wooden galleries hung with laundry, with a giant painted pickle jar and the words Badi Barni on the roof.',
      spend: { amount: 160000, on: 'creators, jars and couriers' },
      creatorsTotal: 14,
      weeks: [
        { label: 'Day 1', what: 'Fourteen boxes arrive. Omkar opens his at dinner. By dessert he has eleven new friends.', posts: ['omkar-jadhav'], lit: 14 },
        { label: 'Week 1', what: 'Nandini gives a full match commentary on a plate of cabbage.', posts: ['nandini-pillai'], lit: 38 },
        { label: 'Week 2', what: 'Other hostels ask to be rescued. Omkar’s second video reaches 188,000 views.', posts: ['omkar-jadhav'], lit: 70 },
        { label: 'Week 3', what: 'Meenal shows parents how to pack a jar so that it survives the train.', posts: ['meenal-shah'], lit: 90 },
        { label: 'Day 23', what: 'The last jar goes to Manipal.', posts: [], lit: 100 },
      ],
      story: {
        brief: {
          ask: 'Sell one batch, 2,310 jars, before the rent on the kitchen is due.',
          problem:
            'Two sisters in Nashik make a very good mango pickle. So does everybody’s grandmother. "Home-made taste" is what every jar in India says, usually from a factory. They had ₹1.6 lakh for creators, jars and couriers, no shop and one month.',
        },
        audience: {
          who: 'Hostel students of 18 to 22, and the parents who worry about what they are eating.',
          trust: 'The roommate whose cupboard is worth being nice to.',
          proof: 'I spent two evenings in a hostel mess in Pune. Nobody spoke about brands. Everybody knew who had pickle.',
        },
        casting: {
          intro: 'Thirteen hostel students with between 900 and 11,000 followers, and one mother.',
          chosen: [
            { creator: 'omkar-jadhav', why: 'Rates his mess food every night to 6,200 people who eat the same mess food.' },
            { creator: 'nandini-pillai', why: 'Commentates on lunch as if it were a World Cup final. It cannot be briefed, only encouraged.' },
            { creator: 'meenal-shah', why: 'Has 23,000 people who trust her kitchen, and has posted enough jars to know which ones leak.' },
          ],
          others: 'Eleven more students, found by asking the first two who the funny one in their hostel was.',
          notChosen:
            'Food reviewers with half a million followers. They would have eaten it once, off slate, and called it "a flavour bomb". One of them would also have cost the whole budget.',
        },
        idea: {
          idea: 'Show us the worst plate of your week. Then rescue it.',
          brief: ['A real mess plate, on the day it was served.', 'Open the jar on camera.', 'Do not name the hostel or film the staff. The cook has a budget too.', 'Say that you were paid and that the pickle was free.'],
          freedom: 'Any language, any length, any insult to the dal. We did not review scripts, because there were none.',
        },
        films: [
          {
            file: '01', creator: 'omkar-jadhav', title: 'Day 41 of the dal',
            alt: 'A steel plate with rice and pale dal. A hand opens a jar of pickle and the plate turns golden.',
            captions: ['Divas 41. Dal itki patal ki taat disatay. (So thin you can see the plate.)', 'This arrived today. Stand back.', 'Rescued. Tell my mother I am fine.'],
          },
          {
            file: '02', creator: 'nandini-pillai', title: 'Cabbage, the final over',
            alt: 'A student holds a spoon like a microphone beside a lunch tray while her friends wave their arms.',
            captions: ['And here comes the cabbage. The crowd is silent.', 'But wait. From the shelf end, it is the pickle.', 'Six. That is six. Unbelievable scenes at table nine.'],
          },
          {
            file: '03', creator: 'meenal-shah', title: 'How to post a pickle',
            alt: 'Hands wrap a pickle jar in newspaper and a towel and place it in a trunk beside folded shirts.',
            captions: ['First newspaper. Then a plastic bag. Then his good towel.', 'He will be angry about the towel.', 'He will not be angry about the pickle.'],
          },
        ],
        contentNote: '31 videos from 14 creators. Three are shown here.',
        results: [
          { kind: 'count', label: 'Views', value: 612000, basis: 'organic', note: 'No ad spend at all.' },
          { kind: 'rate', label: 'Average views, without the big one', top: 424000, bottom: 30, show: 'number', how: 'views of 30 videos, divided by 30', basis: 'organic', note: 'One video did 188,000. I leave it out so the average is one you could plan with.' },
          { kind: 'rate', label: 'Engagement rate', top: 57890, bottom: 612000, show: 'percent', how: 'likes + comments + saves + shares, divided by views', basis: 'organic' },
          { kind: 'count', label: 'Shares', value: 9460, basis: 'organic', note: 'Mostly to one person. That is the good kind.' },
          { kind: 'rate', label: 'Cost per view', top: 160000, bottom: 612000, show: 'rupees', how: 'creator fees, jars and couriers, divided by views', basis: 'organic', note: 'My own fee is not included. The sisters paid it separately.' },
          { kind: 'count', label: 'Orders', value: 1284, basis: 'organic', note: 'From the brand’s order sheet. Every order in the period, not only those with a code.' },
          { kind: 'count', label: 'Jars sold', value: 2310, basis: 'organic', note: 'The whole batch, in 23 days.' },
        ],
        resultsNote: 'Views and engagement come from screenshots each creator sent seven days after posting. Orders come from the sisters, who counted them twice.',
        rooftop: {
          mine: ['Everything except the pickle', 'Two evenings of research in a hostel mess', 'Found, briefed and paid all 14 creators', 'Packed 40 of the jars'],
          differently: 'I would hold back 200 jars. We sold out while the second wave of videos was still climbing, and sent roughly a week of interest to a page that said "come back later".',
        },
      },
    },

    {
      sample: true,
      confidential: false,
      slug: 'one-shirt-five-tuesdays',
      brand: 'Itwaar Shirts',
      brandWhenPrivate: 'A shirt maker',
      sign: 'Itwaar',
      name: 'One Shirt, Five Tuesdays',
      field: 'Fashion',
      year: 2025,
      period: '1 September to 26 October 2025, eight weeks',
      city: 'Delhi, Kolkata and Mumbai',
      role: 'Campaign lead: strategy, casting, creative, ads',
      line: 'One shirt on five different bodies, on the least glamorous day of the week.',
      headline: { figure: '31% to 19%', words: 'of these shirts came back, after new videos and a new size chart' },
      building: 'A red brick walk-up above a tailor’s shop',
      buildingAlt:
        'A miniature red brick walk-up with an outside staircase, a tailor’s shop with a striped awning at street level, and stitched lettering on the roof that reads Itwaar.',
      spend: { amount: 1020000, on: 'creators and ads' },
      creatorsTotal: 5,
      weeks: [
        { label: 'Weeks 1 and 2', what: 'Harpreet wears the 3XL to the bank, the gym and a wedding he was not dressed for.', posts: ['harpreet-gill'], lit: 26 },
        { label: 'Weeks 3 and 4', what: 'Mitali wears the XS. The sleeves reach her fingertips and she says so.', posts: ['mitali-sen'], lit: 50 },
        { label: 'Weeks 5 and 6', what: 'All five post on the same Tuesday. The product page starts showing their videos by size.', posts: ['harpreet-gill', 'mitali-sen'], lit: 80 },
        { label: 'Weeks 7 and 8', what: 'Ads run by size: you see the person closest to yours.', posts: [], lit: 100 },
      ],
      story: {
        brief: {
          ask: 'Make our best-selling shirt famous.',
          problem:
            'It was already selling. It was also coming back: 31% of orders returned, most marked "fit". The product page showed one tall man with the shirt clipped at the back. More fame would have meant more returns.',
        },
        audience: {
          who: 'Men and women of 24 to 40 who have stopped trusting size charts.',
          trust: 'Someone with the same shoulders.',
          proof: 'In a sample of 300 return notes, 171 compared themselves with the model. "Looks different on him" was the polite version.',
        },
        casting: {
          intro: 'Five creators, five sizes. I cast by measurements first and followers second.',
          chosen: [
            { creator: 'harpreet-gill', why: '3XL, and funny about everything except fit, which he takes very seriously.' },
            { creator: 'mitali-sen', why: '4 foot 11. Her followers message her before they buy anything with sleeves.' },
          ],
          others: 'Three more, in M, L and XL: a chef, a violinist and a man who mostly posts about pigeons.',
          notChosen:
            'Fashion creators with stylists. We needed to see the shirt without help.',
        },
        idea: {
          idea: 'The same shirt, on five people, on an ordinary Tuesday. No styling, no clips, no golden hour.',
          brief: ['Wear it for the whole day.', 'Say your height and size out loud.', 'Show it sitting down.', 'Include one thing that does not fit you.', 'Paid partnership label on, and say it in the video.'],
          freedom: 'Where they went on Tuesday was theirs to choose. So was the complaint. We asked for one from each person, and used them to rewrite the size chart.',
        },
        films: [
          {
            file: '01', creator: 'harpreet-gill', title: '3XL goes to the bank',
            alt: 'A large man in a crisp shirt walks down a street of shopfronts, sits on a bench and buttons his cuff.',
            captions: ['Six foot one, 3XL. It is a Tuesday. I am going to the bank.', 'Sitting test. No gap between the buttons. Emotional moment.', 'One complaint. The collar thinks I have a smaller neck.'],
          },
          {
            file: '02', creator: 'mitali-sen', title: 'Four foot eleven, extra small',
            alt: 'A small woman rolls up long shirt sleeves in front of a mirror, then steps on to a tram.',
            captions: ['Four eleven, extra small. Yes, these are my actual arms.', 'Sleeves: two rolls. I would rather tell you now.', 'Everything else fits. I am as surprised as you are.'],
          },
          {
            file: '03', creator: 'harpreet-gill', title: 'The wedding I forgot',
            alt: 'A man in a plain shirt among wedding lights and dancing guests, clapping along.',
            captions: ['I forgot there was a wedding.', 'Same shirt. Borrowed jacket. Nobody knows.', 'You know. Keep it to yourself.'],
          },
        ],
        contentNote: '15 videos from 5 creators. Three are shown here.',
        results: [
          { kind: 'rate', label: 'Returns after', top: 1083, bottom: 5700, show: 'percent', how: 'returned orders, divided by orders of this shirt, 1 September to 26 October', note: 'The size chart was rewritten in the same month, so not all of this is ours.' },
          { kind: 'rate', label: 'Returns before', top: 1271, bottom: 4100, show: 'percent', how: 'the same sum for the eight weeks before' },
          { kind: 'count', label: 'Shirts people kept', value: 4617, note: 'Orders minus returns, up from 2,829 in the eight weeks before. September and October are festival months, so some of that rise is the calendar.' },
          { kind: 'count', label: 'Views', value: 1410000, basis: 'organic and paid', note: '480,000 organic and 930,000 paid.' },
          { kind: 'rate', label: 'Engagement rate', top: 35900, bottom: 480000, show: 'percent', how: 'likes + comments + saves + shares, divided by views', basis: 'organic' },
          { kind: 'count', label: 'Saves', value: 8900, basis: 'organic', note: 'People save things they plan to measure.' },
          { kind: 'rate', label: 'Cost per view', top: 1020000, bottom: 1410000, show: 'rupees', how: 'creator fees + ad spend, divided by all views', basis: 'organic and paid' },
          { kind: 'count', label: 'Clicks to the product page', value: 24000, basis: 'organic and paid' },
        ],
        resultsNote: 'Orders and returns come from the brand’s shop. Orders count as returned if they came back within 21 days. Views come from creator insights and the ad account.',
        rooftop: {
          mine: ['Changed the question from fame to fit', 'Cast by measurements', 'Wrote the brief and the ad plan by size', 'Took the five complaints to the pattern cutter'],
          differently: 'Five people cannot stand in for every body. I would cast eight, including someone pregnant and someone who uses a wheelchair, because "show it sitting down" turned out to be the most useful line in the brief.',
        },
      },
    },

    {
      sample: true,
      confidential: true, // the client name below never reaches the website, and neither do creator names or films
      slug: 'where-it-went',
      brand: 'Tijori Lane',
      brandWhenPrivate: 'A savings app (name withheld)',
      sign: 'Under wraps',
      name: 'Where It Went',
      field: 'Finance',
      year: 2025,
      period: 'Ten weeks in 2025',
      city: 'Six Indian cities',
      role: 'Strategy lead, with the client’s compliance team',
      line: 'Nobody will tell you how to get rich. Seven people will tell you where last month’s salary went.',
      headline: {
        figure: '29%', words: 'lower cost per funded account',
        figureWhenPrivate: 'A quarter to a third', wordsWhenPrivate: 'lower cost per funded account than the client’s own ads',
      },
      building: 'A 1970s concrete block with a pistachio lattice',
      buildingAlt:
        'A miniature 1970s concrete block with a pistachio lattice front and round stair windows. The sign on its roof is covered with a tarpaulin.',
      creatorsTotal: 7,
      weeks: [
        { label: 'Weeks 1 and 2', what: 'A schoolteacher puts his own salary on the blackboard and subtracts it, line by line.', posts: [], lit: 24 },
        { label: 'Weeks 3 to 5', what: 'A second person shows her month. The line that gets everyone is "sent home".', posts: [], lit: 52 },
        { label: 'Weeks 6 and 7', what: 'Five more people open their month. Viewers begin posting their own lists.', posts: [], lit: 80 },
        { label: 'Weeks 8 to 10', what: 'Videos run as ads, but only to people who watched one to the end.', posts: [], lit: 100 },
      ],
      story: {
        brief: {
          ask: 'Get young salaried people to open a savings pot and put money in it.',
          problem:
            'The category sounds like a man in a rented car. Our audience did not feel poor or ambitious. They felt vague: the money arrived, and then it was the 19th. Also, this is finance, so every sentence had to pass compliance.',
        },
        audience: {
          who: 'First and second jobs, 22 to 30, paid monthly, usually sending some of it home.',
          trust: 'The friend who admits what they earn.',
          proof: 'In twelve interviews, eleven people could name a finance creator. None had done what the creator said. Nine had copied a friend.',
        },
        casting: {
          intro: 'Seven people with ordinary jobs and an audience that knows it.',
          chosen: [
            { who: 'A schoolteacher', why: 'His town already trusts him with its children’s exams.' },
            { who: 'Someone whose job nobody makes videos about', why: 'She had been honest about everything else for three years. Money was the obvious next chapter.' },
          ],
          others: 'Five more, all paid monthly, all in different trades.',
          notChosen:
            'Finance creators who give stock tips. Partly the rules: a regulated client should not be anywhere near unregistered advice. Mostly the mood: people watch them to feel behind.',
        },
        idea: {
          idea: 'Show one month of your salary, in the order it disappeared.',
          brief: ['Your real categories. Round the amounts if you want to.', 'No advice, no returns, no "you should".', 'The app appears once, doing one thing.', 'Paid partnership label from the first second.'],
          freedom: 'Creators chose what to reveal and could pull out after seeing their final cut. One person withdrew one video. We paid in full and did not run it.',
        },
        films: [],
        contentNote: 'Sixteen videos went out from seven creators. They are public, so showing them here would tell you who the client is. I can describe them on a call.',
        results: [
          { kind: 'rate', label: 'Cost per funded account, compared with the client’s own ads', top: 29, bottom: 100, show: 'percent', how: 'campaign spend divided by funded accounts, against the same sum for the client’s ads in the same ten weeks', basis: 'organic and paid', range: '25% to 33% lower', note: 'Includes creator fees. Our ads went to people who had already watched a video, so part of this gap is the audience, not the idea.' },
          { kind: 'count', label: 'Views', value: 3150000, basis: 'organic and paid', range: '3 to 3.5 million' },
          { kind: 'rate', label: 'Engagement rate', top: 54000, bottom: 900000, show: 'percent', how: 'likes + comments + saves + shares, divided by views', basis: 'organic', range: '5% to 7%' },
          { kind: 'count', label: 'Scripts through compliance', value: 17, range: 'All of them, within two rounds' },
        ],
        resultsNote: 'The client has asked for ranges, so these are ranges. A funded account is one with money in it seven days after opening, because an empty account is only a download.',
        rooftop: {
          mine: ['Strategy and the "vague, not poor" insight', 'Cast all seven people', 'Set up a 48-hour compliance loop, so creators were never left waiting', 'Wrote the withdrawal clause'],
          differently: 'I would bring compliance to the first creator call. They turned out to be the best editors on the project, and we met them in week three.',
        },
      },
    },

    {
      sample: true,
      confidential: false,
      slug: 'come-when-its-raining',
      brand: 'Lal Mitti Stays',
      brandWhenPrivate: 'A homestay network',
      sign: 'Lal Mitti',
      name: "Come When It's Raining",
      field: 'Travel',
      year: 2024,
      period: '1 July to 31 August 2024, two months',
      city: 'The Konkan coast',
      role: 'Campaign lead: strategy, casting, production on location',
      line: 'Selling the beach in the two months when you cannot sit on it.',
      headline: { figure: '14% to 37%', words: 'of rooms filled, in the rainy season' },
      building: 'A tiled seaside block with a terracotta roof',
      buildingAlt:
        'A miniature seaside block covered in blue and white tiles, with a terracotta roof, wooden shutters and a painted sign that reads Lal Mitti.',
      spend: { amount: 1180000, on: 'creators, travel and ads' },
      creatorsTotal: 6,
      weeks: [
        { label: 'Weeks 1 and 2', what: 'Devika posts four minutes of rain on a tin roof. No talking.', posts: ['devika-naik'], lit: 28 },
        { label: 'Weeks 3 and 4', what: 'The Pereiras take a toddler, two raincoats and very low expectations.', posts: ['the-pereiras'], lit: 52 },
        { label: 'Weeks 5 and 6', what: 'Four more creators go. The fish curry gets its own following.', posts: [], lit: 78 },
        { label: 'Weeks 7 to 9', what: 'Guests start filming their own roofs.', posts: ['devika-naik'], lit: 100 },
      ],
      story: {
        brief: {
          ask: 'Fill some rooms in July and August. Any rooms.',
          problem:
            'Twenty-two family homestays, 88 rooms, 14% full in the rains. The website showed blue sky all year. People booked the photograph, met the weather, and asked for refunds.',
        },
        audience: {
          who: 'Couples and small groups of 26 to 40 in Mumbai and Pune, five to eight hours away by road or rail.',
          trust: 'The friend who always knows a place, and tells you about the bad road.',
          proof: 'Monsoon videos were already being saved. Under them, the same question again and again: "Is it actually nice, or just nice on video?"',
        },
        casting: {
          intro: 'Six creators who are good at bad weather.',
          chosen: [
            { creator: 'devika-naik', why: 'Records sound for films and lives in Ratnagiri. She can tell you which roof is best.' },
            { creator: 'the-pereiras', why: 'If a toddler can enjoy a wet weekend, the case is closed.' },
          ],
          others: 'A Marathi food creator, two motorbike friends, a watercolour painter and a retired botanist.',
          notChosen: 'Drone-and-white-linen travel creators. They would have waited four days for ten minutes of sun, and sold the one thing we could not deliver.',
        },
        idea: {
          idea: 'No blue sky allowed. Sell the rain, with the sound on.',
          brief: ['Film what the weather gives you.', 'Include one thing that went wrong.', 'Leave ten seconds without talking.', 'Tell people how long the drive really is.', 'No sea, no waterfalls, no driving through a weather warning.', 'Paid partnership label on, and say it in the video.'],
          freedom: 'No shot list. If a power cut happened, the power cut was the video. It was the best one.',
        },
        films: [
          {
            file: '01', creator: 'devika-naik', title: 'Tin roof, four minutes',
            alt: 'Heavy rain on a tin roof and palm trees, seen from a dark veranda with a cup of tea.',
            captions: ['(Rain on a tin roof)', '(Rain, harder. A cup is put down)', '(Someone laughs in the kitchen. Rain)'],
          },
          {
            file: '02', creator: 'the-pereiras', title: 'Two raincoats, one toddler',
            alt: 'A family in raincoats jumps in puddles on a red mud path with the sea behind them.',
            captions: ['We were promised a beach. We have a puddle.', 'He has been in the puddle for one hour.', 'It is the best puddle in Maharashtra. We are extending.'],
          },
          {
            file: '03', creator: 'devika-naik', title: 'The power cut',
            alt: 'A room goes dark, a single candle is lit, and silhouettes gather around a table.',
            captions: ['The lights went at eight.', 'So everyone came to one room.', '(Rain. Spoons. Someone starts to sing)'],
          },
        ],
        contentNote: '14 videos from 6 creators. Three are shown here.',
        results: [
          { kind: 'rate', label: 'Rooms filled', top: 2019, bottom: 5456, show: 'percent', how: 'nights booked, divided by nights available (88 rooms for 62 nights)', note: 'All bookings, from every source.' },
          { kind: 'rate', label: 'Rooms filled, same months in 2023', top: 764, bottom: 5456, show: 'percent', how: 'the same sum, one year earlier' },
          { kind: 'count', label: 'Nights booked through creator links', value: 690, basis: 'organic and paid' },
          { kind: 'count', label: 'Views', value: 1340000, basis: 'organic and paid', note: '700,000 organic and 640,000 paid.' },
          { kind: 'rate', label: 'Engagement rate', top: 61300, bottom: 700000, show: 'percent', how: 'likes + comments + saves + shares, divided by views', basis: 'organic' },
          { kind: 'count', label: 'Saves', value: 19800, basis: 'organic', note: 'In travel, a save is a plan.' },
          { kind: 'rate', label: 'Cost per night booked', top: 1180000, bottom: 690, show: 'rupees', how: 'creator fees, travel + ad spend, divided by nights booked through creator links', basis: 'organic and paid', note: 'A guest pays ₹3,400 a night on average, about twice that. Bookings made without a link are not counted here.' },
        ],
        resultsNote: 'Bookings come from the homestays’ shared calendar. Views come from creator insights, seven days after each post.',
        rooftop: {
          mine: ['Turned the problem, rain, into the idea', 'Cast all six creators', 'Spent nine days on location, damp', 'Got 22 families to agree on one cancellation policy'],
          differently: 'I would stagger the trips more. Three creators posted in the same week, two homestays filled in a day, and the other twenty wondered what they had done wrong.',
        },
      },
    },

    {
      sample: true,
      confidential: false,
      slug: 'nine-doors',
      brand: 'Matinee House',
      brandWhenPrivate: 'A streaming studio',
      sign: 'Matinee House',
      name: 'Nine Doors',
      field: 'Entertainment',
      year: 2025,
      period: '10 January to 7 February 2025, four weeks',
      city: 'Nine cities',
      role: 'Creator strategy and casting, with the studio’s social team',
      line: 'Nine creators, nine sealed envelopes, one clue each. None of them knew the ending either.',
      headline: { figure: '214,000', words: 'finished episode one on opening weekend, across everything the studio did' },
      building: 'A curved Art Deco corner with a cinema on the ground floor',
      buildingAlt:
        'A miniature curved Art Deco corner building in cream and coral, with a cinema marquee at street level and tall letters on the roof that read Matinee House.',
      spend: { amount: 5200000, on: 'creators and ads' },
      creatorsTotal: 9,
      weeks: [
        { label: 'Week 1', what: 'Kabir opens the first envelope on his stairs. It contains a key and no explanation.', posts: ['kabir-anand'], lit: 20 },
        { label: 'Week 2', what: 'Farhan reads out a letter from tenant number four. Lucknow does not sleep.', posts: ['farhan-ansari'], lit: 46 },
        { label: 'Week 3', what: 'Rini pins all nine clues to one wall and changes her mind four times, on camera.', posts: ['rini-chhangte'], lit: 76 },
        { label: 'Week 4', what: 'The series opens. Everyone runs to see who was right.', posts: ['kabir-anand', 'farhan-ansari', 'rini-chhangte'], lit: 100 },
      ],
      story: {
        brief: {
          ask: 'Make people care about The Ninth Tenant, an eight-part thriller with no famous faces.',
          problem: 'The plan was to have big creators say "I am so excited for this". Nobody has ever been excited because a stranger said they were. And the best thing about the show, its ending, was the one thing we could not mention.',
        },
        audience: {
          who: 'People of 18 to 35 who pause a trailer to read the newspaper on the table.',
          trust: 'Other people with theories. Being right first is the whole hobby.',
          proof: 'I read theory threads for four older thrillers. The most loved comments were confident, detailed and wrong.',
        },
        casting: {
          intro: 'Nine storytellers in nine cities and seven languages, each with an audience that argues.',
          chosen: [
            { creator: 'kabir-anand', why: 'Tells true crime from his own staircase. About 190,000 people watch each video to hear how he finishes a sentence.' },
            { creator: 'farhan-ansari', why: 'Reads strangers’ letters aloud in Urdu. We gave him one worth reading.' },
            { creator: 'rini-chhangte', why: 'Makes film theories from Aizawl that are longer than some films.' },
          ],
          others: 'Six more, including Suresh Iyer in Tamil, and others in Bengali, Malayalam, Marathi, Hindi and English.',
          notChosen: 'Film page accounts that post trailers all day. Enormous views, and nobody has ever asked one what it thinks.',
        },
        idea: {
          idea: 'Give each creator one clue and tell them nothing else. The audience has to visit all nine doors.',
          brief: ['Open the envelope on camera, once.', 'Say what you think it means.', 'Do not ask us. We will not tell you.', 'Paid partnership label, always.'],
          freedom: 'Every theory was their own. The studio asked if we could steer them towards the right answer. I said the wrong answers were the campaign.',
        },
        films: [
          {
            file: '01', creator: 'kabir-anand', title: 'Envelope one',
            alt: 'A man on a dark staircase opens an envelope and lifts a small key into the light.',
            captions: ['This came with no return address.', 'It is a key. There is a nine on it.', 'I live in a building with eight flats.'],
          },
          {
            file: '02', creator: 'farhan-ansari', title: 'A letter from number four',
            alt: 'A man reads a letter beside a desk lamp. Behind him, one window across the street lights up.',
            captions: ['Dear neighbour. You do not know me.', 'But I know what time you turn off your light.', 'I will stop there. I need to close my curtains.'],
          },
          {
            file: '03', creator: 'rini-chhangte', title: 'The wall',
            alt: 'A wall of pinned papers and string. A woman steps back, tilts her head and moves one pin.',
            captions: ['Nine clues. One wall. No sleep.', 'The key is number nine. The letter is number four. So who is in five?', 'I am completely sure. I have been completely sure four times.'],
          },
        ],
        contentNote: '27 videos from 9 creators. Three are shown here.',
        results: [
          { kind: 'count', label: 'Finished episode one, opening weekend', value: 214000, after: ' accounts', basis: 'organic and paid', note: 'From the studio. Everything the studio did counts here, not only creators. The target was 150,000.' },
          { kind: 'count', label: 'Views', value: 5590000, basis: 'organic and paid', note: '2,430,000 organic and 3,160,000 paid.' },
          { kind: 'rate', label: 'Engagement rate', top: 189540, bottom: 2430000, show: 'percent', how: 'likes + comments + saves + shares, divided by views', basis: 'organic' },
          { kind: 'count', label: 'Comments', value: 24300, basis: 'organic' },
          { kind: 'rate', label: 'Comments that were theories', top: 612, bottom: 1000, show: 'percent', how: 'theories, divided by 1,000 comments picked at random and read by hand', basis: 'organic' },
          { kind: 'rate', label: 'Cost per view', top: 5200000, bottom: 5590000, show: 'rupees', how: 'creator fees + ad spend, divided by all views', basis: 'organic and paid' },
          { kind: 'count', label: 'Clicks to the series page', value: 118000, basis: 'organic and paid' },
        ],
        resultsNote: 'Views come from creator insights and the ad account, up to 7 February. Viewing figures come from the studio.',
        rooftop: {
          mine: ['The envelope idea, with the studio’s writer', 'Cast all nine creators', 'Wrote the "do not ask us" brief', 'Read 1,000 comments, by hand, happily'],
          differently: 'I would have given one envelope to a small creator. All nine were established, and the best theory of the campaign came from an account with 340 followers. I should have been looking there first.',
        },
      },
    },
  ],

  /* ------------------------------------------------------ THE CREATORS --
     Public information only. Never add fees, phone numbers, private emails
     or contract terms here.
     `film` borrows a film from a campaign. A file of their own in
     /public/creators/<slug>/ is used first.
     Average views: the last six posts that are at least a week old, leaving
     out pinned and boosted ones. */
  creators: [
    { sample: true, slug: 'ira-fonseca', name: 'Ira Fonseca', niche: 'Beauty', languages: ['English', 'Hindi'], city: 'Mumbai', followers: 48000, averageViews: 19000, best: 'Reviews a product as if she is about to return it. The ones she keeps sell out.', film: { campaign: 'four-oclock-face', file: '01' } },
    { sample: true, slug: 'tanvi-reddi', name: 'Tanvi Reddi', niche: 'Beauty', languages: ['Telugu', 'English'], city: 'Hyderabad', followers: 82000, averageViews: 31000, best: 'Tests make-up in real heat, then lets her mother give the verdict.', film: { campaign: 'four-oclock-face', file: '02' } },
    { sample: true, slug: 'omkar-jadhav', name: 'Omkar Jadhav', niche: 'Food', languages: ['Marathi', 'Hindi'], city: 'Pune', followers: 6200, averageViews: 14000, best: 'Can describe bad dal in forty different ways. More people watch him than follow him.', film: { campaign: 'mess-food-rescue', file: '01' } },
    { sample: true, slug: 'nandini-pillai', name: 'Nandini Pillai', niche: 'Food', languages: ['Malayalam', 'English'], city: 'Bengaluru', followers: 3900, averageViews: 9000, best: 'Match commentary for lunch. She has never once run out of breath.', film: { campaign: 'mess-food-rescue', file: '02' } },
    { sample: true, slug: 'meenal-shah', name: 'Meenal Shah', niche: 'Food', languages: ['Gujarati', 'Hindi'], city: 'Ahmedabad', followers: 23000, averageViews: 18000, best: 'Explains things once, slowly, and you never forget them.', film: { campaign: 'mess-food-rescue', file: '03' } },
    { sample: true, slug: 'harpreet-gill', name: 'Harpreet Gill', niche: 'Fashion', languages: ['Punjabi', 'Hindi'], city: 'Delhi', followers: 112000, averageViews: 38000, best: 'Makes a 3XL fitting feel like a season finale.', film: { campaign: 'one-shirt-five-tuesdays', file: '01' } },
    { sample: true, slug: 'mitali-sen', name: 'Mitali Sen', niche: 'Fashion', languages: ['Bengali', 'English'], city: 'Kolkata', followers: 64000, averageViews: 27000, best: 'Tells you what does not fit before you ask. It is why people buy what does.', film: { campaign: 'one-shirt-five-tuesdays', file: '02' } },
    { sample: true, slug: 'suresh-iyer', name: 'Suresh Iyer', niche: 'Storytelling', languages: ['Tamil', 'English'], city: 'Chennai', followers: 210000, averageViews: 74000, best: 'A retired station master who can turn any mystery into a timetable.', film: { campaign: '', file: '' }, alsoWorkedOn: ['nine-doors'] },
    { sample: true, slug: 'rukhsar-shaikh', name: 'Rukhsar Shaikh', niche: 'Working life', languages: ['Hindi', 'Urdu'], city: 'Mumbai', followers: 57000, averageViews: 36000, best: 'Says the quiet thing about work at 4 am, when everyone is honest.', film: { campaign: 'four-oclock-face', file: '03' } },
    { sample: true, slug: 'devika-naik', name: 'Devika Naik', niche: 'Travel', languages: ['Konkani', 'Marathi'], city: 'Ratnagiri', followers: 39000, averageViews: 60000, best: 'Records places so well that people leave the sound on.', film: { campaign: 'come-when-its-raining', file: '01' } },
    { sample: true, slug: 'the-pereiras', name: 'The Pereiras', niche: 'Travel', languages: ['English', 'Konkani'], city: 'Margao', followers: 128000, averageViews: 41000, best: 'Family travel with the parents’ tantrums left in.', film: { campaign: 'come-when-its-raining', file: '02' } },
    { sample: true, slug: 'kabir-anand', name: 'Kabir Anand', niche: 'Storytelling', languages: ['Hindi'], city: 'Delhi', followers: 540000, averageViews: 190000, best: 'The pause. Nobody else can hold one for that long.', film: { campaign: 'nine-doors', file: '01' } },
    { sample: true, slug: 'farhan-ansari', name: 'Farhan Ansari', niche: 'Storytelling', languages: ['Urdu', 'Hindi'], city: 'Lucknow', followers: 96000, averageViews: 52000, best: 'Reads strangers’ letters as if they were addressed to you.', film: { campaign: 'nine-doors', file: '02' } },
    { sample: true, slug: 'rini-chhangte', name: 'Rini Chhangte', niche: 'Film', languages: ['Mizo', 'English'], city: 'Aizawl', followers: 71000, averageViews: 44000, best: 'Builds a theory so carefully that you go back and watch the film again.', film: { campaign: 'nine-doors', file: '03' } },
  ],

  /* -------------------------------------------------- THE CASTING CALL -- */
  casting: {
    intro: 'A brief has come under the door. Eight creators, three places. Who would you call?',
    briefs: [
      {
        sample: true,
        id: 'quiet-cooker',
        title: 'The quiet pressure cooker',
        client: 'A cookware company',
        goal: 'Sell a ₹2,400 cooker that does not whistle',
        audience: 'Women of 28 to 45 in Nagpur, Nashik and Indore',
        budget: '₹8 lakh for fees and ads, six weeks',
        catch: 'Every one of them already owns a pressure cooker.',
        creators: [
          { id: 'sunita', name: 'Sunita Deshmukh', what: 'Weekday Marathi cooking', followers: 64000, averageViews: 60000, audience: '71% Maharashtra, mostly Nagpur and Nashik', comments: 'Ask how many whistles', ads: '1 post in 15', note: 'Views almost equal to followers, in two of our three cities. And they are already asking about whistles.' },
          { id: 'rohan', name: 'Chef Rohan Malhotra', what: 'Restaurant chef, knife skills', followers: 1900000, averageViews: 60000, audience: '44% Delhi and Mumbai, 18% outside India', comments: 'One-word praise', ads: '1 post in 3', note: 'His average views are 3% of his followers. You pay for the first number and receive the second.' },
          { id: 'behnein', name: 'Do Behnein', what: 'Two sisters-in-law, kitchen comedy', followers: 210000, averageViews: 180000, audience: '63% Madhya Pradesh and Rajasthan', comments: 'Tag their own sister-in-law', ads: '1 post in 9', note: 'When people tag family, the video leaves the app and enters a kitchen.' },
          { id: 'gadget', name: 'Gadget Ghar', what: 'Honest appliance reviews in Hindi', followers: 320000, averageViews: 140000, audience: '52% UP, MP and Bihar. 81% men', comments: 'Ask about warranty and price', ads: '1 post in 4', note: 'The wrong gender on paper. But these comments come from people with a card in their hand.' },
          { id: 'aarti', name: 'Aarti’s Thali', what: 'Festival recipes', followers: 88000, averageViews: 9000, audience: '66% Maharashtra', comments: '"Nice recipe", from the same forty accounts', ads: '1 post in 10', note: 'Right place, right topic, but forty friends are keeping the comments warm. Look at the views.' },
          { id: 'lunchbox', name: 'Little Lunchbox', what: 'Toddler meals, in English', followers: 140000, averageViews: 95000, audience: '58% Mumbai, Delhi and Bengaluru', comments: 'Long and specific', ads: '1 post in 5', note: 'A very good creator for a different map. If this brief said metros, I would ring her first.' },
          { id: 'nani', name: 'Nani Ke Nuskhe', what: 'A grandmother in Indore', followers: 35000, averageViews: 40000, audience: '57% Madhya Pradesh', comments: 'Long, and many ask for blessings', ads: '1 post in 30', note: 'I came close. But she has used the same cooker since 1987 and says so on camera. That is loyalty, and I would not pay her to end it.' },
          { id: 'spice', name: 'Spice Route Reels', what: 'Cooking sounds, no talking', followers: 760000, averageViews: 610000, audience: '22% India. The rest mostly Indonesia and Brazil', comments: 'In eleven languages', ads: '1 post in 8', note: 'Beautiful views, and nearly four in five are in countries where the cooker is not sold.' },
        ],
        mine: [
          { id: 'behnein', why: 'They go first. A cooker that does not whistle means two sisters-in-law can finally hear each other, which is the problem. The product is the punchline, so nobody has to mention "features".' },
          { id: 'sunita', why: 'She goes second and answers the question the joke raises: without a whistle, how do I know it is done? A cook they trust, in the cities we need.' },
          { id: 'gadget', why: 'He goes last, and not for his followers, who are mostly men in other states. ₹2,400 is a purchase people look up first. His review sits on YouTube, where a woman in Nashik finds it the evening she searches for one.' },
        ],
        mistake: { id: 'rohan', why: 'Chef Rohan is the name that gets a nod in the meeting. For what he would probably cost, we would get about 60,000 views, and 62% of them would be in Delhi, Mumbai or another country. He also has a restaurant kitchen. Nobody in it has ever waited for a whistle.' },
        plan: { videosEach: 2, split: '₹5 lakh for the three of them, ₹2.5 lakh for ads, ₹50,000 kept back for whichever video surprises us.', aim: 'Only part of those views will be in our three cities. That is what the ads are for: women of 28 to 45, there and nowhere else.' },
        closing: 'If you swapped Gadget Ghar for Nani, I would argue with you, and enjoy it.',
      },
      {
        sample: true,
        id: 'kajal',
        title: 'The ₹299 kajal',
        client: 'A new make-up brand',
        goal: 'First purchases on ten-minute delivery apps',
        audience: 'College students of 18 to 22 in ten cities',
        budget: '₹10 lakh for fees and ads, four weeks',
        catch: 'It claims to be smudge-proof. So does every kajal ever made.',
        creators: [
          { id: 'pihu', name: 'Pihu Rawat', what: 'Ready in four minutes for an 8 am lecture', followers: 41000, averageViews: 65000, audience: '78% women of 18 to 24, Jaipur, Delhi, Lucknow', comments: '"Which one is that?"', ads: '1 post in 11', note: '"Which one is that?" is the most valuable comment in beauty. She gets it weekly.' },
          { id: 'natasha', name: 'Glam by Natasha', what: 'Full-face tutorials', followers: 2400000, averageViews: 70000, audience: '35% India', comments: '"Queen", repeatedly', ads: 'Every other post', note: 'Her last twelve ads were for nine brands. Three of them were kajals.' },
          { id: 'crying', name: 'Crying at the Movies', what: 'Watches sad films, reviews them in tears', followers: 122000, averageViews: 140000, audience: '70% women, most of them 18 to 27', comments: 'People describe where they cried', ads: '1 post in 20', note: 'Her viewers already watch her eyes. That is where our whole story is.' },
          { id: 'soft', name: 'Soft Hours', what: 'Slow, pretty bedroom films', followers: 480000, averageViews: 390000, audience: '61% women of 18 to 24, all India', comments: '"What is the song?"', ads: '1 post in 6', note: 'Great numbers, right audience, and in forty videos nobody asked about anything except the song.' },
          { id: 'abhinaya', name: 'Revathi Kannan', what: 'Bharatanatyam practice and make-up', followers: 57000, averageViews: 50000, audience: '64% Tamil Nadu and Kerala', comments: 'Ask how her eyes survive two hours', ads: '1 post in 18', note: 'Her eyes are her instrument, she sweats for two hours, and people already ask how the make-up stays on.' },
          { id: 'doctor', name: 'Dr Kavya, eye doctor', what: 'What not to put near your eyes', followers: 96000, averageViews: 110000, audience: '54% women, mostly 25 to 40', comments: 'Real medical questions', ads: 'Never', note: 'The safety tests are done and I have read them. But she never takes ads, and a doctor selling make-up is a line I would not ask her to cross.' },
          { id: 'room14', name: 'Hostel Room 14', what: 'Four roommates, one mirror', followers: 18000, averageViews: 50000, audience: '69% women of 18 to 22, Pune and Bengaluru', comments: 'Mostly inside jokes', ads: 'None yet', note: 'Lovely, but there are only eleven posts so far. I would pay them for one small video next season, and leave the inside jokes alone.' },
          { id: 'looks', name: 'Bollywood Looks Daily', what: 'Clips of actors’ make-up', followers: 1100000, averageViews: 640000, audience: '72% India', comments: 'Arguments about actors', ads: '1 post in 4', note: 'It is not a person, and it does not own the clips. Two reasons, and either is enough.' },
        ],
        mine: [
          { id: 'crying', why: 'A smudge-proof kajal and a woman who cries through every film. It is the only smudge test in India that people already watch for fun. She picks the film, and if it runs, it runs.' },
          { id: 'pihu', why: 'She is the buyer. Four minutes, a bus to catch, and an audience that asks what she used. Her video carries the delivery link.' },
          { id: 'abhinaya', why: 'Two hours of dance under hot lights, for an audience the other two barely touch. If it fails, she will know by the second song.' },
        ],
        mistake: { id: 'soft', why: 'Not Natasha. You saw that one coming. The real trap is Soft Hours: right age, strong views, tidy ad ratio. But her audience comes to feel something, not to find something. We would get a gorgeous video, a wonderful report, and eleven orders.' },
        plan: { videosEach: 2, split: '₹5.5 lakh for the three of them, ₹4 lakh for ads, ₹50,000 kept back.', aim: 'The ads run only where the delivery apps deliver, and only in the evening, when a person might really order a kajal.' },
        closing: 'If you picked Room 14, you have good taste and more patience than most clients.',
      },
      {
        sample: true,
        id: 'night-bus',
        title: 'The night bus',
        client: 'An overnight bus company',
        goal: 'First bookings from women travelling alone',
        audience: 'Women of 20 to 35 between Bengaluru, Hyderabad and Chennai',
        budget: '₹15 lakh for fees and ads, eight weeks',
        catch: 'You cannot say "safe" in an ad and be believed. Often it does the opposite.',
        creators: [
          { id: 'lakshmi', name: 'Lakshmi Goes Home', what: 'Software tester who takes a night bus home every month', followers: 29000, averageViews: 45000, audience: '74% Karnataka and Telangana, 68% women', comments: 'Compare boarding points', ads: '1 post in 25', note: 'Her comments are already a timetable. We would be joining a conversation, not starting one.' },
          { id: 'rhea', name: 'Wander With Rhea', what: 'Villas, flights, infinity pools', followers: 1300000, averageViews: 55000, audience: '49% India, mostly Mumbai and Delhi', comments: '"Take me with you"', ads: 'Every other post', note: 'Her viewers come for villas. A bus would confuse them and be unfair to her.' },
          { id: 'amma', name: 'Amma Calling', what: 'Comedy: a mother phones her daughter', followers: 260000, averageViews: 230000, audience: '69% women in Tamil Nadu, Andhra and Telangana', comments: 'Tag their mother', ads: '1 post in 10', note: 'The daughter buys the ticket. The mother stays up until it arrives.' },
          { id: 'arjun', name: 'Bus Fan Arjun', what: 'Coach engines, routes and horns', followers: 180000, averageViews: 210000, audience: '94% men, all over the south', comments: 'Know the suspension by name', ads: '1 post in 12', note: 'Loves buses more than anyone alive. 94% men. I would happily hire him for the next brief.' },
          { id: 'chandrika', name: 'Inspector Chandrika (retired)', what: 'Practical safety, no drama', followers: 74000, averageViews: 60000, audience: '66% Telangana and Andhra, 71% women', comments: 'Long, personal, often thankful', ads: 'Never', note: 'She has never done an ad. I would pay for her time and leave the verdict to her.' },
          { id: 'sixty', name: 'Solo at Sixty', what: 'A retired teacher travels alone', followers: 47000, averageViews: 40000, audience: '61% south India, mostly women over 40', comments: '"I showed this to my husband"', ads: '1 post in 14', note: 'My fourth name. Slightly older than the brief, and I would try to move the brief.' },
          { id: 'owl', name: 'Night Owl Eats', what: 'Bengaluru after midnight', followers: 340000, averageViews: 160000, audience: '77% Bengaluru, evenly split', comments: 'Argue about dosa', ads: '1 post in 4', note: 'Right city, right hour, wrong subject. People would remember the dosa.' },
          { id: 'streets', name: 'Safe Streets Daily', what: 'Reposts frightening street footage', followers: 520000, averageViews: 480000, audience: '58% women, all India', comments: 'Angry and afraid', ads: '1 post in 7', note: 'The views come from fear. Stand next to that and you have told women exactly where bad things happen.' },
        ],
        mine: [
          { id: 'lakshmi', why: 'She takes the bus anyway. One honest journey, door to door, including the boarding point at 10.40 pm, which is the part everyone actually worries about. Posted days later, with no date or seat number.' },
          { id: 'amma', why: 'Plenty of night buses begin with a phone call home. This is that phone call, and it is funny, so it gets sent to the person who needs it.' },
          { id: 'chandrika', why: 'She rides first. We pay for her ticket and her time, she says so on screen, and the fee is the same if she hates it. No script, no approval. If the client says no to that, we should fix the bus first.' },
        ],
        mistake: { id: 'streets', why: 'Safe Streets Daily looks perfect on a spreadsheet: women, safety, nearly half a million views. But its audience is there to be frightened, and a brand that appears in that feed borrows the feeling. Good numbers, wrong emotion. No spreadsheet has a column for that, so I read the comments.' },
        plan: { videosEach: 2, split: '₹7 lakh for the three of them, ₹6.5 lakh for ads, ₹1.5 lakh kept back until the Inspector has given her verdict.', aim: 'The ads follow the three routes, on the days before long weekends.' },
        closing: 'If you chose Solo at Sixty, I would ask the client for more money and try to give you four.',
      },
    ],
  },

  /* ------------------------------------------------------- HOUSE RULES -- */
  rules: [
    { sample: true, rule: 'Average views before follower counts.', because: 'Followers are a guest list. Views are who came.' },
    { sample: true, rule: "If the creator wouldn't say it, rewrite it.", because: 'Their audience will spot your sentence in under a second.' },
    { sample: true, rule: 'Six recent posts, each at least a week old.', because: 'No pinned ones, no boosted ones. That is an average you can plan with.' },
    { sample: true, rule: 'Read the comments before the media kit.', because: 'One of them was written to impress you.' },
    { sample: true, rule: 'One message per video.', because: 'The other four can live in the caption, with the other captions nobody reads.' },
    { sample: true, rule: 'Always say it is an ad.', because: 'People forgive an ad. They do not forgive a trick.' },
    { sample: true, rule: 'Pay creators on time.', because: 'Their rent is not due in 90 days.' },
    { sample: true, rule: 'Report the bad week too.', because: 'It is usually the one with something in it.' },
  ],

  services: [
    { sample: true, name: 'Strategy', what: 'What should change, for whom, and whether creators are the right way to do it. Sometimes they are not, and I say so.', get: 'A two-page plan with one number we agree to be judged on.' },
    { sample: true, name: 'Discovery and vetting', what: 'I watch at least twenty videos and read the comments before a name reaches you.', get: 'A shortlist with average views, audience location, ad history and my honest reservations.' },
    { sample: true, name: 'Negotiation and contracts', what: 'Fees, usage rights, exclusivity, deadlines and what happens if it rains.', get: 'Signed agreements in plain language, with ad rights priced separately and given an end date, before filming.' },
    { sample: true, name: 'Creative briefing', what: 'One page. What to say, what not to say, and a large space marked "yours".', get: 'A brief the creator reads to the end.' },
    { sample: true, name: 'Production', what: 'Schedules, products, locations, first cuts, feedback collected into one message instead of nine.', get: 'Videos on time, with one round of notes that everyone can follow.' },
    { sample: true, name: 'Paid amplification', what: 'Put ad money behind videos that already work, from the creator’s own account.', get: 'An ad plan, and organic and paid results reported separately.' },
    { sample: true, name: 'Reporting', what: 'What happened, what it cost, what I would do next, and how each rate was worked out.', get: 'A short report your finance team can check.' },
  ],

  /* ---------------------------------------------------------- MY PLACE -- */
  about: {
    sample: true,
    portraitAlt: 'Illustrated portrait of Alex Rowe at a window in the evening, holding a cup of tea.',
    bio: [
      "I started in breakfast radio, where I learned that people will forgive almost anything except being talked at. Then I managed creators, so I have sat on the other side of the brief and read it twice looking for the point.",
      "Now I put the two together. I live in Mumbai, in a building where everyone knows which chemist is open and whose nephew can fix a fridge. That's the business I am in, really. I find the person people already ask.",
    ],
    objects: [
      { id: 'cat', name: 'The cat', story: 'Her name is Organic. She has reached every shelf in this flat and I have never paid for it.' },
      { id: 'radio', name: 'The radio', story: 'From my first job. We had forty seconds between songs to make somebody care. I still brief to forty seconds.' },
      { id: 'notes', name: 'The wall of notes', story: 'Real comments that made me laugh or changed my mind. The best one says "I don’t even like pickle and I have ordered pickle."' },
      { id: 'plant', name: 'The money plant', story: 'A present from a client. No money so far, but it does nothing for months and then there is a leaf, which is also how most good accounts grow.' },
      { id: 'steel', name: 'The steel tins', story: 'Labelled turmeric, chilli and salt. They contain cables, SIM cards and lapel microphones. Guests cook at their own risk.' },
      { id: 'ledger', name: 'The notebook', story: 'Every campaign that went wrong gets one page. It is the most useful thing I own. Ask me about page four.' },
    ],
    timeline: [
      { when: '2023 to now', what: 'Independent influencer marketing specialist, Mumbai', learned: 'How to say no to a budget.' },
      { when: '2020 to 2023', what: 'Influencer marketing manager, a creative agency, Mumbai', learned: 'How to run nine creators and one spreadsheet.' },
      { when: '2018 to 2020', what: 'Creator manager, a talent company, Mumbai', learned: 'What a bad brief feels like when you receive it.' },
      { when: '2016 to 2018', what: 'Assistant producer, breakfast radio, Pune', learned: 'Forty seconds is plenty.' },
    ],
    practical: [
      { label: 'Works from', value: 'Mumbai. Remote is fine, and I travel for shoots' },
      { label: 'Can start', value: 'Freelance in two weeks, full time in two months' },
      { label: 'Speaks', value: 'English, Hindi and Marathi' },
      { label: 'My fee', value: 'One fixed price per campaign, agreed before we start. It depends on the number of creators and markets, not on views' },
      { label: 'How we start', value: 'A 20-minute call, then a two-page plan you can keep' },
      { label: 'Has led', value: 'A team of three, at the agency, from 2021 to 2023' },
    ],
    industries: ['Beauty', 'Food and drink', 'Fashion', 'Finance', 'Travel', 'Entertainment'],
    tools: ['Instagram and YouTube insights', 'Meta Ads Manager', 'Google Sheets', 'Google Analytics 4', 'Modash', 'CapCut', 'A telephone'],
  },

  /* ---------------------------------------------------------- THE DOOR -- */
  contact: {
    line: 'You have walked the whole street. You may as well come in.',
    reasons: [
      { id: 'campaign', label: 'A campaign', subject: 'A campaign for {name}', body: "Hello {first},\n\nWe'd like to talk about a campaign.\n\nBrand:\nWho we want to reach:\nWhat should change:\nRough budget and dates:\n\nThank you," },
      { id: 'role', label: 'A role to fill', subject: 'A role you might like', body: 'Hello {first},\n\nWe are hiring and thought of you.\n\nCompany:\nRole:\nLocation:\nFull-time or freelance:\n\nIs there a good time to talk?\n\nThank you,' },
      { id: 'creator', label: "I'm a creator", subject: 'Hello from a creator', body: "Hello {first},\n\nI make videos about:\nYou can watch them here:\nI'm based in:\nBrands I would actually recommend:\n\nThank you," },
      { id: 'hello', label: 'Just hello', subject: 'Hello from the street', body: 'Hello {first},\n\nI walked down your street and wanted to knock.\n\n' },
    ],
  },

  /* ----------------------------------------------------- TESTIMONIALS --
     Hidden until real ones exist. Add one like this and set sample to false:
     { sample: false, quote: '...', name: '...', role: '...' }, */
  testimonials: [],
};
