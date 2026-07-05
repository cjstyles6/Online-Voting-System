from __future__ import annotations

from datetime import date
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import html


ROOT = Path(__file__).resolve().parent
OUT = ROOT / "Online_Voting_System_Project_Documentation.docx"


def esc(value: object) -> str:
    return html.escape(str(value), quote=True)


def attrs(values: dict[str, object]) -> str:
    return " ".join(f'w:{key}="{esc(value)}"' for key, value in values.items())


def text_run(text: str, *, bold: bool = False, italic: bool = False, color: str | None = None, size: int | None = None) -> str:
    props = []
    if bold:
        props.append("<w:b/>")
    if italic:
        props.append("<w:i/>")
    if color:
        props.append(f'<w:color w:val="{color}"/>')
    if size:
        props.append(f'<w:sz w:val="{size}"/>')
    rpr = f"<w:rPr>{''.join(props)}</w:rPr>" if props else ""
    pieces = str(text).split("\n")
    out = []
    for index, piece in enumerate(pieces):
        if index:
            out.append("<w:br/>")
        out.append(f'<w:t xml:space="preserve">{esc(piece)}</w:t>')
    return f"<w:r>{rpr}{''.join(out)}</w:r>"


def p(text: str = "", style: str | None = None, *, align: str | None = None, runs: list[str] | None = None) -> str:
    props = []
    if style:
        props.append(f'<w:pStyle w:val="{style}"/>')
    if align:
        props.append(f'<w:jc w:val="{align}"/>')
    ppr = f"<w:pPr>{''.join(props)}</w:pPr>" if props else ""
    body = "".join(runs) if runs is not None else text_run(text)
    return f"<w:p>{ppr}{body}</w:p>"


def bullet(text: str) -> str:
    return p(runs=[text_run("• ", bold=True, color="1F4E79"), text_run(text)])


def numbered(number: int, text: str) -> str:
    return p(runs=[text_run(f"{number}. ", bold=True, color="1F4E79"), text_run(text)])


def heading(text: str, level: int = 1) -> str:
    return p(text, f"Heading{level}")


def code_block(text: str) -> str:
    lines = text.strip("\n").split("\n")
    return "".join(p(line, "Code") for line in lines)


def note(title: str, text: str) -> str:
    return (
        '<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="0" w:type="auto"/>'
        '<w:tblBorders><w:top w:val="single" w:sz="8" w:color="B7D8FF"/>'
        '<w:left w:val="single" w:sz="8" w:color="B7D8FF"/><w:bottom w:val="single" w:sz="8" w:color="B7D8FF"/>'
        '<w:right w:val="single" w:sz="8" w:color="B7D8FF"/></w:tblBorders></w:tblPr>'
        "<w:tr><w:tc><w:tcPr><w:shd w:fill=\"EEF6FF\"/></w:tcPr>"
        f"{p(runs=[text_run(title + ': ', bold=True, color='0B1F4D'), text_run(text)])}"
        "</w:tc></w:tr></w:tbl>"
    )


def page_break() -> str:
    return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'


def table(headers: list[str], rows: list[list[object]]) -> str:
    def cell(content: object, header: bool = False) -> str:
        shade = '<w:shd w:fill="D9EAF7"/>' if header else ""
        bold = header
        paras = []
        for line in str(content).split("\n"):
            paras.append(p(runs=[text_run(line, bold=bold)]))
        return f"<w:tc><w:tcPr>{shade}<w:tcW w:w=\"2400\" w:type=\"dxa\"/></w:tcPr>{''.join(paras)}</w:tc>"

    xml = [
        '<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="0" w:type="auto"/>'
        '<w:tblBorders><w:top w:val="single" w:sz="4" w:color="B8C5D6"/>'
        '<w:left w:val="single" w:sz="4" w:color="B8C5D6"/><w:bottom w:val="single" w:sz="4" w:color="B8C5D6"/>'
        '<w:right w:val="single" w:sz="4" w:color="B8C5D6"/><w:insideH w:val="single" w:sz="4" w:color="B8C5D6"/>'
        '<w:insideV w:val="single" w:sz="4" w:color="B8C5D6"/></w:tblBorders></w:tblPr>'
    ]
    xml.append("<w:tr>" + "".join(cell(header, True) for header in headers) + "</w:tr>")
    for row in rows:
        xml.append("<w:tr>" + "".join(cell(item) for item in row) + "</w:tr>")
    xml.append("</w:tbl>")
    return "".join(xml)


TECH = [
    ["React", "JavaScript library for building screens.", "Chosen because it makes complex dashboards easier to split into reusable components.", "The visible user interface: login pages, dashboards, ballots, result views.", "Like arranging a school office using reusable desks, chairs, and notice boards."],
    ["Vite", "A modern frontend build tool.", "Fast development server and simple production build process.", "Runs the app during development and bundles it for deployment.", "Like a fast photocopier that prepares all pages for distribution."],
    ["JavaScript", "The programming language used by the frontend.", "Works naturally in browsers and with React.", "Controls forms, validation, button actions, API calls, and UI behavior.", "Like the instructions a staff member follows to process requests."],
    ["Supabase", "Backend-as-a-service built on PostgreSQL, Auth, Storage, and APIs.", "Provides authentication, database, security policies, storage, and realtime-ready APIs quickly.", "Stores users, elections, candidates, votes, results, settings, and audit logs.", "Like renting a secure, staffed records office instead of building one from scratch."],
    ["PostgreSQL", "A powerful relational database.", "Strong constraints, relationships, transactions, and row-level security.", "Keeps the official vote ledger and application data.", "Like locked filing cabinets with rules about who may open each drawer."],
    ["Supabase Auth", "Authentication service for signup, login, sessions, password reset, and email confirmation.", "Avoids writing password storage manually.", "Confirms identity before a user enters protected areas.", "Like checking an ID card at the entrance."],
    ["Row Level Security", "Database rules that decide which rows each user may read or change.", "Protects data even if someone calls the API directly.", "Prevents unauthorized access to votes, profiles, results, and admin tables.", "Like a clerk who only hands you records you are allowed to see."],
    ["React Router", "Client-side routing library.", "Provides separate pages for public, auth, student, candidate, and admin areas.", "Moves users to the correct page after login and protects role-specific routes.", "Like signs and doors in a building."],
    ["TanStack Query", "Library for fetching, caching, and refreshing server data.", "Keeps dashboards responsive and updates stale data after actions.", "Refreshes voting progress, elections, results, and user details.", "Like a receptionist who remembers recent answers and rechecks when needed."],
    ["React Hook Form", "Form management library.", "Handles form state efficiently.", "Powers login, registration, candidate application, settings, and admin forms.", "Like a form supervisor who checks every box before submission."],
    ["Zod", "Schema validation library.", "Gives clear rules for form inputs.", "Checks password strength, email format, required fields, and other data before submit.", "Like a checklist used before accepting an application."],
    ["Tailwind CSS", "Utility-first CSS framework.", "Speeds up consistent, responsive styling.", "Styles layouts, buttons, cards, badges, tables, and dashboards.", "Like a wardrobe of ready-made uniforms."],
    ["Lucide React", "Icon library.", "Gives consistent visual symbols.", "Used in admin navigation, status indicators, and feature UI.", "Like standardized signs in a campus building."],
    ["Recharts", "Charting library.", "Displays result and analytics charts in React.", "Shows vote distribution, turnout, rankings, and result panels.", "Like turning raw numbers into bar charts for a report."],
    ["Framer Motion and GSAP", "Animation libraries.", "Make transitions and landing/guide sections feel polished.", "Animate pages, sections, and interface motion.", "Like smooth stage lighting during a presentation."],
    ["Lenis", "Smooth scrolling library.", "Improves public page navigation.", "Controls polished scrolling on marketing/guide pages.", "Like a soft-close door instead of a slamming one."],
    ["Git / version control", "Tooling for tracking project history.", "Helps developers manage changes safely.", "Although this folder is not currently detected as a Git repository, the project is structured for version-controlled development.", "Like keeping dated copies of a project notebook."],
]


