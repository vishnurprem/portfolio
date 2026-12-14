/**
 * Content for the sketch site (/sketch).
 *
 * Every line here is taken from Vishnu's own published material:
 *  - Palletline: "Case Study.docx" and the Figma case study (PaletlineTemplate)
 *  - ProTwin: the Figma case study (Protwin Case Study, visible layers only)
 *  - Other work + links: the live vishnurprem.com
 * Nothing is estimated or rounded. Open conflicts are listed in SOURCE_NOTES.
 */

export type Figure = { src: string; alt: string; caption: string; w: number; h: number };

export type Block =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "steps"; items: { title: string; text: string }[] }
  | { type: "quote"; text: string; by: string }
  | { type: "figure"; figure: Figure }
  | { type: "figures"; figures: Figure[] }
  | { type: "decision"; situation: string; options: string[]; decision: string; why: string }
  /** a row of phone screens */
  | { type: "phones"; figures: Figure[] }
  /** a live, clickable prototype embedded in an iframe */
  | { type: "prototype"; src: string; title: string; caption: string; height: number }
  | { type: "protoRow"; items: { src: string; title: string; caption: string; height: number }[] }
  /** a short looping, muted video in a phone-shaped frame */
  | { type: "video"; src: string; poster: string; label: string; w: number; h: number }
  /** Lottie animations from /public/prototypes/motion, played in a grid */
  | { type: "lottie"; items: { src: string; label: string; dark?: boolean }[] }
  /** a visible gap: content still to be supplied by Vishnu */
  | { type: "placeholder"; text: string };

export type Section = { id: string; kicker: string; title: string; blocks: Block[] };

export type CaseStudy = {
  slug: string;
  index: string;
  title: string;
  headline: string;
  summary: string;
  /** Optional paragraph shown under the headline on the case study page. */
  intro?: string;
  tags: string[];
  meta: { label: string; value: string }[];
  tldr: string[];
  metrics: { value: string; label: string }[];
  hero: Figure;
  sections: Section[];
};

const P = "/images/work/palletline";
const T = "/images/work/protwin";
const SR = "/images/work/speedradio";
const PO = "/images/work/polaris";

/** A phone screen at its exported size (390 × 844 unless given). */
const phone = (name: string, alt: string, caption: string, w = 390, h = 844): Figure => ({
  src: `${SR}/${name}.webp`,
  alt,
  caption,
  w,
  h,
});

