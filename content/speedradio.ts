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
  headline: "Designing a social audio product you can actually hear.",
  summary:
    "Product design, design systems, functional prototyping, growth and team enablement across mobile and web, for a social network of spoken clips under a minute long.",
  intro:
    "SpeedRadio is a feed of spoken clips, each a minute or less, with captions that move with the voice. I joined in October 2025 as Product Design Lead. The brand and the first app screens already existed; a design system did not. This is how I turned inherited screens into a delivery system, then used it to work on listening, discovery, acquisition and engagement with the founder and engineering.",
  readTime: "7 min read · deep dives optional",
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
    "Inherited screens became a delivery system from 0 to 1: one token set shared by Swift, Kotlin and CSS, a complete handoff for every platform, and a review loop that turned each founder call into a change list.",
    "Where Figma couldn't show a decision, I built a working prototype. The founder approved full-screen Stories after hearing the audio rules play out in the browser.",
    "I built AI into the process, not beside it: a call-to-spec pipeline and a ten-gate Ad Engine, each with a person approving every step, plus a bot that turned Slack bug reports into OpenProject tickets.",
    "I carried the same approach into acquisition and re-engagement, and hired and trained a designer so the team could move faster than I could alone.",
  ],
  metrics: [
    { value: "0 → 1", label: "one product system for iOS, Android and web, built from inherited screens and shared tokens", kind: "System" },
    { value: "21/21", label: "device and browser renders passing design QA, up from 15", kind: "QA" },
    { value: "2", label: "AI pipelines I built and ran, with a person at every approval gate", kind: "Process" },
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
      title: "From inherited screens to a delivery system",
      lede: "My first job wasn't a new screen. It was making sure engineering built the right one.",
      blocks: [
        {
          type: "p",
          text: "When I joined, the brand and the first screens already existed, made before my time by an external brand team and freelancers. What didn't exist was a single source of truth. The brand red appeared in several slightly different values, text styles had drifted, and iOS, Android and web engineers were each reading the file their own way.",
        },
        {
          type: "p",
          text: "I audited the file, decided the ground truth, fixed the designs myself and turned the result into tokens with the same names on every platform. The handoff became one self-contained document: every screen, its tokens, links back to the production Figma frames, and answers to developers' open questions.",
        },
        {
          type: "evidence",
          items: [
            { value: "3", label: "platforms, iOS, Android and web, building from one handoff", kind: "Delivery" },
            { value: "20 + 33", label: "type and colour tokens, named identically in Swift, Kotlin and CSS", kind: "System" },
            { value: "17", label: "developer feedback items resolved in handoff v3.2", kind: "Delivery" },
          ],
        },
        {
          type: "code",
          caption: "One token, three platforms. Excerpts from the generated token files; the names match one to one.",
          items: [
            { lang: "swift", title: "iOS · SwiftUI", code: "enum DSColor {\n  enum Brand {\n    static let primary = Color(hex: 0xEA1C25)\n    static let ink     = Color(hex: 0x242424)\n    static let teal    = Color(hex: 0x09D1C7)\n  }\n}" },
            { lang: "kotlin", title: "Android · Compose", code: "object DSColor {\n  object Brand {\n    val primary = Color(0xFFEA1C25)\n    val ink     = Color(0xFF242424)\n    val teal    = Color(0xFF09D1C7)\n  }\n}" },
            { lang: "css", title: "Web · CSS", code: ":root {\n  --color-brand-primary: #EA1C25;\n  --color-brand-ink:     #242424;\n  --color-brand-teal:    #09D1C7;\n}" },
          ],
        },
        {
          type: "p",
          text: "Over time, design moved from trailing engineering to leading it. At its best the design was up to two sprints ahead of the build.",
        },
        {
          type: "figure",
          figure: {
            src: `${SR}/v2-onboarding-board.webp`,
            alt: "The onboarding board: the full flow on Android and iOS, the back, leave and resume paths on both, and the mobile web version.",
            caption: "What a handoff looked like: onboarding drawn for Android, iOS and mobile web, with back, leave and resume paths next to the happy path.",
            w: 2000,
            h: 1451,
          },
        },
      ],
      deepDive: {
        title: "Design QA: 21 renders and a contrast fix",
        blocks: [
          {
            type: "p",
            text: "Before the feed redesign went to engineering, I checked it at 21 device and browser sizes in Figma. Fifteen fit. On six short screens the action rail broke. A tiered compact rule fixed them in order: fold the Station into the Talk back bar, tighten the rail gap, switch to a two-up rail, then hide hashtags. All 21 then fit.",
          },
          {
            type: "evidence",
            items: [
              { value: "15 → 21 / 21", label: "renders fitting the feed layout", kind: "QA" },
              { value: "3.62 → 4.95 : 1", label: "contrast for text on the toned brand red, black to #EDEDED", kind: "Accessibility" },
            ],
          },
          {
            type: "p",
            text: "I also read the PM's requirement documents against the call records and the handoff, and flagged discrepancies before they turned into tickets: missing caption fallbacks, features outside the phase, and definitions like mute versus block.",
          },
        ],
      },
    },

    /* ------------------------------------------------------------------ 02 */
    {
      id: "pipelines",
      kicker: "AI pipelines",
      title: "Two AI pipelines and one automation, with a person at every gate",
      lede: "AI wasn't a chat window on the side. It was built into how the work moved, and every pipeline stopped where a human decision belonged.",
      blocks: [
        {
          type: "p",
          text: "I ran three pipelines at SpeedRadio. Each one automates the repetitive part of a job, keeps the judgement with people, and leaves a trail, so any decision can be traced back to where it came from.",
        },
        {
          type: "steps",
          items: [
            { title: "Call to spec", text: "Founder calls become requirements, design directions, a reviewed prototype and a handoff spec. AI transcribes, drafts and explores; I decide what the requirement is; the founder approves." },
            { title: "Ad Engine", text: "A shared clip becomes a finished vertical ad in ten stages. Ingest, UI rendering, compositing and encoding are automated; script, casting, voice, music and every cut stop for approval." },
            { title: "Bug intake", text: "A bug said in Slack becomes an OpenProject ticket with the report, the reporter and the screenshot, then a person triages it." },
          ],
        },
        {
          type: "evidence",
          items: [
            { value: "2 + 1", label: "AI pipelines for design and marketing, plus a bug-intake automation for QA", kind: "Process" },
            { value: "10", label: "approval gates in the Ad Engine, one per creative stage", kind: "Process" },
            { value: "9.4×", label: "faster encoding after moving the final render to the GPU", kind: "Benchmark" },
          ],
        },
        {
          type: "flow",
          title: "Pipeline 1 · Call to spec",
          mode: "AI does the transcription, drafting and exploration. I own the requirements; the founder approves.",
          stages: [
            { label: "Founder discussion", actor: "lead", detail: "Recorded, then transcribed on my own machine" },
            { label: "Requirements written down", actor: "me", detail: "Each change traced to what was said" },
            { label: "3–4 Figma directions", actor: "me", detail: "Where the problem had more than one answer; AI-assisted explorations inside my constraints" },
            { label: "Functional prototype", actor: "ai", detail: "Only when stills couldn't show the behaviour, built under my direction from approved frames" },
            { label: "Founder review", actor: "gate", detail: "Approve, reshape or reject" },
            { label: "PRD check and handoff spec", actor: "me", detail: "Discrepancies sent back before they became tickets" },
            { label: "PM tickets", actor: "team" },
            { label: "Engineering and QA", actor: "team", detail: "QA used the same prototypes to understand intent" },
          ],
          loop: "Rejected directions stay in the file as their own section. Nothing is overwritten, so any decision can be traced back.",
        },
        {
          type: "p",
          text: "Pipeline 2, the Ad Engine, gets its own chapter below: ten stages, ten approvals, and the four ads it produced.",
        },
        {
          type: "flow",
          title: "Pipeline 3 · Bug intake",
          mode: "Automated. A bot does the logging; people do the judging.",
          stages: [
            { label: "Bug posted in the Slack channel", actor: "team", detail: "QA, engineers or the founder, in plain words, with a screenshot" },
            { label: "Slack bot picks it up", actor: "auto", detail: "Reads the message and its attachments from the channel" },
            { label: "Ticket created in OpenProject", actor: "auto", detail: "Logged with the report, the reporter and the screenshot, no copy-paste" },
            { label: "Design or engineering triage", actor: "gate", detail: "A person decides: design fix, build fix, or not a bug" },
            { label: "Fix and verify", actor: "team", detail: "Closed against the same ticket" },
          ],
          loop: "Nobody had to remember to file a bug: if it was said in the channel, it was in the tracker.",
        },
        {
          type: "note",
          label: "The rule behind all three",
          text: "Automate what repeats, gate what matters. AI widened the options and did the repetitive work; a person decided what shipped, and the trail shows who decided and why."
        },
      ],
    },

    /* ------------------------------------------------------------------ 02b */
    {
      id: "listening",
      kicker: "Listening",
      title: "You cannot review a listening experience in silence",
      lede: "“One audio source at a time” sounds like an engineering rule. It's really a promise to the listener: what I was hearing keeps going.",
      blocks: [
        {
          type: "p",
          text: "New listeners arrived with no one to follow, and most people won't share their contacts. Social discovery had to happen in the feed, the one surface people actually look at. But tapping a person in the feed opens their profile, and the profile wants to play something too.",
        },
        {
          type: "p",
          text: "The first idea was a sheet with its own player. It would layer two voices and cost a second player to build, and the founder ruled it out. I wrote the rules for what happens instead:",
        },
        {
          type: "steps",
          items: [
            { title: "Home, full screen", text: "The feed clip loops until you swipe to the next one." },
            { title: "Open a profile", text: "The clip you were hearing moves into the mini player. Nothing new starts over it." },
            { title: "In the mini player", text: "When a clip ends, the next one in its list plays. Looping only happens full screen." },
            { title: "Back to Home", text: "The feed clip picks up where it stopped." },
            { title: "Paused stays paused", text: "If you paused, nothing starts by itself." },
          ],
        },
        {
          type: "prototype",
          src: "/prototypes/speedradio/audio/index.html?embed=1&opt=2",
          title: "SpeedRadio audio prototype: feed, Stories, profile and mini player",
          caption:
            "The prototype the founder reviewed, with the shipped screens. Tap to start, open a bubble, then a profile: the sound carries on.",
          height: 820,
        },
        {
          type: "p",
          text: "In our workflow, Figma prototypes restarted sound on every frame, so they couldn't show any of this. I rebuilt the approved frames as a browser prototype, with real clips and captions timed to the audio, so reviewers listened instead of imagining. The founder approved full-screen Stories on 27 November after reviewing them in that prototype.",
        },
        {
          type: "phones",
          figures: [
            phone("v2-home", "Home with story bubbles: Find people, then Stations and people mixed together, each with a ring when there is something new.", "People-first bubbles on Home."),
            phone("v2-find-people", "Find people: a search field, optional contacts, and suggestions mixing Stations and people with Follow buttons.", "Find people, no contacts needed."),
            phone("v2-more-like", "More like Travel Diaries: suggestions shown after following, with a mini player still playing at the bottom.", "Suggestions open; the clip keeps playing."),
          ],
        },
        {
          type: "decision",
          situation:
            "Social discovery had to work without a social graph. My first answer was a full discovery hub: 31 screens across six journeys, including contact sync. In review, it was clear that was too much surface for a product where people mostly listen.",
          options: [
            "A dedicated discovery hub with contact sync.",
            "Four lighter placements, built side by side without a favourite: a fixed tray, a bottom sheet, a one-time panel, and a prompt at clip end.",
          ],
          decision:
            "Stakeholders combined two of the four. I narrowed that further: bubbles on Home, where there's room, and a quiet suggestion on profiles, where there isn't. The flow went to engineering after a stakeholder review with no objections.",
          why: "The screens changed many times; the rules didn't. A Station is not a creator. “People you may know” never mixes with “people to explore”. No dating-app swipe decks, and no new tab: discovery shows up where people already are.",
        },
        {
          type: "decision",
          situation: "Talk back, a voice reply to a clip, needed a gesture. Swiping up already moves to the next clip.",
          options: ["Swipe up, like most feeds.", "Swipe right, so the two gestures can't collide."],
          decision: "Talk back swiped right. The working prototype below maps drag distance to the animation frame and commits past 60%.",
          why: "The gesture was sound. Later the founder removed Talk back from the feed to free space and move toward private conversations. Good interaction design still has to fit the strategy.",
        },
        {
          type: "prototype",
          src: "/prototypes/speedradio/talkback/index.html",
          title: "Talk back swipe prototype",
          caption: "Drag the pill. Travel maps to the Lottie frame, and 60% commits. Later removed from the feed.",
          height: 560,
        },
      ],
      deepDive: {
        title: "Platform constraints: the lock screen and the car",
        blocks: [
          {
            type: "p",
            text: "Audio keeps playing when the phone is locked, and clips travel through links, so I designed the lock-screen player and the share preview.",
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
            text: "In the car, the head unit draws the UI from data, not from the app, so I designed within the CarPlay and Android Auto templates. Now Playing has six custom actions, with Reply later placed between Upvote and Downvote so the two opposites are never next to each other. Brand red is left out because the car chooses light or dark from ambient light. The audit also showed the largest artwork in the file was 48pt, so I flagged the larger artwork the car needs as a backend change.",
          },
          {
            type: "figure",
            figure: {
              src: `${SR}/car-nowplaying.webp`,
              alt: "Template diagram of the in-car Now Playing screen: artwork slot, title, progress, system transport controls and six custom actions.",
              caption: "Now Playing in the car, as a template diagram.",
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
      title: "From an ad to a first meaningful listen",
      lede: "A shared clip or a paid ad brings someone who has never heard of us. The first screen has one job: let them hear something good.",
      blocks: [
        {
          type: "p",
          text: "On the staging web app I watched what happened when someone opened a shared clip. A sign-in modal paused the audio they had come for, then came back on every clip, because the counter driving it never reset. The shared link also dropped who had sent it.",
        },
        {
          type: "p",
          text: "My proposal: a welcome card that says who shared the clip, prompts that never stop the audio, and the app download prompt only after someone signs up. The exact thresholds changed several times with the founder and the web team, so I show them as versions rather than one tidy journey:",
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
          text: "These are interactive design prototypes. Names and counts in them are illustrative; a production version should show social proof only when the activity behind it is real.",
        },
        {
          type: "p",
          text: "For paid ads, the founder set the principle: the landing must continue the story the ad started. Part one of a clip plays in the Instagram Reel, and the landing picks up part two where you stopped. I moved the landing away from a creator headshot and made the episode itself the artwork.",
        },
        {
          type: "note",
          label: "A constraint caught at design time",
          text: "Google is SpeedRadio's only sign-in, and Google blocks sign-in inside Instagram's in-app browser, where paid clicks land. So the flow hands off to Chrome with a one-time token that carries the listener's picks across.",
        },
      ],
      deepDive: {
        title: "Welcome directions and the welcome email",
        blocks: [
          {
            type: "p",
            text: "Before settling on the welcome, I explored directions from live voices typing in to a giant 60 orbited by real clips. In every one, the play button is visible and tappable from the first frame. Leadership pushed for smaller and calmer, and the final direction is a light card that says who shared the clip.",
          },
          {
            type: "figure",
            figure: {
              src: `${SR}/v2-welcome-board.webp`,
              alt: "Board of welcome modal directions: the original card and six new directions, D1 to D6, plus the motion beats of D5 and D6.",
              caption: "Welcome directions D1 to D6, with the first two seconds of D5 and D6.",
              w: 2000,
              h: 1406,
            },
          },
          {
            type: "p",
            text: "After sign-up, the welcome email has one job: get you to the first clip. It says hello, shows the clip already lined up from the topics you picked, and gives you one button.",
          },
          {
            type: "prototype",
            src: "/prototypes/speedradio/welcome-email/index.html",
            title: "SpeedRadio welcome email",
            caption: "Welcome email prototype: one action, to reach the first clip.",
            height: 940,
          },
        ],
      },
    },

    /* ------------------------------------------------------------------ 04 */
    {
      id: "engagement",
      kicker: "Engagement",
      title: "Engagement is about relevance, not volume",
      lede: "The brief was notification templates. The useful first question was: who can actually receive this?",
      blocks: [
        {
          type: "p",
          text: "Before writing a single template, I audited what already existed. There was an engagement engine in the backend, with a large catalogue of triggers and messages, that had never sent a message. Opens weren't instrumented. Many triggers had no addressable audience: they depended on people following each other, and new listeners had no way to find anyone.",
        },
        {
          type: "p",
          text: "So I designed around the person's state, not the segment. Every message needs a reason to return, scored against a threshold that depends on where the person is. “You've been away” scores zero. The bar drops as someone starts to drift, then rises again once they're long gone, so the engine stops by itself. Silence is a designed outcome, and it's logged.",
        },
        { type: "threshold" },
        {
          type: "decision",
          situation:
            "I had a reactivation plan (Plan A) and a social re-engagement layer (Plan B). In the October review, founder and engineering critique landed on the same point: most of it depended on a social graph that new listeners didn't have yet.",
          options: [
            "Keep building the social loop, because the backend could already support it.",
            "Re-aim something that every listener can receive from day one.",
          ],
          decision:
            "A daily digest built on the topics people choose at sign-up, using a trigger that already existed. A re-aim, not a rebuild.",
          why: "Day-one users can't be classified by behaviour they haven't had yet. The topics they pick at sign-up are the one signal everyone has. I had sequenced the work by what the plumbing could do; I should have sequenced it by who could receive it.",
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
            title: "Engagement: from recordings to a digest spec",
            mode: "Manual, AI-assisted. Proposed production AI copy checks are a separate, unbuilt idea.",
            stages: [
              { label: "Briefing recordings + read-only dashboard snapshot", actor: "me" },
              { label: "Python audit of triggers and segments", actor: "ai", detail: "Counting and cross-checking, under my direction" },
              { label: "Ground-truth check", actor: "gate", detail: "I corrected product facts and flagged the dataset as test data, so no number became a baseline" },
              { label: "Human-state rules", actor: "me" },
              { label: "Template library in Figma and HTML", actor: "ai", detail: "Built from my rules and references" },
              { label: "Stakeholder critique", actor: "gate" },
              { label: "Addressability audit", actor: "me", detail: "Does each trigger fire on something that actually happens?" },
              { label: "Digest spec and decision brief", actor: "me" },
            ],
            loop: "The critique sent the work back to the addressability audit, and the same day produced a spec and a one-page decision brief.",
          },
          {
            type: "p",
            text: "Two instructions conflicted: always send push plus email, and don't over-message. I didn't quietly override either. I set them side by side, proposed email as a fallback rather than a duplicate, showed the extra volume it would create, and offered to ship the literal version with opt-outs tracked as a named risk.",
          },
          {
            type: "p",
            text: "I also changed what counted as success. Opens became diagnostic only. Success meant a meaningful listen, a second clip, and a return within a week.",
          },
        ],
      },
    },

    /* ------------------------------------------------------------------ 05 */
    {
      id: "ad-engine",
      kicker: "Creative tools",
      title: "Turning creative production into a repeatable tool",
      lede: "After approving roughly the same sequence of creative decisions four times, I turned it into a local tool with a person at every gate.",
      blocks: [
        {
          type: "p",
          text: "Advertising an audio app means getting through a silent, scrolling video feed. Over two weeks I directed four ads to final masters, and learned where generative models may improvise (faces, light, weather) and where they never may: our screens, logos and text.",
        },
        {
          type: "clips",
          caption: "Final masters. Tap to play, with sound.",
          items: [
            { src: `${AD}/ad-are-men-allowed.mp4`, poster: `${AD}/ad-are-men-allowed.jpg`, title: "Are Men Allowed", note: "The first ad made end to end in the engine", w: 480, h: 854 },
            { src: `${AD}/ad-more-than-five.mp4`, poster: `${AD}/ad-more-than-five.jpg`, title: "More Than Five", note: "Static-plate phone shot, voice-first mix", w: 480, h: 854 },
            { src: `${AD}/ad-its-a-myth.mp4`, poster: `${AD}/ad-its-a-myth.jpg`, title: "It's a Myth", note: "He posts, she Talkbacks: the mechanic without explaining it", w: 480, h: 854 },
          ],
        },
        {
          type: "p",
          text: "In one ad, the phone in the hand drifted against our UI, which had been tracked onto the screen frame by frame. It looked like a sticker sliding across glass. Rather than another tracking pass, I changed the rule: the product shot starts as a still of a hand and a blank phone. Our real UI is placed on it once, the background is animated separately, and the only camera move is a slow push.",
        },
        {
          type: "figures",
          figures: [
            { src: `${SR}/ad-static-plate.webp`, alt: "Two frames of a hand holding a phone with a blank white screen against a rainy train window at night, before and after the background is animated.", caption: "The static plate: the hand and phone never move, so the UI can't drift.", w: 1080, h: 960 },
            { src: `${SR}/ad-figma-vs-rebuild.webp`, alt: "Side-by-side comparison of the SpeedRadio red feed: the Figma source on the left, the rebuilt ad screen on the right.", caption: "The ad uses our real feed, rebuilt from Figma and checked side by side.", w: 790, h: 844 },
          ],
        },
        {
          type: "flow",
          title: "The Ad Engine: ten stages, ten approvals",
          mode: "A local web app. Ingest, UI rendering, phone compositing and encoding are automated. Creative generation is agent-assisted and approved by me at every gate.",
          stages: [
            { label: "Clip", actor: "auto", detail: "Paste a share link or upload: audio, captions and metadata are pulled in" },
            { label: "Script", actor: "gate" },
            { label: "App UI", actor: "gate", detail: "Our real feed, rendered with the clip's own data" },
            { label: "Storyboard", actor: "gate" },
            { label: "Casting", actor: "gate" },
            { label: "Voice", actor: "gate" },
            { label: "Music", actor: "gate" },
            { label: "Shots", actor: "gate" },
            { label: "Rough cut", actor: "gate" },
            { label: "Finals", actor: "gate", detail: "GPU encoding with a CPU fallback" },
          ],
          loop: "Request changes at any gate sends that stage back with my notes saved to the job, so every creative decision stays human.",
        },
        {
          type: "figures",
          figures: [
            { src: `${SR}/adengine-new-ad.webp`, alt: "Ad Engine new-ad form: a SpeedRadio link field, an upload area, a Whisper toggle, a prompt box and style choices.", caption: "Start: a link, a prompt and a style. Every stage stops for approval.", w: 800, h: 600 },
            { src: `${SR}/adengine-finals.webp`, alt: "Ad Engine finals stage: the stage tabs from Clip to Shots, an Approved tag, and the finished vertical video with captions.", caption: "The finals gate of the first complete run.", w: 800, h: 600 },
          ],
        },
        {
          type: "evidence",
          items: [
            { value: "4", label: "final ad masters in a 14-day production window", kind: "Production", note: "25 Sep – 8 Oct 2026" },
            { value: "10 · 1", label: "approval gates, and one complete end-to-end engine run", kind: "Process" },
            { value: "47.7s → 5.1s", label: "same-file re-encode on the GPU, about 9.4× faster", kind: "Benchmark" },
          ],
        },
      ],
      deepDive: {
        title: "Rules that became code, and what I left out",
        blocks: [
          {
            type: "list",
            items: [
              "Ask for less at the end: one line, “Hear how it unfolded”, replaced a four-line call to record a Talkback. A stranger won't record their voice, but they might listen to how it ends.",
              "Theme comes from the clip: a science clip doesn't get the romance template. Keep the pipeline; take the tone from the content.",
              "Voice first: narration rebuilt phrase by phrase with natural gaps, music pushed down, and speech recognition used to check that sound effects never bury a word.",
              "Build the UI first: we know the content as soon as we know the clip, so the real screen informs the keyframe, and the final pixels are always our render.",
            ],
          },
          {
            type: "p",
            text: "Stakeholder feedback asked for no faces, no lip-sync and low compute. That removed the most fragile and expensive step entirely, so I dropped the dialogue format rather than defending it.",
          },
          {
            type: "figure",
            figure: {
              src: `${SR}/ad-caption-sheet.webp`,
              alt: "Contact sheet of eight frames from the More Than Five ad, each with its caption, ending on the SpeedRadio feed screen.",
              caption: "Caption QC sheet: every caption checked against its frame, ending on our real feed.",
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
      title: "Building the team alongside the product",
      lede: "Leading design at a start-up means making the work move faster than I can alone.",
      blocks: [
        {
          type: "p",
          text: "I hired a designer to the team and trained them. By late November I could brief them in the morning on the paid-ad landing and they'd build the screens that day, while I owned the founder sign-off and the handoff to web engineering.",
        },
        {
          type: "p",
          text: "When the founder made them the owner of public copy, I built a single-source messaging framework so their decisions could reach every store listing and link preview from one file. The content team now makes ads with the ad system I built for them.",
        },
        {
          type: "tools",
          items: [
            {
              title: "Email builder",
              text: "Paste a plain email, get the on-brand version back, ready for Gmail. A deterministic parser in the browser: no AI at runtime, no backend, nothing leaves the page.",
              facts: ["v1 passed its own checks in about 17 minutes", "The first real email broke it; v1.1, 36 minutes in, fixed the paste layer"],
              state: "Built",
              stateNote: "Runs entirely in the browser",
            },
            {
              title: "Messaging framework",
              text: "One source file for product copy, with platform limits, that generates store metadata, link-preview tags and an ads sheet for review.",
              facts: ["Built for the designer who owns public copy"],
              state: "Built",
              stateNote: "One file, every listing",
            },
            {
              title: "Signature generator",
              text: "A separate small tool for consistent email signatures across the team.",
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
          text: "AI let me make ten options in an hour. It didn't decide which one deserved to ship. Evidence, feasibility and judgement did.",
          by: "What I'd tell another designer",
        },
      ],
    },
  ],
};