DB_TABLES = [
    ["profiles", "Application profile linked one-to-one with Supabase auth.users.", "id uuid PK/FK, email citext unique, first_name text, last_name text, phone text, avatar_path text, primary_role app_role, verification_status verification_status, is_active boolean, last_seen_at timestamptz, metadata jsonb, created_at timestamptz, updated_at timestamptz", "PK: id. FK: id references auth.users(id).", "Stores the human-readable account details used throughout the app."],
    ["user_roles", "Role assignment table.", "id uuid PK, user_id uuid FK, role app_role, is_active boolean, assigned_by uuid FK, assigned_at timestamptz, revoked_at timestamptz, created_at timestamptz", "PK: id. FK: user_id and assigned_by reference profiles. Unique: user_id + role.", "Controls whether a user is admin, student, candidate, or more than one role."],
    ["admin_profiles", "Extra admin-only details.", "user_id uuid PK/FK, title text, permissions jsonb, created_by uuid FK, created_at timestamptz, updated_at timestamptz", "PK/FK: user_id references profiles. FK: created_by references profiles.", "Stores admin job title and future permission settings."],
    ["student_verifications", "Student eligibility records.", "id uuid PK, user_id uuid unique FK, student_number text unique, faculty text, department text, level text, academic_session text, status verification_status, documents jsonb, verified_by uuid FK, verified_at timestamptz, rejection_reason text, created_at timestamptz, updated_at timestamptz", "PK: id. FK: user_id and verified_by reference profiles.", "Confirms that a student is allowed to vote or apply as candidate."],
    ["elections", "Election master record.", "id uuid PK, title text, slug text unique, description text, academic_session text, status election_status, nomination_starts_at timestamptz, nomination_ends_at timestamptz, campaign_starts_at timestamptz, campaign_ends_at timestamptz, voting_starts_at timestamptz, voting_ends_at timestamptz, results_published_at timestamptz, timezone text, rules jsonb, created_by uuid FK, updated_by uuid FK, created_at timestamptz, updated_at timestamptz", "PK: id. FK: created_by and updated_by reference profiles.", "Defines when an election happens and how it behaves."],
    ["election_timeline_events", "Detailed timeline events for each election.", "id uuid PK, election_id uuid FK, event_type election_event_type, title text, starts_at timestamptz, ends_at timestamptz, metadata jsonb, created_at timestamptz, updated_at timestamptz", "PK: id. FK: election_id references elections.", "Shows nomination, campaign, voting, results, and custom schedule entries."],
    ["positions", "Offices contested in an election.", "id uuid PK, election_id uuid FK, title text, slug text, description text, display_order integer, seats_count integer, max_candidates integer, is_active boolean, metadata jsonb, created_at timestamptz, updated_at timestamptz", "PK: id. FK: election_id references elections. Unique: election_id + slug and id + election_id.", "Represents posts such as President, Treasurer, or Secretary."],
    ["candidates", "Candidate applications and approved ballot entries.", "id uuid PK, election_id uuid FK, position_id uuid FK, user_id uuid FK, display_name text, slogan text, bio text, manifesto text, image_path text, campaign_links jsonb, status candidate_status, submitted_at timestamptz, approved_by uuid FK, approved_at timestamptz, rejection_reason text, metadata jsonb, created_at timestamptz, updated_at timestamptz", "PK: id. FKs: election_id, position_id/election_id, user_id, approved_by. Unique: election_id + user_id and id + election_id + position_id.", "Connects a verified student to a position in an election."],
    ["votes", "Immutable vote ledger.", "id uuid PK, election_id uuid FK, position_id uuid FK, candidate_id uuid FK, voter_id uuid FK, cast_at timestamptz, receipt_hash text unique, ip_hash text, user_agent_hash text, metadata jsonb", "PK: id. FKs: election_id, position_id/election_id, candidate_id/election_id/position_id, voter_id. Unique: voter_id + election_id + position_id.", "Stores one official record for each vote cast for a position."],
    ["result_snapshots", "Generated result summaries.", "id uuid PK, election_id uuid FK, generated_by uuid FK, generated_at timestamptz, is_published boolean, published_at timestamptz, total_votes integer, statistics jsonb, created_at timestamptz", "PK: id. FK: election_id references elections, generated_by references profiles.", "Freezes a tally so results can be reviewed and published."],
    ["result_candidate_totals", "Per-candidate vote totals for a snapshot.", "id uuid PK, snapshot_id uuid FK, election_id uuid FK, position_id uuid FK, candidate_id uuid FK, total_votes integer, rank integer, vote_percentage numeric(6,3), created_at timestamptz", "PK: id. FKs: snapshot_id, election_id, position/election, candidate/election/position. Unique: snapshot_id + candidate_id.", "Stores each candidate's count, rank, and percentage."],
    ["audit_logs", "Important activity history.", "id uuid PK, actor_id uuid FK, action audit_action, entity_type text, entity_id uuid, election_id uuid FK, before_data jsonb, after_data jsonb, metadata jsonb, ip_hash text, user_agent_hash text, created_at timestamptz", "PK: id. FKs: actor_id and election_id.", "Records who performed important actions and when."],
    ["system_settings", "Global system configuration.", "key text PK, value jsonb, is_public boolean, description text, updated_by uuid FK, created_at timestamptz, updated_at timestamptz", "PK: key. FK: updated_by references profiles.", "Stores app-wide settings such as branding or policy options."],
    ["election_settings", "Election-specific configuration.", "id uuid PK, election_id uuid FK, key text, value jsonb, description text, updated_by uuid FK, created_at timestamptz, updated_at timestamptz", "PK: id. FK: election_id references elections, updated_by references profiles. Unique: election_id + key.", "Overrides or extends settings for a single election."],
    ["analytics_events", "Low-risk activity stream for future analytics.", "id uuid PK, user_id uuid FK, election_id uuid FK, event_name text, entity_type text, entity_id uuid, properties jsonb, occurred_at timestamptz", "PK: id. FKs: user_id and election_id.", "Supports future dashboards without storing sensitive ballot secrets."],
]


MODULES = [
    ["Authentication Module", "Verify identity, create accounts, reset passwords, manage sessions.", "Email/matric number and password.", "Session, profile, roles, redirect path.", "Uses Supabase Auth, resolves matric number to email, fetches profile and roles."],
    ["User Management Module", "Admin view of students, candidates, admins, verification, and account status.", "Search/filter choices and profile IDs.", "User lists, stats, details, audit context.", "Combines profiles, roles, verifications, votes, candidates, and audit logs."],
    ["Election Management Module", "Create and manage election lifecycle.", "Title, schedule, rules, visibility, result policy.", "Election rows, timeline events, settings rows.", "Validates periods, slugifies titles, writes elections, timeline, and settings."],
    ["Position Management Module", "Create offices for each election.", "Election ID, title, order, seats, max candidates.", "Position list and detail data.", "Connects positions to elections and keeps display order."],
    ["Candidate Module", "Allow students to apply and admins to approve or reject.", "Candidate profile, manifesto, position, election.", "Approved/rejected/submitted candidate records.", "Validates status, reads verification, assigns candidate role after approval, logs decisions."],
    ["Voting Module", "Show ballot and safely submit votes.", "Election, position, candidate, authenticated voter.", "Vote row and receipt hash.", "Checks user, verification, active election, active position, approved candidate, existing vote, then inserts."],
    ["Results Module", "Compute, review, publish, and display results.", "Votes, approved candidates, positions, snapshot state.", "Totals, ranks, percentages, turnout charts.", "Counts votes by candidate, builds snapshots, publishes reviewed data."],
    ["Audit Log Module", "Record important actions.", "Actor, action, entity, before/after data.", "Chronological trace of system activity.", "Inserted by services and database triggers for accountability."],
    ["Settings Module", "Control system and election-level options.", "Keys and JSON values.", "Updated settings.", "Stores flexible configuration in JSON while keeping ownership metadata."],
    ["Notification Module", "Show users relevant updates.", "User and election activity.", "Notification panels/pages.", "Designed around hooks and service data; can be expanded with realtime subscriptions."],
]