export const caseStudies: CaseStudy[] = [
  {
    slug: "speedradio",
    index: "01",
    title: "SpeedRadio",
    headline: "I led design for how people discover, listen to, and respond to spoken clips of a minute or less across mobile and web.",
    summary:
      "I led design across the first-listen journey for SpeedRadio, a social audio product built around spoken clips of a minute or less. The work connected three moments: getting a guest to their first clip, helping new listeners find voices worth following, and keeping playback predictable as they moved through the product.",
    tags: ["Consumer mobile", "Onboarding", "Stakeholder reviews", "Prototyping"],
    meta: [
      {
        "label": "Role",
        "value": "Product Design Lead"
      },
      {
        "label": "Year",
        "value": "October 2025–present"
      },
      {
        "label": "Platforms",
        "value": "iOS · Android · Web · CarPlay / Android Auto"
      },
      {
        "label": "Scope",
        "value": "Product UI · Onboarding · Prototypes · Developer handoff"
      },
      {
        "label": "Working with",
        "value": "The CEO, developers and the content team, directly"
      },
      {
        "label": "Tools",
        "value": "Figma · Lottie · HTML prototypes"
      }
    ],
    tldr: [
      "The challenge: help a guest reach a first clip, find voices worth following, and move through the product without competing audio.",
      "I owned the first-listen flows, cross-platform screens and interaction prototypes, working directly with the CEO and developers.",
      "The design and handoff work simplified the feed, populated the first-session story tray, and specified resumable onboarding. The prototypes below show the decisions and interaction behaviour."
    ],
    metrics: [
      {
        "value": "1",
        "label": "audio source at a time, across the listening journey"
      }
    ],
    hero: {
      src: `${SR}/hero-v2.webp`,
      alt: "Two SpeedRadio phone screens: the red home with a row of story bubbles above a playing clip, and the Find people screen mixing people and Stations.",
      caption: "The new home with its story tray, and Find people.",
      w: 862,
      h: 1000,
    },
    sections: [
      {
        "id": "context",
        "kicker": "The product",
        "title": "Spoken clips. Under a minute.",
        "blocks": [
          {
            "type": "p",
            "text": "I led design across the first-listen journey for SpeedRadio, a social audio product built around spoken clips of a minute or less. The work connected three moments: getting a guest to their first clip, helping new listeners find voices worth following, and keeping playback predictable as they moved through the product."
          },
          {
            "type": "p",
            "text": "SpeedRadio plays short audio clips from real people and Stations, with captions that follow the voice. You swipe up for the next clip. A row of story bubbles across the top holds the people and Stations you follow, and the same app runs in the browser at speedradio.com."
          },
          {
            "type": "phones",
            "figures": [
              {
                "src": "/images/work/speedradio/v4-landing.webp",
                "alt": "SpeedRadio landing screen: the logo, the line Spoken clips. Under a minute., a fan of app screens with clip cards floating above them, and a Sign in with Google button.",
                "caption": "Landing.",
                "w": 900,
                "h": 2000
              },
              {
                "src": "/images/work/speedradio/v2-home.webp",
                "alt": "Home: story bubbles across the top and a playing clip with its caption, likes, comments and share.",
                "caption": "Home.",
                "w": 390,
                "h": 844
              },
              {
                "src": "/images/work/speedradio/v2-find-people.webp",
                "alt": "Find people: a search field, optional contacts, and suggestions mixing Stations and people with Follow buttons.",
                "caption": "Find people.",
                "w": 390,
                "h": 844
              },
              {
                "src": "/images/work/speedradio/v2-web-home.webp",
                "alt": "The same home in a mobile browser at speedradio.app.",
                "caption": "Mobile web.",
                "w": 390,
                "h": 900
              }
            ]
          }
        ]
      },
      {
        "id": "role",
        "kicker": "My role",
        "title": "Designer, prototyper and the person in the room",
        "blocks": [
          {
            "type": "list",
            "items": [
              "Design the app's screens and states across iOS, Android and the web, from onboarding to discovery, profiles and notifications.",
              "Present the work directly to the CEO, with the developers in the call, and own the follow-ups.",
              "Build interactive prototypes in HTML and Lottie, so flows can be felt, not just reviewed.",
              "Write handoff specs engineers build from, and design the in-car surfaces for CarPlay and Android Auto."
            ]
          }
        ]
      },
      {
        "id": "funnel",
        "kicker": "First visit",
        "title": "Get people listening before asking them to sign up",
        "blocks": [
          {
            "type": "p",
            "text": "I designed two entry paths. A direct visit introduces the product promise and offers a first clip. A shared link preserves the sender and the clip they chose. Both prototypes let a guest listen before asking them to sign up."
          },
          {
            "type": "protoRow",
            "items": [
              {
                "src": "/prototypes/speedradio/welcome-popup/index.html",
                "title": "SpeedRadio welcome popup prototype",
                "caption": "Welcome, for a first visit to speedradio.com.",
                "height": 860
              },
              {
                "src": "/prototypes/speedradio/share-popup/index.html",
                "title": "SpeedRadio shared-clip popup prototype",
                "caption": "Shared clip, when a friend sends you a link.",
                "height": 860
              }
            ]
          },
          {
            "type": "p",
            "text": "These are interactive design prototypes. Social-proof names and counts in the demonstrations are illustrative; a production version should display a claim only when the underlying activity and attribution support it."
          },
          {
            "type": "p",
            "text": "Once you sign up, the welcome email carries on from there. It has one job: get you to the first clip. So it says hello, shows the clip already lined up from the topics you picked, and gives you one button. The name in it is a stand-in."
          },
          {
            "type": "prototype",
            "src": "/prototypes/speedradio/welcome-email/index.html",
            "title": "SpeedRadio welcome email",
            "caption": "Welcome-email prototype: a single action to reach the first clip.",
            "height": 940
          },
          {
            "type": "p",
            "text": "Before settling on the welcome, I explored six directions for it, from live voices typing in to a giant 60 orbited by real clips. In every one the play button is visible and tappable from the first frame."
          },
          {
            "type": "figure",
            "figure": {
              "src": "/images/work/speedradio/v2-welcome-board.webp",
              "alt": "Board of welcome modal directions: the original card and six new directions, D1 to D6, plus the motion beats of D5 and D6.",
              "caption": "Welcome directions D1 to D6, with the first two seconds of D5 and D6.",
              "w": 2000,
              "h": 1406
            }
          }
        ]
      },
      {
        "id": "first-session",
        "kicker": "First session",
        "title": "Make the first session worth returning to",
        "blocks": [
          {
            "type": "decision",
            "situation": "A new listener had no followed accounts, so the story tray could begin with only a Find people prompt. In CEO reviews, the constraint was clear: home must not look empty.",
            "options": [
              "Leave the tray empty until someone follows accounts.",
              "Seed it with suggested people and Stations from the existing discovery API."
            ],
            "decision": "The review direction was to populate the tray from day one. I designed mixed suggestions and documented the API dependency for developers.",
            "why": "This gives listeners somewhere to start without requiring a new discovery service. I documented the mixed suggestions and API dependency in the handoff."
          },
          {
            "type": "phones",
            "figures": [
              {
                "src": "/images/work/speedradio/v2-home.webp",
                "alt": "Home with story bubbles: Find people, then Stations and people mixed together, each with a ring when there is something new.",
                "caption": "Story tray, mixed accounts.",
                "w": 390,
                "h": 844
              },
              {
                "src": "/images/work/speedradio/v2-find-people.webp",
                "alt": "Find people with suggestions mixing Stations and people, plus a share link instead of a QR code.",
                "caption": "Find people.",
                "w": 390,
                "h": 844
              },
              {
                "src": "/images/work/speedradio/v2-more-like.webp",
                "alt": "More like Travel Diaries: suggestions shown after following, with a mini player still playing at the bottom.",
                "caption": "More like this, while the clip keeps playing.",
                "w": 390,
                "h": 844
              }
            ]
          },
          {
            "type": "p",
            "text": "Before: an empty-following state led to Find people. After the stakeholder review: the tray mixes suggested people and Stations, and following an account opens more relevant suggestions. The screens below show that proposed first-session direction."
          },
          {
            "type": "p",
            "text": "Onboarding got shorter and safer. Politics and Find friends came out, Gender came in, and the progress bar is now six steps: Age, Gender, Topics, Stations, Profile and Setting up. Your answers are saved to your account after every step. Going back from Age asks whether you want to leave; leaving signs you out, and signing in again resumes at the exact step you left, answers kept."
          },
          {
            "type": "phones",
            "figures": [
              {
                "src": "/images/work/speedradio/v2-age.webp",
                "alt": "Onboarding step 1: How old are you? with age ranges and a note on why the real age is needed.",
                "caption": "1 · Age.",
                "w": 360,
                "h": 800
              },
              {
                "src": "/images/work/speedradio/v2-gender.webp",
                "alt": "Onboarding step 2: What's your gender? with four options.",
                "caption": "2 · Gender.",
                "w": 360,
                "h": 800
              },
              {
                "src": "/images/work/speedradio/v2-topics.webp",
                "alt": "Onboarding step 3: pick at least five topics from a searchable grid.",
                "caption": "3 · Topics.",
                "w": 360,
                "h": 800
              },
              {
                "src": "/images/work/speedradio/v2-stations.webp",
                "alt": "Onboarding step 4: follow suggested Stations.",
                "caption": "4 · Stations.",
                "w": 360,
                "h": 800
              }
            ]
          },
          {
            "type": "phones",
            "figures": [
              {
                "src": "/images/work/speedradio/v2-leave.webp",
                "alt": "Leave onboarding? dialog: You're a few steps away, with Continue onboarding and Leave and sign out.",
                "caption": "Back on Age asks first.",
                "w": 360,
                "h": 800
              },
              {
                "src": "/images/work/speedradio/v2-resume.webp",
                "alt": "Signed in again: back on Age with the earlier answer still selected and a Welcome back toast.",
                "caption": "Welcome back, answer kept.",
                "w": 360,
                "h": 800
              },
              {
                "src": "/images/work/speedradio/v2-moment.webp",
                "alt": "Made for the moment: explains physical activity and location before the system asks for permission.",
                "caption": "Explain before the system asks.",
                "w": 360,
                "h": 800
              }
            ]
          },
          {
            "type": "figure",
            "figure": {
              "src": "/images/work/speedradio/v2-onboarding-board.webp",
              "alt": "The onboarding v2 board: the full flow on Android and iOS, the back, leave and resume paths on both, and the mobile web version.",
              "caption": "The whole flow, drawn for Android, iOS and mobile web, with the leave and resume paths.",
              "w": 2000,
              "h": 1451
            }
          }
        ]
      },
      {
        "id": "playback",
        "kicker": "Playback",
        "title": "Keep playback predictable",
        "blocks": [
          {
            "type": "p",
            "text": "One audio source at a time is the product rule. I brought the player state into navigation decisions: opening a story should not introduce a second player over a clip that is already playing."
          },
          {
            "type": "steps",
            "items": [
              {
                "title": "Feed",
                "text": "A clip is the active audio source. Its play and pause state belongs to the shared player."
              },
              {
                "title": "Profile or story",
                "text": "A story opens its profile and plays there, rather than opening a sheet with a competing player."
              },
              {
                "title": "Mini-player",
                "text": "Discovery can remain visible while the active clip continues in the mini-player."
              },
              {
                "title": "Back and switching",
                "text": "Returning should reflect the same active source. Starting another source must replace the previous one; resume should refer to the active clip."
              }
            ]
          },
          {
            "type": "phones",
            "figures": [
              {
                "src": "/images/work/speedradio/v2-more-like.webp",
                "alt": "More like Travel Diaries: suggestions shown after following, with a mini player still playing at the bottom.",
                "caption": "More like this, while the clip keeps playing.",
                "w": 390,
                "h": 844
              }
            ]
          },
          {
            "type": "p",
            "text": "The following lock-screen design and in-car template exploration show how I adapted the experience to platform constraints."
          },
          {
            "type": "p",
            "text": "Audio keeps playing when the phone is locked, and clips travel through links. I designed the lock-screen player and the share preview."
          },
          {
            "type": "phones",
            "figures": [
              {
                "src": "/images/work/speedradio/lockscreen.webp",
                "alt": "iOS lock-screen player for a SpeedRadio clip.",
                "caption": "Lock screen.",
                "w": 941,
                "h": 1672
              },
              {
                "src": "/images/work/speedradio/whatsapp.webp",
                "alt": "A shared clip previewed in WhatsApp.",
                "caption": "Share preview.",
                "w": 390,
                "h": 844
              }
            ]
          },
          {
            "type": "p",
            "text": "In the car, the head unit draws the UI from data, not the app. So I designed within CarPlay and Android Auto templates: a Now Playing screen with six custom actions, where Reply later sits between Upvote and Downvote so the two opposites are never next to each other. Brand red is left out entirely, because the vehicle picks light or dark from ambient light. The audit also showed the largest artwork in the file was 48pt, so I flagged the larger artwork the car needs as a backend change."
          },
          {
            "type": "figure",
            "figure": {
              "src": "/images/work/speedradio/car-nowplaying.webp",
              "alt": "Template diagram of the in-car Now Playing screen: artwork slot, title, progress, system transport controls and six custom actions.",
              "caption": "Now Playing in the car, as a template diagram.",
              "w": 800,
              "h": 480
            }
          }
        ]
      },
      {
        "id": "participation",
        "kicker": "Participation",
        "title": "Design for participation and trust",
        "blocks": [
          {
            "type": "decision",
            "situation": "I prototyped a swipe-to-reply Talkback control, but its footprint competed with the clip on the feed card.",
            "options": [
              "Keep the swipe-to-reply control on every feed card.",
              "Remove it from the feed and simplify the primary controls."
            ],
            "decision": "After review with the CEO, I removed the swipe control from the feed design and replaced the upvote with a heart.",
            "why": "The review prioritised a simpler feed. The working prototype makes the rejected interaction tangible: drag progress scrubs the Lottie frame, and releasing past 60% commits."
          },
          {
            "type": "prototype",
            "src": "/prototypes/speedradio/talkback/index.html",
            "title": "Talk back swipe prototype",
            "caption": "Drag the pill. Travel maps to the Lottie frame, and 60% commits.",
            "height": 560
          }
        ]
      },
      {
        "id": "handoff",
        "kicker": "Delivery",
        "title": "Show what changed",
        "blocks": [
          {
            "type": "p",
            "text": "The design record shows a simpler feed, mixed people-and-Station suggestions, and explicit leave-and-resume paths for onboarding. I used interactive HTML and Lottie prototypes to review behaviour with the team and carried the decisions into developer handoff."
          },
          {
            "type": "p",
            "text": "The handoff export covers 137 screens across nine modules. Onboarding was drawn for Android, iOS, mobile web and desktop. These counts describe delivery scope."
          },
          {
            "type": "list",
            "items": [
              "Every flow drawn for each platform it runs on, with the edge cases next to it: back, leave, resume, errors and permissions.",
              "Developer notes in the file where a decision depends on the backend, like the 5 Stations and 5 people in the story tray coming from the existing discovery API.",
              "Interactive HTML prototypes next to the Figma file, so motion and audio are reviewed moving, not as stills.",
              "Review decisions written into the file itself, with the rule and the reason."
            ]
          },
          {
            "type": "p",
            "text": "What I would measure next: first-play rate by direct versus shared-link entry, time to first play, onboarding completion and resumption, and repeat listening in a defined cohort. These are proposed measures, not reported results."
          }
        ]
      }
    ],
  },
  {
    slug: "polaris",
    index: "02",
    title: "Polaris",
    headline: "From prototype to $5M in funding.",
    summary:
      "I designed the interactive prototype that Polaris used to secure $5M in funding, translating complex AI-powered healthcare staffing into a product experience investors could understand and explore.",
    intro:
      "I designed the interactive prototype that Polaris used to secure $5M in funding, translating complex AI-powered healthcare staffing into a product experience investors could understand and explore.",
    tags: ["Healthcare", "AI product", "Enterprise UX", "Web app"],
    meta: [
      {
        "label": "Role",
        "value": "Lead Product Designer, LogicPlum"
      },
      {
        "label": "Year",
        "value": "2021"
      },
      {
        "label": "Users",
        "value": "Hospital administrators, schedulers and managers"
      },
      {
        "label": "Scope",
        "value": "Sketches · Flows · UI · Scheduling scenarios"
      },
      {
        "label": "Tools",
        "value": "Figma · FigJam"
      },
      {
        "label": "Company milestone",
        "value": "$5M in venture capital raised"
      }
    ],
    tldr: [
      "Polaris uses machine learning to predict patient demand up to eight weeks ahead, then optimises staff schedules to match.",
      "I turned that pipeline into three plain steps an administrator can follow: set the date range and group, distribute shifts, create the schedule.",
      "The flow exposes the eight-week forecast limit, a processing state and a suggestion when staffing rules conflict. Baseline and What-if remained next-version design work."
    ],
    metrics: [
      {
        "value": "3 steps",
        "label": "from scheduling variables to a finished schedule"
      },
      {
        "value": "8 weeks",
        "label": "of patient demand predicted, the longest schedule you can create"
      }
    ],
    hero: {
      src: `${PO}/hero.webp`,
      alt: "Polaris login screen, 'The first AI-driven healthcare staffing and scheduling platform', above the Create New Schedule screen.",
      caption: "Login and creating a schedule.",
      w: 862,
      h: 1266,
    },
    sections: [
      {
        "id": "problem",
        "kicker": "The problem",
        "title": "Staffing a hospital is a forecasting problem",
        "blocks": [
          {
            "type": "p",
            "text": "Hospitals have to staff for patients who haven't arrived yet. Its user guide describes it as the first AI-based platform for staffing and scheduling healthcare professionals: machine learning predicts patient demand up to eight weeks ahead, and operations research turns that prediction into an optimised schedule."
          },
          {
            "type": "steps",
            "items": [
              {
                "title": "Predict demand",
                "text": "Forecast how many patients each department will see, up to eight weeks out."
              },
              {
                "title": "Distribute resources",
                "text": "Allocate staff across shifts to meet that demand."
              },
              {
                "title": "Optimise schedules",
                "text": "Produce a schedule that respects shift rules and staffing ratios."
              }
            ]
          },
          {
            "type": "p",
            "text": "The people using it are hospital administrators, not data scientists."
          }
        ]
      },
      {
        "id": "create",
        "kicker": "Core flow",
        "title": "Three steps to a schedule",
        "blocks": [
          {
            "type": "p",
            "text": "The forecast estimates demand; optimisation tries to satisfy staffing rules; the administrator chooses the variables and reviews the schedule. When the rules conflict, the design presents a suggestion with Continue and Cancel. The visible screens support that recovery path; they do not show unrestricted editing of the forecast."
          },
          {
            "type": "p",
            "text": "Creating a schedule became a guided, three-step flow down the left of the screen. First, pick the scheduling group and set the variables. Second, distribute the shifts. Third, create the schedule."
          },
          {
            "type": "list",
            "items": [
              "Number of weeks is capped at 8, matching how far ahead the model can predict.",
              "Pick a start date and the end date fills itself in.",
              "Shift rules, like minimum and maximum shift duration, latest start time and the ratio scale, are sliders with their values shown.",
              "Department and resource groups load from the modules where they're managed."
            ]
          },
          {
            "type": "figure",
            "figure": {
              "src": "/images/work/polaris/create-1.webp",
              "alt": "Add Variables step: scheduling group checklist and scheduling variables with sliders for weeks, transition scale, shift duration and ratio scale.",
              "caption": "Step 1: scheduling group and variables.",
              "w": 1440,
              "h": 1024
            }
          },
          {
            "type": "figures",
            "figures": [
              {
                "src": "/images/work/polaris/create-5.webp",
                "alt": "Create New Schedule step: summary of the chosen variables and a message that the schedule is being created.",
                "caption": "Step 3: the schedule is being built.",
                "w": 1440,
                "h": 1024
              },
              {
                "src": "/images/work/polaris/infeasible.webp",
                "alt": "Popup with an illustration: 'We will help you schedule better!', a suggestion dropdown, and Cancel and Continue buttons.",
                "caption": "When the rules can't all be met, Polaris suggests a fix instead of failing.",
                "w": 702,
                "h": 299
              }
            ]
          }
        ]
      },
      {
        "id": "schedules",
        "kicker": "Results",
        "title": "Schedules you can read at a glance",
        "blocks": [
          {
            "type": "p",
            "text": "A saved schedule opens on its key numbers, then a day-by-day grid of demand against shifts. The schedules list shows each run's status, so administrators know which are still processing."
          },
          {
            "type": "figure",
            "figure": {
              "src": "/images/work/polaris/saved.webp",
              "alt": "Saved Schedule: transition scale, shift duration and ratio summary above a grid of days, daily demand and shift slots.",
              "caption": "A saved schedule.",
              "w": 1440,
              "h": 1024
            }
          },
          {
            "type": "figures",
            "figures": [
              {
                "src": "/images/work/polaris/dashboard.webp",
                "alt": "Saved Schedules list with hospital name, created date, status tags and description.",
                "caption": "Every schedule and its status.",
                "w": 1440,
                "h": 1025
              },
              {
                "src": "/images/work/polaris/resources.webp",
                "alt": "Resources screen with uploaded scheduling files and a download-template action.",
                "caption": "Resources, uploaded from a template.",
                "w": 1440,
                "h": 1300
              }
            ]
          }
        ]
      },
      {
        "id": "sketches",
        "kicker": "Sketches",
        "title": "Starting on paper",
        "blocks": [
          {
            "type": "p",
            "text": "I worked out the navigation and the create-schedule screens on paper first: what lives in settings, and how many steps a schedule should take."
          },
          {
            "type": "figures",
            "figures": [
              {
                "src": "/images/work/polaris/draw-1.webp",
                "alt": "Paper sketch planning the settings menu: profile, organisations, sites, resources, scheduling groups, users, holidays, training data and logout.",
                "caption": "What belongs in settings.",
                "w": 1200,
                "h": 1052
              },
              {
                "src": "/images/work/polaris/draw-2.webp",
                "alt": "Paper wireframe of the Create New Schedule screen with its step tabs.",
                "caption": "Create New Schedule, first pass.",
                "w": 1390,
                "h": 951
              }
            ]
          },
          {
            "type": "figures",
            "figures": [
              {
                "src": "/images/work/polaris/draw-3.webp",
                "alt": "Paper wireframe of the scheduling variables form.",
                "caption": "The variables form.",
                "w": 1390,
                "h": 951
              },
              {
                "src": "/images/work/polaris/draw-4.webp",
                "alt": "Sketch drawn over a printed screen, marking up the daily demand and shift columns.",
                "caption": "Marking up the schedule grid.",
                "w": 1600,
                "h": 970
              }
            ]
          }
        ]
      },
      {
        "id": "what-if",
        "kicker": "Next version",
        "title": "Baselines and what-ifs",
        "blocks": [
          {
            "type": "p",
            "text": "For the next version I mapped scenario planning in FigJam. A Baseline is the agreed schedule. A What-if lets an administrator test a change against it, choosing Traditional, Hybrid or Optimal shift distribution."
          },
          {
            "type": "list",
            "items": [
              "A Baseline can be private to its author or public to the whole organisation.",
              "A What-if that isn't linked to a Baseline doesn't show on the dashboard.",
              "Rules follow the department: the transition scale shows for the operating room but not for the emergency room.",
              "Hybrid schedules can add non-traditional resources and pick people by name."
            ]
          },
          {
            "type": "figure",
            "figure": {
              "src": "/images/work/polaris/board-31.webp",
              "alt": "FigJam board mapping Baseline and What-if fields, schedule types and the variables each shift distribution type needs.",
              "caption": "Mapping Baseline and What-if in FigJam.",
              "w": 1600,
              "h": 676
            }
          },
          {
            "type": "figure",
            "figure": {
              "src": "/images/work/polaris/lfp-1.webp",
              "alt": "Saved Schedules in a layout with a dark sidebar for schedules and settings.",
              "caption": "A sidebar layout explored for the saved schedules.",
              "w": 1600,
              "h": 781
            }
          }
        ]
      },
      {
        "id": "outcome",
        "kicker": "Outcome",
        "title": "A product contribution, and a company milestone",
        "blocks": [
          {
            "type": "p",
            "text": "Polaris went on to raise $5M in venture capital, a company milestone. My contribution was the guided scheduling experience and the visible states for constraints, processing and schedule review."
          }
        ]
      }
    ],
  },
  {
    slug: "palletline",
    index: "03",
    title: "Palletline",
    headline: "I helped turn a legacy logistics dashboard into a place operators could act on urgent consignments.",
    summary:
      "I led the redesign of the system that runs a UK logistics network of 5 hubs and 97 depots, from research to developer handoff.",
    tags: ["Enterprise UX", "Research", "Web platform", "Design leadership"],
    meta: [
      { label: "Role", value: "Lead Product Designer" },
      { label: "Year", value: "2023" },
      { label: "Team", value: "2 designers, 8+ developers, PM, BAs, QA" },
      { label: "Client", value: "UK logistics network · 5 hubs · 97 depots" },
      { label: "Scope", value: "Research · UX redesign · Navigation · UI · Handoff" },
      { label: "Tools", value: "Figma · FigJam" },
    ],
    tldr: [
      "I joined mid-project to turn a 15-year-old Windows desktop app into a modern web platform without stopping daily operations.",
      "Research showed multi-window workflows were wasting 20+ minutes a day. I reframed the dashboard as a role-specific command centre.",
      "A persistent action bar reduced multi-window tasks from six clicks to one in user scenario tests. I validated consignment and depot/hub setup flows with Depot Operators and Hub Managers."
    ],
    metrics: [
      {
        "value": "6 → 1",
        "label": "clicks for multi-window tasks, validated in user scenario tests"
      }
    ],
    hero: {
      src: `${P}/hero.webp`,
      alt: "The redesigned Palletline login screen and the new dashboard with depot KPIs, notifications and to-do tasks.",
      caption: "Login and the redesigned dashboard.",
      w: 862,
      h: 1309,
    },
    sections: [
      {
        id: "problem",
        kicker: "The problem",
        title: "Six windows to do one job",
        blocks: [
          {
            type: "p",
            text: "The network ran on a Windows desktop app that had been in use for over 15 years. Completing a single workflow meant opening and closing several windows. The dashboard gave no sense of priority, and errors were barely surfaced: operators reported silent crashes that forced them to re-enter consignment data several times a day.",
          },
          {
            type: "p",
            text: "The business goal was clear and hard: move to a modern web platform quickly, without halting daily operations. Requirements were only partly gathered when I joined, and the timeline was tight.",
          },
          {
            type: "figure",
            figure: {
              src: `${P}/legacy-dashboard.webp`,
              alt: "The legacy desktop app: a long nested menu over a grey dashboard of plain-text totals.",
              caption: "Before: a dashboard with no prioritisation and no clear KPIs.",
              w: 1052,
              h: 606,
            },
          },
        ],
      },
      {
        id: "role",
        kicker: "My role",
        title: "The bridge between design, business and engineering",
        blocks: [
          {
            type: "list",
            items: [
              "Ran the research: questionnaires, interviews and a heuristic review of the legacy app.",
              "Set the UX direction, from low-fidelity wireframes to high-fidelity prototypes.",
              "Onboarded and mentored a second designer, and worked day to day with 8+ developers.",
              "Balanced speed, scope and user needs with the CTO, PM, business analysts and leadership.",
              "Prepared annotated Figma libraries, led developer workshops and saw the handoff through.",
            ],
          },
        ],
      },
      {
        id: "discover",
        kicker: "Discover",
        title: "Seeing the system through three roles",
        blocks: [
          {
            type: "p",
            text: "I started with an all-hands with the CTO, PM, BA and Dev/QA leads to understand timelines and constraints. Then I got remote access to the legacy app and walked through it as a Depot Operator, a Hub Manager and Gatehouse Staff.",
          },
          {
            type: "steps",
            items: [
              { title: "Heuristic review", text: "Nielsen's 10 heuristics surfaced 4 critical violations, including missing error prevention and inconsistent navigation." },
              { title: "Questionnaires", text: "One for stakeholders on goals and responsibilities, one for operators, managers and gatehouse staff on daily pain points." },
              { title: "Synthesis", text: "Every comment went into a sheet, tagged as Enhancement, Bug, UX issue or Existing positive." },
            ],
          },
          {
            type: "quote",
            text: "Multi-window workflows wasted 20+ minutes a day. And one thing users loved and wanted kept: inline editing of table rows.",
            by: "Key insight from the research",
          },
        ],
      },
      {
        id: "define",
        kicker: "Define",
        title: "Two problem statements, one priority list",
        blocks: [
          {
            type: "list",
            items: [
              "“Users waste time juggling 4+ windows for single tasks.”",
              "“Critical consignment alerts are buried in nested menus.”",
            ],
          },
          {
            type: "p",
            text: "With the PM and BA leads I prioritised with MoSCoW. Must: single-window workflows, real-time dashboard metrics, simpler error handling. Won't: AI-driven analytics, deferred to phase 2. We set targets of 40% faster task completion and 30% fewer errors.",
          },
        ],
      },
      {
        id: "turning-point",
        kicker: "Key decision",
        title: "From a table of data to a command centre",
        blocks: [
          {
            type: "decision",
            situation:
              "My first dashboard used KPI counters and a consignment table, modelled on familiar enterprise dashboards. In the walkthrough the client asked: “Why replicate the consignment table here? Can users take urgent actions directly from here instead?”",
            options: [
              "Keep the table dashboard and add filters.",
              "Rethink the dashboard as the place where each role acts on what is urgent.",
            ],
            decision:
              "I went back to my journey maps and found the bottleneck actions for each role: approving flagged consignments before cutoff, escalating delays, adding instructions for delivery anomalies.",
            why: "The PM and BA confirmed timers, labels and SLA windows were already tracked in the backend, so real-time, actionable alerts were feasible without new infrastructure.",
          },
          {
            type: "figures",
            figures: [
              {
                src: `${P}/lofi-dashboard.webp`,
                alt: "Low-fidelity dashboard wireframe with KPI counters above a consignment table.",
                caption: "First pass: KPI counters and a table.",
                w: 1186,
                h: 695,
              },
              {
                src: `${P}/iterated-dashboard.webp`,
                alt: "Iterated wireframe: KPIs grouped by depot, a notifications panel, to-do tasks and consignment updates.",
                caption: "Iteration: notifications, tasks and updates come first.",
                w: 1186,
                h: 695,
              },
            ],
          },
          {
            type: "p",
            text: "Each notification is role-specific and time-sensitive. Take Action opens the consignment in a side panel, so users act without leaving the dashboard. I tested it as a mid-fidelity Figma prototype before going further.",
          },
          {
            type: "figure",
            figure: {
              src: `${P}/action-popup.webp`,
              alt: "Wireframe of the View Consignment panel opened over the dashboard.",
              caption: "Acting on an alert, in context.",
              w: 1186,
              h: 621,
            },
          },
          {
            type: "quote",
            text: "This feels like a control center. The dashboard now truly drives our day-to-day operations.",
            by: "Client, on the mid-fidelity prototype",
          },
        ],
      },
      {
        id: "design",
        kicker: "High fidelity",
        title: "Fewer clicks, clearer signals",
        blocks: [
          {
            type: "list",
            items: [
              "Aligned colour and type with the existing brand guides, then added priority tags and driver ETA cards for key roles.",
              "A persistent action bar cut multi-window tasks from 6 clicks to 1, validated through user scenario tests.",
              "Kept inline editing, the one legacy behaviour users asked to keep.",
              "Added consignment-based messaging between user types, so conversations live with the shipment.",
            ],
          },
          {
            type: "figure",
            figure: {
              src: `${P}/hifi-dashboard.webp`,
              alt: "High-fidelity dashboard with depot KPIs, a notifications column with accept and reject actions, and to-do tasks.",
              caption: "The dashboard, high fidelity.",
              w: 1186,
              h: 623,
            },
          },
          {
            type: "figures",
            figures: [
              {
                src: `${P}/side-pane.webp`,
                alt: "Consignment details opened in a side pane over the dashboard.",
                caption: "Consignment side pane.",
                w: 1186,
                h: 623,
              },
              {
                src: `${P}/messaging.webp`,
                alt: "Messaging thread attached to a consignment, between different user types.",
                caption: "Messaging, per consignment.",
                w: 1186,
                h: 623,
              },
            ],
          },
        ],
      },
      {
        id: "deliver",
        kicker: "Deliver",
        title: "Tested with operators, handed off by sprint",
        blocks: [
          {
            type: "p",
            text: "I ran usability sessions with Depot Operators and Hub Managers on real consignment and depot/hub setup workflows.",
          },
          { type: "quote", text: "I can finally see which shipments need attention first!", by: "Hub Manager" },
          {
            type: "quote",
            text: "The new search is a game changer — I can add multiple tags and get the exact results without reloading different filters.",
            by: "Depot Operator",
          },
          {
            type: "p",
            text: "For handoff I set up a Figma page just for developers, split by sprint, with annotations linked to the requirements and acceptance criteria in Confluence. Every component had usage guidelines for its states. QA joined early to agree acceptance criteria for data-saving checks, offline modes and the new multi-tag search.",
          },
        ],
      },
      {
        id: "reflection",
        kicker: "Reflection",
        title: "What I'd keep, and what's next",
        blocks: [
          {
            type: "list",
            items: [
              "Frequent check-ins kept priorities clear and cut miscommunication.",
              "We didn't build a full design system, but the component guidelines we set can scale with future updates.",
              "Adding a designer let us split the work and still test properly. Onboarding showed how much clear documentation matters.",
              "Next: broader testing of advanced cases, and deeper analytics and automation for Hub Managers.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "protwin",
    index: "04",
    title: "ProTwin",
    headline: "I led design for a construction digital-twin MVP across web and Unreal Engine.",
    summary:
      "I led design for a browser platform that visualises digital twins, 4D construction sequencing and sandbox planning inside Unreal Engine.",
    tags: ["Spatial UX", "Design systems", "Unreal Engine", "MVP"],
    meta: [
      {
        "label": "Role",
        "value": "Lead Product Designer"
      },
      {
        "label": "Stage",
        "value": "MVP for first-round investor funding"
      },
      {
        "label": "Team",
        "value": "Me + a junior designer, directors, PMs, engineers, Unreal developers"
      },
      {
        "label": "Platforms",
        "value": "Browser · Unreal Engine"
      },
      {
        "label": "Scope",
        "value": "Workshops · Wireframes · Compared design directions · Design system"
      },
      {
        "label": "Company milestone",
        "value": "Seed funding secured"
      }
    ],
    tldr: [
      "I led ProTwin's design from the very beginning, when it was still a raw MVP concept aimed at first-round investor funding.",
      "Gaming-style UI didn't translate to enterprise project controls, so I chose a structured, tool-like direction and built one dark-mode-first design system for Unreal and the browser.",
      "The MVP shipped on time for the investor pitch, and ProTwin secured seed funding.",
    ],
    metrics: [
      {
        "value": "1 system",
        "label": "of tokens and components across Unreal and the browser"
      },
      {
        "value": "On time",
        "label": "MVP delivered for a pitch that was weeks away"
      }
    ],
    hero: {
      src: `${T}/hero.webp`,
      alt: "ProTwin login screen and the Unreal planning view with an asset library and placement controls over a coastal site.",
      caption: "Login and the sandbox planning view.",
      w: 862,
      h: 1309,
    },
    sections: [
      {
        "id": "challenge",
        "kicker": "The challenge",
        "title": "Make a game engine feel like a professional tool",
        "blocks": [
          {
            "type": "p",
            "text": "ProTwin was an ambitious vision: a browser-based platform that could visualise digital twins, 4D construction sequencing and sandbox planning environments inside Unreal Engine."
          },
          {
            "type": "steps",
            "items": [
              {
                "title": "Unreal vs web UI",
                "text": "Gaming-style UI patterns didn't translate to enterprise project controls."
              },
              {
                "title": "Tight MVP deadline",
                "text": "The investor pitch was weeks away, with no room for wasted cycles."
              },
              {
                "title": "Seamless experience",
                "text": "The product had to feel professional, not like a game."
              }
            ]
          }
        ]
      },
      {
        "id": "role",
        "kicker": "My role",
        "title": "Lead, from concept to MVP",
        "blocks": [
          {
            "type": "list",
            "items": [
              "Built a design system that worked across Unreal and browser contexts.",
              "Ran remote workshops with directors, PMs, engineers and Unreal developers.",
              "Designed wireframes and high-fidelity prototypes, and compared two landing directions.",
              "Onboarded and mentored a junior designer, balancing co-design with strategic direction.",
              "Kept MVP delivery on track under tight investor deadlines."
            ]
          }
        ]
      },
      {
        "id": "process",
        "kicker": "Process",
        "title": "Sketching live, in the room",
        "blocks": [
          {
            "type": "p",
            "text": "We ran intense design workshops with stakeholders, engineers and developers. I sketched and prototyped live to test feasibility in real time, which avoided late surprises and kept the process transparent for everyone."
          },
          {
            "type": "quote",
            "text": "My QA background helped me quickly visualise user flows and prevent rework.",
            "by": "Vishnu"
          }
        ]
      },
      {
        "id": "direction",
        "kicker": "Key decision",
        "title": "Expressive, or tool-like?",
        "blocks": [
          {
            "type": "decision",
            "situation": "After mid-fidelity wireframes for quick alignment, I designed two high-fidelity versions of the landing experience.",
            "options": [
              "A sleek, modern, expressive spatial UI.",
              "A structured, tool-like UI."
            ],
            "decision": "The structured, tool-like UI became the final direction.",
            "why": "The core challenge was that gaming patterns don't read as enterprise project controls. Users needed the product to feel professional, not like a game."
          },
          {
            "type": "figures",
            "figures": [
              {
                "src": "/images/work/protwin/spatial-sleek.webp",
                "alt": "Direction A: a floating rounded toolbar and translucent mode cards over the site map.",
                "caption": "Direction A: spatial and sleek.",
                "w": 1186,
                "h": 695
              },
              {
                "src": "/images/work/protwin/structured-ui.webp",
                "alt": "Direction B: a fixed top bar and docked left navigation around the mode cards.",
                "caption": "Direction B: structured and tool-like. Chosen.",
                "w": 1186,
                "h": 695
              }
            ]
          }
        ]
      },
      {
        "id": "system",
        "kicker": "Design system",
        "title": "Dark-mode first, built for two runtimes",
        "blocks": [
          {
            "type": "p",
            "text": "I built a dark-mode-first design system from scratch, flexible enough for both Unreal and browser interfaces. I defined typography, colour tokens and reusable components, balanced branding needs against MVP churn, and kept it scalable to reduce rework in later phases."
          },
          {
            "type": "figure",
            "figure": {
              "src": "/images/work/protwin/colors.webp",
              "alt": "Colour tokens for the dark and light themes: primitive blue, greys, green and red.",
              "caption": "Colour tokens, dark and light.",
              "w": 1186,
              "h": 695
            }
          },
          {
            "type": "figure",
            "figure": {
              "src": "/images/work/protwin/components.webp",
              "alt": "Component sheet: mode cards with variants, a time-of-day toolbar and review list rows.",
              "caption": "Components.",
              "w": 1165,
              "h": 1006
            }
          },
          {
            "type": "p",
            "text": "The colour-token sheet and mode-card variants above are the shared reference for web and Unreal work. I defined the visual language once, then worked with engineers and Unreal developers to carry it into their respective interfaces."
          }
        ]
      },
      {
        "id": "team",
        "kicker": "Leadership",
        "title": "Co-designing while mentoring",
        "blocks": [
          {
            "type": "p",
            "text": "As the MVP matured, I onboarded a junior designer. He finalised production screens while I guided workflows, system direction and stakeholder reviews. That split gave us both speed and mentorship."
          },
          {
            "type": "figures",
            "figures": [
              {
                "src": "/images/work/protwin/design-1.webp",
                "alt": "ProTwin login screen beside a photo of a building model being reviewed on screen.",
                "caption": "Login.",
                "w": 1186,
                "h": 696
              },
              {
                "src": "/images/work/protwin/design-2.webp",
                "alt": "Landing screen with three modes: Digital Twin, 4D Sequence and Sandbox.",
                "caption": "Three modes, one entry point.",
                "w": 1186,
                "h": 696
              }
            ]
          }
        ]
      },
      {
        "id": "outcome",
        "kicker": "Outcome",
        "title": "On time, and funded",
        "blocks": [
          {
            "type": "p",
            "text": "I delivered the design for the MVP in time for the investor pitch. ProTwin subsequently secured seed funding, a company milestone. The shared design system supported ongoing development."
          },
          {
            "type": "quote",
            "text": "Clarity and visual strength of the design language.",
            "by": "What investor feedback highlighted"
          }
        ]
      },
      {
        "id": "learnings",
        "kicker": "Reflection",
        "title": "Thinking like a gamer, a developer and a designer",
        "blocks": [
          {
            "type": "list",
            "items": [
              "Live prototyping during workshops saves time and builds trust.",
              "A scalable design system is the best investment during an MVP.",
              "Even in unfamiliar territory, design can turn complexity into clarity and secure a product's future."
            ]
          }
        ]
      }
    ],
  },
];

export const getCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);
export const getNextCaseStudy = (slug: string) => {
  const i = caseStudies.findIndex((c) => c.slug === slug);
  return caseStudies[(i + 1) % caseStudies.length];
};

/* ---- More work: smaller projects, each with its own page at /sketch/work/more/[slug] ---- */

export type Project = {
  slug: string;
  group: "UX case studies" | "Interaction & motion" | "Branding & marketing";
  title: string;
  note: string;
  summary: string;
  meta: { label: string; value: string }[];
  cover?: Figure;
  blocks: Block[];
  /** where the original lives, for anyone who wants the full deck */
  original?: { label: string; href: string };
};

const M = "/images/work/more";
const img = (name: string, alt: string, caption: string, w: number, h: number): Figure => ({
  src: `${M}/${name}.webp`,
  alt,
  caption,
  w,
  h,
});
/** Lottie exports for the motion pieces. */
const L = "/prototypes/motion";
const SRM = `${L}/speedradio`;

export const projects: Project[] = [
  {
    slug: "airbnb-stocks",
    group: "UX case studies",
    title: "AirBnB Stocks",
    note: "What if AirBnB had stocks? A 3-day concept for host investments",
    summary:
      "A hobby project: if AirBnB offered peer-to-peer financial services, how would hosts discover, start and track investments without leaving the hosting tools they already use?",
    meta: [
      { label: "Type", value: "Hobby project · concept" },
      { label: "Duration", value: "3 days" },
      { label: "Scope", value: "UX research · UX design · Mobile and desktop" },
      { label: "Tools", value: "Figma · Illustrator · FigJam" },
    ],
    cover: img("airbnb-1", "Phone and tablet showing the AirBnB host investment intro: 'Maximize your earnings with Airbnb Investments'.", "The first-run invitation to invest.", 872, 770),
    blocks: [
      {
        type: "p",
        text: "The brief was open: design two or three screens for a marketing website that shows hosts a new investment feature. How simple or complex the investments are, and what the flows look like, was left to me. I treated it as a full proposal, with the choices and the reasons behind them.",
      },
      {
        type: "p",
        text: "Research pointed one way: hosts wanted more ways to diversify their income and build long-term security, but worried about how complicated investing is and wanted friendly tools and guidance. Two empathy maps captured that for two host personas.",
      },
      {
        type: "figure",
        figure: img("airbnb-2", "Empathy map for the first host persona: says, thinks, sees, hears, pains and objectives.", "Empathy map, persona 1.", 1600, 833),
      },
      {
        type: "figure",
        figure: img("airbnb-3", "Empathy map for the second host persona.", "Empathy map, persona 2.", 1600, 833),
      },
      {
        type: "steps",
        items: [
          { title: "Investment types", text: "Clear categories, such as stocks, real estate or mutual funds." },
          { title: "Risk levels", text: "Low, moderate or high, stated plainly for every option." },
          { title: "Earnings tracking", text: "Real-time returns, so performance is always visible." },
          { title: "Withdrawals", text: "Fees, processing times and minimums spelled out up front." },
        ],
      },
      {
        type: "figure",
        figure: img("airbnb-4", "User flow from entry through deciding to invest, choosing an option and confirming.", "The user flow.", 1600, 608),
      },
      {
        type: "list",
        items: [
          "One side menu on desktop and mobile, with Invest as a top-level item.",
          "The host landing page reuses AirBnB's existing components, with a mini header for wallet balance and earnings that links to the investment page.",
          "A first-time popup with a short video and an Invest Now button introduces the feature.",
        ],
      },
      {
        type: "figure",
        figure: img("airbnb-5", "Wireframes of the investment screens connected in a flow.", "Wireframes.", 1600, 1301),
      },
      {
        type: "figures",
        figures: [
          img("airbnb-6", "Four mobile screens: intro popup, side menu, investments list and a stock detail chart.", "Mobile UI.", 1600, 734),
          img("airbnb-7", "Two desktop screens: the host dashboard with the investment header, and the investment detail page.", "Desktop UI.", 1600, 539),
        ],
      },
      {
        type: "list",
        items: [
          "Open questions: financial regulation and approvals, brokerage integration, and hosts' real risk tolerance.",
          "With more time: deeper research and usability testing, more iterations, educational resources, and a wider range of investment types.",
        ],
      },
    ],
    original: {
      label: "Full write-up on Notion",
      href: "https://fluff-trouble-b94.notion.site/Expanding-Possibilities-AirBnB-s-New-Host-Investment-Services-6a74e148e0dc4e9693c9bde3f11ac5e3",
    },
  },
  {
    slug: "emr-management",
    group: "UX case studies",
    title: "EMR Management",
    note: "A customisable assistant for nursing staff",
    summary:
      "The objective was an immersive experience for an electronic medical records portal, built around a customisable assistant bot that helps automate clinical charting.",
    meta: [
      { label: "Studio", value: "GDS Private Limited" },
      { label: "Scope", value: "Web portal · Patient app · Pre-screening" },
      { label: "Tools", value: "Figma · Illustrator · After Effects" },
    ],
    cover: img("emr-1", "EMR Management cover: a laptop showing the login screen, 'Choose your AI assistant to automate clinical charting'.", "Choose your assistant.", 1600, 1390),
    blocks: [
      {
        type: "p",
        text: "After the wireframes and the prototype were done in Figma, I drew the vector elements in Illustrator and animated them in After Effects.",
      },
      { type: "figure", figure: img("emr-2", "Portal screens: choosing an assistant, the assistant greeting and a patient record with charting.", "The portal and the assistant.", 1600, 1331) },
      { type: "figure", figure: img("emr-3", "Patient app: three phone screens for appointments and a voice note.", "The patient app.", 1600, 1255) },
      { type: "figure", figure: img("emr-4", "Pre-screening: two desktop screens for booking and pre-screening forms.", "Pre-screening.", 1600, 774) },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/120942149/EMR-Management-UIUX" },
  },
  {
    slug: "cab-management",
    group: "UX case studies",
    title: "Cab Management",
    note: "A cab booking app for employees",
    summary: "The objective was an app that lets employees pre-book a cab, with an admin panel to manage the bookings.",
    meta: [
      { label: "Studio", value: "GDS Private Limited" },
      { label: "Scope", value: "Mobile app · Admin panel" },
      { label: "Tools", value: "Figma · Illustrator" },
    ],
    cover: img("cab-1", "Cab Management cover: a phone showing the welcome screen over a yellow city skyline.", "Welcome.", 1600, 1240),
    blocks: [
      {
        type: "p",
        text: "After the wireframes and the prototype were done in Figma, I drew the vector illustrations in Illustrator.",
      },
      { type: "figure", figure: img("cab-2", "Two phones showing booking a cab by date and time, with a confirmation card.", "Booking a cab.", 1600, 1842) },
      { type: "figure", figure: img("cab-3", "Admin panel: a welcome screen and the bookings table.", "The admin panel.", 1600, 774) },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/120952037/Cab-Management-UIUX" },
  },
  {
    slug: "benatkinsonmethod",
    group: "Interaction & motion",
    title: "BenAtkinsonMethod",
    note: "Lottie coin animation",
    summary: "A coin animation built as a Lottie, so it plays crisp at any size on the web.",
    meta: [
      { label: "Type", value: "Motion · Lottie" },
    ],
    blocks: [
      {
        type: "lottie",
        items: [
          { src: `${L}/ben-success-1.json`, label: "Gold coin tick" },
          { src: `${L}/ben-success-2.json`, label: "Dark coin tick" },
          { src: `${L}/bam-mainloader.json`, label: "Main loader: Clarity. Consistency. Confidence.", dark: true },
          { src: `${L}/comp-1b.json`, label: "Line-drawn figure" },
          { src: `${L}/comp-1a.json`, label: "Line-drawn figure, light", dark: true },
          { src: `${L}/flow-7.json`, label: "Background pattern" },
        ],
      },
    ],
    original: { label: "Original on LottieFiles", href: "https://app.lottiefiles.com/animation/50c20f8b-3cf4-465a-8e33-786b88a9ef2b" },
  },
  {
    slug: "e-learning",
    group: "Interaction & motion",
    title: "E-Learning",
    note: "Lottie animation for UI",
    summary: "A Lottie animation designed for an e-learning interface.",
    meta: [{ label: "Type", value: "Motion · Lottie" }],
    blocks: [
      {
        type: "lottie",
        items: [
          { src: `${L}/check-rocket.json`, label: "Check that takes off as a rocket" },
          { src: `${L}/sand-timer.json`, label: "Sand timer" },
        ],
      },
    ],
    original: { label: "Original on LottieFiles", href: "https://app.lottiefiles.com/animation/885b89d9-d993-463d-bbe6-79dfdbe6b108" },
  },
  {
    slug: "nextgen-customs",
    group: "Interaction & motion",
    title: "NextGen Customs",
    note: "Lottie UI loader",
    summary: "A loader animation for a customs platform's interface, built as a Lottie.",
    meta: [{ label: "Type", value: "Motion · Lottie" }],
    blocks: [
      {
        type: "lottie",
        items: [
          { src: `${L}/logo-comp.json`, label: "Shield, maze and key" },
          { src: `${L}/loading2.json`, label: "Dot loader" },
        ],
      },
    ],
    original: { label: "Original on LottieFiles", href: "https://app.lottiefiles.com/animation/66723858-1860-4bdb-95a4-385409aea1c1" },
  },
  {
    slug: "speedradio-animations",
    group: "Interaction & motion",
    title: "SpeedRadio animations",
    note: "Lottie motion for the SpeedRadio app",
    summary: "The Lottie animations used across SpeedRadio: the logo spinner, likes and follows, music and voice states, swipe hints and loaders.",
    meta: [{ label: "Type", value: "Motion · Lottie · Video" }],
    blocks: [
      {
        type: "video",
        src: `${SRM}/onboarding-tagline.mp4`,
        poster: `${SRM}/onboarding-tagline.jpg`,
        label: "Onboarding intro: the SpeedRadio logo, then “Spoken clips. Under a minute.” over the app screens.",
        w: 720,
        h: 1600,
      },
      {
        type: "lottie",
        items: [
          { src: `${SRM}/logo-spinner-1.json`, label: "Logo spinner" },
          { src: `${SRM}/logo-spinner-2.json`, label: "Logo spinner, short loop" },
          { src: `${SRM}/like-interactive.json`, label: "Like, interactive" },
          { src: `${SRM}/follow-check.json`, label: "Follow check" },
          { src: `${SRM}/voice-chat.json`, label: "Voice chat" },
          { src: `${SRM}/record-player.json`, label: "Record player button" },
          { src: `${SRM}/music-fly.json`, label: "Flying music notes" },
          { src: `${SRM}/music-volume-white.json`, label: "Music playing", dark: true },
          { src: `${SRM}/swipe-up.json`, label: "Swipe up hint" },
          { src: `${SRM}/swipe-up-white.json`, label: "Swipe up hint, light", dark: true },
        ],
      },
    ],
  },
  {
    slug: "elixr-labs",
    group: "Branding & marketing",
    title: "Elixr Labs",
    note: "Corporate branding",
    summary: "“Ingenuity and Perseverance is the DNA of the company with which it overcomes hurdles and delivers tailored solutions on time.” A brand identity built on that line.",
    meta: [
      { label: "Type", value: "Brand identity" },
      { label: "Scope", value: "Logo · Stationery · Presentation · Web · Merchandise · Signage" },
    ],
    cover: img("elixr-1", "Elixr Labs brand identity cover with the logo on navy and orange.", "The identity.", 1600, 1390),
    blocks: [
      { type: "figures", figures: [img("elixr-2", "Logo construction: the Zina and Alphabet X marks combined on a grid.", "Construction.", 1400, 1266), img("elixr-3", "The logo in white and navy on an orange and navy split.", "Colour versions.", 1600, 1446)] },
      { type: "figure", figure: img("elixr-4", "Letterhead and stationery in orange and navy.", "Stationery.", 1600, 1138) },
      { type: "figure", figure: img("elixr-5", "Healthcare website mock-ups using the identity.", "Web.", 1600, 774) },
      { type: "figures", figures: [img("elixr-6", "Corporate presentation slides.", "Presentation.", 1600, 1101), img("elixr-7", "Folder and envelope with the X mark.", "Folder and envelope.", 1600, 1101)] },
      { type: "figures", figures: [img("elixr-8", "Merchandise: t-shirt, hoodie, mug, ID card and business cards.", "Merchandise.", 1600, 1651), img("elixr-9", "Illuminated Elixr Labs sign on a building wall.", "Signage.", 1600, 1490)] },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/120949951/Elixr-Labs-Brand-Identity" },
  },
  {
    slug: "lg-middle-east",
    group: "Branding & marketing",
    title: "LG Middle East",
    note: "Marketing campaign",
    summary:
      "A campaign with bold, clear visuals to help Middle East customers identify the EQM mark, avoid counterfeit or second-quality products, and trust in genuine quality.",
    meta: [
      { label: "Type", value: "Marketing campaign" },
      { label: "Disciplines", value: "Graphic design · Illustration · Advertising" },
    ],
    cover: img("lg-1", "LG campaign key visual: a smiling woman beside a washing machine, 'with you forever'.", "Key visual.", 1400, 1216),
    blocks: [
      { type: "figure", figure: img("lg-2", "Two campaign posters: a sheep among wool, and 'Looks can be deceiving' with rows of eggs.", "Looks can be deceiving.", 1400, 1266) },
      { type: "figure", figure: img("lg-3", "After-sales service offer poster with the steps to claim it.", "After-sales offer.", 1395, 1399) },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/234703487/LG-Middle-East-Marketing-Campaign" },
  },
  {
    slug: "oldskool",
    group: "Branding & marketing",
    title: "Oldskool Cafe & Diner",
    note: "FMCG branding",
    summary:
      "At Oldskool Café & Diner, nostalgia blends with creativity: every shake, sticker and design is crafted with playful character and a bold identity, bringing the charm of a retro café.",
    meta: [
      { label: "Type", value: "FMCG identity" },
      { label: "Disciplines", value: "Graphic design · Illustration · Advertising" },
    ],
    cover: img("oldskool-1", "Oldskool Shakes logo on black.", "Oldskool Shakes.", 1400, 1216),
    blocks: [
      { type: "figure", figure: img("oldskool-2", "A whipped-cream milkshake with the Oldskool Shakes logo.", "Shakes.", 1400, 1266) },
      { type: "figures", figures: [img("oldskool-3", "Diwali burger poster: 'Let's fire up this Diwali'.", "Festive campaign.", 1400, 1264), img("oldskool-4", "Oldskool Burgers logo and badge stickers.", "Burgers and stickers.", 1400, 1041)] },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/234703551/OldSkool-Cafe-Diner-FMCG-Branding" },
  },
  {
    slug: "primavera",
    group: "Branding & marketing",
    title: "Primavera",
    note: "Branding and website",
    summary: "Branding and a corporate website for Primavera.",
    meta: [{ label: "Scope", value: "Branding · Website UI" }],
    cover: img("primavera-1", "Primavera website hero: 'World of Possibilities' over a city at dusk.", "Home.", 1600, 1027),
    blocks: [
      { type: "figure", figure: img("primavera-2", "About us and vision and mission sections.", "About.", 1600, 1259) },
      { type: "figure", figure: img("primavera-3", "Services and product offerings grid.", "Services.", 1600, 1520) },
      { type: "figure", figure: img("primavera-4", "Investments section and the contact form.", "Investments and contact.", 1600, 1376) },
    ],
    original: { label: "Original on Behance", href: "https://www.behance.net/gallery/120952819/Primavera-Website-UI" },
  },
];

export const projectGroups = (["UX case studies", "Interaction & motion", "Branding & marketing"] as const).map((group) => ({
  group,
  items: projects.filter((p) => p.group === group),
}));
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/** How I work: each line is drawn from the case studies above. */
export const principles = [
  { title: "Research before pixels", text: "At Palletline, research and a client walkthrough changed my dashboard from a consignment table into role-specific urgent actions." },
  { title: "Prototype in the room", text: "At SpeedRadio, I prototyped the Talkback swipe in HTML and Lottie. The team could inspect the interaction before deciding to remove it from the feed." },
  { title: "Systems that scale", text: "At ProTwin, I defined shared colour tokens and components for the browser and Unreal experiences, with a junior designer finalising production screens." },
  { title: "Lead by making", text: "At P2D, I built and scaled the first India-based product design team. On ProTwin I guided workflows, system direction and stakeholder reviews while a junior designer finalised production screens." },
];

/**
 * Source conflicts to confirm with Vishnu (not shown on the site):
 * - Palletline app age: "15-year-old" in the docx and Figma; the live site card says "11-Year-Old".
 * - Palletline title: "Consultant Product Designer" in the docx; "Lead Product Designer" in Figma (used).
 * - P2D Technology Services end date (live site says Present; SpeedRadio is now current).
 * - Polaris $5M venture capital: from Vishnu (chat, 2026-12-11). Role/team details for Polaris are thin.
 * - SpeedRadio is the current employer: confirm the case study is cleared to publish.
 * - Motion pieces (BAM, E-Learning, NextGen): Lottie exports live in /public/prototypes/motion.
 */
export const SOURCE_NOTES = true;
