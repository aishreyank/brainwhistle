/* The people in Name Drop and Small Talk: made-up names, facts and drawn faces. Nobody here is real. */
(function () {
  'use strict';
  const W = window.W, A = W.art;
  // "Ravi Raju | Anil Arun" makes two groups. Surnames that suit a group can follow a colon.
  // A star means a headscarf may suit, and a star or plus means no bindi.
  const groups = text => text.trim().split('|').map(g => {
    const [first, ends] = g.replace(/[*+]/, '').split(':').map(t => t.trim().split(/\s+/));
    return Object.assign(first, { ends, scarf: g.includes('*'), plain: /[*+]/.test(g) });
  });

  // Names sit in groups that are easy to mix up. Three sets: short, longer, and hard.
  // These come from all over India.
  const names = {
    f: [
      groups('Priya Riya Supriya | Anita Amita Vanita | *Sara Zara Zoya | *Aisha Amina Afreen | +Simran Jasleen Gurleen | +Mary Maria Mercy | Tara Tanvi Tanya | Seema Reema Reena | Neelam Nikita Naina | Swati Smita Smriti | Meera Meena Leena'),
      groups('Aishwarya Akshara Aparajita | *Shabana Shabnam Shaheen | *Farida Fatima Farzana | Madhuri Madhavi Malini | Deepika Radhika Ritika | Meenakshi Kamakshi Visalakshi | Sharmila Urmila Nirmala | Amrita Arpita Archana | *Tabassum Tasneem Tahira | +Rosamma Annamma Aleyamma | Shraddha Shruti Sravani | Pratibha Pratima Prerna'),
      groups('Sharmishtha Shatarupa Sreelekha: Chatterjee Mukherjee | Thenmozhi Tamilselvi Tamilarasi: Subramanian Sundaram | Sreelakshmi Sreedevi Sreekutty: Nair Nambiar | *Mehrunnisa Zebunnisa Badrunnisa: Ansari Qureshi | +Harsimran Harinder Hardeep: Ahluwalia Aulakh | +Philomina Thresiamma Kunjamma: Kurian Kuruvilla | Priyadarshini Priyamvada Priyanka: Mishra Mohanty | Mrinalini Mandakini Mayuri: Gokhale Gadgil | Satyavathi Saraswathi Sarojini: Reddy Naidu | Shakuntala Sulochana Susheela: Sharma Verma')
    ],
    m: [
      groups('Rahul Rohan Rohit | Imran Irfan Imtiaz | Salim Salman Sameer | Arjun Aryan Arnav | Vikram Vikas Vivek | Jacob Joseph Joel | Gurpreet Harpreet Manpreet | Sachin Sagar Sahil | Kunal Kamal Kapil | Amir Asif Arif | Tarun Tushar Tanmay'),
      groups('Siddharth Samarth Shaurya | Abhishek Abhijit Abhinav | Mahmood Mustafa Munawar | Karthik Kaushik Karthikeyan | Balwinder Sukhwinder Rajwinder | Debashish Debabrata Dipankar | Senthil Selvam Saravanan | Ashutosh Alok Animesh | Sebastian Stephen Stanley | Rajendra Surendra Mahendra | Devendra Dharmendra Jitendra | Faizal Fahad Farhan'),
      groups('Soumyadeep Soumitra Saptarshi: Chatterjee Mukherjee | Balamurugan Balachandran Bhaskaran: Iyer Iyengar | Thiruvengadam Thirumalai Thiagarajan: Subramanian Sundaram | Unnikrishnan Ramakrishnan Radhakrishnan: Nair Nambiar | Zulfikar Zahiruddin Zainuddin: Ansari Qureshi | Gurcharan Gurbachan Gurvinder: Ahluwalia Aulakh | Purushottam Pandurang Pundalik: Gokhale Gadgil | Venkateswarlu Veerabhadra Viswanadham: Reddy Naidu | Harishchandra Hariprasad Hariharan: Sharma Verma | Jagannath Jagadananda Jagabandhu: Mishra Mohanty | Kuriakose Varghese Geevarghese: Kurian Kuruvilla')
    ]
  };
  // Names from Karnataka. About half the people come from here.
  const local = {
    f: [
      groups('Asha Usha Isha | Rekha Radha Ramya | Geetha Girija Gowri | Kavya Kala Kamala | Divya Deepa Diya | Sudha Suma Sushma | Veena Vani Vidya | Pooja Prema Padma | Nisha Neha Nithya | Megha Medha Manju | Roopa Rani Rohini'),
      groups('Sandhya Sangeetha Sanjana | Bhavana Bhavani Bhagya | Kaveri Kalyani Kalpana | Shobha Shubha Shanta | Nandini Nalini Namratha | Vasudha Vasanthi Varsha | Pallavi Pavithra Parvathi | Ashwini Anjali Anusha | Chaitra Chandana Chitra | Savitha Sunitha Sumithra | Jayanthi Jayashree Janaki | Manjula Malathi Mamatha'),
      groups('Vijayalakshmi Varalakshmi Bhagyalakshmi | Rajeshwari Parameshwari Bhuvaneshwari | Annapoorna Aparna Anupama | Chandrakala Chandrika Chandramma | Sharadamma Shantamma Savithramma | Jayalakshmi Nagalakshmi Dhanalakshmi | Kamalamma Kalavathi Kamalakshi | Poornima Pushpavathi Padmavathi | Indumathi Indrani Indira | Hemavathi Hemalatha Hamsaveni')
    ],
    m: [
      groups('Ramesh Suresh Mahesh | Ravi Raju Raghu | Kiran Karan Kishan | Ajay Abhay Akshay | Vijay Vinay Vinod | Anil Arun Amit | Ganesh Girish Gopal | Mohan Madhu Manoj | Naveen Nagesh Nitin | Harish Hari Hemanth | Darshan Deepak Dinesh'),
      groups('Manjunath Mahadev Madhusudan | Prakash Prashanth Pradeep | Basavaraj Bhaskar Balakrishna | Santosh Sandeep Sanjay | Chandan Chethan Charan | Nagaraj Nataraj Narayan | Shivanna Shivaraj Shivakumar | Puneeth Pavan Pramod | Rakshith Rajesh Rajeev | Somashekar Sudarshan Srinath | Venkatesh Vishwanath Vishal | Jagadish Jayanth Janardhan'),
      groups('Raghavendra Ramachandra Rajashekar | Mallikarjuna Muniyappa Mrutyunjaya | Venkataramana Venkatachala Venkatappa | Shivarudrappa Shivamurthy Shivashankar | Krishnamurthy Krishnappa Keshavamurthy | Satyanarayana Suryanarayana Somanatha | Channabasappa Channakeshava Chandrashekar | Siddalingaiah Siddappa Siddeshwara | Hanumanthappa Hanumantha Halappa | Gangadhar Gurumurthy Govindaraju | Nanjundaswamy Nanjundappa Narasimhappa | Thimmappa Thippeswamy Thimmaraju')
    ]
  };
  const last = groups('Hegde Hebbar | Shetty Shenoy | Kulkarni Kamath | Patil Pai | Bhat Bhandary | Nayak Nadig | Hiremath Hosamani | Angadi Acharya | Desai Deshpande | Joshi Jois | Rao Rai | Gowda Gatti');
  // Each pair is easy to swap in your head. "Who" goes in front to make the question.
  const facts = [
    ['plays the veena', 'plays the violin'], ['grows coffee', 'grows coconuts'], ['drives an auto', 'drives a bus'],
    ['makes filter coffee', 'makes Mysore pak'], ['teaches Kannada', 'teaches chemistry'], ['keeps bees', 'keeps cows'],
    ['performs Yakshagana', 'performs magic'], ['collects stamps', 'collects old coins'], ['speaks Tulu', 'speaks Konkani'],
    ['paints murals', 'paints portraits'], ['plays cricket', 'plays kabaddi'], ['grew up in Mysuru', 'grew up in Mangaluru'],
    ['swims at dawn', 'runs at dawn'], ['has twin sons', 'has twin sisters'], ['writes crosswords', 'writes poems'],
    ['grew up in Hubballi', 'grew up in Hassan'], ['weaves silk', 'weaves baskets'], ['mends clocks', 'mends radios']
  ];

  const styles = { f: ['long', 'bob', 'bun', 'curls', 'pony', 'braids', 'pixie'], m: ['short', 'quiff', 'bald', 'part', 'afro', 'topcurl', 'turban', 'beanie'] };
  const skins = ['#ffd9bd', '#f2bd94', '#dca077', '#bd7c52', '#935a38', '#6f402a'];
  const hairs = ['#1f1619', '#1f1619', '#35201a', '#4a2a1c', '#b9b4b4'];
  const cloths = ['#d63f2e', '#f5b921', '#2a62c9', '#1c8f63', '#7d4bb3', '#e77fa3', '#7f9db3'];

  const cap = '<path d="M31 62Q27 22 60 22T89 62Q86 43 73 40 52 43 41 40 34 47 31 62z"/>';
  const parted = '<path d="M31 64Q29 24 60 24T89 64Q84 44 60 31 36 44 31 64z"/>';
  const dots = list => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  // [behind the head, in front of it]
  const hair = {
    long: ['<path d="M25 62Q20 15 60 15T95 62V108H25z"/>', parted],
    bob: ['<path d="M23 62Q18 15 60 15T97 62V82Q90 92 78 86H42Q30 92 23 82z"/>', '<path d="M31 60Q28 21 60 21T89 60L87 49H33z"/>'],
    bun: [dots([[60, 13, 14]]), '<path d="M31 60Q29 22 60 22T89 60Q82 36 60 35 38 36 31 60z"/>'],
    curls: [dots([[28, 48, 14], [34, 30, 14], [50, 19, 14], [70, 19, 14], [86, 30, 14], [92, 48, 14], [26, 66, 13], [94, 66, 13], [29, 83, 12], [91, 83, 12]]), dots([[40, 36, 9], [53, 31, 9], [67, 31, 9], [80, 36, 9]])],
    pony: ['<path d="M80 24q32 0 27 40-3 24-15 38-2-22-12-34z"/>', '<path d="M31 62Q25 20 60 20T89 62Q88 42 76 34 50 52 31 62z"/>'],
    braids: [[27, 93].map(x => [66, 77, 88, 99, 110].map(y => `<ellipse cx="${x}" cy="${y}" rx="8" ry="7"/>`).join('')).join(''), parted],
    pixie: ['', '<path d="M30 68Q20 18 62 18 98 20 90 66 88 50 80 41 58 54 38 45 33 54 30 68z"/>'],
    scarf: ['<path d="M21 66Q17 12 60 12T99 66Q99 102 84 114H36Q21 102 21 66z"/>', '<path fill-rule="evenodd" d="M21 66Q17 12 60 12T99 66Q99 102 84 114H36Q21 102 21 66zM60 33Q35 35 35 62 36 92 60 93 84 92 85 62 85 35 60 33z"/>'],
    short: ['', cap],
    quiff: ['', '<path d="M31 58Q28 32 39 25 48 5 78 11 95 18 89 58 86 43 78 38 54 43 41 38 34 45 31 58z"/>'],
    bald: ['', ''],
    part: ['', '<path d="M31 62Q24 20 56 19 94 17 89 62 87 46 80 42 58 42 45 29 41 46 31 62z"/>'],
    afro: [dots([[60, 42, 39]]), '<path d="M31 58Q34 30 60 30T89 58Q80 42 60 41 40 42 31 58z"/>'],
    topcurl: ['', dots([[36, 37, 9], [45, 26, 11], [60, 21, 12], [75, 26, 11], [84, 37, 9], [55, 33, 8], [68, 33, 8]])],
    turban: ['', '<path d="M26 52Q19 10 60 8T94 52Q79 36 60 30 41 36 26 52z"/><path d="M60 30Q42 20 31 34M60 30Q78 18 89 32M60 30Q56 16 64 9" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2.5" stroke-linecap="round"/>'],
    beanie: ['', '<path d="M30 44Q28 10 60 10T90 44z"/><rect x="26" y="38" width="68" height="12" rx="5"/><path d="M36 40v8M46 40v8M56 40v8M66 40v8M76 40v8M86 40v8" stroke="#000" stroke-opacity=".22" stroke-width="2.5"/>']
  };
  const hats = ['scarf', 'turban', 'beanie'];
  const mouths = ['<path d="M49 79q11 10 22 0"/>', '<path d="M52 81h16"/>', '<path d="M48 77q12 16 24 0z" fill="#fff"/>'];

  A.person = ({ style, skin, tint, cloth, glasses = 0, beard = 0, spots = 0, mouth = 0, rings = 0, bindi = 0 }) => {
    const dark = W.mix(skin, '#3a0d1d', 0.22), [back, front] = hair[style], grey = hats.includes(style) ? '#2b1a1c' : tint;
    return `<g fill="${W.mix(tint, '#1a0410', 0.18)}">${back}</g>
      <path d="M12 134q3-29 34-32h28q31 3 34 32z" fill="${cloth}"/><path d="M50 84h20v18q-10 11-20 0z" fill="${dark}"/>
      ${style === 'scarf' ? '' : `<g fill="${skin}"><circle cx="31" cy="63" r="6"/><circle cx="89" cy="63" r="6"/></g>`}
      <path d="M60 27Q89 27 89 58 88 94 60 96 32 94 31 58 31 27 60 27z" fill="${skin}"/><path d="M66 27Q89 29 89 58 88 92 64 96 82 82 80 56 80 36 66 27z" fill="${dark}" opacity=".35"/>
      ${beard === 1 ? `<path d="M31 62Q33 100 60 101T89 62Q85 74 75 73 60 67 45 73 35 74 31 62z" fill="${grey}"/><path d="M49 77q11-4 22 0 0 10-11 10T49 77z" fill="${skin}"/>` : ''}
      ${spots ? `<g fill="${dark}"><circle cx="41" cy="70" r="1.6"/><circle cx="46" cy="73" r="1.6"/><circle cx="74" cy="73" r="1.6"/><circle cx="79" cy="70" r="1.6"/></g>` : ''}
      <g fill="#22141a"><circle cx="48" cy="60" r="3.3"/><circle cx="72" cy="60" r="3.3"/></g>
      <g fill="none" stroke="#22141a" stroke-width="2.6" stroke-linecap="round"><path d="M42 51q6-4 11-1M67 50q5-3 11 1"/><g stroke="#7a2230">${mouths[mouth]}</g></g>
      <path d="M60 60q-5 9 1 10" fill="none" stroke="${W.mix(skin, '#3a0d1d', 0.45)}" stroke-width="2.4" stroke-linecap="round"/>
      ${beard === 2 ? `<path d="M44 78q8-9 16-4 8-5 16 4-9 3-16-1-7 4-16 1z" fill="${grey}"/>` : ''}
      ${bindi ? '<circle cx="60" cy="50" r="2.6" fill="#b3122a"/>' : ''}<g fill="${tint}">${front}</g>
      ${glasses ? `<g fill="#fff" fill-opacity=".1" stroke="#22141a" stroke-width="2.8">${glasses === 1 ? '<circle cx="48" cy="60" r="9.5"/><circle cx="72" cy="60" r="9.5"/>' : '<rect x="37" y="52" width="20" height="15" rx="3"/><rect x="63" y="52" width="20" height="15" rx="3"/>'}<path d="M57 60h6" fill="none"/></g>` : ''}
      ${rings && style !== 'scarf' ? '<g fill="#ffd23f"><circle cx="31" cy="73" r="3.4"/><circle cx="89" cy="73" r="3.4"/></g>' : ''}`;
  };
  A.portrait = look => A.svg(120, 134, A.person(look)).replace('<svg', '<svg preserveAspectRatio="xMidYMax meet"');

  const P = W.people = { names, local, last, facts, styles, skins, hairs, cloths };
  P.tier = L => (L < 4 ? 0 : L < 8 ? 1 : 2);
  P.look = (kind, style, plain) => ({
    style, skin: W.pick(skins), tint: W.pick(hats.includes(style) ? cloths : hairs), cloth: W.pick(cloths),
    glasses: W.pick([0, 0, 1, 2]), beard: kind === 'm' ? W.pick([0, 0, 1, 2]) : 0, spots: W.pick([0, 0, 1]), mouth: W.int(0, 2), rings: kind === 'f' ? W.int(0, 1) : 0, bindi: kind === 'f' && !plain ? W.int(0, 1) : 0
  });
  // A group of people with different hair, different names and different facts.
  // alike puts two easily confused names in the same group.
  P.cast = (n, { tier = 0, alike = false, full = false, facts: k = 0 } = {}) => {
    const first = W.int(0, 1), kinds = W.range(n).map(i => ((i + first) % 2 ? 'm' : 'f'));
    const hairdos = { f: W.shuffle(styles.f), m: W.shuffle(styles.m) };
    // One name from each group, half of them local. If names should be alike, the first two share a group.
    const bag = {};
    for (const g of ['f', 'm']) {
      const take = (set, near, k) => W.shuffle(set).slice(0, k).map(name => ({ name, near, set }));
      const sets = [[local, true], [names, false]].map(([from, near]) => W.shuffle(from[g][tier]).flatMap((set, i) => take(set, near, alike && i === 0 ? 2 : 1)));
      const [a, b] = W.shuffle(sets);
      bag[g] = W.range(Math.min(a.length, b.length)).map(i => (i > 1 && Math.random() < 0.5 ? b : a)[i]);
    }
    const surnames = W.shuffle(last);
    const about = k < 2 ? W.shuffle(facts.map(f => W.pick(f))) : W.shuffle(facts).slice(0, Math.ceil(n * k / 2)).flat();
    // Nobody says two things of the same kind, such as growing up in two places.
    const kind = f => f.split(' ')[0];
    let mixed, scarf = '';
    do { mixed = W.shuffle(about.slice(0, n * k)); } while (k > 1 && W.range(n).some(i => kind(mixed[i * 2]) === kind(mixed[i * 2 + 1])));
    return W.shuffle(kinds.map((kind, i) => {
      const { name, near, set } = bag[kind].shift(), family = full ? W.pick(set.ends || surnames.shift()) : '';
      // Only one person in a group wears a headscarf, so nobody is hard to tell apart.
      const style = set.scarf && !scarf && Math.random() < 0.6 ? (scarf = 'scarf') : hairdos[kind].shift();
      return { kind, near, name, family, label: full ? `${name} ${family}` : name, look: P.look(kind, style, set.plain), facts: mixed.slice(i * k, i * k + k) };
    }));
  };
  // The right name plus wrong ones: near misses, then others from the same group, then strangers.
  P.options = (who, cast, count, { tier = 0, alike = false, full = false } = {}) => {
    const pool = (who.near ? local : names)[who.kind][tier], ends = x => pool.find(g => g.includes(x)).ends, near = W.shuffle(pool.find(g => g.includes(who.name)).filter(x => x !== who.name));
    const with_ = (a, b) => (full ? `${a} ${b}` : a), out = new Set([who.label]);
    const add = list => list.forEach(x => { if (out.size < count) out.add(x); });
    if (full) { add([with_(who.name, (ends(who.name) || last.find(p => p.includes(who.family))).find(x => x !== who.family)), with_(near[0], who.family)]); }
    else if (alike) add(near.slice(0, count > 4 ? 2 : 1));
    add(W.shuffle(cast.filter(q => q !== who && q.kind === who.kind)).map(q => q.label));
    add(W.shuffle(pool.flat()).map(x => with_(x, W.pick(ends(x) || W.pick(last)))));
    return W.shuffle([...out]);
  };
})();