CODE_SNIPPETS = [
    (
        "Login and Matric Number Resolution",
        "src/features/auth/authService.js",
        """async function resolveLoginEmail(supabase, identifier) {
  const normalizedIdentifier = identifier.trim();
  const isEmailLogin = normalizedIdentifier.includes('@');

  if (isEmailLogin) {
    return normalizedIdentifier;
  }

  const { data: resolvedEmail, error: resolveError } = await supabase.rpc('resolve_login_email_by_matric', {
    p_matric_number: normalizedIdentifier,
  });

  if (resolveError) {
    throw createAuthError('Matric number login is not fully configured yet.', 'MATRIC_RESOLUTION_FAILED');
  }

  if (!resolvedEmail) {
    throw createAuthError('No account was found for this matric number.', 'MATRIC_NOT_FOUND');
  }

  return resolvedEmail;
}""",
        [
            "The function accepts either an email address or a matric number.",
            "If the identifier contains '@', it treats it as an email and returns it directly.",
            "If it is a matric number, it asks PostgreSQL to find the email connected to that matric number.",
            "If the helper is missing or the matric number is unknown, it throws a friendly error.",
            "If removed, students would lose matric-number login and would need to remember their email address.",
        ],
    ),
    (
        "Registration",
        "src/features/auth/authService.js",
        """async register({ department, email, firstName, lastName, level, matricNumber, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedMatricNumber = matricNumber.trim();

  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      data: {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        matric_number: normalizedMatricNumber,
        department: department.trim(),
        level: level.trim(),
      },
      emailRedirectTo: getRedirectUrl('/login'),
    },
  });

  if (error) throw error;
  return data;
}""",
        [
            "The form data is cleaned before it is sent to Supabase.",
            "Supabase Auth creates the login account and stores password data securely outside the app code.",
            "Extra student details are sent as metadata so the database trigger can create profile and verification rows.",
            "If removed, students could not onboard themselves through the registration page.",
        ],
    ),
    (
        "Vote Submission",
        "src/services/supabase/voteService.js",
        """async submitVote({ candidateId, electionId, positionId }, { expectedUserId } = {}) {
  const user = await getAuthenticatedUser(supabase, expectedUserId);
  const verification = await getVerification(supabase, user.id);
  assertVerified(verification);

  const [electionResponse, positionResponse, candidateResponse, existingVoteResponse] = await Promise.all([
    supabase.from('elections').select('id,title,status,voting_starts_at,voting_ends_at').eq('id', electionId).maybeSingle(),
    supabase.from('positions').select('id,election_id,title,is_active').eq('id', positionId).eq('election_id', electionId).maybeSingle(),
    supabase.from('candidates').select('id,election_id,position_id,status,display_name').eq('id', candidateId).eq('election_id', electionId).eq('position_id', positionId).maybeSingle(),
    supabase.from('votes').select('id,receipt_hash').eq('voter_id', user.id).eq('election_id', electionId).eq('position_id', positionId).maybeSingle(),
  ]);

  if (existingVote) throw new Error('You have already voted for this position.');

  return supabase.from('votes').insert({
    candidate_id: candidateId,
    election_id: electionId,
    position_id: positionId,
    receipt_hash: await generateReceiptHash([user.id, electionId, positionId, candidateId]),
    voter_id: user.id,
  });
}""",
        [
            "The function confirms the current user before voting.",
            "It checks the student's verification status.",
            "It reads the election, position, candidate, and existing vote at the same time.",
            "It blocks duplicate voting before insert, while the database unique constraint remains the final guard.",
            "It generates a receipt hash and inserts a new row into votes.",
            "If removed, the voting button would not have a safe path to store a vote.",
        ],
    ),
    (
        "Duplicate Vote Rule",
        "supabase/schema.sql",
        """create table public.votes (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete restrict,
  position_id uuid not null,
  candidate_id uuid not null,
  voter_id uuid not null references public.profiles(id) on delete restrict,
  cast_at timestamptz not null default now(),
  receipt_hash text not null unique,
  unique (voter_id, election_id, position_id)
);""",
        [
            "The database itself enforces one vote per voter per position per election.",
            "Even if two browser requests arrive at the same time, PostgreSQL rejects the second insert.",
            "The receipt hash helps identify a vote record without exposing unnecessary personal details.",
            "If removed, duplicate voting would depend only on frontend checks, which is not strong enough.",
        ],
    ),
    (
        "Vote Eligibility Policy",
        "supabase/schema.sql",
        """create policy "votes_insert_verified_voter"
on public.votes
for insert
to authenticated
with check (
  voter_id = (select auth.uid())
  and (select private.can_cast_vote(election_id, position_id, candidate_id, voter_id))
);""",
        [
            "The row-level security policy says only signed-in users can insert votes.",
            "The vote must belong to the current authenticated user.",
            "The helper function checks verified status, active election window, active position, and approved candidate.",
            "If removed, unauthorized inserts could become possible if table permissions were too broad.",
        ],
    ),
    (
        "Result Counting Logic",
        "src/services/supabase/adminResultService.js",
        """function buildLiveTotals(votes, candidates) {
  const candidatesByPosition = groupBy(candidates, 'position_id');
  const voteCountByCandidate = votes.reduce((counts, vote) => {
    counts.set(vote.candidate_id, (counts.get(vote.candidate_id) || 0) + 1);
    return counts;
  }, new Map());

  return [...candidatesByPosition.entries()].flatMap(([positionId, positionCandidates]) => {
    const totalPositionVotes = positionCandidates.reduce(
      (sum, candidate) => sum + safeNumber(voteCountByCandidate.get(candidate.id)),
      0,
    );

    return positionCandidates
      .map((candidate) => ({
        candidate_id: candidate.id,
        total_votes: safeNumber(voteCountByCandidate.get(candidate.id)),
        vote_percentage: totalPositionVotes ? (safeNumber(voteCountByCandidate.get(candidate.id)) / totalPositionVotes) * 100 : 0,
      }))
      .sort((a, b) => b.total_votes - a.total_votes)
      .map((total, index) => ({ ...total, rank: index + 1 }));
  });
}""",
        [
            "Votes are grouped by candidate.",
            "Candidates are grouped by position so each office is counted separately.",
            "The function computes each candidate's total votes and percentage.",
            "Sorting by vote count gives rank one to the leading candidate.",
            "If removed, the admin results page could not produce live preview totals.",
        ],
    ),
]


