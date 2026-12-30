# Demo page: Healthcare and life sciences, with AI

An industry page for healthcare, focused on AI that cuts admin work and speeds up patient service. The AI never makes clinical decisions.

- **URL:** `p99soft.com/healthcare-and-life-sciences` (the same address as the current Framer page, so existing Google rankings carry over)
- **Audience:** digital, operations and patient experience leaders at hospital groups, clinic chains and health-tech companies
- **Goal:** get a visitor to click "Talk to us"
- **Images:** three files come with this brief. Upload them to the Media Library first.
- **Before you start:** run `git pull` and restart the web app. The old redirect on this address has been removed.

---

## Page fields

| Field | Value |
|---|---|
| Title | `Healthcare and life sciences` |
| Slug | `healthcare-and-life-sciences` |

## SEO

| Field | Value |
|---|---|
| Meta title | `Healthcare AI and Software Engineering \| P99soft` |
| Meta description | `AI and software for hospitals, clinics and health-tech: patient access, intake, visit summaries and follow-up, built on HIPAA-certified processes.` |
| Share image | `healthcare-share-image.png` |
| Share image alt | `Less admin for care teams. Faster answers for patients. P99soft.` |
| No index | Off |
| Canonical override | Leave empty |

---

## Blocks (add in this order)

### 1. Hero

| Field | Value |
|---|---|
| Heading | `Less admin for care teams. Faster answers for patients.` |
| Subheading | `We build AI and software that take paperwork and repeat questions off your staff, so they spend more time with patients. Clinical decisions always stay with clinicians.` |
| Primary CTA, label | `Talk to us` |
| Primary CTA, href | `/contact` |
| Secondary CTA, label | `See our AI services` |
| Secondary CTA, href | `/services/generative-and-agentic-ai` |

### 2. Image

| Field | Value |
|---|---|
| Image | `healthcare-patient-journey.png` |
| Alt | `Diagram of a patient journey in four steps: book, check in, visit and follow up, with AI assisting staff at each step.` |
| Caption | `AI supports staff at every step of the patient journey. People approve what it drafts.` |

### 3. Rich text

Paste into **Body**:

```markdown
## Where care teams lose their time

Most of the pressure on care teams is not clinical. It is the work around care.

- **The same questions, all day.** Opening hours, preparation steps, appointment changes and billing queries fill phone lines and inboxes.
- **Forms filled in twice.** Patients share their details online, then staff type them again at the front desk.
- **Notes that take longer than the visit.** Clinicians write up visits after hours, from long and scattered records.
- **Follow-up that slips.** Reminders and instructions go out late, or not at all.

This is where AI helps most safely: it drafts, sorts and answers routine questions, and a person stays in charge of anything clinical.
```

### 4. Feature grid

| Field | Value |
|---|---|
| Heading | `What we build` |
| Intro | `Practical tools that fit into the systems your teams already use.` |

Items (Name / Body):

| Name | Body |
|---|---|
| `Patient access assistant` | `Answers routine questions and books, moves or cancels appointments on your website, app or messaging channel.` |
| `Smart intake` | `Pre-fills forms from what the patient already shared, and flags missing details before the visit.` |
| `Visit summary drafts` | `Turns long clinical notes into a short, structured draft that the clinician reviews and approves.` |
| `Follow-up and reminders` | `Sends reminders and plain-language instructions, and passes urgent replies to the care team.` |
| `Patient and provider portals` | `Web and mobile portals for appointments, results and messages, built with our product engineering team.` |
| `Data and analytics` | `One view of patient journeys across systems, for operations dashboards and planning.` |

### 5. Image

| Field | Value |
|---|---|
| Image | `healthcare-visit-summary.png` |
| Alt | `Illustration: a long clinical note becomes a short AI-drafted visit summary, marked as needing clinician review, with Approve and Edit buttons.` |
| Caption | `Illustration. The AI drafts the summary. The clinician reviews, edits and approves it.` |

### 6. Feature grid

| Field | Value |
|---|---|
| Heading | `How we keep it safe` |
| Intro | `Healthcare data needs more care than most. These rules apply to every project.` |

Items (Name / Body):

| Name | Body |
|---|---|
| `Clinicians decide` | `The AI drafts, sorts and answers routine questions. It does not diagnose or make clinical decisions.` |
| `Certified processes` | `P99soft is HIPAA, ISO 27001:2022 and SOC 2 certified, and works to CMMI Level 3 delivery processes.` |
| `Least data needed` | `Each tool sees only the data its task needs. Where required, data stays inside your own cloud.` |
| `Tested before launch` | `Every release is scored against real questions for accuracy, safety and tone before patients see it.` |

### 7. Stats

| Field | Value |
|---|---|
| Heading | `How we deliver` |

Items (Value / Label):

| Value | Label |
|---|---|
| `Under 8 weeks` | `from proof of concept to first production release, typically` |
| `99.9%` | `uptime targets on the stacks we manage` |
| `4` | `certifications: HIPAA, ISO 27001, SOC 2 and CMMI Level 3` |

### 8. FAQ

| Field | Value |
|---|---|
| Heading | `Questions we hear often` |

Items (Name = question / Body = answer):

| Question | Answer |
|---|---|
| `Does the AI give medical advice?` | `No. It answers routine, non-clinical questions and drafts documents. Anything clinical goes to a qualified person, and you decide which topics always do.` |
| `Can it work with our existing systems?` | `Yes. We connect to the scheduling, patient record and CRM systems you already use, and start with only the data the first use case needs.` |
| `How is patient data protected?` | `We follow HIPAA, ISO 27001:2022 and SOC 2 controls. Access is limited to what each task needs, and data can stay inside your own cloud.` |
| `Who checks the AI's work?` | `Your staff. Drafts such as visit summaries need clinician approval. Patient-facing answers are tested before launch and reviewed every week after.` |
| `Where should we start?` | `With one high-volume, low-risk task, such as appointment questions. It shows value quickly and builds trust before you add more.` |

### 9. Call to action

| Field | Value |
|---|---|
| Heading | `Start with one task your team repeats every day.` |
| Body | `Tell us which admin task takes the most time. We will show you how AI could take it on, safely.` |
| CTA, label | `Talk to us` |
| CTA, href | `/contact` |

---

## Then

1. Click **Save**, then **Publish**.
2. Open `localhost:3000/healthcare-and-life-sciences`.
3. Optional: add a link from the Industries page note so visitors can find this page.

## Before using this page publicly

- **No quote block.** There is no approved healthcare testimonial yet. Add a Quote block once a healthcare client agrees.
- **Integration claims.** The FAQ says we connect to scheduling, patient record and CRM systems. Confirm the healthcare team has done this before. If you have named standards such as HL7 or FHIR, add them.
- **Certifications.** The HIPAA, ISO 27001, SOC 2 and CMMI claims come from the current site. Make sure they are still valid on launch day.
- **Visit summary image.** It is labelled as an illustration. Keep the label unless it shows a real, approved product screen.