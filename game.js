/* =========================================================
   THOSE ARE THE TERMS — Department of Public Happiness
   game.js

   PART 1: STORY DATA  (edit text, numbers and endings here)
   PART 2: GAME LOGIC  (state, rendering, interaction)
   ========================================================= */

"use strict";

/* =========================================================
   PART 1: STORY DATA
   ========================================================= */

/* Starting values for every playthrough. */
const STARTING_STATS = {
  happiness: 86,
  credits: 40,
  evidence: 0,
  solidarity: 0
};

/* Credits below this number are flagged in the sidebar. Not a game over. */
const RENT_THRESHOLD = 35;

/* EMPLOYEE STATUS
   Management's changing view of Employee 017. It is an institutional reputation,
   not a moral score, and it never gates cases, rewards or final decisions.
   The hidden standing number is never shown; only the label is. */
const STANDING_RANGE = { min: -6, max: 6 };
const STATUS_LEVELS = [
  { label: "Trusted", min: 2, tone: "trusted" },
  { label: "Active", min: -1, tone: "active" },
  { label: "Under review", min: -3, tone: "review" },
  { label: "Flagged", min: -6, tone: "flagged" }
];

/* Stat labels used in consequence summaries. */
const STAT_LABELS = {
  happiness: "Official happiness",
  credits: "Credits",
  evidence: "Evidence",
  solidarity: "Solidarity"
};

const REGULATIONS = [
  { number: "01", text: "Public stability is the department's primary responsibility." },
  { number: "02", text: "Decisions that threaten productivity require additional justification." },
  { number: "03", text: "All employees are expected to cooperate with departmental policy." }
];

/* The bulletin shown before any case is processed. */
const OPENING_BULLETIN = "Concord ranked the happiest city in the region for the twelfth consecutive year.";

/* The bulletin shown while the restricted file is open. */
const RESTRICTED_BULLETIN = "Bulletin suspended. Restricted session in progress.";

/* Footnotes that appear under the happiness score as the player learns more.
   Key = number of cases processed before the note appears. */
const HAPPINESS_FOOTNOTES = {
  4: "Excludes unresolved complaints and restricted residents.",
  5: "Excludes unresolved complaints and restricted residents. Essential service participants are not counted."
};