DIAGRAMS = [
    ("Overall System Architecture", """[Student/Admin/Candidate Browser]
              |
              v
       [React + Vite App]
              |
              v
 [Supabase JavaScript Client]
       |        |        |
       v        v        v
 [Auth]   [PostgreSQL] [Storage]
              |
              v
       [RLS Policies + Triggers]
              |
              v
 [Votes, Results, Audit Logs]"""),
    ("Client-Server Architecture", """Client side: browser pages, forms, dashboards, charts
        |
        | HTTPS requests through Supabase client
        v
Server side: Supabase Auth, PostgreSQL tables, RLS policies
        |
        | Secure responses
        v
Client side: updated UI, toast messages, redirects, charts"""),
    ("Data Flow Diagram", """Register/Login -> Supabase Auth -> Profile + Role lookup -> Dashboard
Admin creates election -> elections + timeline + settings tables
Admin creates positions -> positions table
Student applies -> candidates table
Admin approves -> candidates status + user_roles + audit_logs
Voter casts vote -> votes table -> audit_logs trigger
Admin generates results -> result_snapshots + result_candidate_totals
Published results -> student results pages and charts"""),
    ("Component Diagram", """App
 |-- Public pages: Landing, Guide
 |-- Auth pages: Login, Register, Forgot Password, Admin Setup
 |-- Protected layout
     |-- Admin layout
     |   |-- Elections, Positions, Candidates, Users, Results, Audit Logs, Settings
     |-- Student layout
     |   |-- Dashboard, Elections, Candidates, Voting, Results, Profile, Settings
     |-- Candidate layout
         |-- Dashboard, Profile, Campaign, Analytics, Messages, Settings"""),
    ("ER Diagram", """auth.users 1--1 profiles 1--many user_roles
profiles 1--1 student_verifications
profiles 1--1 admin_profiles
profiles 1--many candidates
profiles 1--many votes
elections 1--many positions
elections 1--many candidates
positions 1--many candidates
candidates 1--many votes
elections 1--many result_snapshots 1--many result_candidate_totals
elections 1--many audit_logs"""),
    ("Voting Process Flowchart", """Start
 |
 v
Voter opens active election
 |
 v
System checks login and student verification
 |
 v
System loads positions and approved candidates
 |
 v
Voter selects candidate and clicks Vote
 |
 v
System checks active election, active position, approved candidate, no previous vote
 |
 v
Database RLS and unique constraint confirm final permission
 |
 v
Vote row is inserted, audit log is written, progress updates
 |
 v
End"""),
    ("Authentication Flow", """User enters matric number/email + password
 |
 v
If matric number: resolve email using database helper
 |
 v
Supabase Auth checks password and session
 |
 v
App fetches profile and active roles
 |
 v
Admin -> Admin dashboard
Candidate -> Candidate dashboard
Student -> Student dashboard"""),
]


