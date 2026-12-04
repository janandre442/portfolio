/* config.js: YOUR CONTENT. Edit this file to change your links, projects, clients, experience and skills.
   It's plain data, so keep the quotes, commas and brackets exactly as they are.
   Images live in assets/images/. */

const SITE = {
  name: 'Jan Andre T. Babilonia',
  email: 'janandre442@gmail.com',
  formspreeId: '',                           // TODO: e.g. 'xyzabcd' from formspree.io. Leave '' to use email (mailto) instead
  // Contact icons. Paste the full link (starting with https://) between the quotes.
  // An icon with an empty link is hidden until you fill it in. The email icon uses the email above.
  onlinejobs: 'https://www.onlinejobs.ph/jobseekers/info/3512310',
  github: 'https://github.com/janandre442',
  facebook: 'https://www.facebook.com/andre.babilonia.18/'
};

/* Projects. Categories: web, mobile, desktop, it.
   Real projects: put screenshots in the assets folder and set img. featured:true makes a big card.
   Cards marked sample:true are templates. They stay hidden while SHOW_SAMPLES is false. */
const SHOW_SAMPLES = false;
const PROJECTS = [
  {title:'The House of Nixxos', cat:'web', client:true, featured:true,
   tech:['HTML','CSS','JavaScript','Firebase'],
   desc:'An online ordering website for a handmade satin flower and gift shop in Kidapawan City. Customers browse bouquet designs, build their own by choosing the size, flowers, colors and add-ons, place an order, and track it. The orders are stored in Firebase Firestore.',
   link:'https://house-of-nixxos.web.app/', img:'assets/images/house-of-nixxos.webp', bg:'#fbf6f0'},   // bg = the screenshot's background colour, fills any space around it
  {title:'Firebase Login and Dashboard', cat:'web', sample:true, tech:['HTML','CSS','JavaScript','Firebase'], desc:'A small web app with sign-up, login and a personal dashboard, built on Firebase Authentication and Firestore.', link:''},
  {title:'Responsive Shop Landing Page', cat:'web', sample:true, tech:['HTML','CSS','JavaScript'], desc:'A one-page site for a local shop that adjusts cleanly from phone to desktop.', link:''},
  {title:'Flutter Task Tracker', cat:'mobile', sample:true, tech:['Flutter','Dart','SQLite'], desc:'A to-do app that saves tasks on the phone with SQLite and sorts them by due date.', link:''},
  {title:'Inventory Desktop App', cat:'desktop', sample:true, tech:['C#','SQLite'], desc:'A Windows app for adding, editing and searching stock records, with low-stock alerts.', link:''},
  {title:'PC Build and Windows Setup', cat:'it', sample:true, tech:['Hardware','Windows','Drivers'], desc:'Assembled a desktop from parts, installed Windows and drivers, and ran stability checks.', link:''},
  {title:'Small Office Network', cat:'it', sample:true, tech:['Router','Switch','IP addressing'], desc:'Set up and tested a basic office network with IP addressing and shared internet access.', link:''},
  {title:'Python File Organizer', cat:'desktop', sample:true, tech:['Python'], desc:'A script that sorts a messy downloads folder into subfolders by file type.', link:''}
];

/* Clients: add real ones only, e.g. {name:'Shop Name', work:'Website', initials:'SN'}. Empty shows an honest "first clients" card. */
const CLIENTS = [
  {name:'The House of Nixxos', work:'Online ordering website · Kidapawan City', initials:'N', link:'https://house-of-nixxos.web.app/'}
];

const EXPERIENCE = [
  {title:'Computer Systems Servicing NC II', org:'TESDA · National certification', when:'May 2024', desc:'Formal training in installing and configuring computer systems, setting up networks and servers, and maintaining and repairing computers.'},
  {title:'Web application development', org:'Self-directed projects', when:'Ongoing', desc:'Building responsive pages and small web apps with HTML, CSS and JavaScript, plus Firebase, database integration and user authentication.'},
  {title:'Programming practice', org:'Mobile, desktop and console apps', when:'Ongoing', desc:'Mobile apps in Flutter and Dart, desktop apps in C# with SQLite, and exercises in C++ and Python.'},
  {title:'AI-assisted development', org:'ChatGPT · Claude · Google Gemini', when:'Ongoing', desc:'Using AI tools for coding help, debugging, technical research and learning new technologies.'}
];

const STACK = [
  {name:'IT support & hardware', level:'Formal training · TESDA NC II', items:['Hardware troubleshooting','Computer assembly','OS installation','Software installation','Maintenance','Basic networking','Network configuration','Network troubleshooting']},
  {name:'Web development', level:'Building with', items:['HTML','CSS','JavaScript','Firebase','Responsive design','Database integration','Auth (concepts)']},
  {name:'Programming', level:'Studied and practiced', items:['Dart','Flutter','C#','C++','Python','SQLite']},
  {name:'Tools & AI', level:'Use regularly', items:['Git','GitHub','ChatGPT','Claude','Gemini']}
];

const COMPETENCIES = [
  {h:'Core competencies', s:['Install and configure computer systems','Set up computer networks','Set up computer servers','Maintain and repair computer systems and networks']},
  {h:'Common competencies', s:['Apply quality standards','Perform computer operations','Perform mensuration and calculation','Prepare and interpret technical drawing','Use hand tools','Terminate and connect electrical wiring and electronic circuits','Test electronic components']},
  {h:'Basic competencies', s:['Participate in workplace communication','Work in a team environment','Practice career professionalism','Practice occupational health and safety']}
];