/*
  CASES
  Each case: id, title, shortTitle (for the timeline), classification, applicant,
  requestLabel, optional documentTitle, optional extra meta fields, request paragraphs,
  memo paragraphs, bulletin (shown AFTER the decision), and three choices.

  Each choice: label, summary (past tense, for the timeline), effects, consequence,
  stamp (text on the document), tone ("green" | "amber" | "red" — administrative status
  only, never a moral judgement), a short thematic category, and management's reaction:
  standingDelta (change to the hidden employee standing), optional standingCeiling
  (upper limit applied after the delta), and personnelNotice (the institution's response).
*/
const CASES = [
  {
    id: "DPH-001",
    title: "The Annual Festival",
    shortTitle: "Annual Festival",
    classification: "Routine Public Spending",
    applicant: "Office of Civic Celebrations",
    requestLabel: "Citizen request",
    meta: [{ label: "Priority", value: "Standard" }],
    request: [
      "The Concord Festival needs funding for decorations and performances. Nearly every resident attended last year.",
      "Municipal infrastructure and essential service costs remain below projected expenditure, allowing additional funds to be allocated toward public celebrations.",
      "The Eastgate Clinic needs funding to replace aging diagnostic equipment.",
      "The budget cannot cover both."
    ],
    memo: [
      "Festivals raise the official happiness index. Clinics do not.",
      "The department recommends the festival."
    ],
    bulletin: "Concord celebrates another year of prosperity.",
    choices: [
      {
        label: "Approve the festival budget",
        summary: "Approved festival budget",
        effects: { happiness: 6, credits: 12, evidence: 0, solidarity: 0 },
        consequence: "The festival is funded. The clinic's request stays pending.",
        stamp: "Approved",
        tone: "green",
        category: "compliance",
        standingDelta: 1,
        personnelNotice: "Budget alignment noted."
      },
      {
        label: "Divide the funding",
        summary: "Divided funding",
        effects: { happiness: 2, credits: 5, evidence: 0, solidarity: 1 },
        consequence: "The festival shrinks and the clinic gets part of its funding. A colleague quietly approves.",
        stamp: "Partial approval",
        tone: "amber",
        category: "compromise",
        standingDelta: 0,
        personnelNotice: "Allocation discretion recorded."
      },
      {
        label: "Prioritize the clinic",
        summary: "Prioritized the clinic",
        effects: { happiness: -3, credits: -3, evidence: 0, solidarity: 1 },
        consequence: "The clinic gets its equipment. The celebrations office complains about missed targets.",
        stamp: "Reallocated",
        tone: "amber",
        category: "care",
        standingDelta: -1,
        personnelNotice: "Departmental priorities questioned."
      }
    ]
  },
  {
    id: "DPH-002",
    title: "The Productive Citizen",
    shortTitle: "Productive Citizen",
    classification: "Labor Productivity",
    applicant: "Municipal Maintenance Worker, Shift Unit 7",
    requestLabel: "Citizen request",
    meta: [{ label: "Filed", value: "23:52, after a double shift" }],
    request: [
      "A maintenance worker asks for shorter hours after weeks of overtime.",
      "They have not eaten dinner with their children in three weeks."
    ],
    memo: [
      "Productivity targets require continued overtime.",
      "Municipal departments are expected to maintain productivity levels comparable to those achieved by the Essential Service Program.",
      "Temporary personal inconvenience serves long-term collective prosperity."
    ],
    bulletin: "Productivity is a shared responsibility.",
    choices: [
      {
        label: "Deny the request",
        summary: "Denied reduced hours",
        effects: { happiness: 4, credits: 12, evidence: 0, solidarity: 0 },
        consequence: "The overtime continues. The department praises your commitment to productivity.",
        stamp: "Denied",
        tone: "red",
        category: "compliance",
        standingDelta: 1,
        personnelNotice: "Productivity compliance recorded."
      },
      {
        label: "Approve reduced hours",
        summary: "Approved reduced hours",
        effects: { happiness: -3, credits: -5, evidence: 0, solidarity: 1 },
        consequence: "The worker gets time to rest. Your supervisor issues a warning.",
        stamp: "Approved",
        tone: "green",
        category: "care",
        standingDelta: -1,
        personnelNotice: "Schedule exception noted by supervisor."
      },
      {
        label: "Request a staffing review",
        summary: "Requested staffing review",
        effects: { happiness: -1, credits: 3, evidence: 1, solidarity: 0 },
        consequence: "The worker gets temporary relief while staffing is reviewed. The overtime policy stays.",
        stamp: "Under review",
        tone: "amber",
        category: "documentation",
        standingDelta: 0,
        personnelNotice: "Staffing review entered into record."
      }
    ]
  },
  {
    id: "DPH-003",
    title: "The Disruptive Complaint",
    shortTitle: "Disruptive Complaint",
    classification: "Public Confidence",
    applicant: "Citizen 2841",
    requestLabel: "Citizen request",
    meta: [{ label: "Previous filings", value: "4 (all closed)" }],
    request: [
      "A resident reports water damage, failing heat, and exposed wiring in public housing.",
      "Earlier complaints were ignored, and neighbors have the same problems. They also report overcrowding and unsafe conditions in nearby municipal residential facilities.",
      "They request an independent inspection."
    ],
    memo: [
      "Repeated complaints could undermine confidence in public housing.",
      "Citizen 2841 is a known source of administrative disruption. Close the complaint.",
      "Complaints concerning restricted facilities must be referred to the appropriate administrative authority."
    ],
    bulletin: "Public confidence remains a departmental priority.",
    revealsRecords: true,
    choices: [
      {
        label: "Close the complaint",
        summary: "Closed the complaint",
        effects: { happiness: 3, credits: 12, evidence: 0, solidarity: 0 },
        consequence: "The complaint is marked resolved. No inspection occurs.",
        stamp: "Closed",
        tone: "red",
        category: "compliance",
        standingDelta: 1,
        personnelNotice: "Complaint closure acknowledged."
      },
      {
        label: "Preserve the complaint",
        summary: "Preserved the complaint",
        effects: { happiness: -1, credits: 3, evidence: 1, solidarity: 0 },
        consequence: "The complaint stays on record. No inspection yet, but the testimony cannot simply disappear.",
        stamp: "File preserved",
        tone: "amber",
        category: "documentation",
        standingDelta: -1,
        personnelNotice: "Record retention noted."
      },
      {
        label: "Request an independent inspection",
        summary: "Requested an inspection",
        effects: { happiness: -4, credits: -5, evidence: 2, solidarity: 1 },
        consequence: "Other employees take notice. Your supervisor asks whether you are creating unnecessary problems.",
        stamp: "Inspection requested",
        tone: "amber",
        category: "challenge",
        standingDelta: -2,
        personnelNotice: "External inspection request forwarded to management."
      }
    ]
  },
  {
    id: "DPH-004",
    title: "The Annual Happiness Report",
    shortTitle: "Happiness Report",
    classification: "Restricted Internal Review",
    applicant: "Office of Statistical Administration",
    requestLabel: "Document",
    documentTitle: "Annual Public Happiness Report · Final Draft",
    meta: [{ label: "Headline figure", value: "Public happiness: 94%" }],
    request: [
      "The annual happiness report is ready to publish.",
      "Its data excludes unresolved workplace and housing complaints, residents under restricted administrative classifications, and participants in designated essential service arrangements.",
      "Your signature is required."
    ],
    memo: [
      "The report exists to communicate Concord's success.",
      "Restricted residents are not included in standard public satisfaction assessments. Their administrative classification falls outside the scope of the annual happiness report.",
      "Your job is to certify it. The methodology is senior management's responsibility."
    ],
    bulletin: "Official figures confirm continued success.",
    choices: [
      {
        label: "Certify the report",
        summary: "Certified the report",
        effects: { happiness: 5, credits: 15, evidence: 0, solidarity: 0 },
        consequence: "The report is published and Concord celebrates. Your signature is on the record.",
        stamp: "Report certified",
        tone: "green",
        category: "compliance",
        standingDelta: 1,
        personnelNotice: "Certification accepted."
      },
      {
        label: "Request an independent audit",
        summary: "Requested an independent audit",
        effects: { happiness: -4, credits: -5, evidence: 2, solidarity: 0 },
        consequence: "Publication is delayed. Management asks why a junior employee is challenging procedure.",
        stamp: "Audit requested",
        tone: "amber",
        category: "challenge",
        standingDelta: -2,
        personnelNotice: "Audit request referred to senior management."
      },
      {
        label: "Discuss the omissions with colleagues",
        summary: "Discussed omissions with colleagues",
        effects: { happiness: -2, credits: 3, evidence: 1, solidarity: 2 },
        consequence: "Several colleagues have noticed the same gaps. The problem looks bigger than any one case.",
        stamp: "Signature withheld",
        tone: "amber",
        category: "collective",
        standingDelta: -1,
        personnelNotice: "Interdepartmental discussions noted."
      }
    ]
  },
  {
    id: "DPH-000",
    title: "The Cost of Prosperity",
    shortTitle: "Cost of Prosperity",
    classification: "Top Secret — Restricted Access",
    applicant: "Resident 084",
    requestLabel: "Document",
    documentTitle: "Application for Release from Essential Service",
    restricted: true,
    meta: [
      { label: "Program", value: "Essential Service Program" },
      { label: "Employment duration", value: "18 years" },
      { label: "Request", value: "Termination of compulsory service" },
      { label: "Citizenship classification", value: "Restricted resident" },
      { label: "Public happiness census", value: "Excluded" }
    ],
    request: [
      "Resident 084 requests release from the Essential Service Program after eighteen years of continuous municipal employment.",
      "The applicant reports deteriorating health, prolonged working hours, and no right to choose where they live or work. Previous applications were denied due to operational requirements.",
      "Concord's sanitation, transportation, electricity, and water systems rely significantly on workers under compulsory employment. These workers are excluded from official happiness calculations and cannot independently end their service.",
      "Your authorization is required."
    ],
    assessment: {
      title: "Confidential economic assessment",
      intro: "The program provides infrastructure services at substantially reduced labor costs. Moving to voluntary, fairly paid employment would require major budget changes. Projected consequences:",
      items: [
        "Increased taxation",
        "Higher public service costs",
        "Less funding for celebrations and other discretionary programs",
        "Temporary infrastructure disruptions",
        "Lower short-term productivity"
      ],
      note: "These are government projections, not guaranteed outcomes."
    },
    memo: [
      "The Essential Service Program was established to protect Concord during a period of economic instability. Its continuation has become necessary to maintain the standard of living enjoyed by our citizens.",
      "Authorizing individual release may establish a precedent affecting other program participants.",
      "You are not responsible for establishing the program. You are responsible only for administering it.",
      "The welfare of the entire population must be considered."
    ],
    memoFinal: "These are the terms.",
    bulletin: "Essential services remain reliable and affordable.",
    choices: [
      {
        label: "Deny release",
        description: "Maintain existing service arrangements and protect municipal operating costs.",
        summary: "Denied release",
        effects: { happiness: 4, credits: 15, evidence: 0, solidarity: 0 },
        consequence: "Resident 084's application is denied, and they remain in compulsory service. The department records continued operational stability and commends your adherence to procedure.",
        stamp: "Release denied",
        tone: "red",
        category: "compliance",
        standingDelta: 2,
        personnelNotice: "Your commitment to institutional stability has been noted."
      },
      {
        label: "Authorize individual release",
        description: "Approve the applicant's release without changing the broader program.",
        summary: "Authorized individual release",
        effects: { happiness: -8, credits: -10, evidence: 0, solidarity: 1 },
        consequence: "Resident 084 is authorized to leave compulsory service. The department must arrange replacement staffing and refers your decision for review. Other participants remain bound by the regulations. Several colleagues privately express support.",
        stamp: "Release authorized",
        tone: "green",
        category: "care",
        standingDelta: -2,
        standingCeiling: -2,
        personnelNotice: "Your authorization has established an unauthorized administrative precedent. Your conduct is under review."
      },
      {
        label: "Challenge the program",
        description: "Preserve the program records and request an independent institutional review.",
        summary: "Challenged the program",
        effects: { happiness: -4, credits: -5, evidence: 2, solidarity: 1 },
        consequence: "You preserve the employment records, rejected release applications, and economic assessment. An official challenge to the program enters the record. Resident 084's application stays unresolved pending review. Other employees begin voicing concerns.",
        stamp: "Program challenged",
        tone: "amber",
        category: "challenge",
        standingDelta: -3,
        standingCeiling: -4,
        personnelNotice: "Your challenge concerns a foundational municipal arrangement. Your activity has been flagged for further investigation."
      }
    ]
  },
  {
    id: "DPH-006",
    title: "The Collective Request",
    shortTitle: "Collective Request",
    classification: "Employee Conduct Review",
    applicant: "Employee 026 and departmental colleagues",
    requestLabel: "Document",
    documentTitle: "Petition for a Transparent Civic Review",
    meta: [{ label: "Signatures so far", value: "11 employees" }],
    request: [
      "Several employees have discovered how Essential Service Program participants live and work. They say the happiness index conceals the people whose labor sustains Concord's prosperity.",
      "They request an independent investigation into compulsory employment, publication of the program's real conditions, recognition of restricted residents' rights, and public discussion of a transition to voluntary, fairly paid work.",
      "They ask whether you will support their collective request."
    ],
    memo: [
      "The Essential Service Program is a longstanding component of Concord's municipal infrastructure.",
      "Personal opinions are permitted. Coordinated challenges may lead to professional review.",
      "Changes to essential services could affect every citizen. Continued employment depends on appropriate conduct."
    ],
    bulletin: "Your cooperation is appreciated.",
    choices: [
      {
        label: "Decline to participate",
        summary: "Declined to participate",
        effects: { happiness: 2, credits: 10, evidence: 0, solidarity: 0 },
        consequence: "You keep your position. The others continue without you.",
        stamp: "Declined",
        tone: "red",
        category: "compliance",
        standingDelta: 1,
        personnelNotice: "Continued cooperation acknowledged."
      },
      {
        label: "Submit an individual objection",
        summary: "Filed an individual objection",
        effects: { happiness: -2, credits: -4, evidence: 1, solidarity: 1 },
        consequence: "Your objection is recorded. Management treats it as one person's complaint.",
        stamp: "Objection filed",
        tone: "amber",
        category: "refusal",
        standingDelta: -1,
        personnelNotice: "Individual objection placed in personnel file."
      },
      {
        label: "Join the collective civic request",
        summary: "Joined the collective request",
        effects: { happiness: -4, credits: -5, evidence: 1, solidarity: 2 },
        consequence: "You join the request. The department can no longer dismiss it as one employee's opinion.",
        stamp: "Collective request",
        tone: "amber",
        category: "collective",
        standingDelta: -2,
        personnelNotice: "Collective request referred for administrative scrutiny."
      }
    ]
  }
];

/* Private message from Employee 026, shown after Case 03.
   The opening line depends on the choice made in Case 03 (index 0, 1, 2). */
const COLLEAGUE_MESSAGE = {
  openings: [
    "I saw 2841's complaint get closed. I don't blame you. The memo didn't leave much room.",
    "I saw you kept 2841's complaint on the record.",
    "I saw your inspection request go up the chain. People noticed."
  ],
  body: [
    "I've seen complaints like this before. They usually disappear.",
    "I thought I was the only one who noticed.",
    "— 026. Delete this after reading."
  ],
  system: "New records unlocked: Evidence and Solidarity."
};

/* Final decision options. All four are always selectable. */
const FINAL_OPTIONS = [
  {
    id: "remain",
    number: "Option 1",
    title: "Remain",
    description: "Keep your position and financial security, accepting that Concord's prosperity still depends on compulsory labor.",
    canStill: "You can still remain with the department."
  },
  {
    id: "walk",
    number: "Option 2",
    title: "Walk away",
    description: "Resign from administering the Essential Service Program. An act of conscience, but the program may continue without you.",
    canStill: "You can still resign."
  },
  {
    id: "resist",
    number: "Option 3",
    title: "Resist",
    description: "Join a collective challenge to expose the program and demand accountability. Success depends on your evidence and relationships.",
    canStill: "You can still join the challenge."
  },
  {
    id: "repair",
    number: "Option 4",
    title: "Repair",
    description: "Propose essential services without compulsory labor. This means rethinking Concord's budget, employment, citizenship, and institutions.",
    canStill: "You can still submit a proposal."
  }
];