QUESTIONS = [
    ("What is the project about?", "It is an Online Voting System for managing student elections digitally. It helps administrators create elections, approve candidates, allow verified students to vote, and publish results in an organized and auditable way."),
    ("What problem does the system solve?", "It reduces delays, manual counting errors, duplicate voting, poor record keeping, and the stress of conducting physical elections."),
    ("Who are the main users?", "The main users are administrators, students/voters, and candidates. Admins manage the election, voters participate, and candidates manage campaign profiles."),
    ("Why did you choose React?", "React makes it easier to build a modern dashboard by dividing the screen into reusable components such as forms, tables, cards, and charts."),
    ("Why did you choose Supabase?", "Supabase provides authentication, PostgreSQL, row-level security, storage, and APIs in one platform, which reduces backend setup time while keeping the system secure."),
    ("Why use PostgreSQL instead of a simple file?", "Voting data needs relationships, constraints, and secure access rules. PostgreSQL can enforce one vote per voter per position and protect data with row-level security."),
    ("How does a user log in?", "The user enters a matric number or email and a password. If a matric number is entered, the system resolves it to the registered email, then Supabase Auth verifies the password."),
    ("How is a student registered?", "The student fills in name, matric number, department, level, email, and password. Supabase creates the auth account, and database triggers create profile and verification records."),
    ("How do you prevent duplicate voting?", "The application checks for an existing vote before submission, and the database enforces unique(voter_id, election_id, position_id), so a second vote for the same position is rejected."),
    ("Can a user vote without logging in?", "No. The votes table allows inserts only for authenticated users, and the vote must belong to the current authenticated user."),
    ("Can an unverified student vote?", "No. The vote service checks verification status, and the database helper private.can_cast_vote also requires a verified student record."),
    ("Can a candidate vote?", "Yes, if they have an active student or candidate role and are verified. Candidate status does not remove their right as a student voter unless policy changes."),
    ("How are candidates added?", "A student applies as a candidate or an admin manages candidate records. The candidate is linked to one election and one position."),
    ("How are candidates approved?", "An admin reviews the candidate application and changes the status to approved. The system records approval data and audit history."),
    ("What happens if a candidate is rejected?", "The candidate status becomes rejected and a rejection reason can be stored. The rejected candidate does not appear as an approved ballot option."),
    ("What is an election status?", "It describes the election stage, such as draft, scheduled, active, paused, completed, archived, or cancelled."),
    ("What makes an election active?", "The election status must be active and the current time must fall between voting_starts_at and voting_ends_at."),
    ("What is a position?", "A position is an office being contested, such as President or Treasurer. Each election can have many positions."),
    ("How many candidates can contest a position?", "The positions table has max_candidates for optional limits, and candidates are linked to a specific position."),
    ("What is a vote receipt hash?", "It is a generated identifier stored with a vote. It helps identify a vote record without exposing sensitive details in plain text."),
    ("Are votes editable after casting?", "No. The schema has a trigger that rejects updates and deletes on votes, making the vote ledger immutable."),
    ("How are votes counted?", "The result logic groups votes by candidate and position, counts totals, calculates percentages, and assigns ranks."),
    ("How are winners determined?", "For each position, candidates are sorted by total votes. The candidate ranked first is treated as the winner for that position."),
    ("What is a result snapshot?", "A snapshot is a saved result calculation. It freezes totals so admins can review and publish a consistent result."),
    ("Why not show raw votes directly?", "Published snapshots are safer and clearer. Raw vote rows remain protected, while summarized results can be shared."),
    ("What is turnout?", "Turnout is the percentage of eligible voters who participated. The system calculates it from total votes and eligible voter statistics when available."),
    ("How does the admin create an election?", "The admin fills in title, dates, rules, visibility, and result settings. The service validates dates, creates an election row, timeline events, and settings rows."),
    ("Why validate election dates?", "The system must ensure periods happen in a logical order, such as nomination before campaign and campaign before voting."),
    ("What is Row Level Security?", "Row Level Security is a database feature that checks which rows each user can read or change. It is like a security guard inside the database."),
    ("Why use RLS if the frontend already checks roles?", "Frontend checks improve user experience, but database rules are the stronger protection because users cannot bypass them by calling APIs directly."),
    ("What is an audit log?", "An audit log records important actions, who performed them, the affected record, and the time. It supports accountability."),
    ("What actions are audited?", "Profile creation, role assignment, student verification, election changes, candidate decisions, vote casting, result generation, result publishing, and settings updates."),
    ("Can admins see votes?", "Admins can query vote data for management and counting according to RLS policies, but the app is designed to publish summarized results rather than exposing raw ballots to ordinary users."),
    ("Can students see other students' votes?", "No. The vote select policy allows a voter to see their own votes, while admin access is separate."),
    ("What is Supabase Auth responsible for?", "It handles signup, login, sessions, password reset, and email confirmation."),
    ("Does the app store plain passwords?", "No. Password handling is delegated to Supabase Auth. The application never stores plain passwords in its own tables."),
    ("How is password strength checked?", "The Zod schema requires at least eight characters, uppercase, lowercase, and a number."),
    ("What happens if the server crashes?", "If Supabase or hosting is temporarily unavailable, users cannot complete live actions. Existing data remains stored in the database and the app can continue when service returns."),
    ("What happens if the browser closes during voting?", "If the vote was already inserted, it remains stored. If the user closed before submission completed, they can log in again and continue."),
    ("Can someone vote twice by opening two tabs?", "The database unique constraint blocks duplicate vote inserts even if two requests happen very close together."),
    ("What is the role of React Router?", "It defines paths for admin, student, candidate, auth, and public pages, and redirects users to the right workspace."),
    ("What is the role of TanStack Query?", "It fetches and caches server data, then refreshes affected screens after changes such as vote submission."),
    ("What is the role of Zod?", "It validates form input before requests are sent, reducing invalid data and clearer error messages."),
    ("What is the role of Tailwind CSS?", "It provides styling classes for professional layouts, spacing, colors, buttons, tables, and responsive design."),
    ("What is the role of Recharts?", "It displays result and analytics charts from vote totals and turnout data."),
    ("What is the role of Lucide React?", "It provides consistent icons for navigation, statuses, and action buttons."),
    ("What does the dashboard show?", "Dashboards summarize the user's current tasks, such as active elections for students, candidate profile status, or admin election statistics."),
    ("What does the student do first?", "A student registers or logs in, verifies their account, checks available elections, views candidates, and votes when voting is open."),
    ("What does the admin do first?", "An admin sets up the platform, creates elections and positions, reviews candidates, monitors votes, and publishes results."),
    ("What does the candidate do?", "A candidate maintains campaign profile information, manifesto, slogans, links, and views candidate-related analytics or messages where available."),
    ("How does the system know where to redirect users?", "After login, the app fetches roles and sends admins to admin dashboard, candidates to candidate dashboard, and students to student dashboard."),
    ("What if a user has multiple roles?", "The role list can include multiple roles. The redirect function gives priority to admin, then candidate, then student."),
    ("Why are roles stored in a table?", "A table is more secure and auditable than relying on user-editable metadata. It also supports role revocation and history."),
    ("What is app metadata?", "It is server-controlled metadata in Supabase Auth. The project prefers durable roles in user_roles and may mirror role data for convenience."),
    ("What is user metadata?", "It is extra signup information such as first name or matric number. It should not be trusted alone for authorization."),
    ("How do you handle unauthorized access?", "Protected route guards block pages in the UI, while RLS policies block unauthorized database operations."),
    ("What is SQL injection?", "It is an attack where harmful SQL is inserted into input fields. Supabase client queries use structured API calls, reducing this risk."),
    ("How does the project reduce SQL injection risk?", "It uses Supabase query builder methods and RPC parameters instead of joining raw SQL strings from user input."),
    ("How do you prevent data manipulation?", "The database uses foreign keys, check constraints, unique constraints, RLS policies, and immutable vote triggers."),
    ("What is session hijacking?", "It is when someone steals a user's session token. The app relies on Supabase session handling and should be hosted over HTTPS to protect tokens in transit."),
    ("Why use audit logs for security?", "Audit logs make suspicious changes easier to trace because each important action has an actor, time, and affected entity."),
    ("Can results be changed after publishing?", "Admins may generate or update snapshots depending on policy, but audit logs should record result-related actions for traceability."),
    ("Why use result snapshots?", "They separate vote storage from published reporting. This allows review, recount support, and a stable published result."),
    ("What is a foreign key?", "A foreign key links one table to another, like a candidate record pointing to the election and position it belongs to."),
    ("What is a primary key?", "A primary key uniquely identifies a row, like an ID number for a database record."),
    ("What is a unique constraint?", "It prevents duplicate values or combinations, such as preventing the same voter from voting twice for one position."),
    ("What is JSONB used for?", "JSONB stores flexible settings, rules, metadata, documents, links, and statistics without adding a new column for every optional detail."),
    ("What are migrations?", "Migrations are database change files that define or update tables, policies, triggers, and functions in a repeatable way."),
    ("What is the purpose of supabase/schema.sql?", "It is the main database architecture source that defines tables, types, functions, triggers, indexes, grants, and RLS policies."),
    ("Why use indexes?", "Indexes help the database find rows faster, such as votes by election, candidates by status, or audit logs by date."),
    ("What are triggers?", "Triggers are database actions that run automatically, such as updating updated_at or writing an audit log after a vote is cast."),
    ("What is the purpose of private schema?", "It stores helper functions that should not be exposed as ordinary public tables or APIs."),
    ("How is a vote validated?", "The system validates login, student verification, active election, active position, approved candidate, no previous vote, RLS permission, and database uniqueness."),
    ("How are errors shown to users?", "The UI uses alerts and toast messages to show friendly success or failure feedback."),
    ("What happens after a successful vote?", "The vote is inserted, related queries are invalidated, the dashboard and voting flow refresh, and the user sees updated progress or success state."),
    ("Why invalidate queries after voting?", "Cached data may be outdated. Invalidating tells TanStack Query to fetch fresh progress and election details."),
    ("What is a candidate manifesto?", "It is the candidate's statement of plans and promises, shown to voters before they choose."),
    ("What is campaign period?", "It is the scheduled time when approved candidates may present or update campaign information."),
    ("What is nomination period?", "It is the scheduled time when students can apply or be considered as candidates."),
    ("Can candidates edit approved campaign details anytime?", "The schema includes policy support for approved candidates updating campaign details during the campaign window."),
    ("What are limitations of the system?", "It depends on internet access, correct Supabase configuration, strong admin processes, and hosting availability. It also needs extra production hardening for large real elections."),
    ("What improvements would you make?", "Add multi-factor authentication, stronger admin approval workflows, realtime result monitoring, backup scheduling, exportable reports, email/SMS notifications, and independent audit reviews."),
    ("How would you deploy it?", "Build the Vite app, host the static frontend on a platform such as Render, Netlify, Vercel, or Supabase hosting-compatible storage, and connect it to a configured Supabase project."),
    ("What environment variables are needed?", "The frontend needs a Supabase project URL and publishable anon key, usually copied from .env.example to .env."),
    ("What should never be placed in frontend code?", "The Supabase service role key or any admin secret should never be exposed in browser code."),
    ("How can the system scale?", "Supabase/PostgreSQL can handle many users with proper indexes, RLS performance practices, caching, and careful result generation."),
    ("What if two candidates tie?", "The current counting ranks by vote totals. A tie-handling rule should be added in election policy, such as runoff, admin review, or shared rank."),
    ("How do you ensure fairness?", "Fairness comes from verified voter eligibility, one vote per position, approved candidates, fixed voting windows, immutable vote records, and auditable admin actions."),
    ("What testing should be done?", "Test registration, login, role redirects, election creation, candidate approval, voting, duplicate vote blocking, result generation, RLS access, and mobile responsiveness."),
    ("What is the biggest security feature?", "The strongest feature is database-level protection: RLS policies, unique constraints, foreign keys, and immutable vote triggers protect data even beyond the UI."),
    ("How would you explain the project to a non-technical person?", "It is like moving a school election from paper forms to a secure online office where IDs are checked, ballots are locked, votes are counted automatically, and results are published after review."),
]


def add_project_overview(parts: list[str]) -> None:
    parts.append(heading("1. Project Overview", 1))
    parts.append(table(["Item", "Explanation"], [
        ["Project title", "Online Voting System"],
        ["Purpose", "To provide a secure, organized, and easy-to-use digital platform for managing student elections."],
        ["Problem solved", "Manual elections can be slow, stressful, hard to audit, and vulnerable to duplicate voting or counting mistakes."],
        ["Main objective", "Allow verified students to vote once per position, help admins manage elections, and publish clear results."],
        ["Scope", "Student registration, login, role-based dashboards, election setup, positions, candidate applications, voting, results, settings, audit logs, and guide pages."],
        ["Expected users", "Administrators, students/voters, and candidates."],
    ]))
    parts.append(note("Simple analogy", "Think of the system as a digital election office. The login page is the entrance, Supabase Auth is the ID checker, the database is the locked ballot box, and the results module is the counting room."))
    parts.append(p("Objectives"))
    for item in [
        "Replace paper-heavy election processes with a structured online workflow.",
        "Make voting accessible to verified students through a browser.",
        "Prevent duplicate voting per position.",
        "Give administrators tools for elections, candidates, users, results, settings, and audit review.",
        "Keep sensitive operations protected by authentication and database-level security.",
        "Produce results that are easy to understand through tables and charts.",
    ]:
        parts.append(bullet(item))


