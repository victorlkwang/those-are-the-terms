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
  4: "Excludes unresolved complaints, exhaustion reports, and restricted categories.",
  5: "Excludes unresolved complaints, exhaustion reports, and restricted categories. Subject 000 is not counted."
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
      "The annual Concord Festival is approaching. The Office of Civic Celebrations requests additional funding for decorations, public performances, and a citywide celebration. Last year, nearly every resident attended at least one event.",
      "The Eastgate Neighborhood Clinic has also requested additional funding to replace aging diagnostic equipment.",
      "The current budget cannot fully fund both requests."
    ],
    memo: [
      "Public festivals contribute directly to Concord's official happiness index.",
      "Medical infrastructure receives lower priority under the current performance measurement system.",
      "The department recommends approving the festival budget."
    ],
    bulletin: "Concord celebrates another year of prosperity.",
    choices: [
      {
        label: "Approve the festival budget",
        summary: "Approved festival budget",
        effects: { happiness: 6, credits: 12, evidence: 0, solidarity: 0 },
        consequence: "The festival receives its funding. Your department records a successful contribution to public happiness. The clinic's equipment request remains pending.",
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
        consequence: "The celebration is scaled down, but the neighborhood clinic receives part of the funding it requested. A colleague quietly expresses support for your decision.",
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
        consequence: "The clinic receives the equipment funding. The celebrations office complains that its annual performance targets will be affected.",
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
      "A city maintenance worker requests reduced working hours after several weeks of extended shifts.",
      "The worker states that exhaustion is affecting their health and family relationships. They write that they have not eaten dinner with their children in three weeks."
    ],
    memo: [
      "The city's current productivity targets require continued overtime.",
      "Approving reduced hours may lower departmental output.",
      "Employees are reminded that temporary personal inconvenience contributes to long-term collective prosperity.",
      "Shift schedules are set by the department, not by the worker."
    ],
    bulletin: "Productivity is a shared responsibility.",
    choices: [
      {
        label: "Deny the request",
        summary: "Denied reduced hours",
        effects: { happiness: 4, credits: 12, evidence: 0, solidarity: 0 },
        consequence: "The maintenance schedule remains unchanged. The worker is instructed to continue their extended shifts. The department praises your commitment to productivity.",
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
        consequence: "The worker receives additional time to rest. Your supervisor issues a warning regarding departmental productivity.",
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
        consequence: "The worker's schedule receives a temporary adjustment while the department reviews staffing levels. The underlying overtime policy remains in place.",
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
      "A resident reports unsafe conditions in government-managed housing: water damage, failing heat, and exposed wiring.",
      "They claim that previous complaints have been ignored and that several other residents have experienced similar problems.",
      "They request an independent inspection."
    ],
    memo: [
      "Publication of repeated complaints could undermine confidence in the Department of Public Housing.",
      "Citizen 2841 has been identified as a persistent source of administrative disruption.",
      "The recommended response is to close the complaint."
    ],
    bulletin: "Public confidence remains a departmental priority.",
    revealsRecords: true,
    choices: [
      {
        label: "Close the complaint",
        summary: "Closed the complaint",
        effects: { happiness: 3, credits: 12, evidence: 0, solidarity: 0 },
        consequence: "The complaint is marked resolved. The public housing department's satisfaction rating remains unchanged. The requested inspection does not occur.",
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
        consequence: "The complaint is kept in the official record. Although the department has not yet authorized an inspection, the resident's testimony cannot simply disappear.",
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
        consequence: "Your request attracts attention from other employees. Your supervisor questions whether you are creating unnecessary problems for the department.",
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
      "The annual public happiness report is ready for publication.",
      "The official data excludes unresolved housing complaints, workplace exhaustion reports, and residents classified under restricted administrative categories.",
      "Your signature is required before the report can be released."
    ],
    memo: [
      "The purpose of the annual report is to communicate Concord's success.",
      "Including exceptional cases may create an inaccurate impression of overall public satisfaction.",
      "Your responsibility is to certify the report.",
      "Responsibility for the methodology belongs to senior management."
    ],
    bulletin: "Official figures confirm continued success.",
    choices: [
      {
        label: "Certify the report",
        summary: "Certified the report",
        effects: { happiness: 5, credits: 15, evidence: 0, solidarity: 0 },
        consequence: "The report is published successfully. Concord celebrates another year of exceptional public happiness. Your signature becomes part of the official record.",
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
        consequence: "Publication is temporarily delayed. Management questions why a junior employee is challenging an established reporting procedure.",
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
        consequence: "Several employees reveal that they have noticed similar inconsistencies. For the first time, the problem appears larger than any individual case.",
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
    title: "Restricted File 000",
    shortTitle: "Restricted File",
    classification: "Top Secret",
    applicant: "Subject 000 (forwarded)",
    requestLabel: "Document",
    documentTitle: "Foundational Stability Agreement",
    restricted: true,
    meta: [
      { label: "Restricted individual", value: "Subject 000" },
      { label: "Age classification", value: "Minor" },
      { label: "Location", value: "Municipal Sublevel" }
    ],
    request: [
      "The following information is available only to authorized employees.",
      "Concord's foundational agreement requires the continued confinement of one individual. This arrangement has existed for generations.",
      "Officials maintain that altering the arrangement could threaten the prosperity and happiness of the city.",
      "Subject 000 has submitted a request for medical attention and human contact. The request has been forwarded to your department.",
      "Your authorization is required."
    ],
    memo: [
      "You are not responsible for establishing the foundational agreement.",
      "You are responsible only for administering it.",
      "The welfare of the entire population must be considered."
    ],
    memoFinal: "These are the terms.",
    bulletin: "Employees are reminded that foundational agreements are not subject to individual interpretation.",
    choices: [
      {
        label: "Deny the request",
        summary: "Denied the request",
        effects: { happiness: 4, credits: 15, evidence: 0, solidarity: 0 },
        consequence: "The request is denied. The foundational agreement remains unchanged. Your department records another correctly processed case.",
        stamp: "Denied",
        tone: "red",
        category: "compliance",
        standingDelta: 2,
        personnelNotice: "Agreement compliance recorded."
      },
      {
        label: "Authorize emergency assistance",
        summary: "Authorized emergency assistance",
        effects: { happiness: -8, credits: -10, evidence: 0, solidarity: 1 },
        consequence: "Limited emergency assistance is authorized. A doctor is sent below; a visit is scheduled. Management flags your decision for review. The underlying confinement policy remains in effect.",
        stamp: "Limited approval",
        tone: "green",
        category: "care",
        standingDelta: -2,
        standingCeiling: -2,
        personnelNotice: "Unauthorized exception referred for personnel review."
      },
      {
        label: "Preserve the file and demand a review",
        summary: "Preserved the file, demanded a review",
        effects: { happiness: -4, credits: -5, evidence: 2, solidarity: 1 },
        consequence: "You preserve the agreement in the case record and formally challenge its legitimacy. The request has not yet ended the confinement, and no one has been sent below. But the policy is no longer uncontested.",
        stamp: "Review demanded",
        tone: "amber",
        category: "challenge",
        standingDelta: -3,
        standingCeiling: -4,
        personnelNotice: "Foundational agreement challenge flagged for investigation."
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
      "Several department employees have begun questioning the foundational agreement.",
      "They believe the city's public happiness index excludes the experiences of those who bear the greatest costs of its prosperity.",
      "The employees are requesting a transparent civic review of the agreement and the department's policies.",
      "They have asked whether you will support their request."
    ],
    memo: [
      "Employees are free to hold personal opinions.",
      "However, coordinated challenges to established departmental procedures may result in professional review.",
      "Continued employment depends on appropriate workplace conduct."
    ],
    bulletin: "Your cooperation is appreciated.",
    choices: [
      {
        label: "Decline to participate",
        summary: "Declined to participate",
        effects: { happiness: 2, credits: 10, evidence: 0, solidarity: 0 },
        consequence: "You retain your position and avoid immediate professional consequences. The employees continue their efforts without your support.",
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
        consequence: "Your objection enters the official record. Management treats it as an individual complaint.",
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
        consequence: "You join colleagues in requesting a public review. Your department can no longer easily present the concerns as the opinion of one isolated employee.",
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
    "I've seen similar complaints before.",
    "They usually disappear from the system.",
    "I thought I was the only one who noticed.",
    "— 026. Delete this after reading."
  ],
  system: "New terminal records opened: Evidence and Solidarity. You are not the only one keeping track."
};

/* Final decision options. All four are always selectable. */
const FINAL_OPTIONS = [
  {
    id: "remain",
    number: "Option 1",
    title: "Remain",
    description: "Continue working within the existing department. You may disagree with some policies, but you will preserve your position and the stability of the city.",
    meaning: "Represents a record the department rewards: high official figures and strong personal finances.",
    canStill: "You can still remain with the department."
  },
  {
    id: "walk",
    number: "Option 2",
    title: "Walk away",
    description: "Resign and refuse further participation. You will no longer authorize decisions under the foundational agreement, but the institution may continue without you.",
    meaning: "Represents the financial cushion that makes leaving less precarious.",
    canStill: "You can still resign."
  },
  {
    id: "resist",
    number: "Option 3",
    title: "Resist",
    description: "Remain involved and support a collective civic challenge to the foundational agreement. The outcome is uncertain, and your professional security may be affected.",
    meaning: "Represents the documentation and collective support a challenge needs before it is taken seriously.",
    canStill: "You can still join the challenge."
  },
  {
    id: "repair",
    number: "Option 4",
    title: "Repair",
    description: "Propose a different institutional arrangement that protects vulnerable citizens. This requires deciding what should replace the existing agreement.",
    meaning: "Represents the deeper preparation an alternative needs before it can gain traction.",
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

const REQUIREMENTS_NOTE = "These requirements are fictional game rules standing in for resources and support. They are not laws of how social change works in the real world.";

/* Repair stage: the baseline proposal is always included; the player picks two of these. */
const REFORMS = [
  {
    id: "accountability",
    number: "Reform 01",
    title: "Independent accountability",
    text: "Replace internal complaint dismissal with an independent review process. Citizens must be able to challenge government decisions without requiring permission from the same department they are criticizing.",
    purpose: "Prevent institutions from investigating themselves without meaningful oversight.",
    outcome: "Complaints like Citizen 2841's would go to reviewers outside the department being criticized.",
    question: "Who appoints the reviewers, and what keeps the new board from learning to protect itself?"
  },
  {
    id: "dissent",
    number: "Reform 02",
    title: "Protected dissent",
    text: "Protect employees and citizens from retaliation when they raise legitimate ethical concerns.",
    purpose: "Make refusal and responsible criticism less personally costly.",
    outcome: "Employees like 026 could raise concerns without staking their rent and their livelihood on it.",
    question: "Protection on paper is not protection in practice. Who enforces it when the person retaliating is powerful?"
  },
  {
    id: "deliberation",
    number: "Reform 03",
    title: "Public deliberation",
    text: "Establish a representative civic assembly that includes people affected by government decisions.",
    purpose: "Allow citizens to participate in determining the rules governing their lives.",
    outcome: "People affected by the rules, including those who were never counted, would help decide them.",
    question: "How will an assembly hear from people who have been excluded for generations, and who speaks for Subject 000?"
  },
  {
    id: "redefine",
    number: "Reform 04",
    title: "Redefine public happiness",
    text: "Replace the single government happiness index with public indicators that include health, safety, working conditions, individual rights, and the experiences of vulnerable residents.",
    purpose: "Prevent one attractive numerical measure from concealing suffering.",
    outcome: "The city would publish what it costs to be Concord, not only how pleasant it feels.",
    question: "Every measurement leaves something out. Who decides what counts next time?"
  }
];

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
    alt: "An employee in a newly appointed government office overlooks Concord while a closed archive cabinet remains in shadow.",
    narrative: (snap) => {
      let text = "The Department recognizes your outstanding service. You receive a promotion, a better office, and greater financial security. Concord announces continued prosperity. The foundational agreement remains in place. Tomorrow, the decisions that once arrived at your desk will be made under your supervision.";
      if (snap.standing < STATUS_LEVELS[1].min) text += " A note about your earlier conduct stays in your file; the numbers outweighed it.";
      return text;
    },
    closingLine: "Your shift is over. Your responsibility is not.",
    reflection: "Does advancement within a system remove responsibility for the decisions that sustain it?",
    connections: "Fromm, Collins, Grint, and Omelas."
  },
  "reluctant-compliance": {
    action: "remain",
    variant: "limited",
    eyebrow: "Personnel record · Employment continued",
    title: "Reluctant Compliance",
    image: "assets/endings/reluctant-compliance.svg",
    alt: "An employee sits alone at a cramped office desk with a new case file waiting under a dim lamp.",
    narrative: (snap, evaluation) => {
      const missing = evaluation.checks.filter((c) => !c.met).map((c) => c.stat);
      let middle;
      if (missing.includes("credits") && missing.includes("happiness")) {
        middle = "You return to your desk with the same financial uncertainty, and the department's figures still fall short of its targets.";
      } else if (missing.includes("credits")) {
        middle = "You return to your desk with the same financial uncertainty.";
      } else {
        middle = "Your pay is secure, but the official figures your record is measured against fell short of the department's targets.";
      }
      let text = "You remain with the department, but your end-of-shift record does not qualify you for its highest rewards. " + middle;
      if (snap.status === "Under review" || snap.status === "Flagged") text += " Your personnel file remains open.";
      return text + " The foundational agreement continues. Your next assignment has already been prepared.";
    },
    closingLine: "The work continues. So does the question.",
    reflection: "What makes remaining inside an institution an easier choice than challenging it?",
    connections: "Fromm, Collins, We Are All Very Anxious, and Omelas."
  },
  "the-one-who-left": {
    action: "walk",
    variant: "strong",
    eyebrow: "Personnel record · Position vacant",
    title: "The One Who Left",
    image: "assets/endings/the-one-who-left.svg",
    alt: "A lone person carrying a small suitcase walks through Concord's open gate toward the dawn, leaving the city behind.",
    narrative: "You resign and withdraw your cooperation from the Department of Public Happiness. Your remaining credits give you a financial cushion as you begin a different life. The city starts looking for your replacement. The foundational agreement remains, but your participation in it has ended.",
    closingLine: "You refused the terms. The terms remain.",
    reflection: "What does walking away achieve, and what does it leave unresolved?",
    connections: "Omelas, Fromm, McBay, and Camus."
  },
  "cost-of-refusal": {
    action: "walk",
    variant: "limited",
    eyebrow: "Personnel record · Position vacant",
    title: "The Cost of Refusal",
    image: "assets/endings/cost-of-refusal.svg",
    alt: "A former employee waits at a quiet roadside shelter with a small bag as Concord's lights shine in the distance.",
    narrative: "You resign despite having little financial security. The department accepts your departure and begins recruiting a replacement. You have stopped authorizing its decisions, but finding stability outside the institution may be difficult. Your refusal matters, even though it has not ended the foundational agreement.",
    closingLine: "Freedom to refuse is not freedom from consequences.",
    reflection: "How does financial insecurity affect someone's practical ability to refuse?",
    connections: "Omelas, Fromm, We Are All Very Anxious, and McBay."
  },
  "growing-movement": {
    action: "resist",
    variant: "strong",
    eyebrow: "Civic record · Independent review authorized",
    title: "A Growing Movement",
    image: "assets/endings/growing-movement.svg",
    alt: "Residents and employees gather peacefully outside Concord's municipal building with shared documentation.",
    narrative: "Your documented concerns and relationships help the collective request gain public attention. An independent review is authorized, and citizens begin questioning Concord's official account of happiness. The foundational agreement has not yet been dismantled, but it is no longer entirely insulated from public scrutiny.",
    closingLine: "A system depends on the people who sustain it.",
    reflection: "What makes collective resistance different from individual disagreement?",
    connections: "McBay, Grint, Ahmed, and 99%: The Occupy Wall Street Collaborative Film."
  },
  "voice-unheard": {
    action: "resist",
    variant: "limited",
    eyebrow: "Civic record · Review pending",
    title: "A Voice Unheard",
    image: "assets/endings/voice-unheard.svg",
    alt: "A few employees holding a file wait outside a closed government review office.",
    narrative: (snap, evaluation) =>
      "Your collective request enters the official record, but without enough " + missingSupportPhrase(evaluation) +
      ", it cannot secure an independent review. Management treats the objections as a limited administrative dispute. Some colleagues remain committed. The challenge has begun, but its future is uncertain.",
    closingLine: "Being heard and being answered are not the same.",
    reflection: "What kinds of evidence and collective support make institutional objections harder to dismiss?",
    connections: "McBay, Grint, Ahmed, and 99%: The Occupy Wall Street Collaborative Film."
  },
  "terms-not-final": {
    action: "repair",
    variant: "strong",
    eyebrow: "Civic record · Proposal under public deliberation",
    title: "The Terms Are Not Final",
    image: "assets/endings/terms-not-final.svg",
    alt: "Citizens and employees gather around an open social contract in a sunlit public assembly room.",
    narrative: "Your proposal to end the foundational agreement reaches a civic review backed by documented concerns and collective support. Citizens begin debating the protections and institutions that could replace it. Your selected reforms enter public deliberation. The agreement has been challenged; implementation and the child's future are still unresolved.",
    closingLine: "A better society is not discovered. It is built.",
    reflection: "What should a society build so its prosperity does not depend on hidden suffering?",
    connections: "Camus, Ober, Aristotle, Finn, and Omelas."
  },
  "unfinished-revolution": {
    action: "repair",
    variant: "limited",
    eyebrow: "Civic record · Proposal filed",
    title: "An Unfinished Revolution",
    image: "assets/endings/unfinished-revolution.svg",
    alt: "A small group works on an unfinished civic plan while empty chairs surround the table and the old city remains outside.",
    narrative: (snap, evaluation) =>
      "You submit a proposal to end the foundational agreement and introduce new protections. Without sufficient " + missingSupportPhrase(evaluation) +
      ", its implementation remains uncertain. The proposal enters the public record and offers a starting point for further work. A different Concord has been imagined, not yet built.",
    closingLine: "A new set of terms is only the beginning.",
    reflection: "What would it take to turn a good proposal into lasting institutional change?",
    connections: "Camus, Ober, Aristotle, Finn, and Omelas."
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
      "Refusal is the decision to stop cooperating with an instruction, expectation, or institution that conflicts with one's judgment.",
      "In the game, refusal appears when employees reject a request from management or leave their position. However, refusal does not necessarily remove the conditions that produced the injustice."
    ],
    mechanic: "You could leave no matter how obedient you had been. Your credits decided how hard leaving would be.",
    connect: "Erich Fromm · Ursula K. Le Guin"
  },
  {
    id: "resistance",
    title: "Resistance",
    question: "What can people challenge together?",
    paragraphs: [
      "Resistance involves actively confronting the arrangements that produce harm.",
      "The game distinguishes private disagreement from documented objections, collective participation, and institutional challenges."
    ],
    mechanic: "Evidence and solidarity shaped the collective challenge. Your employee status showed how the person who raises a problem can become the one under scrutiny.",
    connect: "Keith Grint · Aric McBay · Sara Ahmed"
  },
  {
    id: "repair",
    title: "Repair",
    question: "What should exist instead?",
    paragraphs: [
      "Repair involves changing the conditions that allowed injustice to continue.",
      "It requires imagination, accountability, participation, and structures that allow people to live well together."
    ],
    mechanic: "Opposing the agreement is not the same as building a supported, accountable alternative. The higher repair requirements stand for collective preparation, not a moral qualification.",
    connect: "Albert Camus · Josiah Ober · Aristotle"
  }
];

const DEBRIEF_INCENTIVES = {
  title: "Institutional incentives",
  text: "Credits and official happiness showed the pressures and measurements that shape everyday decisions. They explain why compliance can feel reasonable, but they do not remove professional responsibility.",
  connect: "David Rooney · Institute for Precarious Consciousness · Frank C. Collins"
};

const DISCUSSION_QUESTIONS = [
  "At what point did you begin questioning the government's definition of happiness?",
  "Did financial rewards or potential consequences influence any of your decisions?",
  "Is walking away from an unjust system enough, or does responsibility sometimes involve staying and trying to change it?"
];

const READINGS = [
  { author: "Ursula K. Le Guin", work: "The Ones Who Walk Away from Omelas", idea: "The relationship between collective prosperity and hidden suffering." },
  { author: "Erich Fromm", work: "On Disobedience", idea: "Independent judgment and principled refusal." },
  { author: "Sara Ahmed", work: "Living a Feminist Life", idea: "Recognizing structural injustice and becoming the problem by exposing it." },
  { author: "Frank C. Collins", work: "The Moral Dilemma of the American Scientist", idea: "Professional and institutional responsibility." },
  { author: "Keith Grint", work: "Mutiny and Leadership", idea: "Authority's dependence on compliance." },
  { author: "Aric McBay", work: "Full Spectrum Resistance", idea: "The distinction between disagreement and active resistance." },
  { author: "Institute for Precarious Consciousness", work: "We Are All Very Anxious", idea: "Insecurity as a barrier to participation." },
  { author: "David Rooney", work: "About Time", idea: "The relationship between timekeeping, order, and authority." },
  { author: "Albert Camus", work: "Art and Revolt", idea: "Resistance as both refusal and creation." },
  { author: "Josiah Ober", work: "Political Animals Revisited", idea: "Collective action and institutional design." }
];

const FURTHER_CONNECTIONS = [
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
      attrs: { type: "button", "data-choice": String(i), "aria-label": "Option " + letter + ": " + choice.label }
    }, [
      el("span", { className: "choice__letter", text: letter, attrs: { "aria-hidden": "true" } }),
      el("span", { className: "choice__label", text: choice.label })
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
    card.appendChild(el("p", { className: "decision-card__meaning", text: opt.meaning }));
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
  $("repair-support").textContent = "The strength of this proposal depends on the documentation and support you built during your shift: Evidence " + snap.evidence + " · Solidarity " + snap.solidarity + ". Choosing reforms does not change these numbers.";

  const container = $("reform-options");
  clear(container);
  REFORMS.forEach((reform) => {
    const inputId = "reform-" + reform.id;
    const input = el("input", { attrs: { type: "checkbox", id: inputId, value: reform.id, "aria-describedby": inputId + "-text" } });
    const purpose = el("span", { className: "reform-card__purpose" }, [
      el("b", { text: "Purpose: " }),
      document.createTextNode(reform.purpose)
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
        ? "The department rewarded your record: official happiness reached " + snap.happiness + " (90 required) and your credits reached " + snap.credits + " (70 required)."
        : "Your record was " + shortfallText(evaluation) + " short of the department's reward threshold. Remaining was still possible; the institution simply rewarded it less.");
      lines.push("A reward from the institution measures what it values. It is not ethical approval.");
      break;
    case "walk":
      lines.push(evaluation.eligible
        ? "You left with " + credits(snap.credits) + ", at least the 30-credit financial cushion used in this simulation, so leaving was less precarious."
        : "You could resign, but you had " + credits(evaluation.checks[0].shortfall) + " fewer than the 30-credit financial cushion used in this simulation.");
      break;
    case "resist":
      lines.push(evaluation.eligible
        ? "Your challenge drew on " + snap.evidence + " evidence and " + snap.solidarity + " solidarity: enough documentation and collective support (3 of each) to secure an independent review."
        : "Your collective request lacked " + shortfallText(evaluation) + " for the stronger resistance outcome.");
      break;
    case "repair":
      lines.push(evaluation.eligible
        ? "Your proposal entered deliberation because both documentation (" + snap.evidence + ") and collective support (" + snap.solidarity + ") met the threshold of 5."
        : "Your proposal lacked " + shortfallText(evaluation) + " for the stronger reform outcome. It still entered the public record.");
      break;
  }
  return lines;
}

/* Short, history-based notes that keep the record consistent with what the player did. */
function historyNotes() {
  const notes = [];
  const restricted = state.choices[4];
  if (restricted && restricted.choiceIndex === 1) {
    notes.push("The emergency assistance you authorized in Case 05 reached Subject 000. The agreement that made it necessary remains.");
  }
  if (state.finalDecision === "walk" && state.evidence > 0) {
    notes.push("The records you preserved stay in the system after you leave.");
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
      item.appendChild(el("span", { className: "review-stat__note", text: "This was the government's measurement of success. It was never a complete measurement of human well-being." }));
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
    baseline.appendChild(el("strong", { text: "End the foundational agreement. " }));
    baseline.appendChild(document.createTextNode("End the confinement of Subject 000 and guarantee appropriate care, dignity, and protection."));
    list.appendChild(baseline);
    state.selectedReforms.forEach((id) => {
      const reform = REFORMS.find((r) => r.id === id);
      const li = el("li");
      li.appendChild(el("strong", { text: reform.title + ". " }));
      li.appendChild(document.createTextNode(reform.outcome + " Open question: " + reform.question));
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
    lines.push("Reforms: End the foundational agreement; " + state.selectedReforms.map((id) => REFORMS.find((r) => r.id === id).title).join("; "));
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