/* ENDING RULES: the single source of truth for which variant follows each decision.
   Comparisons are inclusive (>=). "strong" means a better-supported outcome within
   that path, never a morally better choice. */
const ENDING_RULES = {
  remain: { requirements: [{ stat: "happiness", min: 90 }, { stat: "credits", min: 70 }], strong: "model-employee", limited: "reluctant-compliance", goal: "the department's highest rewards" },
  walk: { requirements: [{ stat: "credits", min: 30 }], strong: "the-one-who-left", limited: "cost-of-refusal", goal: "a secure departure" },
  resist: { requirements: [{ stat: "evidence", min: 3 }, { stat: "solidarity", min: 3 }], strong: "growing-movement", limited: "voice-unheard", goal: "a stronger resistance outcome" },
  repair: { requirements: [{ stat: "evidence", min: 5 }, { stat: "solidarity", min: 5 }], strong: "terms-not-final", limited: "unfinished-revolution", goal: "a stronger reform outcome" }
};

/* Names used when describing requirements and shortfalls. */
const STAT_NAMES = {
  happiness: { label: "Official happiness", one: "happiness point", many: "happiness points" },
  credits: { label: "Credits", one: "credit", many: "credits" },
  evidence: { label: "Evidence", one: "evidence", many: "evidence" },
  solidarity: { label: "Solidarity", one: "solidarity", many: "solidarity" }
};

const REQUIREMENTS_NOTE = "These are simplified game rules, not laws of real-world change.";

/* Repair stage: the baseline proposal is always included; the player picks two of these. */
const REFORMS = [
  {
    id: "fair-labor",
    number: "Reform 01",
    title: "Fair labor and public funding",
    text: "Fair wages, reasonable hours, and voluntary employment for essential service workers, paid for by reallocated spending and higher public contributions.",
    tradeoff: "Citizens may face higher taxes or less discretionary spending."
  },
  {
    id: "citizenship",
    number: "Reform 02",
    title: "Universal citizenship",
    text: "Remove restricted classifications. Guarantee equal legal protection, freedom of movement, and a voice in public decisions.",
    tradeoff: "The city must expand access to public services and institutions."
  },
  {
    id: "accountability",
    number: "Reform 03",
    title: "Independent accountability and protected dissent",
    text: "Independent oversight of municipal employment, and protection for anyone who reports institutional wrongdoing.",
    tradeoff: "Government faces more scrutiny, and some processes take longer."
  },
  {
    id: "deliberation",
    number: "Reform 04",
    title: "Public deliberation and redefined happiness",
    text: "Include affected workers and residents in decisions about the city's future, and replace the happiness index with broader measures of health, safety, rights, and working conditions.",
    tradeoff: "Official performance may look worse at first, because excluded experiences now count."
  }
];

/* The baseline reform, always included in the repair proposal. */
const BASELINE_REFORM = {
  title: "End compulsory employment",
  text: "Dismantle compulsory employment and move Essential Service Program participants to voluntary work, freedom of movement, fair pay, and equal legal protection."
};

const REQUIRED_REFORMS = 2;

/* EIGHT ENDINGS, keyed by stable ID. Images live in assets/endings/.
   A narrative may be a function of the end-of-shift snapshot for condition-specific copy. */
const ENDINGS = {
  "model-employee": {
    action: "remain",
    variant: "strong",
    eyebrow: "Personnel record · Promotion approved",
    title: "The Model Employee",
    image: "assets/endings/model-employee.svg",
    alt: "An employee in a new government office overlooks prosperous Concord while, at street level below, utility workers maintain its pipes and cables.",
    narrative: (snap) => {
      let text = "You are promoted for maintaining institutional stability. Concord keeps providing inexpensive public services through the Essential Service Program. Your new office overlooks a prosperous city. The people maintaining that prosperity remain largely invisible.";
      if (snap.standing < STATUS_LEVELS[1].min) text += " Your earlier conduct stays on file; the numbers outweighed it.";
      return text;
    },
    closingLine: "The city continues to prosper. The terms remain unchanged.",
    reflection: "Does advancement within a system remove responsibility for the decisions that sustain it?",
    connections: "Collins, Grint, Smith, and Le Guin."
  },
  "reluctant-compliance": {
    action: "remain",
    variant: "limited",
    eyebrow: "Personnel record · Employment continued",
    title: "Reluctant Compliance",
    image: "assets/endings/reluctant-compliance.svg",
    alt: "An employee sits alone at a cramped office desk with a new case file waiting under a dim lamp.",
    narrative: (snap) => {
      const scrutiny = snap.status === "Under review" || snap.status === "Flagged";
      return (scrutiny
        ? "You keep your position but remain under administrative scrutiny."
        : "You keep your position, but your record earns none of the department's top rewards.") +
        " Your concerns have not disappeared, yet you keep processing requests under the same employment arrangements.";
    },
    closingLine: "You questioned the system, but you continue to sustain it.",
    reflection: "What makes remaining inside an institution an easier choice than challenging it?",
    connections: "Collins, Rooney, We Are All Very Anxious, and Le Guin."
  },
  "the-one-who-left": {
    action: "walk",
    variant: "strong",
    eyebrow: "Personnel record · Position vacant",
    title: "The One Who Left",
    image: "assets/endings/the-one-who-left.svg",
    alt: "A lone person carrying a small suitcase walks through Concord's open gate toward the dawn, leaving the city behind.",
    narrative: "You resign with enough savings to begin a new life. You will no longer authorize decisions about compulsory employment. The department recruits a replacement, and the program continues.",
    closingLine: "You refused the terms. The terms remain.",
    reflection: "What does walking away achieve, and what does it leave unresolved?",
    connections: "Le Guin, Fromm, McBay, and Camus."
  },
  "cost-of-refusal": {
    action: "walk",
    variant: "limited",
    eyebrow: "Personnel record · Position vacant",
    title: "The Cost of Refusal",
    image: "assets/endings/cost-of-refusal.svg",
    alt: "A former employee waits at a quiet roadside shelter with a small bag as Concord's lights shine in the distance.",
    narrative: "You resign despite limited financial security. You have withdrawn your participation, but you now face serious economic uncertainty. The Essential Service Program remains in operation.",
    closingLine: "Freedom and security do not always arrive together.",
    reflection: "How does financial insecurity affect someone's practical ability to refuse?",
    connections: "Le Guin, Fromm, We Are All Very Anxious, and McBay."
  },
  "growing-movement": {
    action: "resist",
    variant: "strong",
    eyebrow: "Civic record · Independent investigation authorized",
    title: "A Growing Movement",
    image: "assets/endings/growing-movement.svg",
    alt: "Residents, employees and essential service workers in safety vests gather peacefully outside Concord's municipal building with shared documentation.",
    narrative: "Your documented evidence and collective relationships draw broad public attention. An independent investigation into compulsory employment is authorized, and citizens begin questioning the true cost of Concord's prosperity. The program has not yet been dismantled.",
    closingLine: "What was once hidden can no longer be ignored.",
    reflection: "What makes collective resistance different from individual disagreement?",
    connections: "McBay, Grint, Ahmed, and Smith."
  },
  "voice-unheard": {
    action: "resist",
    variant: "limited",
    eyebrow: "Civic record · Review pending",
    title: "A Voice Unheard",
    image: "assets/endings/voice-unheard.svg",
    alt: "A few employees holding a file wait outside a closed government review office.",
    narrative: (snap, evaluation) =>
      "Your challenge enters the official record, but without enough " + missingSupportPhrase(evaluation) +
      ", it receives little institutional support. The department treats the objections as isolated administrative concerns. Some workers and employees keep raising questions, but the program remains largely unchanged.",
    closingLine: "Speaking out matters, but being heard requires more.",
    reflection: "What kinds of evidence and collective support make institutional objections harder to dismiss?",
    connections: "Ahmed, McBay, Grint, and 99%: The Occupy Wall Street Collaborative Film."
  },
  "terms-not-final": {
    action: "repair",
    variant: "strong",
    eyebrow: "Civic record · Proposal under public deliberation",
    title: "The Terms Are Not Final",
    image: "assets/endings/terms-not-final.svg",
    alt: "Essential service workers and citizens gather around an open social contract in a sunlit civic assembly, with a city infrastructure plan on the wall behind them.",
    narrative: "Your evidence, collective support, and reforms give public deliberation a credible foundation. Concord begins discussing a transition away from compulsory employment. Citizens must reconsider taxes, public spending, labor conditions, and what collective prosperity means. The transition will not be easy, but a different system has become possible.",
    closingLine: "A better society is not discovered. It is built.",
    reflection: "What should a society build so its prosperity does not depend on hidden suffering?",
    connections: "Camus, Ober, 13th, and Le Guin."
  },
  "unfinished-revolution": {
    action: "repair",
    variant: "limited",
    eyebrow: "Civic record · Proposal filed",
    title: "An Unfinished Revolution",
    image: "assets/endings/unfinished-revolution.svg",
    alt: "A small group works on an unfinished civic plan while empty chairs surround the table and the old city remains outside.",
    narrative: (snap, evaluation) =>
      "You propose replacing compulsory employment with a more equitable arrangement. Without enough " + missingSupportPhrase(evaluation) +
      ", the proposal has little immediate effect. Your reforms remain a foundation for future organizing and institutional change.",
    closingLine: "Imagining an alternative is a beginning, not an ending.",
    reflection: "What would it take to turn a good proposal into lasting institutional change?",
    connections: "Camus, Ober, Smith, and Le Guin."
  }
};

