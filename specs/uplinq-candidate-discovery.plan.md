# UpLinq Candidate Job Discovery and Application Tracking - AI Test Plan

## Application Overview

UpLinq is a recruitment platform. The candidate workspace lets a signed-in candidate search open UpLinq jobs and external listings with keyword, location, role, skill focus, experience, job type and source filters, save filters as preferences, see a requirement-level match percentage on each result, open job details, apply with a confirmed resume and track submitted applications on My Applications. The seed signs in the demo candidate, makes sure a confirmed default resume exists, creates an open Python internship and opens Job search.

## Test Scenarios

### 1. Job search and filters

**Seed:** `tests/16-ai-generated/seed.spec.ts`

#### 1.1. keyword search narrows results to the matching job

**File:** `tests/16-ai-generated/job-search/keyword-search.spec.ts`

**Steps:**
  1. Type the seeded job title into the "Keywords" box
    - expect: The status line shows "1 job found"
    - expect: The result list shows a card whose heading is the seeded job title
    - expect: The card shows "UpLinq" as its source and "Python (computer programming)" as a key skill

#### 1.2. job type filter with no matching jobs shows the empty state

**File:** `tests/16-ai-generated/job-search/job-type-empty.spec.ts`

**Steps:**
  1. Type the seeded job title into "Keywords"
    - expect: One job is found
  2. Choose "Mid level" in the "Job type" filter
    - expect: The text "No jobs found" is shown
    - expect: The seeded job card is no longer shown

#### 1.3. result card shows the candidate's match level

**File:** `tests/16-ai-generated/job-search/match-level.spec.ts`

**Steps:**
  1. Type the seeded job title into "Keywords"
    - expect: The card shows a percentage match and a match level such as "High match level"
  2. Click "View details" on the card
    - expect: The Job Details page opens with the job title as its main heading
    - expect: "Apply for this Job" link is visible

#### 1.4. saving filters as preferences enables Use my preferences

**File:** `tests/16-ai-generated/job-search/save-preferences.spec.ts`

**Steps:**
  1. Type "Remote" into "Location" and choose "Internship" in "Job type"
    - expect: Results update
  2. Click "Save as my preferences"
    - expect: A "Saved" date is shown under the switch
    - expect: The "Use my preferences" switch is enabled

### 2. Application tracking

**Seed:** `tests/16-ai-generated/seed.spec.ts`

#### 2.1. a new application appears as Submitted on My Applications

**File:** `tests/16-ai-generated/applications/tracked-after-apply.spec.ts`

**Steps:**
  1. Open the seeded job from search, click "Apply for this Job", keep "No cover letter" and click "Preview application"
    - expect: "Check your application" is shown
  2. Click "Submit application"
    - expect: "Application submitted" is shown
  3. Open "My Applications" from the sidebar
    - expect: The UpLinq tab count is at least 1
    - expect: A row with the seeded job title shows status "Submitted"

#### 2.2. status filter Withdrawn hides submitted applications

**File:** `tests/16-ai-generated/applications/status-filter.spec.ts`

**Steps:**
  1. Apply to the seeded job, then open My Applications and search for its title
    - expect: The row is shown
  2. Choose "Withdrawn" in the "Status" filter
    - expect: The seeded job row is not shown
    - expect: "Reset filters" becomes enabled