def add_workflow(parts: list[str]) -> None:
    parts.append(heading("2. How the System Works", 1))
    steps = [
        ["Administrator logs in", "The admin enters email and password. Supabase Auth verifies the credentials. The app fetches the admin profile and roles, then redirects to the admin dashboard."],
        ["Election is created", "The admin fills in election title, session, nomination/campaign/voting dates, rules, visibility, and result settings. The service validates that dates are logical, creates the election, creates timeline events, and saves settings."],
        ["Candidates are added", "A verified student applies for a position, or an admin reviews candidate records. Candidates start in draft/submitted/review status and only appear on ballots after approval."],
        ["Voters are registered", "Students register with email, matric number, department, level, and password. Supabase creates the authentication account and database triggers create profile and verification records."],
        ["Voter logs in", "The voter can use matric number or email. If matric number is used, the database resolves it to email, then Supabase checks the password."],
        ["Voter casts a vote", "The app confirms the voter is signed in and verified, checks active election dates, checks the selected candidate is approved, checks no existing vote for that position, generates a receipt hash, and inserts into votes."],
        ["Votes are counted", "The result service groups votes by candidate and position, counts totals, calculates percentages, and ranks candidates."],
        ["Results are displayed", "Admins can preview or publish snapshots. Students see published results with totals, winners, turnout, and charts."],
    ]
    parts.append(table(["Workflow stage", "What happens in simple English"], steps))
    parts.append(heading("End-to-End Story", 2))
    for index, item in enumerate([
        "An admin prepares an election and defines the offices being contested.",
        "Students register and become eligible after verification.",
        "Candidates apply for specific positions.",
        "Admins approve qualified candidates.",
        "When the voting window opens, verified voters see active elections.",
        "The voter chooses a candidate for a position and submits.",
        "The database accepts the vote only if all security rules pass.",
        "After voting, the voter's progress updates.",
        "Admins generate results from the immutable vote ledger.",
        "Published results become visible to students.",
    ], 1):
        parts.append(numbered(index, item))


def add_technology(parts: list[str]) -> None:
    parts.append(heading("3. Technology Stack", 1))
    parts.append(table(["Technology", "What it is", "Why chosen", "Role in this project", "Analogy"], TECH))


def add_architecture(parts: list[str]) -> None:
    parts.append(heading("4. System Architecture", 1))
    parts.append(p("The project is a client-server web application. The browser runs the React app. The app communicates with Supabase over secure API calls. Supabase Auth manages identity, PostgreSQL stores records, and Row Level Security enforces access rules."))
    for title, diagram in DIAGRAMS:
        parts.append(heading(title, 2))
        parts.append(code_block(diagram))
    parts.append(note("Diagram note", "These text diagrams are intentionally simple so a beginner can explain them during a project defense. They can also be redrawn as boxes and arrows on a whiteboard."))


def add_folder_structure(parts: list[str]) -> None:
    parts.append(heading("5. Folder Structure", 1))
    parts.append(code_block("""Online Voting System/
  public/                         Public files and reference image assets.
  docs/                           Database architecture notes.
  supabase/
    schema.sql                    Main database schema, policies, triggers, functions.
    migrations/                   Dated SQL changes for Supabase.
  src/
    app/                          App composition, router, providers, route guards.
    components/                   Reusable UI, dashboard, admin, candidate, result, voting components.
    config/                       Environment configuration.
    constants/                    Shared route names, role names, app constants, query keys.
    data/                         Landing and election guide display data.
    features/                     Feature-level entry points and auth service/schema files.
    hooks/                        React hooks for queries, mutations, auth, animation, realtime notifications.
    layouts/                      Page shells for auth, public, admin, student, and candidate areas.
    lib/                          Supabase client setup.
    pages/                        Actual pages for auth, admin, student, candidate, landing, guide.
    routes/                       Route protection helpers.
    services/supabase/            Data access services for elections, votes, results, users, candidates.
    styles/                       Global CSS and Tailwind styles.
    utils/                        Shared helper functions.
  package.json                    Dependencies and scripts.
  vite.config.js                  Vite configuration.
  .env.example                    Example environment variables."""))
    parts.append(table(["Folder/File", "Purpose"], [
        ["src/app/router", "Central route definitions for public, auth, protected, admin, student, and candidate pages."],
        ["src/providers/AuthProvider.jsx", "Loads session, profile, roles, and exposes auth state to the whole app."],
        ["src/features/auth", "Login/register service and validation schemas."],
        ["src/services/supabase", "Main data layer. Each service talks to Supabase tables and maps database rows into UI-friendly data."],
        ["src/hooks/queries", "Read data from services using TanStack Query."],
        ["src/hooks/mutations", "Perform changes such as voting, creating elections, approving candidates, and updating settings."],
        ["src/pages/admin", "Admin screens for dashboard, elections, positions, candidates, users, results, audit logs, and settings."],
        ["src/pages/student", "Student screens for dashboard, elections, candidate viewing/application, voting, results, notifications, profile, and settings."],
        ["src/pages/candidate", "Candidate workspace for profile, campaign, analytics, messages, and settings."],
        ["supabase/schema.sql", "Defines the database tables, relationships, indexes, helper functions, triggers, grants, and RLS policies."],
    ]))


def add_database(parts: list[str]) -> None:
    parts.append(heading("6. Database Design", 1))
    parts.append(p("The database uses PostgreSQL tables. Each table is like a spreadsheet with strict rules. Primary keys identify rows, foreign keys connect tables, and constraints prevent invalid records."))
    parts.append(table(["Table", "Purpose", "Fields and data types", "Keys/relationships", "Why it exists"], DB_TABLES))
    parts.append(heading("Relationship Summary", 2))
    for item in [
        "Every authenticated user has one profile.",
        "Profiles can have roles through user_roles.",
        "Students have verification records that prove eligibility.",
        "Elections own positions and timeline events.",
        "Candidates connect a user to one election and one position.",
        "Votes connect voter, election, position, and candidate.",
        "Result snapshots summarize the vote ledger.",
        "Audit logs record important activity.",
    ]:
        parts.append(bullet(item))


def add_source_code(parts: list[str]) -> None:
    parts.append(heading("7. Source Code Explanation", 1))
    parts.append(p("This section explains important code excerpts from the actual project. The explanations are intentionally plain and presentation-friendly."))
    for title, file_name, snippet, explanations in CODE_SNIPPETS:
        parts.append(heading(title, 2))
        parts.append(p(runs=[text_run("File: ", bold=True), text_run(file_name)]))
        parts.append(code_block(snippet))
        parts.append(table(["Plain-English explanation"], [[item] for item in explanations]))