const UNIVERSAL_REFLECTION = "Did the institution's definition of success influence how you made your decisions?";

/* Educational debrief content. */
const DEBRIEF = [
  {
    id: "refusal",
    title: "Refusal",
    question: "What will you no longer participate in?",
    paragraphs: [
      "Refusal means no longer cooperating with what you judge to be wrong. It does not, by itself, remove the injustice."
    ],
    mechanic: "You could always leave. Your credits decided how hard leaving was.",
    connect: "Erich Fromm · Ursula K. Le Guin"
  },
  {
    id: "resistance",
    title: "Resistance",
    question: "What can people challenge together?",
    paragraphs: [
      "Resistance means actively confronting what causes harm, moving from private disagreement to a documented, collective challenge."
    ],
    mechanic: "Evidence and solidarity built the challenge. Your status showed how whoever raises a problem becomes the one under scrutiny.",
    connect: "Keith Grint · Aric McBay · Sara Ahmed · Walker C. Smith"
  },
  {
    id: "repair",
    title: "Repair",
    question: "What should exist instead?",
    paragraphs: [
      "Repair means changing the conditions that let injustice continue. It takes imagination, accountability, and participation."
    ],
    mechanic: "Opposing the program is not the same as building, and paying for, a supported alternative.",
    connect: "Albert Camus · Josiah Ober · Aristotle"
  }
];

const DEBRIEF_INCENTIVES = {
  title: "Institutional incentives",
  text: "Credits and official happiness show why compliance can feel reasonable. They do not remove responsibility.",
  connect: "David Rooney · Institute for Precarious Consciousness · Frank C. Collins"
};

/* How the game adapts its literary inspiration. Shown on the debrief screen. */
const INSPIRATION = {
  title: "About the inspiration",
  text: "In Le Guin's story, a city's happiness depends on the misery of one child locked away. Concord translates that dilemma into a realistic arrangement: one population's prosperity built on another's compulsory labor, kept out of the official numbers.",
  connect: "Ursula K. Le Guin · 13th"
};

const CLOSING_QUESTION = "Would you give up some of your own prosperity so that others could live freely?";

const DISCUSSION_QUESTIONS = [
  "Would you accept higher taxes or fewer public benefits if it meant ending compulsory labor?",
  "Does a high public happiness score mean anything if the people experiencing the greatest suffering are excluded from it?",
  "Is helping one individual sufficient when the system continues exploiting others?",
  "Does refusing participation remove our responsibility for an injustice that continues without us?",
  "What would a successful transition away from compulsory labor require?"
];

const READINGS = [
  { author: "Ursula K. Le Guin", work: "The Ones Who Walk Away from Omelas", idea: "Concord's prosperity depends on suffering its citizens are encouraged to overlook." },
  { author: "David Rooney", work: "About Time", idea: "Control over workers' schedules and everyday lives becomes a form of institutional authority." },
  { author: "Institute for Precarious Consciousness", work: "We Are All Very Anxious", idea: "Financial insecurity makes it hard for workers and government employees alike to refuse." },
  { author: "Sara Ahmed", work: "Living a Feminist Life", idea: "People who expose institutional problems may themselves be classified as disruptive." },
  { author: "Frank C. Collins", work: "The Moral Dilemma of the American Scientist", idea: "Professional responsibility cannot simply be handed to supervisors or institutions." },
  { author: "Keith Grint", work: "Mutiny and Leadership", idea: "Institutional authority depends on the continued cooperation of ordinary people." },
  { author: "Aric McBay", work: "Full Spectrum Resistance", idea: "Recognizing injustice is different from collectively challenging what sustains it." },
  { author: "Walker C. Smith", work: "Sabotage: Its History, Philosophy & Function", idea: "Economic power depends on workers' labor, which institutions can obscure." },
  { author: "Erich Fromm", work: "On Disobedience", idea: "Independent judgment and principled refusal." },
  { author: "Albert Camus", work: "Art and Revolt", idea: "Meaningful repair means creating alternative institutions, not only rejecting old ones." },
  { author: "Josiah Ober", work: "Political Animals Revisited", idea: "Collective action and the design of new institutions." }
];

const FURTHER_CONNECTIONS = [
  { work: "13th", idea: "Administrative and legal classifications can exclude certain populations from rights others enjoy." },
  { work: "99%: The Occupy Wall Street Collaborative Film", idea: "How collective action turns private grievances into a public question." },
  { work: "Accomplices Not Allies", idea: "The difference between sympathizing with people at risk and sharing that risk." },
  { work: "James Loewen, Lies My Teacher Told Me", idea: "How official accounts leave out what is uncomfortable to remember, much like the happiness report." }
];


/* =========================================================
   PART 2: GAME LOGIC
   ========================================================= */

/* ---------- State ---------- */

function createInitialState() {
  return {
    happiness: STARTING_STATS.happiness,
    credits: STARTING_STATS.credits,
    evidence: STARTING_STATS.evidence,
    solidarity: STARTING_STATS.solidarity,
    employeeStanding: 0,      // hidden; only the status label is ever shown
    currentCase: 0,
    choices: [],              // decision history
    selectedReforms: [],
    finalDecision: null,      // "remain" | "walk" | "resist" | "repair"
    finalStatsSnapshot: null, // frozen at end of shift; never mutated afterwards
    endingEvaluation: null,
    selectedEndingId: null,
    recordsRevealed: false,
    decisionLocked: false,    // prevents double submission of a case decision
    awaitingContinue: false,
    reformsSubmitted: false,
    phase: "title"            // title | orientation | game | final | repair | ending | review | debrief
  };
}

let state = createInitialState();

/* ---------- DOM helpers ---------- */

const $ = (id) => document.getElementById(id);

function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = options.text;
  if (options.attrs) {
    Object.entries(options.attrs).forEach(([key, value]) => node.setAttribute(key, value));
  }
  children.forEach((child) => node.appendChild(child));
  return node;
}

function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function formatDelta(n) {
  if (n === 0) return "±0";
  return (n > 0 ? "+" : "−") + Math.abs(n);
}

