import type { Review } from "./review.ts";

/** Everything in this file is made up. No real person, employer or job is described. */
export const SAMPLE = {
  targetRole: "Reliability Data Analyst",
  cv: `ALEX EXAMPLE
Maintenance Planner, Perth WA

PROFILE
Maintenance planner with seven years in heavy equipment workshops. Known for tidy records and clear handovers.

EXPERIENCE
Maintenance Planner, Sample Mining Services, 2021 to 2026
Planned weekly work for a fleet of 42 haul trucks.
Built an Excel report that tracks planned against actual service hours.
Did the monthly parts report by hand from three different systems.
Trained four new planners in the work order system.

Workshop Coordinator, Example Equipment Hire, 2019 to 2021
Booked jobs for eight mechanics and kept service records up to date.

EDUCATION
Certificate IV in Engineering, Example TAFE, 2019

SKILLS
Excel, pivot tables, work order systems, basic Power BI`,
  jobAd: `Reliability Data Analyst (made up job ad)
We need someone to turn maintenance records into clear reports.
You will have:
Strong Excel skills
Power BI experience
SQL for pulling data from our maintenance system
Knowledge of heavy equipment maintenance
Good communication with workshop teams`,
};

/**
 * A prewritten answer in the same shape the AI returns.
 * The last strength and the last improved line contain claims that the CV does not support,
 * so the demo shows the checker catching them.
 */
export const DEMO_REVIEW: Review = {
  summary:
    "You already have two things this job asks for: real maintenance knowledge and Excel reporting. Your main gap is SQL, and your Power BI skill needs a real example behind it.",
  strengths: [
    {
      title: "You understand the maintenance data",
      why: "You have worked with the records this job reports on, so you will know when a number looks wrong. Say so early in your CV.",
      evidence: "Planned weekly work for a fleet of 42 haul trucks.",
    },
    {
      title: "You already compare plan with actual",
      why: "This is close to the daily work of the job. Move it to the top of your current role.",
      evidence: "Built an Excel report that tracks planned against actual service hours.",
    },
    {
      title: "You cut equipment downtime",
      why: "If this is true, add it to your CV with proof. It would be a strong result to lead with.",
      evidence: "Reduced unplanned downtime by 30 per cent across the fleet.",
    },
  ],
  requirements: [
    {
      requirement: "Strong Excel skills",
      status: "shown",
      evidence: "Built an Excel report that tracks planned against actual service hours.",
      suggestion: "Name the functions you used, such as pivot tables or Power Query.",
    },
    {
      requirement: "Power BI experience",
      status: "partly",
      evidence: "basic Power BI",
      suggestion: "Rebuild your Excel report in Power BI and add it to your CV as a project.",
    },
    {
      requirement: "SQL",
      status: "missing",
      evidence: "",
      suggestion: "SQL is the language used to pull data from databases. Take a short course and practise on public maintenance data before you add this skill.",
    },
    {
      requirement: "Heavy equipment maintenance knowledge",
      status: "shown",
      evidence: "Maintenance planner with seven years in heavy equipment workshops.",
      suggestion: "Mention the types of equipment and the maintenance system you used.",
    },
  ],
  nextSteps: [
    "Rebuild your planned against actual report in Power BI using made up data.",
    "Learn basic SQL: SELECT, JOIN and GROUP BY.",
    "Add one measured result to the Sample Mining Services role, if you have a figure you can prove.",
  ],
  premium: {
    earningSkills: [
      {
        skill: "planning",
        evidence: "Planned weekly work for a fleet of 42 haul trucks.",
        readiness: "ready",
        nextMove: "Name the maintenance system you used. If you have planned a shutdown, add it. Check whether the job asks for SAP (a common maintenance system), and say so if you know it.",
      },
      {
        skill: "reporting",
        evidence: "Built an Excel report that tracks planned against actual service hours.",
        readiness: "close",
        nextMove: "Rebuild this report in Power BI with made up data, so you can open it and explain it in an interview.",
      },
      {
        skill: "joining",
        evidence: "Did the monthly parts report by hand from three different systems.",
        readiness: "learn",
        nextMove: "Learn SQL (the language used to pull data from databases), then automate one report like this from start to finish.",
      },
    ],
    cvSummary:
      "Maintenance planner with seven years in heavy equipment workshops and a habit of keeping records that people can trust. Plans weekly work for a fleet of 42 haul trucks and built the Excel report that tracks planned against actual service hours. Now moving from planning the work to analysing the data behind it.",
    linkedinAbout:
      "I plan maintenance for heavy equipment, and I like the moment when messy records turn into a clear answer. In my current role I plan weekly work for 42 haul trucks and built an Excel report that compares planned with actual service hours. I have basic Power BI skills and SQL is next on my list, because I want to help workshops see problems earlier.",
    improvedBullets: [
      {
        original: "Did the monthly parts report by hand from three different systems.",
        improved: "Produced the monthly parts report by combining data from three different systems.",
      },
      {
        original: "Trained four new planners in the work order system.",
        improved: "Trained four new planners in the work order system, cutting data errors by 25 per cent.",
      },
    ],
    coverLetter: `Dear hiring team,

I am applying for the Reliability Data Analyst role. For the past five years I have planned maintenance for a fleet of 42 haul trucks, so I know where maintenance records come from and what they mean to a workshop.

I built an Excel report that tracks planned against actual service hours, and I combine data from three systems for a monthly parts report. I have basic Power BI skills and I am ready to build on them. I have not yet used SQL at work, and I would treat learning it as my first priority.

I would welcome the chance to talk about how I could help your team.

Alex Example`,
    employerTypes: [
      { type: "Mining contractors with their own fleets", why: "They hold the same planned and actual service data you already report on." },
      { type: "Equipment hire companies", why: "You have booked jobs and kept service records in this setting." },
      { type: "Maintenance software providers", why: "They need people who can explain workshop data to customers." },
    ],
    payTips: [
      "Take the pay ranges from your WA mining report, then check them against current adverts before the interview.",
      "Ask whether the offer includes superannuation, so you compare offers on the same basis.",
      "Lead with your planned against actual report, because it is the closest match to the job.",
    ],
    learningPlan: [
      { skill: "SQL", how: "Practise SELECT, JOIN and GROUP BY on a small maintenance table you make yourself." },
      { skill: "Power BI", how: "Rebuild the service hours report with a date table and one planned against actual measure." },
      { skill: "Reliability measures", how: "Learn mean time between failures, and calculate it by hand on ten sample records." },
    ],
  },
};