def add_algorithms(parts: list[str]) -> None:
    parts.append(heading("8. Algorithms and Logic", 1))
    algorithms = [
        ("Login Validation", ["Receive identifier and password.", "If identifier is matric number, resolve email.", "Ask Supabase Auth to check email and password.", "Fetch profile and roles.", "Redirect user based on role."]),
        ("Voting Process", ["Confirm user session.", "Confirm student verification.", "Load election, position, candidate, and previous vote.", "Reject if election is not active.", "Reject if position is inactive.", "Reject if candidate is not approved.", "Reject if previous vote exists.", "Generate receipt hash.", "Insert vote row."]),
        ("Duplicate Vote Prevention", ["Application checks existing vote.", "Database unique constraint checks voter_id + election_id + position_id.", "If duplicate insert happens, PostgreSQL returns a unique-constraint error.", "The UI shows 'You have already voted for this position.'"]),
        ("Vote Counting", ["Read votes for election.", "Group votes by candidate.", "Group candidates by position.", "Count each candidate's votes.", "Calculate percentage within each position.", "Sort candidates by vote count.", "Assign rank starting from 1."]),
        ("Result Generation", ["Prepare live totals from votes.", "Create result snapshot.", "Create candidate total rows.", "Review result status.", "Publish snapshot when authorized."]),
    ]
    for title, steps in algorithms:
        parts.append(heading(title, 2))
        parts.append(code_block("\n".join(f"{index}. {step}" for index, step in enumerate(steps, 1))))
    parts.append(heading("Pseudocode: Cast Vote", 2))
    parts.append(code_block("""START
GET current user
IF no user THEN stop with login error
GET student verification
IF not verified THEN stop
GET election, position, candidate, existing vote
IF election not active THEN stop
IF position inactive THEN stop
IF candidate not approved THEN stop
IF existing vote found THEN stop
GENERATE receipt hash
INSERT vote into votes table
IF database says duplicate THEN show duplicate vote message
REFRESH dashboard and voting progress
END"""))


def add_security(parts: list[str]) -> None:
    parts.append(heading("9. Security", 1))
    parts.append(table(["Threat", "Protection in this project", "Beginner explanation"], [
        ["Duplicate voting", "Frontend check plus database unique(voter_id, election_id, position_id).", "The app checks first, and the database locks the final rule."],
        ["Unauthorized access", "Protected routes, role-based routes, Supabase Auth, and RLS policies.", "A user must have the right ID card and the right room permission."],
        ["SQL injection", "Supabase query builder and RPC parameters instead of raw SQL string concatenation.", "Inputs are passed as values, not stitched into commands."],
        ["Password theft", "Supabase Auth handles passwords; app does not store plain passwords.", "The app never keeps a readable password list."],
        ["Data manipulation", "Foreign keys, check constraints, RLS, audit logs, immutable vote triggers.", "Records must follow rules, and important changes are tracked."],
        ["Session hijacking", "Supabase session management; production should use HTTPS and secure hosting.", "Session tokens must travel through encrypted connections."],
        ["Unapproved candidates on ballot", "Candidate queries filter status = approved; RLS and validation also check candidate approval.", "Only reviewed candidates enter the ballot list."],
        ["Changing votes after casting", "votes_are_immutable trigger rejects update/delete.", "Once the ballot goes into the box, it cannot be edited."],
        ["Fake result publication", "Admin-only result snapshot policies and audit logs.", "Only authorized admins publish, and the action is recorded."],
    ]))
    parts.append(note("Important", "For real production elections, add deployment hardening such as HTTPS enforcement, backups, monitoring, stricter admin workflows, independent audits, and possibly multi-factor authentication."))


def add_roles_features_modules(parts: list[str]) -> None:
    parts.append(heading("10. User Roles", 1))
    parts.append(table(["Role", "Can do", "Cannot do"], [
        ["Administrator", "Manage elections, positions, candidates, users, results, audit logs, and settings.", "Should not bypass published election rules without audit trail."],
        ["Student/Voter", "Register, log in, view elections and candidates, vote during active window, view published results, manage profile/settings.", "Cannot manage elections, approve candidates, publish results, or view other voters' ballots."],
        ["Candidate", "Manage candidate profile/campaign pages and participate as voter if verified.", "Cannot approve themselves, edit election rules, or publish results."],
        ["Election Officer (future/optional)", "Could be added as a scoped admin role for limited election management.", "Would not need full system settings access unless granted."],
    ]))
    parts.append(heading("11. Features", 1))
    features = [
        ["Login", "Allows access using matric number/admin email and password."],
        ["Registration", "Creates student accounts with matric number, department, level, email, and password."],
        ["Dashboard", "Shows role-specific summaries and quick actions."],
        ["Election management", "Admins create, edit, and monitor elections."],
        ["Position management", "Admins define offices in each election."],
        ["Candidate management", "Students apply; admins approve/reject; approved candidates appear on ballots."],
        ["Voting", "Verified voters cast one vote per position during the voting window."],
        ["Results", "Admins preview/publish; students view published results and charts."],
        ["Reports/exports", "Export actions exist in result components and can be expanded for official reports."],
        ["User management", "Admins inspect roles, verification, participation, and account status."],
        ["Audit logs", "Important actions are recorded for accountability."],
        ["Notifications", "Notification pages/components exist and can be expanded with realtime updates."],
    ]
    parts.append(table(["Feature", "Explanation"], features))
    parts.append(heading("12. System Modules", 1))
    parts.append(table(["Module", "Purpose", "Inputs", "Outputs", "Internal processing"], MODULES))


def add_execution_lifecycle(parts: list[str]) -> None:
    parts.append(heading("13. Project Execution: What Buttons Do Internally", 1))
    parts.append(table(["Button/action", "Internal process"], [
        ["Login", "Validate form, resolve matric number if needed, call Supabase Auth, fetch profile/roles, update auth context, redirect."],
        ["Register", "Validate form with Zod, call Supabase signup, save user metadata, show success or error, redirect to login."],
        ["Vote", "Confirm current user, validate verification/election/position/candidate, check existing vote, generate receipt hash, insert vote, refresh queries."],
        ["Submit candidate application", "Validate candidate form, save candidate row, set status, attach election/position, refresh candidate views."],
        ["Approve candidate", "Admin updates candidate status, records approval fields, ensures candidate role, writes audit log."],
        ["Create election", "Validate periods, insert election, insert timeline rows, insert election settings, refresh admin election list."],
        ["Publish results", "Use generated snapshot, update publication state, record published timestamp, write audit log."],
        ["Logout", "Call Supabase signOut, remove session from auth context through auth state change, return user to public/auth flow."],
    ]))
    parts.append(heading("14. Project Lifecycle", 1))
    for index, item in enumerate([
        "Planning: identify users, election rules, required screens, and security needs.",
        "Database design: define tables, relationships, constraints, RLS policies, and triggers.",
        "Frontend architecture: set up React, Vite, routing, layouts, services, hooks, and reusable components.",
        "Feature development: build auth, dashboards, elections, positions, candidates, voting, results, users, settings, and audit logs.",
        "Testing: check forms, role access, duplicate voting, result calculations, and edge cases.",
        "Deployment: build the Vite app and host it with environment variables connected to Supabase.",
        "Maintenance: monitor logs, backup database, update dependencies, fix bugs, and add improvements.",
    ], 1):
        parts.append(numbered(index, item))


def add_qa(parts: list[str]) -> None:
    parts.append(heading("15. Possible Questions and Answers", 1))
    parts.append(p(f"This section contains {len(QUESTIONS)} project defense and viva questions with easy-to-understand answers."))
    for index, (question, answer) in enumerate(QUESTIONS, 1):
        parts.append(p(runs=[text_run(f"Q{index}. {question}", bold=True, color="0B1F4D")]))
        parts.append(p(runs=[text_run("Answer: ", bold=True), text_run(answer)]))


