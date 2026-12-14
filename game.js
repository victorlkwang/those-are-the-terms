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

/* Ending thresholds: "strong" variations need BOTH values at or above these. */
const SUPPORT_THRESHOLD = { evidence: 3, solidarity: 3 };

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
  only, never a moral judgement), and a short thematic category.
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
        category: "compliance"
      },
      {
        label: "Divide the funding",
        summary: "Divided funding",
        effects: { happiness: 2, credits: 5, evidence: 0, solidarity: 1 },
        consequence: "The celebration is scaled down, but the neighborhood clinic receives part of the funding it requested. A colleague quietly expresses support for your decision.",
        stamp: "Partial approval",
        tone: "amber",
        category: "compromise"
      },
      {
        label: "Prioritize the clinic",
        summary: "Prioritized the clinic",
        effects: { happiness: -3, credits: -3, evidence: 0, solidarity: 1 },
        consequence: "The clinic receives the equipment funding. The celebrations office complains that its annual performance targets will be affected.",
        stamp: "Reallocated",
        tone: "amber",
        category: "care"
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
        category: "compliance"
      },
      {
        label: "Approve reduced hours",
        summary: "Approved reduced hours",
        effects: { happiness: -3, credits: -5, evidence: 0, solidarity: 1 },
        consequence: "The worker receives additional time to rest. Your supervisor issues a warning regarding departmental productivity.",
        stamp: "Approved",
        tone: "green",
        category: "care"
      },
      {
        label: "Request a staffing review",
        summary: "Requested staffing review",
        effects: { happiness: -1, credits: 3, evidence: 1, solidarity: 0 },
        consequence: "The worker's schedule receives a temporary adjustment while the department reviews staffing levels. The underlying overtime policy remains in place.",
        stamp: "Under review",
        tone: "amber",
        category: "documentation"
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
        category: "compliance"
      },
      {
        label: "Preserve the complaint",
        summary: "Preserved the complaint",
        effects: { happiness: -1, credits: 3, evidence: 1, solidarity: 0 },
        consequence: "The complaint is kept in the official record. Although the department has not yet authorized an inspection, the resident's testimony cannot simply disappear.",
        stamp: "File preserved",
        tone: "amber",
        category: "documentation"
      },
      {
        label: "Request an independent inspection",
        summary: "Requested an inspection",
        effects: { happiness: -4, credits: -5, evidence: 2, solidarity: 1 },
        consequence: "Your request attracts attention from other employees. Your supervisor questions whether you are creating unnecessary problems for the department.",
        stamp: "Inspection requested",
        tone: "amber",
        category: "challenge"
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
        category: "compliance"
      },
      {
        label: "Request an independent audit",
        summary: "Requested an independent audit",
        effects: { happiness: -4, credits: -5, evidence: 2, solidarity: 0 },
        consequence: "Publication is temporarily delayed. Management questions why a junior employee is challenging an established reporting procedure.",
        stamp: "Audit requested",
        tone: "amber",
        category: "challenge"
      },
      {
        label: "Discuss the omissions with colleagues",
        summary: "Discussed omissions with colleagues",
        effects: { happiness: -2, credits: 3, evidence: 1, solidarity: 2 },
        consequence: "Several employees reveal that they have noticed similar inconsistencies. For the first time, the problem appears larger than any individual case.",
        stamp: "Signature withheld",
        tone: "amber",
        category: "collective"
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
        category: "compliance"
      },
      {
        label: "Authorize emergency assistance",
        summary: "Authorized emergency assistance",
        effects: { happiness: -8, credits: -10, evidence: 0, solidarity: 1 },
        consequence: "Limited emergency assistance is authorized. A doctor is sent below; a visit is scheduled. Management flags your decision for review. The underlying confinement policy remains in effect.",
        stamp: "Limited approval",
        tone: "green",
        category: "care"
      },
      {
        label: "Preserve the file and demand a review",
        summary: "Preserved the file, demanded a review",
        effects: { happiness: -4, credits: -5, evidence: 2, solidarity: 1 },
        consequence: "You preserve the agreement in the case record and formally challenge its legitimacy. The request has not yet ended the confinement, and no one has been sent below. But the policy is no longer uncontested.",
        stamp: "Review demanded",
        tone: "amber",
        category: "challenge"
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
        category: "compliance"
      },
      {
        label: "Submit an individual objection",
        summary: "Filed an individual objection",
        effects: { happiness: -2, credits: -4, evidence: 1, solidarity: 1 },
        consequence: "Your objection enters the official record. Management treats it as an individual complaint.",
        stamp: "Objection filed",
        tone: "amber",
        category: "refusal"
      },
      {
        label: "Join the collective civic request",
        summary: "Joined the collective request",
        effects: { happiness: -4, credits: -5, evidence: 1, solidarity: 2 },
        consequence: "You join colleagues in requesting a public review. Your department can no longer easily present the concerns as the opinion of one isolated employee.",
        stamp: "Collective request",
        tone: "amber",
        category: "collective"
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

/* Final decision options. */
const FINAL_OPTIONS = [
  {
    id: "remain",
    number: "Option 1",
    title: "Remain",
    description: [
      "Continue working within the existing department.",
      "You may disagree with some policies, but you will preserve your position and the stability of the city."
    ]
  },
  {
    id: "walk",
    number: "Option 2",
    title: "Walk away",
    description: [
      "Resign from your position and refuse further participation.",
      "You will no longer authorize decisions under the foundational agreement, but the institution may continue without you."
    ]
  },
  {
    id: "resist",
    number: "Option 3",
    title: "Resist",
    description: [
      "Remain involved and support a collective civic challenge to the foundational agreement.",
      "The outcome is uncertain, and your professional security may be affected."
    ]
  },
  {
    id: "repair",
    number: "Option 4",
    title: "Repair",
    description: [
      "Propose a different institutional arrangement that protects vulnerable citizens and changes the rules that allowed their suffering to continue.",
      "This requires more than rejecting the existing agreement. It requires deciding what should replace it."
    ]
  }
];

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

/* Endings. Narrative arrays may be extended by personalised lines in buildEnding(). */
const ENDINGS = {
  remain: {
    eyebrow: "Personnel record · Employment continued",
    title: "A Model Employee",
    narrative: [
      "The Department of Public Happiness thanks you for your service.",
      "Your employment continues.",
      "Your salary remains available, and the government reports that Concord is operating successfully.",
      "The foundational agreement remains in place.",
      "Tomorrow, another case will arrive at your desk."
    ],
    line: "Your shift is over. Your responsibility is not.",
    question: "Does following a rule remove your responsibility for its consequences?",
    connections: "Course connections: Fromm, Collins, Grint, and Omelas."
  },
  walk: {
    eyebrow: "Personnel record · Position vacant",
    title: "The One Who Left",
    narrative: [
      "You submit your resignation.",
      "You refuse to authorize another decision under the foundational agreement.",
      "Your position is declared vacant.",
      "The department begins recruiting a replacement.",
      "You have withdrawn your participation, but the city's institutions remain."
    ],
    line: "You refused the terms. The terms remain.",
    question: "Is refusing personal participation enough when the injustice continues without you?",
    connections: "Course connections: Omelas, Fromm, McBay, and Camus."
  },
  resist: {
    eyebrow: "Civic record · Review pending",
    title: "An Unresolved Question",
    narrativeStrong: [
      "Your collective request attracts broader attention.",
      "An independent review of the foundational agreement is authorized.",
      "Other residents begin questioning the official happiness report.",
      "The agreement has not yet been dismantled, but it can no longer operate entirely outside public discussion."
    ],
    narrativeWeak: [
      "Your collective request enters the official record.",
      "The department attempts to treat the objection as a limited administrative dispute.",
      "Some employees remain supportive, but the review has not yet gained sufficient public attention.",
      "The outcome remains unresolved."
    ],
    line: "A system depends on the people who sustain it.",
    question: "What makes collective resistance different from individual disagreement?",
    connections: "Course connections: McBay, Grint, Ahmed, and 99%: The Occupy Wall Street Collaborative Film."
  },
  repair: {
    eyebrow: "Civic record · Draft social contract",
    title: "The Terms Are Not Final",
    narrativeStrong: [
      "You submit a new social contract to the civic record.",
      "The documented concerns and employee support give the proposal a stronger public foundation.",
      "A civic review begins, and the proposed reforms enter public deliberation.",
      "The old agreement has been challenged, but the work of implementing a different arrangement remains."
    ],
    narrativeWeak: [
      "You submit a new social contract to the civic record.",
      "Your proposed reforms offer a possible alternative to the existing system.",
      "However, limited public documentation or collective support makes implementation uncertain.",
      "The proposal enters the public record as a starting point for further discussion and organizing."
    ],
    difficulty: "Not everyone agrees. Some residents fear that ending the agreement will cost them the prosperity they have always known; others ask why they were never told. Care for Subject 000 will need trained people, resources, and time, none of which the old index ever measured. What happens next depends on whether the review is carried through, and on who keeps showing up to carry it.",
    line: "A better society is not discovered. It is built.",
    question: "What would it take to build a society that does not depend on hidden suffering?",
    connections: "Course connections: Camus, Ober, Aristotle, Finn, and Omelas."
  }
};

/* Educational debrief content. */
const DEBRIEF = [
  {
    id: "refusal",
    title: "Refusal",
    question: "What will you no longer participate in?",
    paragraphs: [
      "Refusal is the decision to stop cooperating with an instruction, expectation, or institution that conflicts with one's judgment.",
      "In the game, refusal appears when employees reject a request from management or leave their position.",
      "However, refusal does not necessarily remove the conditions that produced the injustice."
    ],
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
    connect: "Albert Camus · Josiah Ober · Aristotle"
  }
];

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
    currentCase: 0,
    choices: [],            // decision history
    selectedReforms: [],
    finalDecision: null,
    recordsRevealed: false,
    decisionLocked: false,  // prevents double submission of a case decision
    awaitingContinue: false,
    reformsSubmitted: false,
    phase: "title"          // title | orientation | game | final | repair | ending | debrief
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
  return (n > 0 ? "+" : "") + n;
}