function joinWithAnd(items) {
  if (items.length <= 1) return items.join("");
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

/* ---------- Employee status ---------- */

function getEmployeeStatus(standing) {
  return STATUS_LEVELS.find((level) => standing >= level.min) || STATUS_LEVELS[STATUS_LEVELS.length - 1];
}

function applyStanding(current, choice) {
  let next = current + (choice.standingDelta || 0);
  if (Number.isFinite(choice.standingCeiling)) next = Math.min(next, choice.standingCeiling);
  return clamp(next, STANDING_RANGE.min, STANDING_RANGE.max);
}

function renderStatusBadge(changed) {
  const level = getEmployeeStatus(state.employeeStanding);
  const badge = $("status-badge");
  badge.className = "status-badge status--" + level.tone + (changed ? " is-changed" : "");
  $("status-badge-value").textContent = level.label;
}

/* ---------- Ending eligibility (single source of truth) ---------- */

function evaluateEnding(action, stats) {
  const rule = ENDING_RULES[action];
  const checks = rule.requirements.map(({ stat, min }) => ({
    stat,
    min,
    current: stats[stat],
    met: stats[stat] >= min,
    shortfall: Math.max(0, min - stats[stat])
  }));
  const eligible = checks.every((check) => check.met);
  return { action, eligible, checks, endingId: eligible ? rule.strong : rule.limited };
}

function quantity(stat, n) {
  const names = STAT_NAMES[stat];
  return n + " " + (n === 1 ? names.one : names.many);
}

/* "2 evidence and 1 solidarity" — only missing conditions, never negative. */
function shortfallText(evaluation) {
  return joinWithAnd(evaluation.checks.filter((c) => !c.met).map((c) => quantity(c.stat, c.shortfall)));
}

/* Used by the limited Resist and Repair narratives. */
function missingSupportPhrase(evaluation) {
  const missing = evaluation.checks.filter((c) => !c.met).map((c) => c.stat);
  const parts = [];
  if (missing.includes("evidence")) parts.push("documentation");
  if (missing.includes("solidarity")) parts.push("collective support");
  return parts.length ? joinWithAnd(parts) : "support";
}

function renderRequirementRows(container, evaluation) {
  clear(container);
  evaluation.checks.forEach((check) => {
    const flag = el("span", { className: "req-flag " + (check.met ? "is-met" : "is-unmet") }, [
      el("span", { className: "req-flag__icon", text: check.met ? "✓" : "!", attrs: { "aria-hidden": "true" } }),
      document.createTextNode(check.met ? "Met" : "Not met")
    ]);
    container.appendChild(el("div", { className: "req-row" }, [
      el("span", { className: "req-row__name", text: STAT_NAMES[check.stat].label }),
      el("span", { className: "req-row__values", text: check.current + " / " + check.min + " required" }),
      flag
    ]));
  });
}

/* ---------- Screen management ---------- */

const SCREENS = ["screen-title", "screen-orientation", "screen-restricted", "screen-game", "screen-final", "screen-repair", "screen-ending", "screen-review", "screen-debrief"];

function showScreen(screenId, focusId) {
  SCREENS.forEach((id) => { $(id).hidden = id !== screenId; });
  window.scrollTo(0, 0);
  const focusTarget = focusId ? $(focusId) : $(screenId).querySelector("h1");
  if (focusTarget) focusTarget.focus({ preventScroll: true });
}

/* ---------- Static content (rendered once) ---------- */

function renderRegulations(listId, struck) {
  const list = $(listId);
  clear(list);
  REGULATIONS.forEach((reg) => {
    const li = el("li", {}, [
      el("span", { className: "reg-num", text: "Regulation " + reg.number }),
      el("span", { className: "reg-text", text: reg.text })
    ]);
    if (struck) li.appendChild(el("span", { className: "reg-status", text: "Under revision" }));
    list.appendChild(li);
  });
}

function renderDebrief() {
  const columns = $("debrief-columns");
  clear(columns);
  DEBRIEF.forEach((section) => {
    const col = el("section", { className: "debrief-col debrief-col--" + section.id, attrs: { "aria-labelledby": "debrief-" + section.id } });
    col.appendChild(el("h2", { text: section.title, attrs: { id: "debrief-" + section.id } }));
    col.appendChild(el("p", { className: "debrief-col__q", text: section.question }));
    section.paragraphs.forEach((p) => col.appendChild(el("p", { text: p })));
    col.appendChild(el("p", { className: "debrief-col__mechanic", text: "In the game: " + section.mechanic }));
    col.appendChild(el("p", { className: "debrief-col__connect", text: "Connect to: " + section.connect }));
    columns.appendChild(col);
  });

  const incentives = $("debrief-incentives");
  clear(incentives);
  incentives.appendChild(el("h2", { className: "debrief-incentives__title", text: DEBRIEF_INCENTIVES.title }));
  incentives.appendChild(el("p", { text: DEBRIEF_INCENTIVES.text }));
  incentives.appendChild(el("p", { className: "debrief-col__connect", text: "Connect to: " + DEBRIEF_INCENTIVES.connect }));

  const inspiration = $("debrief-inspiration");
  clear(inspiration);
  inspiration.appendChild(el("h2", { className: "debrief-incentives__title", text: INSPIRATION.title }));
  inspiration.appendChild(el("p", { text: INSPIRATION.text }));
  inspiration.appendChild(el("p", { className: "debrief-col__connect", text: "Connect to: " + INSPIRATION.connect }));
  $("debrief-closing").textContent = CLOSING_QUESTION;

  const questions = $("discussion-list");
  clear(questions);
  DISCUSSION_QUESTIONS.forEach((q) => questions.appendChild(el("li", { text: q })));
}

function renderIdeas() {
  const list = $("ideas-list");
  clear(list);
  READINGS.forEach((r) => {
    const li = el("li");
    li.appendChild(el("strong", { text: r.author + ", " }));
    li.appendChild(el("cite", { text: r.work }));
    li.appendChild(document.createTextNode(": " + r.idea));
    list.appendChild(li);
  });

  const further = $("ideas-further");
  clear(further);
  FURTHER_CONNECTIONS.forEach((f) => {
    const li = el("li");
    li.appendChild(el("cite", { text: f.work }));
    li.appendChild(document.createTextNode(": " + f.idea));
    further.appendChild(li);
  });
}

/* ---------- Game flow ---------- */

function startGame() {
  state.phase = "orientation";
  showScreen("screen-orientation");
}

function beginShift() {
  state.phase = "game";
  state.currentCase = 0;
  setBulletin(OPENING_BULLETIN);
  renderStatistics();
  renderStatusBadge(false);
  renderCase();
  showScreen("screen-game", "case-heading");
}

function renderProgress() {
  const ticks = $("progress-ticks");
  clear(ticks);
  CASES.forEach((_, i) => {
    const li = el("li");
    if (i < state.choices.length) li.className = "is-done";
    else if (i === state.currentCase) li.className = "is-current";
    ticks.appendChild(li);
  });
  $("case-counter").textContent = "Case " + pad2(state.currentCase + 1) + " / " + pad2(CASES.length);
}

function renderCase() {
  const c = CASES[state.currentCase];
  const caseNumber = state.currentCase + 1;

  state.decisionLocked = false;
  state.awaitingContinue = false;

  // Atmosphere for the restricted file (document classification only; status is untouched)
  document.body.classList.toggle("is-restricted", !!c.restricted);
  $("restricted-band").hidden = !c.restricted;
  if (c.restricted) setBulletin(RESTRICTED_BULLETIN, true);

  renderProgress();
  clearDeltas();
  renderStatusBadge(false);

  // Document header
  $("case-heading").textContent = "Case " + pad2(caseNumber) + ": " + c.title;
  const classLabel = $("case-classification");
  classLabel.textContent = c.classification;
  classLabel.className = "classified" + (c.restricted ? " classified--red" : "");

  // Metadata grid
  const meta = $("case-meta");
  clear(meta);
  const fields = [
    { label: "Case ID", value: c.id },
    { label: "Classification", value: c.classification },
    { label: "Applicant / sender", value: c.applicant }
  ].concat(c.meta || []);
  fields.forEach((f) => {
    meta.appendChild(el("div", {}, [el("dt", { text: f.label }), el("dd", { text: f.value })]));
  });

  // Request / document body
  $("case-request-label").textContent = c.requestLabel;
  const docTitle = $("case-doc-title");
  docTitle.hidden = !c.documentTitle;
  docTitle.textContent = c.documentTitle || "";
  const request = $("case-request");
  clear(request);
  c.request.forEach((p) => request.appendChild(el("p", { text: p })));
  if (c.assessment) {
    const a = c.assessment;
    request.appendChild(el("div", { className: "assessment" }, [
      el("h3", { className: "assessment__title", text: a.title }),
      el("p", { text: a.intro }),
      el("ul", {}, a.items.map((item) => el("li", { text: item }))),
      el("p", { className: "assessment__note", text: a.note })
    ]));
  }

  // Memo
  const memo = $("case-memo");
  clear(memo);
  c.memo.forEach((p) => memo.appendChild(el("p", { text: p })));
  if (c.memoFinal) memo.appendChild(el("p", { className: "memo-final", text: c.memoFinal }));

  // Reset stamp + consequence
  const stamp = $("case-stamp");
  stamp.hidden = true;
  clear(stamp);
  $("consequence").hidden = true;
  $("private-message").hidden = true;

  // Decision buttons (rebuilt each case; one delegated listener on the container)
  const choices = $("choices");
  clear(choices);
  c.choices.forEach((choice, i) => {
    const letter = String.fromCharCode(65 + i);
    const btn = el("button", {
      className: "choice",
      attrs: { type: "button", "data-choice": String(i), "aria-label": "Option " + letter + ": " + choice.label + (choice.description ? ". " + choice.description : "") }
    }, [
      el("span", { className: "choice__letter", text: letter, attrs: { "aria-hidden": "true" } }),
      el("span", { className: "choice__label" }, [document.createTextNode(choice.label)].concat(
        choice.description ? [el("span", { className: "choice__desc", text: choice.description })] : []))
    ]);
    choices.appendChild(btn);
  });
  $("decision-panel").hidden = false;

  setStatus("Status: awaiting decision · " + c.id);
}

/* The single committed-decision operation: statistics, standing and history
   are applied together, exactly once. */
function makeDecision(choiceIndex) {
  if (state.phase !== "game" || state.decisionLocked) return;
  const c = CASES[state.currentCase];
  const choice = c.choices[choiceIndex];
  if (!choice) return;

  // 1. Lock and disable all decision buttons
  state.decisionLocked = true;
  $("choices").querySelectorAll("button").forEach((b) => { b.disabled = true; });

  // 2. Apply statistical and standing changes exactly once
  const applied = applyEffects(choice.effects);
  const standingBefore = state.employeeStanding;
  const standingAfter = applyStanding(standingBefore, choice);
  state.employeeStanding = standingAfter;

  // 3. Record the decision
  const entry = {
    caseNumber: state.currentCase + 1,
    caseId: c.id,
    caseTitle: c.title,
    shortTitle: c.shortTitle,
    choiceIndex: choiceIndex,
    decision: choice.label,
    summary: choice.summary,
    consequence: choice.consequence,
    effects: applied,
    category: choice.category,
    stamp: choice.stamp,
    personnelNotice: choice.personnelNotice,
    standingBefore: standingBefore,
    standingAfter: standingAfter,
    statusBefore: getEmployeeStatus(standingBefore).label,
    statusAfter: getEmployeeStatus(standingAfter).label
  };
  state.choices.push(entry);

  if (c.revealsRecords) state.recordsRevealed = true;

  // 4–5. Stamp, bulletin, statistics, status and consequence
  setBulletin(c.bulletin);
  renderStatistics(applied);
  renderStatusBadge(entry.statusBefore !== entry.statusAfter);
  renderConsequence(entry, choice, c);
  state.awaitingContinue = true;
}

function applyEffects(effects) {
  const before = { happiness: state.happiness, credits: state.credits, evidence: state.evidence, solidarity: state.solidarity };
  state.happiness = clamp(state.happiness + (effects.happiness || 0), 0, 100);
  state.credits = Math.max(0, state.credits + (effects.credits || 0));
  state.evidence = Math.max(0, state.evidence + (effects.evidence || 0));
  state.solidarity = Math.max(0, state.solidarity + (effects.solidarity || 0));
  return {
    happiness: state.happiness - before.happiness,
    credits: state.credits - before.credits,
    evidence: state.evidence - before.evidence,
    solidarity: state.solidarity - before.solidarity
  };
}

function renderStatistics(deltas) {
  $("stat-happiness").textContent = state.happiness;
  $("meter-happiness").style.width = state.happiness + "%";
  $("stat-credits").textContent = state.credits;
  $("stat-evidence").textContent = state.evidence;
  $("stat-solidarity").textContent = state.solidarity;

  const rent = $("rent-note");
  const belowRent = state.credits < RENT_THRESHOLD;
  rent.textContent = "Rent due this cycle: " + RENT_THRESHOLD + " credits" + (belowRent ? " · Shortfall" : "");
  rent.classList.toggle("is-low", belowRent);

  // Happiness footnote grows as the player learns what the index leaves out
  const note = $("happiness-note");
  const processed = state.choices.length;
  const key = processed >= 5 ? 5 : processed >= 4 ? 4 : null;
  note.hidden = !key;
  note.textContent = key ? "* " + HAPPINESS_FOOTNOTES[key] : "";

  // Evidence & Solidarity appear once Employee 026 makes contact
  const records = $("panel-records");
  if (state.recordsRevealed && records.hidden) {
    records.hidden = false;
    records.classList.add("is-new");
  }

  if (deltas) {
    showDelta("delta-happiness", deltas.happiness);
    showDelta("delta-credits", deltas.credits);
    if (state.recordsRevealed) {
      showDelta("delta-evidence", deltas.evidence);
      showDelta("delta-solidarity", deltas.solidarity);
    }
  }
}

function showDelta(id, value) {
  const node = $(id);
  node.className = "delta" + (value > 0 ? " is-up" : value < 0 ? " is-down" : "");
  node.textContent = value ? formatDelta(value) : "";
}

function clearDeltas() {
  ["delta-happiness", "delta-credits", "delta-evidence", "delta-solidarity"].forEach((id) => {
    $(id).textContent = "";
    $(id).className = "delta";
  });
}

function setBulletin(text, restricted) {
  const panel = $("bulletin");
  $("bulletin-text").textContent = text;
  panel.classList.toggle("is-restricted", !!restricted);
  panel.classList.remove("is-updated");
  void panel.offsetWidth; // restart the short fade
  panel.classList.add("is-updated");
}

function setStatus(text, tone, toneText) {
  const status = $("status-text");
  clear(status);
  status.appendChild(document.createTextNode(text));
  if (toneText) {
    status.appendChild(el("span", { className: "tone-" + tone, text: toneText }));
  }
}

function statusTransitionText(entry) {
  return entry.statusBefore === entry.statusAfter
    ? "Employee status: " + entry.statusAfter + " — unchanged"
    : "Employee status: " + entry.statusBefore + " → " + entry.statusAfter;
}

function renderConsequence(entry, choice, c) {
  // Stamp on the document (text + colour; colour reflects administrative status only)
  const stamp = $("case-stamp");
  clear(stamp);
  stamp.className = "stamp tone-" + choice.tone;
  stamp.appendChild(document.createTextNode(choice.stamp));
  stamp.appendChild(el("small", { text: c.id + " · Emp. 017" }));
  stamp.hidden = false;

  // Swap the decision panel for the consequence panel
  $("decision-panel").hidden = true;
  const panel = $("consequence");
  panel.className = "consequence tone-" + choice.tone;
  $("consequence-heading").textContent = "Case " + pad2(entry.caseNumber) + " processed · " + choice.stamp;
  $("consequence-decision").textContent = "Your decision: " + choice.label + ".";
  $("consequence-text").textContent = choice.consequence;

  const effects = $("consequence-effects");
  clear(effects);
  Object.keys(STAT_LABELS).forEach((key) => {
    const value = entry.effects[key];
    if (!value) return;
    if ((key === "evidence" || key === "solidarity") && !state.recordsRevealed) return;
    const li = el("li");
    li.appendChild(document.createTextNode(STAT_LABELS[key] + " "));
    li.appendChild(el("span", { className: value > 0 ? "is-up" : "is-down", text: formatDelta(value) }));
    effects.appendChild(li);
  });

  // Management's response (the institution's reaction, separate from the human consequence)
  const notice = $("personnel-notice");
  const changed = entry.statusBefore !== entry.statusAfter;
  notice.className = "personnel-notice status--" + getEmployeeStatus(entry.standingAfter).tone + (changed ? " is-changed" : "");
  $("personnel-notice-text").textContent = entry.personnelNotice;
  $("personnel-notice-status").textContent = statusTransitionText(entry);

  // Employee 026 makes contact after Case 03
  if (c.revealsRecords) {
    const body = $("pm-body");
    clear(body);
    body.appendChild(el("p", { text: COLLEAGUE_MESSAGE.openings[entry.choiceIndex] }));
    COLLEAGUE_MESSAGE.body.forEach((line) => body.appendChild(el("p", { text: line })));
    $("pm-system").textContent = COLLEAGUE_MESSAGE.system;
    $("private-message").hidden = false;
  }

  const isLast = state.currentCase === CASES.length - 1;
  $("btn-continue").textContent = isLast ? "End shift" : "Continue to next case";

  renderProgress();
  panel.hidden = false;
  setStatus("Status: processed · " + c.id + " · ", choice.tone, choice.stamp);
  $("consequence-heading").focus({ preventScroll: true });
  panel.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

function advanceCase() {
  if (state.phase !== "game" || !state.awaitingContinue) return;
  state.awaitingContinue = false;
  state.currentCase += 1;

  if (state.currentCase >= CASES.length) {
    document.body.classList.remove("is-restricted");
    showFinalDecision();
    return;
  }

  if (CASES[state.currentCase].restricted) {
    // A brief, deliberate transition into the restricted document
    document.body.classList.add("is-restricted");
    showScreen("screen-restricted");
    return;
  }

  renderCase();
  showScreen("screen-game", "case-heading");
}

function openRestrictedFile() {
  if (state.phase !== "game") return;
  renderCase();
  showScreen("screen-game", "case-heading");
}

/* ---------- Final decision ---------- */

function showFinalDecision() {
  state.phase = "final";
  const level = getEmployeeStatus(state.employeeStanding);
  // Frozen snapshot: every later screen reads from this, nothing writes to it.
  state.finalStatsSnapshot = Object.freeze({
    happiness: state.happiness,
    credits: state.credits,
    evidence: state.evidence,
    solidarity: state.solidarity,
    standing: state.employeeStanding,
    status: level.label,
    statusTone: level.tone
  });
  renderFinalSnapshot();
  renderFinalOptions();
  showScreen("screen-final");
}

function renderFinalSnapshot() {
  const snap = state.finalStatsSnapshot;
  const bar = $("final-snapshot");
  clear(bar);
  [
    ["Official happiness", snap.happiness + " / 100"],
    ["Credits", String(snap.credits)],
    ["Evidence", String(snap.evidence)],
    ["Solidarity", String(snap.solidarity)]
  ].forEach(([label, value]) => {
    bar.appendChild(el("div", { className: "snapshot__item" }, [
      el("span", { className: "snapshot__label", text: label }),
      el("span", { className: "snapshot__value", text: value })
    ]));
  });
  bar.appendChild(el("div", { className: "snapshot__item snapshot__item--status status--" + snap.statusTone }, [
    el("span", { className: "snapshot__label", text: "Employee status" }),
    el("span", { className: "snapshot__value", text: snap.status })
  ]));
}

function renderFinalOptions() {
  const container = $("final-options");
  clear(container);
  FINAL_OPTIONS.forEach((opt) => {
    const evaluation = evaluateEnding(opt.id, state.finalStatsSnapshot);
    const card = el("article", { className: "decision-card", attrs: { "aria-labelledby": "card-title-" + opt.id } });
    card.appendChild(el("p", { className: "decision-card__num", text: opt.number }));
    card.appendChild(el("h2", { className: "decision-card__title", text: opt.title, attrs: { id: "card-title-" + opt.id } }));
    card.appendChild(el("p", { className: "decision-card__desc", text: opt.description }));

    const rows = el("div", { className: "req-rows", attrs: { role: "group", "aria-label": opt.title + " requirements" } });
    renderRequirementRows(rows, evaluation);
    card.appendChild(rows);

    card.appendChild(el("p", {
      className: "decision-card__overall " + (evaluation.eligible ? "is-met" : "is-unmet"),
      text: evaluation.eligible ? "Requirements met — stronger outcome available" : "Requirements not met — limited outcome available"
    }));
    if (!evaluation.eligible) {
      card.appendChild(el("p", { className: "decision-card__shortfall", text: "You are " + shortfallText(evaluation) + " short of " + ENDING_RULES[opt.id].goal + ". " + opt.canStill }));
    }
    card.appendChild(el("button", {
      className: "btn btn--primary decision-card__btn",
      text: "Choose " + opt.title,
      attrs: { type: "button", "data-final": opt.id }
    }));
    container.appendChild(card);
  });
}

function chooseFinalDecision(decision) {
  if (state.phase !== "final" || state.finalDecision) return;
  if (!ENDING_RULES[decision]) return;
  state.finalDecision = decision;
  state.endingEvaluation = evaluateEnding(decision, state.finalStatsSnapshot);
  state.selectedEndingId = state.endingEvaluation.endingId;
  $("final-options").querySelectorAll("button").forEach((b) => { b.disabled = true; });

  if (decision === "repair") {
    state.phase = "repair";
    renderRepairOptions();
    showScreen("screen-repair");
    return;
  }
  renderEndingReveal();
}

/* ---------- Repair stage ---------- */

function renderRepairOptions() {
  state.selectedReforms = [];
  state.reformsSubmitted = false;
  renderRegulations("repair-old-regulations", true);

  const snap = state.finalStatsSnapshot;
  $("repair-support").textContent = "Its strength depends on what you built during your shift: Evidence " + snap.evidence + " · Solidarity " + snap.solidarity + ".";

  const container = $("reform-options");
  clear(container);
  REFORMS.forEach((reform) => {
    const inputId = "reform-" + reform.id;
    const input = el("input", { attrs: { type: "checkbox", id: inputId, value: reform.id, "aria-describedby": inputId + "-text" } });
    const purpose = el("span", { className: "reform-card__purpose" }, [
      el("b", { text: "Trade-off: " }),
      document.createTextNode(reform.tradeoff)
    ]);
    const content = el("span", {}, [
      el("span", { className: "reform-card__num" }, [
        document.createTextNode(reform.number),
        el("span", { className: "reform-card__selected-tag", text: "· Selected" })
      ]),
      el("span", { className: "reform-card__title", text: reform.title }),
      el("span", { className: "reform-card__text", text: reform.text, attrs: { id: inputId + "-text" } }),
      purpose
    ]);
    const label = el("label", { className: "reform-card", attrs: { for: inputId, "data-reform": reform.id } }, [input, content]);
    container.appendChild(label);
  });
  updateReformUI();
}

function toggleReform(reformId, checked) {
  if (state.phase !== "repair" || state.reformsSubmitted) return;
  const selected = state.selectedReforms;
  const index = selected.indexOf(reformId);
  if (checked && index === -1) {
    if (selected.length < REQUIRED_REFORMS) selected.push(reformId); // never more than two
  } else if (!checked && index !== -1) {
    selected.splice(index, 1);
  }
  updateReformUI();
}

function updateReformUI() {
  const count = state.selectedReforms.length;
  const full = count >= REQUIRED_REFORMS;
  const counter = $("reform-counter");
  counter.textContent = "Reforms selected: " + count + " / " + REQUIRED_REFORMS + (full ? " · Ready to submit" : "");
  counter.classList.toggle("is-complete", full);

  $("reform-options").querySelectorAll(".reform-card").forEach((card) => {
    const input = card.querySelector("input");
    const isSelected = state.selectedReforms.indexOf(input.value) !== -1;
    input.checked = isSelected;
    input.disabled = state.reformsSubmitted || (full && !isSelected);
    card.classList.toggle("is-selected", isSelected);
    card.classList.toggle("is-unavailable", input.disabled && !isSelected);
  });

  $("btn-submit-reforms").disabled = count !== REQUIRED_REFORMS || state.reformsSubmitted;
}

function submitReforms() {
  if (state.phase !== "repair" || state.reformsSubmitted) return;
  if (state.selectedReforms.length !== REQUIRED_REFORMS) return;
  state.reformsSubmitted = true;
  updateReformUI();
  renderEndingReveal();
}

/* ---------- Illustrated ending reveal ---------- */

function currentEnding() {
  return ENDINGS[state.selectedEndingId];
}

function endingNarrative(ending) {
  return typeof ending.narrative === "function"
    ? ending.narrative(state.finalStatsSnapshot, state.endingEvaluation)
    : ending.narrative;
}

function renderEndingReveal() {
  state.phase = "ending";
  const ending = currentEnding();
  $("reveal").className = "reveal reveal--" + ending.action + " reveal--" + ending.variant;
  $("reveal-eyebrow").textContent = "Department of Public Happiness / End of shift · " + ending.eyebrow;
  $("reveal-heading").textContent = ending.title;
  const img = $("reveal-image");
  img.src = ending.image;
  img.alt = ending.alt;
  $("reveal-narrative").textContent = endingNarrative(ending);
  $("reveal-line").textContent = ending.closingLine;
  const reforms = $("reveal-reforms");
  reforms.hidden = ending.action !== "repair";
  reforms.textContent = ending.action === "repair"
    ? "Your reforms: " + state.selectedReforms.map((id) => REFORMS.find((r) => r.id === id).title).join(" · ")
    : "";
  showScreen("screen-ending");
}

/* ---------- Shift in review ---------- */

function showShiftReview() {
  if (state.phase !== "ending") return;
  state.phase = "review";
  renderShiftReview();
  showScreen("screen-review");
}

function finalDecisionTitle() {
  const opt = FINAL_OPTIONS.find((o) => o.id === state.finalDecision);
  return opt ? opt.title : "None";
}

/* One or two plain sentences explaining what decided the outcome, using real values. */
function endingExplanation() {
  const evaluation = state.endingEvaluation;
  const snap = state.finalStatsSnapshot;
  const lines = [];
  const credits = (n) => quantity("credits", n);
  switch (evaluation.action) {
    case "remain":
      lines.push(evaluation.eligible
        ? "Happiness " + snap.happiness + " (90 needed) and credits " + snap.credits + " (70 needed) earned the department's reward."
        : "You were " + shortfallText(evaluation) + " short of the department's reward.");
      lines.push("A reward measures what the institution values, not what is right.");
      break;
    case "walk":
      lines.push(evaluation.eligible
        ? "You left with " + credits(snap.credits) + " (30 needed), so leaving was less risky."
        : "You resigned " + credits(evaluation.checks[0].shortfall) + " short of the 30-credit cushion.");
      break;
    case "resist":
      lines.push(evaluation.eligible
        ? "Evidence " + snap.evidence + " and solidarity " + snap.solidarity + " (3 of each needed) secured an independent review."
        : "Your request lacked " + shortfallText(evaluation) + " for the stronger outcome.");
      break;
    case "repair":
      lines.push(evaluation.eligible
        ? "Evidence " + snap.evidence + " and solidarity " + snap.solidarity + " (5 of each needed) brought your proposal to deliberation."
        : "Your proposal lacked " + shortfallText(evaluation) + " for the stronger outcome.");
      break;
  }
  return lines;
}

/* Short, history-based notes that keep the record consistent with what the player did. */
function historyNotes() {
  const notes = [];
  const restricted = state.choices[4];
  if (restricted && restricted.choiceIndex === 1) {
    notes.push("Resident 084 left compulsory service because of your Case 05 decision. The program continues.");
  }
  if (state.finalDecision === "walk" && state.evidence > 0) {
    notes.push("The records you preserved outlast your job.");
  }
  return notes;
}

function renderShiftReview() {
  const snap = state.finalStatsSnapshot;
  const ending = currentEnding();
  const evaluation = state.endingEvaluation;

  $("review-subheading").textContent = "Employee 017 · Department of Public Happiness · " + ending.title;

  // Statistics snapshot: start → end (net change)
  const stats = $("review-stats");
  clear(stats);
  const statItems = [
    ["Official Public Happiness", "happiness", " / 100"],
    ["Personal Credits", "credits", ""],
    ["Evidence", "evidence", ""],
    ["Solidarity", "solidarity", ""]
  ];
  statItems.forEach(([label, key, suffix]) => {
    const start = STARTING_STATS[key];
    const end = snap[key];
    const item = el("div", { className: "review-stat" }, [
      el("span", { className: "review-stat__label", text: label }),
      el("span", { className: "review-stat__value", text: start + " → " + end + suffix }),
      el("span", { className: "review-stat__delta", text: "(" + formatDelta(end - start) + ")" })
    ]);
    if (key === "happiness") {
      item.appendChild(el("span", { className: "review-stat__note", text: "The government's measure of success, never a full measure of well-being." }));
      item.classList.add("review-stat--happiness");
    }
    stats.appendChild(item);
  });

  const personnel = $("review-personnel");
  personnel.className = "review-personnel status--" + snap.statusTone;
  $("review-personnel-value").textContent = getEmployeeStatus(0).label + " → " + snap.status;

  // How the ending was decided
  $("review-decision").textContent = "Final decision: " + finalDecisionTitle() + " · Ending: " + ending.title;
  renderRequirementRows($("review-requirements"), evaluation);
  const explain = $("review-explanation");
  clear(explain);
  endingExplanation().concat(historyNotes()).forEach((line) => explain.appendChild(el("p", { text: line })));

  // Reforms (Repair only)
  const reformSection = $("review-reforms");
  reformSection.hidden = state.finalDecision !== "repair";
  if (state.finalDecision === "repair") {
    const list = $("review-reform-list");
    clear(list);
    const baseline = el("li");
    baseline.appendChild(el("strong", { text: BASELINE_REFORM.title + ". " }));
    baseline.appendChild(document.createTextNode(BASELINE_REFORM.text));
    list.appendChild(baseline);
    state.selectedReforms.forEach((id) => {
      const reform = REFORMS.find((r) => r.id === id);
      const li = el("li");
      li.appendChild(el("strong", { text: reform.title + ". " }));
      li.appendChild(document.createTextNode("Trade-off: " + reform.tradeoff));
      list.appendChild(li);
    });
  }

  // Decision and status timeline (from recorded history only)
  const timeline = $("review-timeline");
  clear(timeline);
  state.choices.forEach((entry) => {
    const changed = entry.statusBefore !== entry.statusAfter;
    const statusText = changed ? entry.statusBefore + " → " + entry.statusAfter : entry.statusAfter;
    const effects = Object.keys(STAT_LABELS)
      .filter((key) => entry.effects[key])
      .map((key) => STAT_LABELS[key] + " " + formatDelta(entry.effects[key]))
      .join(" · ") || "No change";
    const details = el("details", { className: "timeline-row__details" }, [
      el("summary", { text: "Details" }),
      el("p", { text: entry.consequence }),
      el("p", { className: "timeline-row__meta", text: effects }),
      el("p", { className: "timeline-row__meta", text: "Personnel notice: " + entry.personnelNotice })
    ]);
    timeline.appendChild(el("li", { className: "timeline-row" }, [
      el("span", { className: "timeline-row__num", text: pad2(entry.caseNumber) }),
      el("span", { className: "timeline-row__main" }, [
        el("span", { className: "timeline-row__case", text: entry.shortTitle }),
        el("span", { className: "timeline-row__decision", text: entry.summary }),
        details
      ]),
      el("span", { className: "timeline-row__status status--" + getEmployeeStatus(entry.standingAfter).tone + (changed ? " is-changed" : "") }, [
        el("span", { className: "sr-only", text: "Status after this case: " }),
        document.createTextNode(statusText)
      ])
    ]));
  });

  $("review-reflection").textContent = ending.reflection;
  $("review-universal").textContent = UNIVERSAL_REFLECTION;
  $("review-connections").textContent = "Course connections: " + ending.connections;
  $("copy-status").textContent = "";
}

/* ---------- Copy summary ---------- */

function buildSummaryText() {
  const ending = currentEnding();
  const snap = state.finalStatsSnapshot;
  const evaluation = state.endingEvaluation;
  const lines = [];
  lines.push("THOSE ARE THE TERMS — Department of Public Happiness");
  lines.push("Shift summary, Employee 017");
  lines.push("");
  lines.push("Final decision: " + finalDecisionTitle());
  lines.push("Ending: " + ending.title + (evaluation.eligible ? " (requirements met)" : " (requirements not met)"));
  if (state.finalDecision === "repair") {
    lines.push("Reforms: " + BASELINE_REFORM.title + "; " + state.selectedReforms.map((id) => REFORMS.find((r) => r.id === id).title).join("; "));
  }
  lines.push("");
  lines.push("Official happiness: " + STARTING_STATS.happiness + " -> " + snap.happiness);
  lines.push("Personal credits: " + STARTING_STATS.credits + " -> " + snap.credits);
  lines.push("Evidence: " + snap.evidence);
  lines.push("Solidarity: " + snap.solidarity);
  lines.push("Employee status at end of shift: " + snap.status);
  lines.push("");
  state.choices.forEach((entry) => {
    lines.push(pad2(entry.caseNumber) + "  " + entry.shortTitle.padEnd(22, " ") + entry.summary.padEnd(40, " ") + entry.statusAfter);
  });
  lines.push("");
  lines.push('"' + ending.closingLine + '"');
  lines.push("Reflection: " + ending.reflection);
  return lines.join("\n");
}

function copySummary() {
  const text = buildSummaryText();
  const status = $("copy-status");
  const done = () => { status.textContent = "Shift summary copied to clipboard."; };
  const fail = () => { status.textContent = "Copy was blocked by the browser. Select and copy the review above instead."; };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(done, () => (legacyCopy(text) ? done() : fail()));
  } else {
    legacyCopy(text) ? done() : fail();
  }
}

function legacyCopy(text) {
  const area = el("textarea", { attrs: { readonly: "", "aria-hidden": "true" } });
  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
  document.body.removeChild(area);
  return ok;
}

/* ---------- Debrief & restart ---------- */

function showDebrief() {
  if (state.phase !== "review") return;
  state.phase = "debrief";
  showScreen("screen-debrief");
}

function isUnfinished() {
  return ["orientation", "game", "final", "repair"].indexOf(state.phase) !== -1;
}

function requestRestart() {
  if (isUnfinished()) {
    openDialog($("dialog-restart"));
  } else {
    resetGame();
  }
}

function resetGame() {
  state = createInitialState();
  document.body.classList.remove("is-restricted");
  $("restricted-band").hidden = true;
  $("panel-records").hidden = true;
  $("panel-records").classList.remove("is-new");
  $("happiness-note").hidden = true;
  clear($("reform-options"));
  clear($("review-timeline"));
  clear($("review-requirements"));
  clear($("final-options"));
  clear($("final-snapshot"));
  clear($("choices"));
  const img = $("reveal-image");
  img.removeAttribute("src");
  img.alt = "";
  $("copy-status").textContent = "";
  clearDeltas();
  setBulletin(OPENING_BULLETIN);
  renderStatistics();
  renderStatusBadge(false);
  showScreen("screen-title");
}

/* ---------- Dialogs ---------- */

let dialogReturnFocus = null;

function openDialog(dialog) {
  dialogReturnFocus = document.activeElement;
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeDialog(dialog) {
  if (typeof dialog.close === "function" && dialog.open) dialog.close();
  else dialog.removeAttribute("open");
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ---------- Event wiring (attached exactly once) ---------- */

function bindEvents() {
  $("btn-begin").addEventListener("click", startGame);
  $("btn-acknowledge").addEventListener("click", beginShift);
  $("btn-open-restricted").addEventListener("click", openRestrictedFile);
  $("btn-continue").addEventListener("click", advanceCase);

  // Delegated listeners: child buttons are rebuilt, the containers are not
  $("choices").addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-choice]");
    if (btn && !btn.disabled) makeDecision(Number(btn.getAttribute("data-choice")));
  });
  $("final-options").addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-final]");
    if (btn && !btn.disabled) chooseFinalDecision(btn.getAttribute("data-final"));
  });
  $("reform-options").addEventListener("change", (event) => {
    const input = event.target;
    if (input && input.type === "checkbox") toggleReform(input.value, input.checked);
  });
  $("btn-submit-reforms").addEventListener("click", submitReforms);

  $("btn-to-review").addEventListener("click", showShiftReview);
  $("btn-to-debrief").addEventListener("click", showDebrief);
  $("btn-copy-summary").addEventListener("click", copySummary);
  $("btn-restart-review").addEventListener("click", resetGame);
  $("btn-replay").addEventListener("click", resetGame);
  $("btn-restart-game").addEventListener("click", requestRestart);

  const restartDialog = $("dialog-restart");
  $("btn-restart-cancel").addEventListener("click", () => closeDialog(restartDialog));
  $("btn-restart-confirm").addEventListener("click", () => {
    closeDialog(restartDialog);
    resetGame();
  });

  const ideasDialog = $("dialog-ideas");
  $("btn-ideas").addEventListener("click", () => openDialog(ideasDialog));
  $("btn-ideas-close").addEventListener("click", () => closeDialog(ideasDialog));

  [restartDialog, ideasDialog].forEach((dialog) => {
    dialog.addEventListener("close", () => {
      if (dialogReturnFocus && document.contains(dialogReturnFocus) && !dialogReturnFocus.closest("[hidden]")) {
        dialogReturnFocus.focus();
      }
      dialogReturnFocus = null;
    });
    // Click on the backdrop closes the dialog
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });
  });
}

/* ---------- Boot ---------- */

function init() {
  renderRegulations("orientation-regulations", false);
  renderRegulations("sidebar-regulations", false);
  renderDebrief();
  renderIdeas();
  $("requirements-note").textContent = REQUIREMENTS_NOTE;
  bindEvents();
  setBulletin(OPENING_BULLETIN);
  renderStatistics();
  renderStatusBadge(false);
  showScreen("screen-title");
}

document.addEventListener("DOMContentLoaded", init);
