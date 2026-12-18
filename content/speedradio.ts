/**
 * SpeedRadio, the flagship case study.
 *
 * Sources: the four private research packs (CORE, MARKETING, ENG, EMAIL) and the
 * original project files. Every number here is a delivery, QA, production or
 * benchmark figure; none is a business result. Claim-by-claim sources, permissions
 * and gaps live in the private CLAIM_REGISTER.md, outside this repository.
 * Founder quotes, internal IDs, people's names and test-population counts are
 * deliberately left out.
 */
import type { CaseStudy, Figure } from "./types";

const SR = "/images/work/speedradio";
const AD = "/media/speedradio";

const phone = (name: string, alt: string, caption: string, w = 390, h = 844): Figure => ({ src: `${SR}/${name}.webp`, alt, caption, w, h });

export const speedradio: CaseStudy = {
  slug: "speedradio",
  index: "02",
  featured: 2,
  title: "SpeedRadio",
  headline: "Designing an audio app, where you have to hear the design to judge it.",
  summary:
    "SpeedRadio is a social app for short spoken clips, a minute or less. I did the product design, the design system, working prototypes, growth work and helped the team grow, across mobile and web.",
  intro:
    "SpeedRadio is a feed of spoken clips, each a minute or less, with captions that follow the voice. I joined in October 2025 as Product Design Lead. The brand and the first screens were already there, but there was no design system. Here's how I cleaned that up so engineering could build from it, and then worked with the founder and the engineers on listening, discovery, getting new users and bringing them back.",
  readTime: "7 min read · deep dives optional",
  live: { label: "Try it live at SpeedRadio.com", href: "https://speedradio.com" },
  tags: ["Consumer audio", "Design systems", "Functional prototypes", "AI pipelines"],
  meta: [
    { label: "Role", value: "Product Design Lead" },
    { label: "Dates", value: "Oct 2025 – present" },
    { label: "Platforms", value: "iOS · Android · Web · CarPlay / Android Auto" },
    { label: "Working with", value: "Founder/CEO, PM, app and web engineers, content team, and a designer I hired" },
    { label: "Scope", value: "Product UI · Design system · Prototypes · Handoff · Growth surfaces · Internal tools" },
    { label: "Tools", value: "Figma · Claude Code + Figma MCP · HTML/React prototypes · Lottie · Whisper" },
  ],
  tldr: [
    "I took the screens I got and built the system from 0 to 1: one set of tokens for Swift, Kotlin and CSS, a full handoff for every platform, and a simple routine where every call with the founder ended in a clear list of changes.",
    "When Figma couldn't show something, I built a working prototype. The founder said yes to full-screen Stories after hearing the audio actually work in the browser.",
    "I used AI inside the daily work. Founder calls went through a pipeline that turned them into specs, and I built an Ad Engine with ten steps where I approved each one. We also had a Slack bot that turned bug reports into OpenProject tickets.",
    "I did the same kind of work for getting new users and bringing old ones back, and I hired and trained a designer so we could move faster than I could alone.",
  ],
  metrics: [
    { value: "0 → 1", label: "one design system for iOS, Android and web, built from the screens I got", kind: "System" },
    { value: "21/21", label: "phone and browser sizes passing design QA, up from 15", kind: "QA" },
    { value: "2", label: "AI pipelines I built and ran, with a person approving each step", kind: "Process" },
  ],
  hero: {
    src: `${SR}/hero-v2.webp`,
    alt: "Two SpeedRadio phone screens: the red home with a row of story bubbles above a playing clip, and the Find people screen mixing people and Stations.",
    caption: "Home with its story tray, and Find people.",
    w: 862,
    h: 1000,
  },
  sections: [
    /* ------------------------------------------------------------------ 01 */
    {
      id: "delivery-system",
      kicker: "Delivery system",
      title: "First, getting everyone to build the same thing",
      lede: "My first job wasn't designing a new screen. It was making sure engineering built the right one.",
      blocks: [
        {
          type: "p",
          text: "When I joined, the brand and the first screens were already done, by an outside brand team and some freelancers. But there was no single source of truth. The brand red was in the file in a few slightly different shades, the text styles didn't match, and the iOS, Android and web engineers were each reading the file their own way.",
        },
        {
          type: "p",
          text: "I went through the whole file, decided what the correct values were, fixed the designs myself, and turned it all into tokens with the same names on every platform. The handoff became one document with everything in it: every screen, its tokens, links to the Figma frames, and answers to the developers' questions.",
        },
        {
          type: "evidence",
          items: [
            { value: "3", label: "platforms, iOS, Android and web, building from the same handoff", kind: "Delivery" },
            { value: "20 + 33", label: "type and colour tokens, with the same names in Swift, Kotlin and CSS", kind: "System" },
            { value: "17", label: "developer questions sorted out in handoff v3.2", kind: "Delivery" },
          ],
        },
        {
          type: "code",
          caption: "Same token on three platforms. These are bits of the generated files, and the names match exactly.",
          items: [
            { lang: "swift", title: "iOS · SwiftUI", code: "enum DSColor {\n  enum Brand {\n    static let primary = Color(hex: 0xEA1C25)\n    static let ink     = Color(hex: 0x242424)\n    static let teal    = Color(hex: 0x09D1C7)\n  }\n}" },
            { lang: "kotlin", title: "Android · Compose", code: "object DSColor {\n  object Brand {\n    val primary = Color(0xFFEA1C25)\n    val ink     = Color(0xFF242424)\n    val teal    = Color(0xFF09D1C7)\n  }\n}" },
            { lang: "css", title: "Web · CSS", code: ":root {\n  --color-brand-primary: #EA1C25;\n  --color-brand-ink:     #242424;\n  --color-brand-teal:    #09D1C7;\n}" },
          ],
        },
        {
          type: "p",
          text: "Slowly, design stopped running behind engineering and started leading. At our best, design was up to two sprints ahead of the build.",
        },
        {
          type: "figure",
          figure: {
            src: `${SR}/v2-onboarding-board.webp`,
            alt: "The onboarding board: the full flow on Android and iOS, the back, leave and resume paths on both, and the mobile web version.",
            caption: "A real handoff: onboarding for Android, iOS and mobile web, with the back, leave and resume paths drawn next to the normal path.",
            w: 2000,
            h: 1451,
          },
        },
      ],
      deepDive: {
        title: "Design QA: 21 screen sizes and a contrast fix",
        blocks: [
          {
            type: "p",
            text: "Before the feed redesign went to engineering, I checked it at 21 phone and browser sizes in Figma. Fifteen were fine. On six short screens the action buttons broke. So I wrote a rule for small screens, step by step: move the Station into the Talk back bar, reduce the gap between buttons, put the buttons two in a row, and finally hide the hashtags. After that, all 21 fit.",
          },
          {
            type: "evidence",
            items: [
              { value: "15 → 21 / 21", label: "screen sizes where the feed fits", kind: "QA" },
              { value: "3.62 → 4.95 : 1", label: "contrast for text on the toned brand red, black to #EDEDED", kind: "Accessibility" },
            ],
          },
          {
            type: "p",
            text: "I also read the PM's requirement documents side by side with the call notes and the handoff, and pointed out where they didn't match before they became tickets. Things like missing caption fallbacks, features that weren't in this phase, and what exactly mute means versus block.",
          },
        ],
      },
    },

    /* ------------------------------------------------------------------ 02 */
    {
      id: "pipelines",
      kicker: "AI pipelines",
      title: "How I used AI in the day-to-day work",
      lede: "I didn't just chat with AI on the side. I set up proper pipelines, and each one stopped and waited for a person wherever a decision had to be made.",
      blocks: [
        {
          type: "p",
          text: "There were three of them. Two used AI, and one was a simple automation. In all three, the machine did the boring, repeated part and people made the calls. Everything was written down, so you could always go back and see where a decision came from.",
        },
        {
          type: "steps",
          items: [
            { title: "Call to spec", text: "A call with the founder turns into requirements, a few design options, a prototype and finally a handoff spec. AI does the transcript, the first drafts and the explorations. I decide what the requirement actually is, and the founder approves." },
            { title: "Ad Engine", text: "You give it a clip and it makes a vertical ad in ten steps. The technical parts run on their own: pulling in the clip, drawing our app screen, putting it on the phone, exporting. The creative parts, like script, casting, voice, music and every cut, wait for my OK." },
            { title: "Bug intake", text: "Someone posts a bug in Slack, and a bot files it in OpenProject with the message, who reported it and the screenshot. Then a person looks at it and decides what to do." },
          ],
        },
        {
          type: "evidence",
          items: [
            { value: "2 + 1", label: "AI pipelines for design and marketing, plus a bug bot for QA", kind: "Process" },
            { value: "10", label: "steps in the Ad Engine, each one waiting for my approval", kind: "Process" },
            { value: "9.4×", label: "faster export after moving the final render to the GPU", kind: "Benchmark" },
          ],
        },
        {
          type: "flow",
          title: "Pipeline 1 · From a founder call to a spec",
          mode: "AI helps with the transcript, drafts and options. I decide the requirements, the founder approves.",
          stages: [
            { label: "Founder discussion", actor: "lead", detail: "Recorded, then transcribed on my own laptop" },
            { label: "Requirements written down", actor: "me", detail: "Every change linked to what was said on the call" },
            { label: "3–4 Figma directions", actor: "me", detail: "When there was more than one good answer. AI helped me explore, inside the limits I set" },
            { label: "Functional prototype", actor: "ai", detail: "Only when a still screen couldn't show how it behaves. Built from the approved frames, with me directing" },
            { label: "Founder review", actor: "gate", detail: "Yes, change it, or no" },
            { label: "PRD check and handoff spec", actor: "me", detail: "Anything that didn't match went back before it became a ticket" },
            { label: "PM tickets", actor: "team" },
            { label: "Engineering and QA", actor: "team", detail: "QA used the same prototypes to understand what we meant" },
          ],
          loop: "Options that got rejected stay in the file in their own section. I never overwrite, so anyone can go back and see why we decided something.",
        },
        {
          type: "p",
          text: "Pipeline 2 is the Ad Engine. It has its own chapter further down, with the four ads it made.",
        },
        {
          type: "flow",
          title: "Pipeline 3 · The Slack bug bot",
          mode: "A bot files the bug. A person decides what to do with it.",
          stages: [
            { label: "Bug posted in the Slack channel", actor: "team", detail: "By QA, an engineer or the founder, in normal words, with a screenshot" },
            { label: "Slack bot picks it up", actor: "auto", detail: "Reads the message and the attachments" },
            { label: "Ticket created in OpenProject", actor: "auto", detail: "With the message, the reporter and the screenshot. Nobody copy-pastes anything" },
            { label: "Design or engineering triage", actor: "gate", detail: "Someone decides: design fix, code fix, or not a bug" },
            { label: "Fix and verify", actor: "team", detail: "Closed on the same ticket" },
          ],
          loop: "Nobody had to remember to log a bug. If you said it in the channel, it was in the tracker.",
        },
        {
          type: "note",
          label: "What all three have in common",
          text: "Let the machine do the repeated work, and make it stop wherever a real decision comes up. AI gave me more options and saved a lot of time, but a person always decided what shipped, and you can see who decided and why."
        },
      ],
    },

    /* ------------------------------------------------------------------ 02b */
    {
      id: "listening",
      kicker: "Listening",
      title: "You can't review sound on a silent screen",
      lede: "“One audio source at a time” sounds like a technical rule. For the listener it just means: what I was listening to doesn't suddenly stop.",
      blocks: [
        {
          type: "p",
          text: "New listeners came in with nobody to follow, and most people don't want to share their contacts. So finding people had to happen in the feed, because that's the one place people actually look. But when you tap someone in the feed, their profile opens, and the profile also wants to play something.",
        },
        {
          type: "p",
          text: "The first idea was a sheet with its own player. That meant two voices playing over each other, and engineering would have to build a second player. The founder said no. So I wrote down what should happen instead:",
        },
        {
          type: "steps",
          items: [
            { title: "Home, full screen", text: "The feed clip loops until you swipe to the next one." },
            { title: "Open a profile", text: "The clip you were hearing goes into the mini player. Nothing new starts on top of it." },
            { title: "In the mini player", text: "When a clip ends, the next one in the list plays. It only loops when it's full screen." },
            { title: "Back to Home", text: "The feed clip picks up where it stopped." },
            { title: "Paused stays paused", text: "If you paused it, nothing starts on its own." },
          ],
        },
        {
          type: "prototype",
          src: "/prototypes/speedradio/audio/index.html?embed=1&opt=2",
          title: "SpeedRadio audio prototype: feed, Stories, profile and mini player",
          caption:
            "The same prototype the founder reviewed, with the real shipped screens. Tap to start, open a bubble, then a profile. The sound keeps going.",
          height: 820,
        },
        {
          type: "p",
          text: "Our Figma prototypes restarted the sound on every frame, so they couldn't show any of this. So I rebuilt the approved screens as a browser prototype, with real clips and captions that follow the audio. People could actually listen instead of imagining it. The founder approved full-screen Stories on 27 November after trying them in this prototype.",
        },
        {
          type: "phones",
          figures: [
            phone("v2-home", "Home with story bubbles: Find people, then Stations and people mixed together, each with a ring when there is something new.", "People-first bubbles on Home."),
            phone("v2-find-people", "Find people: a search field, optional contacts, and suggestions mixing Stations and people with Follow buttons.", "Find people, without sharing contacts."),
            phone("v2-more-like", "More like Travel Diaries: suggestions shown after following, with a mini player still playing at the bottom.", "Suggestions open, and the clip keeps playing."),
          ],
        },
        {
          type: "decision",
          situation:
            "People had to find each other without already being connected. My first answer was a whole discovery section: 31 screens across six journeys, with contact sync. In the review it was obvious that was too much for an app where people mostly just listen.",
          options: [
            "A dedicated discovery hub with contact sync.",
            "Four lighter options, designed side by side without me pushing one: a fixed tray, a bottom sheet, a one-time panel, and a prompt at the end of a clip.",
          ],
          decision:
            "The stakeholders picked two of the four and mixed them. I cut it down further: bubbles on Home, where there's space, and a small suggestion on profiles, where there isn't. It went to engineering after a review where nobody objected.",
          why: "The screens changed many times, but a few rules never did. A Station is not a creator. “People you may know” never gets mixed with “people to explore”. No dating-app style swiping, and no new tab. You find people where you already are.",
        },
        {
          type: "decision",
          situation: "Talk back, which is replying to a clip with your voice, needed a gesture. But swiping up was already taken for the next clip.",
          options: ["Swipe up, like most feeds.", "Swipe right, so the two gestures never clash."],
          decision: "Talk back became swipe right. In the prototype below, the animation follows your finger, and it goes through once you pass 60%.",
          why: "The gesture worked well. Later the founder took Talk back out of the feed to make space and move towards private conversations. Fair enough: even a good interaction has to fit where the product is going.",
        },
        {
          type: "prototype",
          src: "/prototypes/speedradio/talkback/index.html",
          title: "Talk back swipe prototype",
          caption: "Drag the pill. The animation follows your finger and goes through at 60%. This was later taken out of the feed.",
          height: 560,
        },
      ],
      deepDive: {
        title: "The lock screen and the car",
        blocks: [
          {
            type: "p",
            text: "Audio keeps playing when the phone is locked, and people share clips as links, so I designed the lock-screen player and the share preview too.",
          },
          {
            type: "phones",
            figures: [
              phone("lockscreen", "iOS lock-screen player for a SpeedRadio clip.", "Lock screen.", 941, 1672),
              phone("whatsapp", "A shared clip previewed in WhatsApp.", "Share preview."),
            ],
          },
          {
            type: "p",
            text: "In the car, the car's screen draws the UI itself from data, not from our app, so I had to work inside the CarPlay and Android Auto templates. Now Playing has six custom buttons. Later I put Reply between Upvote and Downvote so the two opposites never sit side by side. I left out the brand red, because the car switches light and dark by itself depending on the light outside. I also found the biggest artwork in our file was only 48pt, so I told the backend team the car needs bigger artwork.",
          },
          {
            type: "figure",
            figure: {
              src: `${SR}/car-nowplaying.webp`,
              alt: "Template diagram of the in-car Now Playing screen: artwork slot, title, progress, system transport controls and six custom actions.",
              caption: "Now Playing in the car, as a template layout.",
              w: 800,
              h: 480,
            },
          },
        ],
      },
    },

    /* ------------------------------------------------------------------ 03 */
    {
      id: "acquisition",
      kicker: "Acquisition",
      title: "From an ad to the first good listen",
      lede: "A shared clip or an ad brings in someone who has never heard of us. The first screen has one job: let them hear something good.",
      blocks: [
        {
          type: "p",
          text: "On the test version of the web app, I checked what happens when someone opens a shared clip. A sign-in popup stopped the audio they came for. Then it came back on every single clip, because the counter behind it never reset. And the link didn't even remember who shared it.",
        },
        {
          type: "p",
          text: "What I proposed: a welcome card that says who shared the clip, prompts that never stop the audio, and the app download prompt only after someone signs up. The exact numbers changed a few times with the founder and the web team, so here they are, version by version:",
        },
        {
          type: "status",
          items: [
            { label: "Founder's demo rule: prompt at clip 6, clip 10, then every 5", state: "Approved", note: "19 Nov" },
            { label: "My proposal: one real gate after ten clips, reset daily; shared clips don't count", state: "Explored", note: "23 Nov" },
            { label: "Team call: keep sign-in at clip 10", state: "Approved", note: "25 Nov" },
            { label: "My rule set: welcome card, topics + skippable sign-in after clip 6, sign-in at 10, app prompt after the 3rd clip", state: "Handed off", note: "4 Dec" },
            { label: "Web handoff: clip 5, then every 4", state: "Handed off", note: "5 Dec" },
            
          ],
        },
        {
          type: "protoRow",
          items: [
            { src: "/prototypes/speedradio/welcome-popup/index.html", title: "SpeedRadio welcome popup prototype", caption: "A direct visit: the promise, then a first clip.", height: 860 },
            { src: "/prototypes/speedradio/share-popup/index.html", title: "SpeedRadio shared-clip popup prototype", caption: "A shared link: who sent it, and the clip they chose.", height: 860 },
          ],
        },
        {
          type: "p",
          text: "Names and numbers in these prototypes are sample data.",
        },
        {
          type: "p",
          text: "For paid ads, the founder's idea was simple: the landing page should continue the story the ad started. Part one of a clip plays in the Instagram Reel, and the landing page starts part two right where you stopped. I also changed the landing from a creator photo to the episode itself as the main picture.",
        },
        {
          type: "note",
          label: "A problem I caught early",
          text: "Google is SpeedRadio's only sign-in, and Google doesn't allow sign-in inside Instagram's built-in browser, which is exactly where ad clicks open. So the flow moves you to Chrome with a one-time token, and your picks come along with you.",
        },
      ],
      deepDive: {
        title: "Welcome screen options and the welcome email",
        blocks: [
          {
            type: "p",
            text: "Before we picked the welcome screen, I tried a lot of directions, from live voices typing in to a giant 60 with real clips going around it. In every one, you can see and tap the play button from the very first frame. Leadership wanted something smaller and calmer, so the final one is a light card that says who shared the clip.",
          },
          {
            type: "figure",
            figure: {
              src: `${SR}/v2-welcome-board.webp`,
              alt: "Board of welcome modal directions: the original card and six new directions, D1 to D6, plus the motion beats of D5 and D6.",
              caption: "Welcome options D1 to D6, and the first two seconds of D5 and D6.",
              w: 2000,
              h: 1406,
            },
          },
          {
            type: "p",
            text: "After you sign up, the welcome email has one job: get you to your first clip. It says hi, shows a clip already picked from your topics, and has just one button.",
          },
          {
            type: "prototype",
            src: "/prototypes/speedradio/welcome-email/index.html",
            title: "SpeedRadio welcome email",
            caption: "The welcome email. One button, straight to the first clip.",
            height: 940,
          },
        ],
      },
    },

    /* ------------------------------------------------------------------ 04 */
    {
      id: "engagement",
      kicker: "Engagement",
      title: "Sending the right message, not more messages",
      lede: "I was asked for notification templates. The first thing I asked was: who will actually get these?",
      blocks: [
        {
          type: "p",
          text: "Before writing any template, I checked what was already there. The backend had a whole notification engine with lots of triggers and messages, and it had never sent a single message. Nobody was tracking opens. And many triggers could never reach anyone, because they needed people to follow each other, and new listeners had no way to find anyone yet.",
        },
        {
          type: "p",
          text: "So I designed it around where each person is, instead of big user segments. Every message needs a real reason for the person to come back, and the reason has to be strong enough for where they are. “You've been away” counts for nothing. The bar comes down when someone starts drifting away, and goes back up once they've been gone a long time, so the engine stops by itself. Sending nothing is also a decision, and it gets logged.",
        },
        { type: "threshold" },
        {
          type: "decision",
          situation:
            "I had a plan to bring back inactive users (Plan A) and a social one (Plan B). In the October review, the founder and engineering both said the same thing: most of it needed people to be following each other, and new listeners weren't following anyone yet.",
          options: [
            "Keep building the social part, since the backend could already do it.",
            "Change direction to something every listener can get from day one.",
          ],
          decision:
            "A daily digest based on the topics people pick when they sign up, using a trigger that was already there. So we changed direction without rebuilding anything.",
          why: "You can't sort day-one users by what they did, because they haven't done anything yet. The topics they pick at sign-up are the one thing everyone has. My mistake was planning around what the backend could do. I should have planned around who could actually receive it.",
        },
        {
          type: "status",
          items: [
            { label: "Daily topic-based digest direction", state: "Approved", note: "October review" },
            
          ],
        },
      ],
      deepDive: {
        title: "How the audit and the spec came together",
        blocks: [
          {
            type: "flow",
            title: "Engagement: from call recordings to a digest spec",
            mode: "Done by hand, with AI helping.",
            stages: [
              { label: "Briefing recordings + read-only dashboard snapshot", actor: "me" },
              { label: "Python audit of triggers and segments", actor: "ai", detail: "Counting and cross-checking, with me directing" },
              { label: "Ground-truth check", actor: "gate", detail: "I fixed product facts, and marked the data as test data so nobody used it as a real number" },
              { label: "Human-state rules", actor: "me" },
              { label: "Template library in Figma and HTML", actor: "ai", detail: "Made from my rules and references" },
              { label: "Stakeholder critique", actor: "gate" },
              { label: "Addressability audit", actor: "me", detail: "Does each trigger fire on something that really happens?" },
              { label: "Digest spec and decision brief", actor: "me" },
            ],
            loop: "The feedback sent me back to check who each message can reach, and the same day I had a spec and a one-page decision brief.",
          },
          {
            type: "p",
            text: "I got two instructions that fought each other: always send push and email, and don't send too many messages. I didn't secretly pick one. I put them side by side, suggested email only as a backup when push doesn't work, showed how many extra messages the other way would mean, and said I could still do it exactly as asked if we kept an eye on unsubscribes.",
          },
          {
            type: "p",
            text: "I also changed how we measure success. Opens were only for checking things. Success meant someone actually listening to a clip, playing a second one, and coming back within a week.",
          },
        ],
      },
    },

    /* ------------------------------------------------------------------ 05 */
    {
      id: "ad-engine",
      kicker: "Creative tools",
      title: "Making ads, then making a tool that makes ads",
      lede: "After going through almost the same creative steps for four ads, I turned them into a tool on my laptop that stops and waits for my approval at each step.",
      blocks: [
        {
          type: "p",
          text: "Advertising an audio app is tricky, because most people scroll video feeds with the sound off. In two weeks I directed four ads to the final version. I learned where AI is allowed to make things up (faces, light, weather) and where it never is: our screens, our logo and our text.",
        },
        {
          type: "clips",
          caption: "The final ads. Tap to play, with sound.",
          items: [
            { src: `${AD}/ad-are-men-allowed.mp4`, poster: `${AD}/ad-are-men-allowed.jpg`, title: "Are Men Allowed", note: "The first ad made fully in the engine", w: 480, h: 854 },
            { src: `${AD}/ad-more-than-five.mp4`, poster: `${AD}/ad-more-than-five.jpg`, title: "More Than Five", note: "Still phone shot, voice mixed on top", w: 480, h: 854 },
            { src: `${AD}/ad-its-a-myth.mp4`, poster: `${AD}/ad-its-a-myth.jpg`, title: "It's a Myth", note: "He posts, she Talkbacks. It shows the feature without explaining it", w: 480, h: 854 },
          ],
        },
        {
          type: "p",
          text: "In one ad, the phone in the hand kept sliding against our app screen, which had been tracked on frame by frame. It looked like a sticker moving on glass. Instead of tracking it again, I changed how we shoot it: start with a still image of a hand holding a blank phone, place our real screen on it once, animate only the background, and the only camera move is a slow push in.",
        },
        {
          type: "figures",
          figures: [
            { src: `${SR}/ad-static-plate.webp`, alt: "Two frames of a hand holding a phone with a blank white screen against a rainy train window at night, before and after the background is animated.", caption: "The hand and phone never move, so the screen can't slide.", w: 1080, h: 960 },
            { src: `${SR}/ad-figma-vs-rebuild.webp`, alt: "Side-by-side comparison of the SpeedRadio red feed: the Figma source on the left, the rebuilt ad screen on the right.", caption: "The ad uses our real feed, rebuilt from Figma and checked side by side.", w: 790, h: 844 },
          ],
        },
        {
          type: "flow",
          title: "The Ad Engine: ten steps, and I approve each one",
          mode: "A web app that runs on my laptop. The technical parts run on their own. The creative parts are made with AI help, and I approve each one.",
          stages: [
            { label: "Clip", actor: "auto", detail: "Paste a share link or upload a file. It pulls in the audio, captions and details" },
            { label: "Script", actor: "gate" },
            { label: "App UI", actor: "gate", detail: "Our real feed, drawn with this clip's data" },
            { label: "Storyboard", actor: "gate" },
            { label: "Casting", actor: "gate" },
            { label: "Voice", actor: "gate" },
            { label: "Music", actor: "gate" },
            { label: "Shots", actor: "gate" },
            { label: "Rough cut", actor: "gate" },
            { label: "Finals", actor: "gate", detail: "Exported on the GPU, or the CPU if there's no GPU" },
          ],
          loop: "If I ask for changes at any step, it goes back with my notes saved on the job. Every creative call is mine.",
        },
        {
          type: "figures",
          figures: [
            { src: `${SR}/adengine-new-ad.webp`, alt: "Ad Engine new-ad form: a SpeedRadio link field, an upload area, a Whisper toggle, a prompt box and style choices.", caption: "You start with a link, a prompt and a style.", w: 800, h: 600 },
            { src: `${SR}/adengine-finals.webp`, alt: "Ad Engine finals stage: the stage tabs from Clip to Shots, an Approved tag, and the finished vertical video with captions.", caption: "The last step of the first full run.", w: 800, h: 600 },
          ],
        },
        {
          type: "evidence",
          items: [
            { value: "4", label: "finished ads in 14 days", kind: "Production", note: "25 Sep – 8 Oct 2026" },
            { value: "10 · 1", label: "approval steps, and one full run of the engine from start to end", kind: "Process" },
            { value: "47.7s → 5.1s", label: "exporting the same file on the GPU, about 9.4× faster", kind: "Benchmark" },
          ],
        },
      ],
      deepDive: {
        title: "Rules I turned into code, and what I dropped",
        blocks: [
          {
            type: "list",
            items: [
              "Ask for less at the end. One line, “Hear how it unfolded”, replaced four lines asking people to record a Talkback. A stranger won't record their voice for you, but they might want to hear how it ends.",
              "The mood comes from the clip. A science clip doesn't get the romance template. The steps stay the same, the tone changes.",
              "Voice comes first. I rebuilt the narration phrase by phrase with natural pauses, kept the music low, and used speech recognition to check that no sound effect covers a word.",
              "Make the app screen first. Once we know the clip, we know what the screen shows, so the real screen guides the shot, and the final pixels are always our own render.",
            ],
          },
          {
            type: "p",
            text: "The stakeholders asked for no faces, no lip-sync and low compute. That took away the most fragile and expensive step, so I just dropped the dialogue format instead of fighting for it.",
          },
          {
            type: "figure",
            figure: {
              src: `${SR}/ad-caption-sheet.webp`,
              alt: "Contact sheet of eight frames from the More Than Five ad, each with its caption, ending on the SpeedRadio feed screen.",
              caption: "Caption check: every caption checked against its frame, ending on our real feed.",
              w: 2000,
              h: 444,
            },
          },
        ],
      },
    },

    /* ------------------------------------------------------------------ 06 */
    {
      id: "team",
      kicker: "Team",
      title: "Growing the team while building the product",
      lede: "At a start-up, leading design means getting more done than I could alone.",
      blocks: [
        {
          type: "p",
          text: "I hired a designer and trained them. By late November I could brief them in the morning on the ad landing page and they'd have the screens done the same day, while I handled the founder sign-off and the handoff to the web engineers.",
        },
        {
          type: "p",
          text: "When the founder made them responsible for all public copy, I built a messaging setup where one file feeds every store listing and link preview. The content team now makes ads with the ad system I built for them.",
        },
        {
          type: "tools",
          items: [
            {
              title: "Email builder",
              text: "Paste a plain email and you get the branded version back, ready for Gmail. It runs in the browser with plain code, no AI and no server, so nothing leaves the page.",
              facts: ["The first version passed its checks in about 17 minutes", "The first real email broke it. Version 1.1, 36 minutes in, fixed the pasting"],
              state: "Built",
              stateNote: "Runs fully in the browser",
            },
            {
              title: "Messaging framework",
              text: "One file for all product copy, with each platform's character limits. From it you get the store listings, the link previews and a sheet of ad copy to review.",
              facts: ["Built for the designer who owns public copy"],
              state: "Built",
              stateNote: "One file, every listing",
            },
            {
              title: "Signature generator",
              text: "A small tool so everyone on the team has the same email signature.",
              facts: [],
              state: "Built",
              stateNote: "One look for every teammate",
            },
          ],
        },
      ],
    },

    /* ------------------------------------------------------------------ 07 */
    {
      id: "outcomes",
      kicker: "Outcomes",
      title: "Where it landed",
      blocks: [
        {
          type: "status",
          items: [
            { label: "Design tokens and handoff document", state: "Handed off" },
            { label: "Audio continuity rules", state: "Approved" },
            { label: "Social discovery flow", state: "Handed off" },
            { label: "Full-screen Stories", state: "Approved", note: "27 Nov" },
            { label: "Guest journey and ad landing", state: "Prototyped" },
            { label: "Daily digest direction", state: "Approved" },
            { label: "Ad engine", state: "Built", note: "One complete run, four final masters" },
          ],
        },
        {
          type: "quote",
          text: "AI helps me make a lot of options quickly. But it can't tell me which one should ship. For that I still need proof, a check with engineering, and my own judgement.",
          by: "What I'd tell another designer",
        },
      ],
    },
  ],
};