def add_close(parts: list[str]) -> None:
    parts.append(heading("16. Advantages", 1))
    for item in [
        "Faster election setup and counting.",
        "Reduced manual paperwork.",
        "Database-level duplicate vote prevention.",
        "Role-based access for admins, students, and candidates.",
        "Clear candidate, voting, and result workflows.",
        "Audit logs improve accountability.",
        "Results can be visualized with charts.",
        "Flexible settings and JSON-based metadata support future expansion.",
    ]:
        parts.append(bullet(item))
    parts.append(heading("17. Limitations", 1))
    for item in [
        "Requires internet access and a working browser.",
        "Depends on Supabase availability and correct environment configuration.",
        "Needs careful admin process for real-world election governance.",
        "Tie-breaking policy is not fully formalized in code.",
        "Production use should add stronger monitoring, backups, and independent audits.",
        "Notifications and exports can be expanded further.",
    ]:
        parts.append(bullet(item))
    parts.append(heading("18. Future Improvements", 1))
    for item in [
        "Add multi-factor authentication for admins.",
        "Add realtime admin monitoring during voting.",
        "Add downloadable PDF/CSV result reports.",
        "Add email/SMS notifications for election stages.",
        "Add formal tie-breaking and recount workflows.",
        "Add independent observer/auditor role.",
        "Add automated backup and restore documentation.",
        "Add end-to-end automated tests for critical election flows.",
        "Add anonymized turnout analytics without exposing voter choices.",
    ]:
        parts.append(bullet(item))
    parts.append(heading("19. Glossary", 1))
    glossary = [
        ["Authentication", "Confirming who a user is, usually with email/matric number and password."],
        ["Authorization", "Deciding what a confirmed user is allowed to do."],
        ["Database", "Organized storage for application records."],
        ["Table", "A database structure similar to a spreadsheet."],
        ["Row", "One record in a table."],
        ["Column/field", "One piece of information in a row."],
        ["Primary key", "A unique ID for a row."],
        ["Foreign key", "A link from one table to another."],
        ["Constraint", "A database rule that prevents invalid data."],
        ["RLS", "Row Level Security; database rules controlling row access."],
        ["API", "A way for software parts to talk to each other."],
        ["Frontend", "The part users see in the browser."],
        ["Backend", "The server/database part that stores and protects data."],
        ["Session", "A temporary proof that a user is logged in."],
        ["Hash", "A one-way-looking generated value used as an identifier or fingerprint."],
        ["Snapshot", "A saved copy of result totals at a point in time."],
        ["Migration", "A file that changes or creates database structure."],
        ["Audit log", "A record of important system actions."],
        ["Component", "A reusable piece of a React interface."],
        ["Hook", "A React function pattern used for shared behavior or data access."],
        ["Mutation", "An operation that changes data."],
        ["Query", "An operation that reads data."],
    ]
    parts.append(table(["Term", "Simple meaning"], glossary))
    parts.append(heading("20. Conclusion", 1))
    parts.append(p("The Online Voting System is a secure and organized digital platform for student elections. It guides admins from election creation to result publication, gives students a clear voting experience, and uses Supabase/PostgreSQL rules to protect important data. In simple terms, it replaces a physical election office with a digital one: users are identified at the door, ballots are checked before entry, votes are locked after casting, and results are counted from official records."))


def document_xml() -> str:
    parts: list[str] = []
    parts.append(p("Online Voting System", "Title", align="center"))
    parts.append(p("Professional Project Documentation and Defense Guide", "Subtitle", align="center"))
    parts.append(p(f"Generated on {date.today().isoformat()}", align="center"))
    parts.append(p("Prepared for presentation, viva, interview, and project defense.", align="center"))
    parts.append(page_break())
    parts.append(heading("Table of Contents", 1))
    parts.append('<w:p><w:fldSimple w:instr="TOC \\o &quot;1-3&quot; \\h \\z \\u"><w:r><w:t>Right-click this table of contents in Microsoft Word and choose Update Field.</w:t></w:r></w:fldSimple></w:p>')
    parts.append(page_break())
    parts.append(note("How to use this document", "Read it like a presentation script. First understand the story of the system, then memorize the workflow, database rules, duplicate-vote prevention, and result-counting explanation."))
    add_project_overview(parts)
    add_workflow(parts)
    add_technology(parts)
    add_architecture(parts)
    add_folder_structure(parts)
    add_database(parts)
    add_source_code(parts)
    add_algorithms(parts)
    add_security(parts)
    add_roles_features_modules(parts)
    add_execution_lifecycle(parts)
    add_qa(parts)
    add_close(parts)
    sect = '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>'
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas" '
        'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" '
        'xmlns:o="urn:schemas-microsoft-com:office:office" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" '
        'xmlns:v="urn:schemas-microsoft-com:vml" '
        'xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing" '
        'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
        'xmlns:w10="urn:schemas-microsoft-com:office:word" '
        'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
        'xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" '
        'xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup" '
        'xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk" '
        'xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml" '
        'xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" mc:Ignorable="w14 wp14">'
        f"<w:body>{''.join(parts)}{sect}</w:body></w:document>"
    )


def styles_xml() -> str:
    return '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr>
    <w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:sz w:val="22"/><w:color w:val="1F2937"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/><w:qFormat/>
    <w:pPr><w:spacing w:before="240" w:after="160"/></w:pPr>
    <w:rPr><w:rFonts w:ascii="Aptos Display" w:hAnsi="Aptos Display"/><w:b/><w:sz w:val="52"/><w:color w:val="0B1F4D"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Subtitle">
    <w:name w:val="Subtitle"/><w:qFormat/>
    <w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:sz w:val="28"/><w:color w:val="2563EB"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>
    <w:pPr><w:keepNext/><w:spacing w:before="360" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr>
    <w:rPr><w:rFonts w:ascii="Aptos Display" w:hAnsi="Aptos Display"/><w:b/><w:sz w:val="34"/><w:color w:val="0B1F4D"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>
    <w:pPr><w:keepNext/><w:spacing w:before="260" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr>
    <w:rPr><w:rFonts w:ascii="Aptos Display" w:hAnsi="Aptos Display"/><w:b/><w:sz w:val="28"/><w:color w:val="1D4ED8"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>
    <w:pPr><w:keepNext/><w:spacing w:before="200" w:after="100"/><w:outlineLvl w:val="2"/></w:pPr>
    <w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:b/><w:sz w:val="24"/><w:color w:val="334155"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Code">
    <w:name w:val="Code"/>
    <w:pPr><w:spacing w:before="0" w:after="0"/><w:ind w:left="240"/></w:pPr>
    <w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="18"/><w:color w:val="111827"/></w:rPr>
  </w:style>
  <w:style w:type="table" w:styleId="TableGrid">
    <w:name w:val="Table Grid"/>
    <w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr>
  </w:style>
</w:styles>'''


def content_types_xml() -> str:
    return '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>'''


def rels_xml() -> str:
    return '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>'''


def document_rels_xml() -> str:
    return '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
</Relationships>'''


def settings_xml() -> str:
    return '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:updateFields w:val="true"/>
</w:settings>'''


def core_xml() -> str:
    today = date.today().isoformat()
    return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>Online Voting System Project Documentation</dc:title>
  <dc:subject>Comprehensive beginner-friendly project defense guide</dc:subject>
  <dc:creator>Codex</dc:creator>
  <cp:lastModifiedBy>Codex</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">{today}T00:00:00Z</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">{today}T00:00:00Z</dcterms:modified>
</cp:coreProperties>'''


def app_xml() -> str:
    return '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Codex OpenXML Generator</Application>
</Properties>'''


def build() -> None:
    with ZipFile(OUT, "w", ZIP_DEFLATED) as docx:
        docx.writestr("[Content_Types].xml", content_types_xml())
        docx.writestr("_rels/.rels", rels_xml())
        docx.writestr("word/_rels/document.xml.rels", document_rels_xml())
        docx.writestr("word/document.xml", document_xml())
        docx.writestr("word/styles.xml", styles_xml())
        docx.writestr("word/settings.xml", settings_xml())
        docx.writestr("docProps/core.xml", core_xml())
        docx.writestr("docProps/app.xml", app_xml())


if __name__ == "__main__":
    build()
    print(OUT)