function isStrongSupport() {
  return state.evidence >= SUPPORT_THRESHOLD.evidence && state.solidarity >= SUPPORT_THRESHOLD.solidarity;
}

/* ---------- Screen management ---------- */

const SCREENS = ["screen-title", "screen-orientation", "screen-restricted", "screen-game", "screen-final", "screen-repair", "screen-ending", "screen-debrief"];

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
    col.appendChild(el("p", { className: "debrief-col__connect", text: "Connect to: " + section.connect }));
    columns.appendChild(col);
  });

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

function renderFinalOptions() {
  const container = $("final-options");
  clear(container);
  FINAL_OPTIONS.forEach((opt) => {
    const desc = el("span", { className: "final-option__desc" });
    opt.description.forEach((d) => desc.appendChild(el("p", { text: d })));
    const btn = el("button", {
      className: "final-option",
      attrs: { type: "button", "data-final": opt.id, "aria-label": opt.title + ". " + opt.description.join(" ") }
    }, [
      el("span", { className: "final-option__num", text: opt.number }),
      el("span", { className: "final-option__title", text: opt.title }),
      desc
    ]);
    container.appendChild(btn);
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

  // Atmosphere for the restricted file
  document.body.classList.toggle("is-restricted", !!c.restricted);
  $("restricted-band").hidden = !c.restricted;
  if (c.restricted) setBulletin(RESTRICTED_BULLETIN, true);

  renderProgress();
  clearDeltas();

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

  // Decision buttons (rebuilt each case, so no listeners accumulate)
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

function makeDecision(choiceIndex) {
  if (state.phase !== "game" || state.decisionLocked) return;
  const c = CASES[state.currentCase];
  const choice = c.choices[choiceIndex];
  if (!choice) return;

  // 1. Lock and disable all decision buttons
  state.decisionLocked = true;
  $("choices").querySelectorAll("button").forEach((b) => { b.disabled = true; });

  // 2. Apply statistical changes exactly once
  const applied = applyEffects(choice.effects);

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
    stamp: choice.stamp
  };
  state.choices.push(entry);

  if (c.revealsRecords) state.recordsRevealed = true;

  // 4–5. Stamp, bulletin, statistics and consequence
  setBulletin(c.bulletin);
  renderStatistics(applied);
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

function evaluationLabel() {
  if (state.choices.length === 0) return "Probationary";
  const departures = state.choices.filter((c) => c.category !== "compliance").length;
  if (departures === 0) return "Exemplary";
  if (departures <= 2) return "Satisfactory";
  if (departures <= 4) return "Under observation";
  return "Flagged for review";
}

function renderStatistics(deltas) {
  $("stat-happiness").textContent = state.happiness;
  $("meter-happiness").style.width = state.happiness + "%";
  $("stat-credits").textContent = state.credits;
  $("stat-evidence").textContent = state.evidence;
  $("stat-solidarity").textContent = state.solidarity;
  $("stat-evaluation").textContent = evaluationLabel();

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
    // A brief, deliberate transition into the restricted file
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
  $("final-options").querySelectorAll("button").forEach((b) => { b.disabled = false; });
  // Restart the gradual reveal animation
  const wrap = $("screen-final");
  showScreen("screen-final");
  wrap.querySelectorAll(".final-lines p, .final-question, .final-options").forEach((node) => {
    node.style.animation = "none";
    void node.offsetWidth;
    node.style.animation = "";
  });
}

function chooseFinalDecision(decision) {
  if (state.phase !== "final" || state.finalDecision) return;
  if (!ENDINGS[decision]) return;
  state.finalDecision = decision;
  $("final-options").querySelectorAll("button").forEach((b) => { b.disabled = true; });

  if (decision === "repair") {
    state.phase = "repair";
    renderRepairOptions();
    showScreen("screen-repair");
    return;
  }
  renderEnding();
}

/* ---------- Repair stage ---------- */

function renderRepairOptions() {
  state.selectedReforms = [];
  state.reformsSubmitted = false;
  renderRegulations("repair-old-regulations", true);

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
  renderEnding();
}

/* ---------- Endings ---------- */

function choiceFor(caseIndex) {
  return state.choices[caseIndex];
}

/* Builds the personalised ending content as plain data (also used by the copy summary). */
function buildEnding() {
  const decision = state.finalDecision;
  const base = ENDINGS[decision];
  const strong = isStrongSupport();
  const ending = {
    id: decision,
    eyebrow: base.eyebrow,
    title: base.title,
    narrative: [],
    personal: [],
    line: base.line,
    question: base.question,
    connections: base.connections,
    variation: null
  };

  const restricted = choiceFor(4);   // Case 05
  const collective = choiceFor(5);   // Case 06

  if (decision === "remain") {
    ending.narrative = base.narrative.slice();
    if (collective && collective.category === "collective") {
      ending.personal.push("Your name is still on the collective request. Staying does not erase that signature, though it does not carry it forward either.");
    } else if (state.evidence > 0) {
      ending.personal.push("The records you preserved remain in the archive, where someone may one day read them.");
    }
    if (state.credits < RENT_THRESHOLD) {
      ending.personal.push("Your credits are still short of rent. Remaining was, among other things, a way to keep a roof overhead.");
    }
  }

  if (decision === "walk") {
    ending.narrative = base.narrative.slice();
    ending.personal.push("Leaving was an act of conscience. You no longer lend your signature to the agreement, and that matters, even if the terms do not change because of it.");
    if (state.evidence > 0) {
      ending.personal.push("The records you preserved stay in the system after you leave. Your refusal is part of the record too.");
    }
    if (state.solidarity >= SUPPORT_THRESHOLD.solidarity) {
      ending.personal.push("Employee 026 writes to you once: the others are still trying. They ask whether you will help from outside.");
    }
  }

  if (decision === "resist") {
    ending.variation = strong ? "strong" : "limited";
    ending.narrative = (strong ? base.narrativeStrong : base.narrativeWeak).slice();
    if (collective && collective.category === "compliance") {
      ending.personal.push("Earlier, you declined to sign the employees' request. Today you ask to join it. Employee 026 makes room for you anyway.");
    }
    ending.personal.push("Your evaluation is marked under review, and next cycle's credits are uncertain.");
    ending.personal.push("Not every colleague could afford to sign. Some supported the request quietly, and that mattered too.");
  }

  if (decision === "repair") {
    ending.variation = strong ? "strong" : "limited";
    ending.narrative = (strong ? base.narrativeStrong : base.narrativeWeak).slice();
    if (restricted) {
      if (restricted.choiceIndex === 0) {
        ending.personal.push("Your own signature on the denial of Subject 000's request is part of the record you are now asking the city to reconsider.");
      } else if (restricted.choiceIndex === 1) {
        ending.personal.push("The emergency assistance you authorized is cited in the proposal: care was possible even under the old rules. It was never enough on its own.");
      } else {
        ending.personal.push("The file you preserved is the first document entered into the review.");
      }
    }
    ending.difficulty = base.difficulty;
    ending.reforms = state.selectedReforms.map((id) => REFORMS.find((r) => r.id === id));
    ending.unchosen = REFORMS.filter((r) => state.selectedReforms.indexOf(r.id) === -1);
  }

  return ending;
}

function renderEnding() {
  state.phase = "ending";
  const ending = buildEnding();

  const article = $("ending");
  article.className = "ending ending--" + ending.id;
  $("ending-eyebrow").textContent = ending.eyebrow;
  $("ending-heading").textContent = ending.title;

  const narrative = $("ending-narrative");
  clear(narrative);
  ending.narrative.forEach((p) => narrative.appendChild(el("p", { text: p })));

  const extra = $("ending-extra");
  clear(extra);
  ending.personal.forEach((p) => extra.appendChild(el("p", { text: p })));

  if (ending.id === "resist") {
    const count = 2 + state.solidarity * 4;
    extra.appendChild(el("h3", { text: "Signatories on the request: " + count }));
    const sigs = el("ul", { className: "signatures", attrs: { "aria-label": "Some of the employee numbers on the request" } });
    ["017", "026", "031", "044", "052", "068", "071", "089", "093", "104", "112", "125"].slice(0, Math.min(count, 12)).forEach((n) => {
      sigs.appendChild(el("li", { text: "Emp. " + n }));
    });
    extra.appendChild(sigs);
  }

  if (ending.id === "repair") {
    extra.appendChild(el("h3", { text: "Your proposed social contract" }));
    const list = el("ul");
    const baseline = el("li");
    baseline.appendChild(el("strong", { text: "End the foundational agreement. " }));
    baseline.appendChild(document.createTextNode("End the confinement of Subject 000 and guarantee appropriate care, dignity, and protection."));
    list.appendChild(baseline);
    ending.reforms.forEach((r) => {
      const li = el("li");
      li.appendChild(el("strong", { text: r.title + ". " }));
      li.appendChild(document.createTextNode(r.outcome));
      list.appendChild(li);
    });
    extra.appendChild(list);

    extra.appendChild(el("h3", { text: "What remains unresolved" }));
    extra.appendChild(el("p", { text: ending.difficulty }));
    const questions = el("ul");
    ending.reforms.forEach((r) => questions.appendChild(el("li", { text: r.question })));
    const unchosen = ending.unchosen.map((r) => r.title.toLowerCase()).join(" and ");
    questions.appendChild(el("li", { text: "This draft does not yet address " + unchosen + ". Someone will have to write the next draft." }));
    extra.appendChild(questions);
  }

  $("ending-line").textContent = ending.line;
  $("ending-question").textContent = ending.question;
  $("ending-connections").textContent = ending.connections;

  renderDecisionHistory(ending);
  $("copy-status").textContent = "";
  showScreen("screen-ending");
}

function finalDecisionTitle() {
  const opt = FINAL_OPTIONS.find((o) => o.id === state.finalDecision);
  return opt ? opt.title : "None";
}

function renderDecisionHistory() {
  const stats = $("review-stats");
  clear(stats);
  const items = [
    ["Official happiness", STARTING_STATS.happiness + " → " + state.happiness],
    ["Personal credits", STARTING_STATS.credits + " → " + state.credits],
    ["Evidence preserved", String(state.evidence)],
    ["Solidarity developed", String(state.solidarity)],
    ["Final decision", finalDecisionTitle()]
  ];
  if (state.finalDecision === "repair") {
    items.push(["Selected reforms", state.selectedReforms.map((id) => REFORMS.find((r) => r.id === id).title).join(" · ")]);
  }
  items.forEach(([label, value], i) => {
    const wide = label === "Selected reforms";
    stats.appendChild(el("div", { className: "review-stat" + (wide ? " review-stat--wide" : "") }, [
      el("span", { className: "review-stat__label", text: label }),
      el("span", { className: "review-stat__value", text: value })
    ]));
  });

  const body = $("review-timeline");
  clear(body);
  state.choices.forEach((entry) => {
    body.appendChild(el("tr", {}, [
      el("td", { text: pad2(entry.caseNumber) }),
      el("td", { text: entry.shortTitle }),
      el("td", { text: entry.summary })
    ]));
  });
}

/* ---------- Copy summary ---------- */

function buildSummaryText() {
  const ending = buildEnding();
  const lines = [];
  lines.push("THOSE ARE THE TERMS — Department of Public Happiness");
  lines.push("Shift summary, Employee 017");
  lines.push("");
  lines.push("Ending: " + ending.title + (ending.variation ? " (" + (ending.variation === "strong" ? "broad support" : "limited support") + ")" : ""));
  lines.push("Final decision: " + finalDecisionTitle());
  if (state.finalDecision === "repair") {
    lines.push("Reforms: End the foundational agreement; " + state.selectedReforms.map((id) => REFORMS.find((r) => r.id === id).title).join("; "));
  }
  lines.push("");
  lines.push("Official happiness: " + STARTING_STATS.happiness + " -> " + state.happiness);
  lines.push("Personal credits: " + STARTING_STATS.credits + " -> " + state.credits);
  lines.push("Evidence preserved: " + state.evidence);
  lines.push("Solidarity developed: " + state.solidarity);
  lines.push("");
  state.choices.forEach((entry) => {
    lines.push(pad2(entry.caseNumber) + "  " + entry.shortTitle.padEnd(22, " ") + entry.summary);
  });
  lines.push("");
  lines.push('"' + ending.line + '"');
  lines.push("Reflection: " + ending.question);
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
  if (state.phase !== "ending") return;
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
  clear($("choices"));
  $("copy-status").textContent = "";
  clearDeltas();
  setBulletin(OPENING_BULLETIN);
  renderStatistics();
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

  $("btn-to-debrief").addEventListener("click", showDebrief);
  $("btn-copy-summary").addEventListener("click", copySummary);
  $("btn-restart-ending").addEventListener("click", resetGame);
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
  renderFinalOptions();
  renderDebrief();
  renderIdeas();
  bindEvents();
  setBulletin(OPENING_BULLETIN);
  renderStatistics();
  showScreen("screen-title");
}

document.addEventListener("DOMContentLoaded", init);
