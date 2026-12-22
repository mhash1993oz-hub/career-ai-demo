/**
 * WA mining pay and job figures for the mining report.
 *
 * Every figure was read from the page named beside it on the date below. The AI model never writes
 * or changes these numbers. To refresh them, open each link, update the figure and change CHECKED_ON.
 */
export const CHECKED_ON = "22 December 2026";

interface Source {
  publisher: string;
  title: string;
  used: string;
  url: string;
}

const source = (publisher: string, title: string, used: string, url: string): Source => ({ publisher, title, used, url });

export const SOURCES = {
  abs: source(
    "Australian Bureau of Statistics",
    "Average Weekly Earnings, May 2021 to May 2026",
    "Average weekly pay for full time adults, before tax and without overtime. The mining figure covers all of Australia.",
    "https://www.abs.gov.au/statistics/labour/earnings-and-working-conditions/average-weekly-earnings-australia/latest-release",
  ),
  mines: source(
    "WA Department of Mines, Petroleum and Exploration",
    "Economic indicators, 2025/26",
    "Positions on WA mine sites in 2025/26, and the yearly change for each mineral.",
    "https://www.wa.gov.au/organisation/department-of-mines-petroleum-and-exploration/economic-indicators",
  ),
  digest: source(
    "WA Department of Mines, Petroleum and Exploration",
    "Statistics Digest 2024/25",
    "Positions on WA mine sites in 2023/24 and 2024/25. One full time position is 2,000 hours a year. Office staff away from the site are not counted.",
    "https://www.wa.gov.au/system/files/2026-05/statistics_digest-2024-2025.pdf",
  ),
  digest2023: source(
    "WA Department of Energy, Mines, Industry Regulation and Safety",
    "Statistics Digest 2022/23",
    "Positions on WA mine sites in 2022/23. The chart starts here because this was the first full year under the current reporting rules.",
    "https://www.wa.gov.au/media/137381/download?inline=",
  ),
  indeedPlanner: source(
    "Indeed",
    "Maintenance planner salary in Perth, 22 November 2026",
    "Average, low and high yearly pay from 14 advertised salaries over the past three years. This is a small sample.",
    "https://au.indeed.com/career/maintenance-planner/salaries/Perth-WA",
  ),
  indeedAnalyst: source(
    "Indeed",
    "Data analyst salary in Perth, 28 October 2026",
    "Average, low and high yearly pay from 32 advertised salaries over the past three years.",
    "https://au.indeed.com/salaries/data-analyst-Salaries,-Perth-WA",
  ),
  indeedEngineer: source(
    "Indeed",
    "Data engineer salary in Perth, 31 August 2026",
    "Average, low and high yearly pay from 17 advertised salaries over the past three years. This is a small sample.",
    "https://au.indeed.com/career/data-engineer/salaries/Perth-WA",
  ),
  seekAnalyst: source(
    "SEEK",
    "Data analyst salary in Perth, 1 December 2026",
    "The range SEEK gives for average pay, from full time adverts that show a salary. Some include superannuation. SEEK has no such page for maintenance planners.",
    "https://au.seek.com/career-advice/role/data-analyst/salary/in-perth",
  ),
  seekEngineer: source(
    "SEEK",
    "Data engineer salary in Perth, 1 December 2026",
    "The range SEEK gives for average pay, from full time adverts that show a salary. Some include superannuation.",
    "https://au.seek.com/career-advice/role/data-engineer/salary/in-perth",
  ),
  payscale: source(
    "PayScale",
    "Maintenance planner salary in Perth, August 2026",
    "Middle half of base pay reported by workers. Only 9 people answered, so treat it as a rough guide.",
    "https://www.payscale.com/research/AU/Job=Maintenance_Planner/Salary/7f7af6f8/Perth",
  ),
  halfAnalyst: source(
    "Robert Half",
    "Data analyst salary in Perth, 2026",
    "Starting pay from lower to upper quarter, without superannuation or bonuses.",
    "https://roberthalf.com/au/en/job-details/data-analyst/perth",
  ),
  halfEngineer: source(
    "Robert Half",
    "Data engineer salary in Perth, 2026",
    "Starting pay from lower to upper quarter, without superannuation or bonuses.",
    "https://www.roberthalf.com/au/en/job-details/data-engineer/perth",
  ),
  aco: source(
    "a&co",
    "Recruitment Partners salary guide, Perth, 2026/27",
    "Permanent pay for data analysts (junior to mid level) and data engineers (junior to senior). No middle figure is given.",
    "https://irp.cdn-website.com/23579862/files/uploaded/a-co+Western+Australia+Salary+-+Market+Insights+Guide+FY2627.pdf",
  ),
  uwa: source(
    "University of Western Australia",
    "New research tackles repeat maintenance problems, November 2021",
    "How work orders were used to find problem pumps.",
    "https://uwa.edu.au/news/article/2021/november/new-research-tackles-repeat-maintenance-problems-in-processing-plants",
  ),
  mriwa: source(
    "Minerals Research Institute of WA",
    "Report 10644, August 2026",
    "A Power BI dashboard for haul truck data.",
    "https://www.mriwa.wa.gov.au/wp-content/uploads/2025/11/Final-Report_10644_MRIWA.pdf",
  ),
  karara: source(
    "iTnews",
    "Case study video, June 2024",
    "Haulage scores at a WA iron ore mine, as reported by the contractor.",
    "https://www.itnews.com.au/video/case-study-nrw-civil-mining-unlocks-data-609172",
  ),
  amr: source(
    "The Australian Mining Review",
    "The hidden cost of data fragmentation, December 2025",
    "Reporting time at one Australian miner, as reported by the WA supplier that did the work.",
    "https://australianminingreview.com.au/?p=55358",
  ),
  advert: source(
    "Resource Jobs",
    "Data analyst advert, Perth (now closed)",
    "The skills one resources employer asked for in a single job.",
    "https://www.resourcejobs.au/jobs/data-analyst-7b2e488ca21340c58febaa5018a39988",
  ),
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export const SKILL_IDS = ["planning", "reporting", "joining"] as const;
export type SkillId = (typeof SKILL_IDS)[number];

export interface PayRange {
  source: SourceId;
  low: number;
  /** The average for Indeed, the middle figure for the others. Missing when the source gives none. */
  middle?: number;
  high: number;
}

interface Skill {
  name: string;
  role: string;
  uses: { text: string; source: SourceId }[];
  /** The first range is from Indeed for every role, so those averages can be compared. */
  pay: [PayRange & { middle: number; adverts: number }, ...PayRange[]];
}

export const SKILLS: Record<SkillId, Skill> = {
  planning: {
    name: "Maintenance planning",
    role: "Maintenance planner",
    uses: [
      {
        text: "Work orders show which machines keep failing. Researchers used 88,545 of them from one mining company to find pumps whose repairs led to repairs elsewhere.",
        source: "uwa",
      },
    ],
    pay: [
      { source: "indeedPlanner", low: 83_677, middle: 115_250, high: 158_737, adverts: 14 },
      { source: "payscale", low: 92_000, middle: 102_000, high: 138_000 },
    ],
  },
  reporting: {
    name: "Performance reporting",
    role: "Data analyst",
    uses: [
      {
        text: "A Power BI dashboard for haul truck data replaced opening and processing files one at a time.",
        source: "mriwa",
      },
      {
        text: "A contractor at a WA iron ore mine says sharing truck data lifted its average haulage score from 73 to 96 per cent.",
        source: "karara",
      },
    ],
    pay: [
      { source: "indeedAnalyst", low: 76_052, middle: 97_991, high: 126_259, adverts: 32 },
      { source: "seekAnalyst", low: 80_000, high: 100_000 },
      { source: "halfAnalyst", low: 125_350, middle: 141_700, high: 158_050 },
      { source: "aco", low: 90_000, high: 130_000 },
    ],
  },
  joining: {
    name: "Joining data from separate systems",
    role: "Data engineer",
    uses: [
      {
        text: "One Australian miner moved off manual daily reports and cut the wait for figures from 24 hours to under five minutes, its supplier says.",
        source: "amr",
      },
    ],
    pay: [
      { source: "indeedEngineer", low: 109_357, middle: 130_824, high: 156_506, adverts: 17 },
      { source: "seekEngineer", low: 130_000, high: 150_000 },
      { source: "halfEngineer", low: 136_250, middle: 158_050, high: 174_400 },
      { source: "aco", low: 120_000, high: 190_000 },
    ],
  },
};

/** Average weekly pay for full time adults each May, in dollars. Source: abs. */
export const WEEKLY_PAY = [
  { year: 2021, mining: 2674.3, wa: 1879.7, australia: 1737.1 },
  { year: 2022, mining: 2701.5, wa: 1937.3, australia: 1769.8 },
  { year: 2023, mining: 2854.0, wa: 2039.3, australia: 1838.1 },
  { year: 2024, mining: 3015.3, wa: 2094.3, australia: 1923.4 },
  { year: 2025, mining: 3174.5, wa: 2154.7, australia: 2010.0 },
  { year: 2026, mining: 3224.2, wa: 2227.4, australia: 2083.7 },
];

/** Full time positions on WA mine sites. Each figure is the latest one we found for that year. */
export const MINE_JOBS: { year: string; jobs: number; source: SourceId }[] = [
  { year: "2022/23", jobs: 126_481, source: "digest2023" },
  { year: "2023/24", jobs: 135_978, source: "digest" },
  { year: "2024/25", jobs: 134_009, source: "digest" },
  { year: "2025/26", jobs: 141_531, source: "mines" },
];

/** Change in positions from 2024/25 to 2025/26, rounded the way the department published it. Source: mines. */
export const JOB_CHANGE = [
  { mineral: "Gold", jobs: 42_819, change: 6_700 },
  { mineral: "Iron ore", jobs: 67_678, change: 2_000 },
  { mineral: "Nickel", jobs: 3_434, change: -1_250 },
  { mineral: "Lithium", jobs: 8_077, change: -1_500 },
];

export const WHERE_TO_AIM: { title: string; text: string; source: SourceId }[] = [
  {
    title: "Start with gold and iron ore",
    text: "Gold added the most positions in the past year. Iron ore is still the largest employer on WA mine sites.",
    source: "mines",
  },
  {
    title: "Offer the mix, not one skill",
    text: "One Perth advert asked for SQL, Power BI reports and SAP maintenance data in the same job, and preferred people with a mining background.",
    source: "advert",
  },
  {
    title: "Compare offers on the same basis",
    text: "Ask about superannuation, roster and overtime before you compare. Published pay figures do not all count these the same way.",
    source: "halfEngineer",
  },
];
