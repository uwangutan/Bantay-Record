import type {
  ArchivedSource,
  Candidate,
  CommunitySubmission,
  ContextTagDefinition,
  DonorLedgerEntry,
  LocationBarangay,
} from '../types';

export const PILOT_PROVINCE = 'Cebu';

export const MOCK_LOCATIONS: LocationBarangay[] = [
  {
    id: 'loc-cebu-lahug',
    province: 'Cebu',
    city_municipality: 'Cebu City',
    congressional_district: 'Cebu City 1st District (North)',
    barangay: 'Lahug',
    psgc_code: '072217042',
  },
  {
    id: 'loc-cebu-guadalupe',
    province: 'Cebu',
    city_municipality: 'Cebu City',
    congressional_district: 'Cebu City 2nd District (South)',
    barangay: 'Guadalupe',
    psgc_code: '072217033',
  },
  {
    id: 'loc-cebu-talamban',
    province: 'Cebu',
    city_municipality: 'Cebu City',
    congressional_district: 'Cebu City 1st District (North)',
    barangay: 'Talamban',
    psgc_code: '072217076',
  },
  {
    id: 'loc-mandaue-centro',
    province: 'Cebu',
    city_municipality: 'Mandaue City',
    congressional_district: 'Mandaue City Lone District',
    barangay: 'Centro (Poblacion)',
    psgc_code: '072230008',
  },
  {
    id: 'loc-mandaue-subangdaku',
    province: 'Cebu',
    city_municipality: 'Mandaue City',
    congressional_district: 'Mandaue City Lone District',
    barangay: 'Subangdaku',
    psgc_code: '072230023',
  },
  {
    id: 'loc-talisay-lawaan1',
    province: 'Cebu',
    city_municipality: 'Talisay City',
    congressional_district: 'Cebu 1st District',
    barangay: 'Lawaan I',
    psgc_code: '072250011',
  },
  {
    id: 'loc-minglanilla-tunghaan',
    province: 'Cebu',
    city_municipality: 'Minglanilla',
    congressional_district: 'Cebu 1st District',
    barangay: 'Tunghaan',
    psgc_code: '072232016',
  },
  {
    id: 'loc-carcar-poblacion1',
    province: 'Cebu',
    city_municipality: 'Carcar City',
    congressional_district: 'Cebu 1st District',
    barangay: 'Poblacion I',
    psgc_code: '072214011',
  },
  {
    id: 'loc-consolacion-poblacion',
    province: 'Cebu',
    city_municipality: 'Consolacion',
    congressional_district: 'Cebu 6th District',
    barangay: 'Poblacion Occidental',
    psgc_code: '072219015',
  },
  {
    id: 'loc-liloan-yati',
    province: 'Cebu',
    city_municipality: 'Liloan',
    congressional_district: 'Cebu 5th District',
    barangay: 'Yati',
    psgc_code: '072227014',
  },
];

export const MOCK_SOURCES: ArchivedSource[] = [
  {
    id: 'src-ra11036-lawphil',
    title: 'Republic Act No. 11036 — Philippine Mental Health Act',
    publisher: 'LawPhil Project / Congress of the Philippines',
    document_type: 'Legislative Tracker',
    published_date: '2018-06-20',
    original_url: 'https://lawphil.net/statutes/repacts/ra2018/ra_11036_2018.html',
    archive_url:
      'https://web.archive.org/web/20261127092231/https://lawphil.net/statutes/repacts/ra2018/ra_11036_2018.html',
    snapshot_timestamp: '2026-11-27T09:22:31Z',
    is_primary_live: true,
  },
  {
    id: 'src-senate-hontiveros-pr',
    title: 'Senate Press Release — Hontiveros Lauds Signing of Mental Health Law (RA 11036)',
    publisher: 'Senate of the Philippines (Legacy Press Archive)',
    document_type: 'Legislative Tracker',
    published_date: '2018-06-21',
    original_url: 'https://www.senate.gov.ph/press_release/2018/0621_hontiveros1.asp',
    archive_url:
      'https://web.archive.org/web/20190908035849/http://www.senate.gov.ph:80/press_release/2018/0621_hontiveros1.asp',
    snapshot_timestamp: '2019-09-08T03:58:49Z',
    is_primary_live: false,
  },
  {
    id: 'src-philstar-dynasty-2025',
    title: 'Another bill vs political dynasties filed (Senate Bill No. 1548)',
    publisher: 'The Philippine Star',
    document_type: 'Legislative Tracker',
    published_date: '2025-11-23',
    original_url:
      'https://www.philstar.com/headlines/2025/11/23/2489261/another-bill-vs-political-dynasties-filed',
    archive_url:
      'https://web.archive.org/web/20251223011132/https://www.philstar.com/headlines/2025/11/23/2489261/another-bill-vs-political-dynasties-filed',
    snapshot_timestamp: '2025-12-23T01:11:32Z',
    is_primary_live: true,
  },
  {
    id: 'src-gma-heidi-2025',
    title: 'Eleksyon 2025 Senatorial Candidate Profile — Heidi Lloce Mendoza',
    publisher: 'GMA Integrated News',
    document_type: 'COMELEC Filing',
    published_date: '2025-05-12',
    original_url: 'https://www.gmanetwork.com/news/eleksyon/2025/candidates/heidi-mendoza/',
    archive_url:
      'https://web.archive.org/web/20260410230207/https://www.gmanetwork.com/news/eleksyon/2025/candidates/heidi-mendoza/',
    snapshot_timestamp: '2026-04-10T23:02:07Z',
    is_primary_live: true,
  },
  {
    id: 'src-wiki-heidi-registry',
    title: 'Public Career & Audit Credentials — Heidi Mendoza (COA & UN OIOS)',
    publisher: 'Wikipedia Public Reference Archive',
    document_type: 'Registry Record',
    published_date: '2026-09-28',
    original_url: 'https://en.wikipedia.org/wiki/Heidi_Mendoza',
    archive_url:
      'https://web.archive.org/web/20260928174017/https://en.wikipedia.org/wiki/Heidi_Mendoza',
    snapshot_timestamp: '2026-09-28T17:40:17Z',
    is_primary_live: true,
  },
  {
    id: 'src-philstar-gwen-projects',
    title: 'Cebu Provincial Roads & District Hospital Upgrade Program',
    publisher: 'The Freeman / Philstar',
    document_type: 'LGU Transparency Portal',
    published_date: '2022-05-17',
    original_url:
      'https://www.philstar.com/the-freeman/cebu-news/2022/05/17/2181649/gov-plans-more-roads-upgrade-hospitals',
    archive_url:
      'https://web.archive.org/web/20220518025359/https://www.philstar.com/the-freeman/cebu-news/2022/05/17/2181649/gov-plans-more-roads-upgrade-hospitals',
    snapshot_timestamp: '2022-05-18T02:53:59Z',
    is_primary_live: true,
  },
  {
    id: 'src-coa-cebu-idle-2024',
    title: 'COA CY 2024 Audit Report Coverage — ₱50M Unused Cebu Provincial Facilities',
    publisher: 'The Freeman / Philstar (citing COA AAR)',
    document_type: 'COA Audit Report',
    published_date: '2025-12-03',
    original_url:
      'https://www.philstar.com/the-freeman/cebu-news/2025/12/03/2491587/coa-flags-p50m-unused-facilities',
    archive_url:
      'https://web.archive.org/web/20251204083739/https://www.philstar.com/the-freeman/cebu-news/2025/12/03/2491587/coa-flags-p50m-unused-facilities',
    snapshot_timestamp: '2025-12-04T08:37:39Z',
    is_primary_live: true,
  },
  {
    id: 'src-omb-gwen-admin-2025',
    title: 'Ombudsman Administrative Decision on Mananga River Desilting Permit',
    publisher: 'The Philippine Star (citing Office of the Ombudsman)',
    document_type: 'Court / Ombudsman Record',
    published_date: '2025-08-14',
    original_url:
      'https://www.philstar.com/nation/2025/08/14/2465471/six-months-pay-fined-ex-governor-gwen-garcia-misconduct',
    archive_url:
      'https://web.archive.org/web/20250815145745/https://www.philstar.com/nation/2025/08/14/2465471/six-months-pay-fined-ex-governor-gwen-garcia-misconduct',
    snapshot_timestamp: '2025-08-15T14:57:45Z',
    is_primary_live: true,
  },
  {
    id: 'src-omb-gwen-clear-2025',
    title: 'Office of the Ombudsman Resolution — Dismissal of Criminal Graft Charges (Mananga River)',
    publisher: 'SunStar Cebu (citing Office of the Ombudsman)',
    document_type: 'Court / Ombudsman Record',
    published_date: '2025-09-10',
    original_url:
      'https://www.sunstar.com.ph/cebu/ombudsman-clears-ex-guv-garcia-of-criminal-charges',
    archive_url:
      'https://web.archive.org/web/20260512222744/https://www.sunstar.com.ph/cebu/ombudsman-clears-ex-guv-garcia-of-criminal-charges',
    snapshot_timestamp: '2026-05-12T22:27:44Z',
    is_primary_live: true,
  },
  {
    id: 'src-pam-hospital-2025',
    title: 'Gov. Baricuatro Releases ₱80M Emergency Fund for 16 Cebu Provincial & District Hospitals',
    publisher: 'The Freeman / Philstar',
    document_type: 'LGU Transparency Portal',
    published_date: '2025-07-03',
    original_url:
      'https://www.philstar.com/the-freeman/cebu-news/2025/07/03/2455206/baricuatro-eyes-health-system-overhaul-pam-oks-p80-million-hospital-fund',
    archive_url:
      'https://web.archive.org/web/20250729151133/https://www.philstar.com/the-freeman/cebu-news/2025/07/03/2455206/baricuatro-eyes-health-system-overhaul-pam-oks-p80-million-hospital-fund',
    snapshot_timestamp: '2025-07-29T15:11:33Z',
    is_primary_live: true,
  },
  {
    id: 'src-pam-foi-2026',
    title: 'Cebu Province Executive Order No. 43 (S. 2026) — Mandatory LGU FOI Implementation',
    publisher: 'SunStar Cebu / Superbalita',
    document_type: 'LGU Transparency Portal',
    published_date: '2026-08-25',
    original_url:
      'https://www.sunstar.com.ph/superbalita-cebu/baricuatro-gimanduan-ang-mga-lokalidad-pagpatuman-sa-foi',
    archive_url:
      'https://web.archive.org/web/20260825100904/https://www.sunstar.com.ph/superbalita-cebu/baricuatro-gimanduan-ang-mga-lokalidad-pagpatuman-sa-foi',
    snapshot_timestamp: '2026-08-25T10:09:04Z',
    is_primary_live: true,
  },
  {
    id: 'src-pam-foundation-2025',
    title: 'Simply Share Foundation Inc. DSWD Licensing & Donation Clarification',
    publisher: 'SunStar Cebu',
    document_type: 'Registry Record',
    published_date: '2025-04-01',
    original_url: 'https://www.sunstar.com.ph/cebu/baricuatro-denies-scamming-allegations',
    archive_url:
      'https://web.archive.org/web/20250903203407/https://www.sunstar.com.ph/cebu/baricuatro-denies-scamming-allegations',
    snapshot_timestamp: '2025-09-03T20:34:07Z',
    is_primary_live: true,
  },
  {
    id: 'src-wiki-pam',
    title: '2025 Cebu Gubernatorial Election Proclamation & Bio — Pam Baricuatro',
    publisher: 'Wikipedia Public Reference Archive',
    document_type: 'COMELEC Filing',
    published_date: '2025-12-18',
    original_url: 'https://en.wikipedia.org/wiki/Pam_Baricuatro',
    archive_url:
      'https://web.archive.org/web/20251218135524/https://en.wikipedia.org/wiki/Pam_Baricuatro',
    snapshot_timestamp: '2025-12-18T13:55:24Z',
    is_primary_live: true,
  },
  {
    id: 'src-rhea-hb7034',
    title: 'Cebu Provincial Board Endorsement of Rep. Rhea Gullas House Bill No. 7034',
    publisher: 'SunStar Cebu',
    document_type: 'Legislative Tracker',
    published_date: '2026-03-23',
    original_url: 'https://www.sunstar.com.ph/cebu/pb-backs-2nd-schools-division-office',
    archive_url:
      'https://web.archive.org/web/20260416030940/https://www.sunstar.com.ph/cebu/pb-backs-2nd-schools-division-office',
    snapshot_timestamp: '2026-04-16T03:09:40Z',
    is_primary_live: true,
  },
  {
    id: 'src-talisay-projects',
    title: 'Talisay City Infrastructure, Dialysis Center & Scholarship Report Card',
    publisher: 'SunStar Cebu',
    document_type: 'LGU Transparency Portal',
    published_date: '2023-10-11',
    original_url:
      'https://www.sunstar.com.ph/cebu/local-news/talisays-report-card-infrastructure-scholarships-and-more',
    archive_url:
      'https://web.archive.org/web/20241011045824/https://www.sunstar.com.ph/cebu/local-news/talisays-report-card-infrastructure-scholarships-and-more',
    snapshot_timestamp: '2024-10-11T04:58:24Z',
    is_primary_live: true,
  },
  {
    id: 'src-delmar-bills',
    title: 'Cebu City North District 19th Congress Bills Status Report (Rep. Rachel del Mar)',
    publisher: 'SunStar Cebu',
    document_type: 'Legislative Tracker',
    published_date: '2024-02-20',
    original_url:
      'https://www.sunstar.com.ph/cebu/cebu-city-reps-bills-still-pending-nearly-2-years-after-polls',
    archive_url:
      'https://web.archive.org/web/20250725053149/https://www.sunstar.com.ph/cebu/cebu-city-reps-bills-still-pending-nearly-2-years-after-polls',
    snapshot_timestamp: '2025-07-25T05:31:49Z',
    is_primary_live: true,
  },
  {
    id: 'src-delmar-cnu',
    title: 'House Bill No. 11256 — Cebu Normal University Central Cebu City Campus Approval',
    publisher: 'The Freeman / Philstar',
    document_type: 'Legislative Tracker',
    published_date: '2025-01-30',
    original_url:
      'https://www.philstar.com/the-freeman/cebu-news/2025/01/30/2417940/3-more-cnu-campuses-soon',
    archive_url:
      'https://web.archive.org/web/20250129185302/https://www.philstar.com/the-freeman/cebu-news/2025/01/30/2417940/3-more-cnu-campuses-soon',
    snapshot_timestamp: '2025-01-29T18:53:02Z',
    is_primary_live: true,
  },
  {
    id: 'src-cebucity-skywalks',
    title: 'DPWH Ownership Transfer of Two Osmeña Boulevard Skywalks for Cebu BRT',
    publisher: 'SunStar Cebu',
    document_type: 'LGU Transparency Portal',
    published_date: '2023-11-10',
    original_url:
      'https://www.sunstar.com.ph/cebu/dpwh-transfers-ownership-of-2-skywalks-to-cebu-city',
    archive_url:
      'https://web.archive.org/web/20231111042707/https://www.sunstar.com.ph/cebu/dpwh-transfers-ownership-of-2-skywalks-to-cebu-city',
    snapshot_timestamp: '2023-11-11T04:27:07Z',
    is_primary_live: true,
  },
  {
    id: 'src-raymond-omb-dismiss',
    title: 'Office of the Ombudsman Visayas — Dismissal of Eighth Complaint on Mayoral Assumption',
    publisher: 'SunStar Cebu (citing Office of the Ombudsman)',
    document_type: 'Court / Ombudsman Record',
    published_date: '2025-02-15',
    original_url: 'https://www.sunstar.com.ph/cebu/8th-case-vs-garcia-tossed',
    archive_url:
      'https://web.archive.org/web/20251125175835/https://www.sunstar.com.ph/cebu/8th-case-vs-garcia-tossed',
    snapshot_timestamp: '2025-11-25T17:58:35Z',
    is_primary_live: true,
  },
  {
    id: 'src-raymond-omb-fine',
    title: 'Ombudsman Administrative Liability Finding Over 2024 Hotel Cockfight Derbies',
    publisher: 'SunStar Cebu (citing Office of the Ombudsman)',
    document_type: 'Court / Ombudsman Record',
    published_date: '2026-10-30',
    original_url:
      'https://www.sunstar.com.ph/cebu/seares-raymond-garcias-p126m-p135m-fine-imposed-by-ombudsman-raises-question',
    archive_url:
      'https://web.archive.org/web/20261030051220/https://www.sunstar.com.ph/cebu/seares-raymond-garcias-p126m-p135m-fine-imposed-by-ombudsman-raises-question',
    snapshot_timestamp: '2026-10-30T05:12:20Z',
    is_primary_live: true,
  },
  {
    id: 'src-raymond-coa-cif',
    title: 'COA Manila Confidential Fund Liquidation Filing (₱50M CY 2024–2025)',
    publisher: 'SunStar Cebu',
    document_type: 'COA Audit Report',
    published_date: '2026-11-12',
    original_url: 'https://www.sunstar.com.ph/cebu/garcia-coa-has-p50m-fund-documents',
    archive_url:
      'https://web.archive.org/web/20261115115357/https://www.sunstar.com.ph/cebu/garcia-coa-has-p50m-fund-documents',
    snapshot_timestamp: '2026-11-15T11:53:57Z',
    is_primary_live: true,
  },
  {
    id: 'src-archival-2035',
    title: 'Cebu City 2035 Sustainability Roadmap & Canal/Solar Infrastructure Report',
    publisher: 'SunStar Cebu',
    document_type: 'LGU Transparency Portal',
    published_date: '2026-07-07',
    original_url: 'https://www.sunstar.com.ph/cebu/archival-lays-out-his-cebu-city-2035-vision',
    archive_url:
      'https://web.archive.org/web/20260802224046/https://www.sunstar.com.ph/cebu/archival-lays-out-his-cebu-city-2035-vision',
    snapshot_timestamp: '2026-08-02T22:40:46Z',
    is_primary_live: true,
  },
  {
    id: 'src-wiki-archival',
    title: 'Public Registry & 2025 Cebu City Mayoral Election — Nestor Archival',
    publisher: 'Wikipedia Public Reference Archive',
    document_type: 'Registry Record',
    published_date: '2026-10-03',
    original_url: 'https://en.wikipedia.org/wiki/Nestor_Archival',
    archive_url:
      'https://web.archive.org/web/20261003160840/https://en.wikipedia.org/wiki/Nestor_Archival',
    snapshot_timestamp: '2026-10-03T16:08:40Z',
    is_primary_live: true,
  },
  {
    id: 'src-coa-talisay-2025',
    title: 'COA CY 2025 Audit Report Coverage — Talisay City ₱139.51M Over-Obligations',
    publisher: 'SunStar Cebu (citing COA AAR)',
    document_type: 'COA Audit Report',
    published_date: '2026-10-09',
    original_url: 'https://www.sunstar.com.ph/cebu/tighten-budget-controls',
    archive_url:
      'https://web.archive.org/web/20261009014548/https://www.sunstar.com.ph/cebu/tighten-budget-controls',
    snapshot_timestamp: '2026-10-09T01:45:48Z',
    is_primary_live: true,
  },
  {
    id: 'src-ra11210-lawphil',
    title: 'Republic Act No. 11210 — 105-Day Expanded Maternity Leave Law',
    publisher: 'LawPhil Project / Congress of the Philippines',
    document_type: 'Legislative Tracker',
    published_date: '2019-02-20',
    original_url: 'https://lawphil.net/statutes/repacts/ra2019/ra_11210_2019.html',
    archive_url:
      'https://web.archive.org/web/20210325164719/https://lawphil.net/statutes/repacts/ra2019/ra_11210_2019.html',
    snapshot_timestamp: '2021-03-25T16:47:19Z',
    is_primary_live: true,
  },
  {
    id: 'src-ra11313-lawphil',
    title: 'Republic Act No. 11313 — Safe Spaces Act (Bawal Bastos Law)',
    publisher: 'LawPhil Project / Congress of the Philippines',
    document_type: 'Legislative Tracker',
    published_date: '2019-04-17',
    original_url: 'https://lawphil.net/statutes/repacts/ra2019/ra_11313_2019.html',
    archive_url:
      'https://web.archive.org/web/20200411065103/https://lawphil.net/statutes/repacts/ra2019/ra_11313_2019.html',
    snapshot_timestamp: '2020-04-11T06:51:03Z',
    is_primary_live: true,
  },
  {
    id: 'src-ra11861-lawphil',
    title: 'Republic Act No. 11861 — Expanded Solo Parents Welfare Act',
    publisher: 'LawPhil Project / Congress of the Philippines',
    document_type: 'Legislative Tracker',
    published_date: '2022-06-04',
    original_url: 'https://lawphil.net/statutes/repacts/ra2022/ra_11861_2022.html',
    archive_url:
      'https://web.archive.org/web/20230123174607/https://lawphil.net/statutes/repacts/ra2022/ra_11861_2022.html',
    snapshot_timestamp: '2023-01-23T17:46:07Z',
    is_primary_live: true,
  },
  {
    id: 'src-gwen-trustfunds-2025',
    title: 'Cebu Memorandum 36-2025 — Trust Funds for Provincial Flagship Programs',
    publisher: 'SunStar Cebu',
    document_type: 'LGU Transparency Portal',
    published_date: '2025-06-17',
    original_url: 'https://www.sunstar.com.ph/cebu/gwen-creates-trust-funds-secures-flagship-programs',
    archive_url:
      'https://web.archive.org/web/20250617150912/https://www.sunstar.com.ph/cebu/gwen-creates-trust-funds-secures-flagship-programs',
    snapshot_timestamp: '2025-06-17T15:09:12Z',
    is_primary_live: true,
  },
  {
    id: 'src-rhea-hb1070-2022',
    title: '19th Congress Bills Filed by Rep. Rhea Mae Gullas (HB 1070–1073 & Road Conversions)',
    publisher: 'SunStar Cebu',
    document_type: 'Legislative Tracker',
    published_date: '2022-08-04',
    original_url:
      'https://www.sunstar.com.ph/cebu/local-news/rhea-mae-gullas-elected-assistant-majority-leader',
    archive_url:
      'https://web.archive.org/web/20251206211139/https://www.sunstar.com.ph/cebu/local-news/rhea-mae-gullas-elected-assistant-majority-leader',
    snapshot_timestamp: '2025-12-06T21:11:39Z',
    is_primary_live: true,
  },
  {
    id: 'src-cebu-dpwh-allocables-2025',
    title: 'PCIJ / The Freeman Report — 2023–2025 DPWH District Infrastructure Allocations in Cebu',
    publisher: 'The Freeman / Philstar (citing PCIJ Data)',
    document_type: 'LGU Transparency Portal',
    published_date: '2025-12-02',
    original_url:
      'https://www.philstar.com/the-freeman/cebu-news/2025/12/02/2491352/cebu-lawmakers-83-billion-discretion',
    archive_url:
      'https://web.archive.org/web/20251201172413/https://www.philstar.com/the-freeman/cebu-news/2025/12/02/2491352/cebu-lawmakers-83-billion-discretion',
    snapshot_timestamp: '2025-12-01T17:24:13Z',
    is_primary_live: true,
  },
  {
    id: 'src-delmar-mcda-2022',
    title: 'House Bill No. 00961 — Special Coordinating Body for Mega/Metro Cebu',
    publisher: 'SunStar Cebu',
    document_type: 'Legislative Tracker',
    published_date: '2022-08-24',
    original_url:
      'https://www.sunstar.com.ph/cebu/local-news/explainer-special-coordinating-body-for-megametro-cebu-in-separate-bills-of-cutie-del-mar-edu-rama',
    archive_url:
      'https://web.archive.org/web/20240305152458/https://www.sunstar.com.ph/cebu/local-news/explainer-special-coordinating-body-for-megametro-cebu-in-separate-bills-of-cutie-del-mar-edu-rama',
    snapshot_timestamp: '2024-03-05T15:24:58Z',
    is_primary_live: true,
  },
  {
    id: 'src-raymond-budget-2025',
    title: 'Mayor Raymond Garcia Submits ₱17.9B FY 2025 Cebu City Executive Budget',
    publisher: 'SunStar Cebu',
    document_type: 'LGU Transparency Portal',
    published_date: '2024-10-21',
    original_url: 'https://www.sunstar.com.ph/cebu/raymond-submits-25-budget-80-less-than-24',
    archive_url:
      'https://web.archive.org/web/20241021204235/https://www.sunstar.com.ph/cebu/raymond-submits-25-budget-80-less-than-24',
    snapshot_timestamp: '2024-10-21T20:42:35Z',
    is_primary_live: true,
  },
  {
    id: 'src-raymond-sb1-2025',
    title: 'Cebu City ₱635M First Supplemental Budget (SB1) — Road Asphalting & Livelihood',
    publisher: 'SunStar Cebu / Superbalita',
    document_type: 'LGU Transparency Portal',
    published_date: '2025-03-10',
    original_url:
      'https://www.sunstar.com.ph/superbalita-cebu/mayor-garcia-nagtuo-maaprobahan-ang-p635m-supplemental-budget-1',
    archive_url:
      'https://web.archive.org/web/20250310171753/https://www.sunstar.com.ph/superbalita-cebu/mayor-garcia-nagtuo-maaprobahan-ang-p635m-supplemental-budget-1',
    snapshot_timestamp: '2025-03-10T17:17:53Z',
    is_primary_live: true,
  },
  {
    id: 'src-raymond-heritage-2025',
    title: 'Cebu City Heritage Council (CCHC) Ordinance & Heritage District Guidelines',
    publisher: 'SunStar Cebu',
    document_type: 'LGU Transparency Portal',
    published_date: '2025-05-03',
    original_url: 'https://www.sunstar.com.ph/cebu/garcia-ready-to-act-on-cchc-guidelines',
    archive_url:
      'https://web.archive.org/web/20250503164937/https://www.sunstar.com.ph/cebu/garcia-ready-to-act-on-cchc-guidelines',
    snapshot_timestamp: '2025-05-03T16:49:37Z',
    is_primary_live: true,
  },
  {
    id: 'src-raymond-palaro-2024',
    title: '2024 Palarong Pambansa Hosting & ₱262M Budget Rationalization — Cebu City',
    publisher: 'SunStar Cebu / Superbalita',
    document_type: 'LGU Transparency Portal',
    published_date: '2024-06-03',
    original_url:
      'https://www.sunstar.com.ph/superbalita-cebu/palaro-budget-gikunhoran-sa-p262m-gikan-sa-p405m',
    archive_url:
      'https://web.archive.org/web/20240603173843/https://www.sunstar.com.ph/superbalita-cebu/palaro-budget-gikunhoran-sa-p262m-gikan-sa-p405m',
    snapshot_timestamp: '2024-06-03T17:38:43Z',
    is_primary_live: true,
  },
  {
    id: 'src-samsam-hb5147-tcc',
    title: 'House Bill No. 5147 (Amending RA 10594) — Talisay City State College Conversion',
    publisher: 'The Freeman / Philstar',
    document_type: 'Legislative Tracker',
    published_date: '2017-05-28',
    original_url:
      'https://www.philstar.com/the-freeman/cebu-news/2017/05/28/1704682/talisay-city-college-be-state-school',
    archive_url:
      'https://web.archive.org/web/20180917065756/https://www.philstar.com/the-freeman/cebu-news/2017/05/28/1704682/talisay-city-college-be-state-school',
    snapshot_timestamp: '2018-09-17T06:57:56Z',
    is_primary_live: true,
  },
  {
    id: 'src-dummy-comelec-2026',
    title: 'Dummy Record Sample Citation — 2026 Active Campaign Calendar Test',
    publisher: 'Commission on Elections (COMELEC) — Dummy Record',
    document_type: 'COMELEC Filing',
    published_date: '2026-11-16',
    original_url: 'https://comelec.gov.ph/',
    archive_url: 'https://web.archive.org/web/20261116000000/https://comelec.gov.ph/',
    snapshot_timestamp: '2026-11-16T00:00:00Z',
    is_primary_live: true,
  },
];

export const MOCK_CANDIDATES: Candidate[] = [
  {
    id: 'cand-nat-sen-1',
    slug: 'risa-hontiveros',
    ballot_number: 1,
    full_name: 'Sen. Risa Hontiveros',
    ballot_name: '1. HONTIVEROS, RISA (AKBAYAN)',
    party_or_coalition: "Akbayan Citizens' Action Party",
    office_sought: 'Senator',
    scope: 'national',
    candidate_type: 'incumbent',
    is_active_campaign_pinned: false,
    last_verified_at: '2026-11-27',
    verified_by_desk: 'Editorial Desk Manila',
    summary_metrics: {
      promises_total: 3,
      promises_completed: 2,
      projects_active: 0,
      projects_completed: 3,
      coa_flags_count: 0,
      bills_authored: 18,
    },
    dossier_items: [
      {
        id: 'item-hontiveros-1',
        candidate_id: 'cand-nat-sen-1',
        section_type: 'promise',
        title: 'Republic Act No. 11036 — Philippine Mental Health Act',
        factual_summary:
          'According to Republic Act No. 11036 statutory records, Sen. Hontiveros served as principal author and sponsor of the Mental Health Act signed into law on June 20, 2018, integrating psychiatric and psychosocial care into public health facilities.',
        status_badge: 'Completed',
        suggested_context_tag: null,
        context_note:
          'Signed into law on June 20, 2018 (promulgated in the Official Gazette and LawPhil Statutory Archive).',
        record_date: '2018-06-20',
        source_id: 'src-ra11036-lawphil',
        source_url: 'https://lawphil.net/statutes/repacts/ra2018/ra_11036_2018.html',
        archive_url:
          'https://web.archive.org/web/20261127092231/https://lawphil.net/statutes/repacts/ra2018/ra_11036_2018.html',
        editorial_status: 'published',
        verified_by: 'Editorial Desk Manila',
        verified_at: '2026-11-27',
      },
      {
        id: 'item-hontiveros-2',
        candidate_id: 'cand-nat-sen-1',
        section_type: 'promise',
        title: 'Senate Record on Mental Health Law Enactment (Legacy Senate Press Archive)',
        factual_summary:
          'According to the Senate of the Philippines June 21, 2018 legislative press release archived on the Wayback Machine, Sen. Hontiveros sponsored the Senate measure mandating barangay-level mental health services.',
        status_badge: 'Completed',
        suggested_context_tag: 'Cleared / Lifted',
        context_note:
          'The 2018 legacy Senate .asp press URL is unavailable on the live portal; BantayRecord serves the verified Wayback Machine snapshot.',
        record_date: '2018-06-21',
        source_id: 'src-senate-hontiveros-pr',
        source_url: 'https://www.senate.gov.ph/press_release/2018/0621_hontiveros1.asp',
        archive_url:
          'https://web.archive.org/web/20190908035849/http://www.senate.gov.ph:80/press_release/2018/0621_hontiveros1.asp',
        editorial_status: 'published',
        verified_by: 'Editorial Desk Manila',
        verified_at: '2026-11-27',
      },
      {
        id: 'item-hontiveros-3',
        candidate_id: 'cand-nat-sen-1',
        section_type: 'promise',
        title: 'Senate Bill No. 1548 — Anti-Political Dynasty Measure',
        factual_summary:
          'According to November 2025 Senate filings reported by Philstar, Sen. Hontiveros filed Senate Bill No. 1548 seeking to prohibit relatives within the fourth degree of consanguinity or affinity from holding simultaneous elective posts.',
        status_badge: 'In Progress',
        suggested_context_tag: 'Blocked in Committee',
        context_note:
          'Pending Senate committee deliberation alongside counterpart anti-political dynasty proposals.',
        record_date: '2025-11-23',
        source_id: 'src-philstar-dynasty-2025',
        source_url:
          'https://www.philstar.com/headlines/2025/11/23/2489261/another-bill-vs-political-dynasties-filed',
        archive_url:
          'https://web.archive.org/web/20251223011132/https://www.philstar.com/headlines/2025/11/23/2489261/another-bill-vs-political-dynasties-filed',
        editorial_status: 'published',
        verified_by: 'Editorial Desk Manila',
        verified_at: '2026-11-27',
      },
      {
        id: 'item-hontiveros-4',
        candidate_id: 'cand-nat-sen-1',
        section_type: 'project',
        title: 'Republic Act No. 11210 — 105-Day Expanded Maternity Leave Law',
        factual_summary:
          'According to Republic Act No. 11210 statutory records (consolidating Senate Bill No. 1305 and House Bill No. 4113), the enacted measure expands paid maternity leave to 105 days for female workers in government and the private sector, with an additional 15 days for solo mothers.',
        status_badge: 'Completed',
        suggested_context_tag: null,
        context_note:
          'Approved on February 20, 2019; implemented nationwide through SSS, CSC, and DOLE rules.',
        timeline: 'Enacted 2019 · Nationwide',
        record_date: '2019-02-20',
        source_id: 'src-ra11210-lawphil',
        source_url: 'https://lawphil.net/statutes/repacts/ra2019/ra_11210_2019.html',
        archive_url:
          'https://web.archive.org/web/20210325164719/https://lawphil.net/statutes/repacts/ra2019/ra_11210_2019.html',
        editorial_status: 'published',
        verified_by: 'Editorial Desk Manila',
        verified_at: '2026-11-27',
      },
      {
        id: 'item-hontiveros-5',
        candidate_id: 'cand-nat-sen-1',
        section_type: 'project',
        title: 'Republic Act No. 11313 — Safe Spaces Act (Bawal Bastos Law)',
        factual_summary:
          'According to Republic Act No. 11313 statutory records (consolidating Senate Bill No. 1558 and House Bill No. 8794), the enacted statute defines and penalizes gender-based sexual harassment in streets, public spaces, workplaces, schools, and online platforms.',
        status_badge: 'Completed',
        suggested_context_tag: null,
        context_note:
          'Approved on April 17, 2019; enforced through LGUs, PNP, and institutional committees on decorum.',
        timeline: 'Enacted 2019 · Nationwide',
        record_date: '2019-04-17',
        source_id: 'src-ra11313-lawphil',
        source_url: 'https://lawphil.net/statutes/repacts/ra2019/ra_11313_2019.html',
        archive_url:
          'https://web.archive.org/web/20200411065103/https://lawphil.net/statutes/repacts/ra2019/ra_11313_2019.html',
        editorial_status: 'published',
        verified_by: 'Editorial Desk Manila',
        verified_at: '2026-11-27',
      },
      {
        id: 'item-hontiveros-6',
        candidate_id: 'cand-nat-sen-1',
        section_type: 'project',
        title: 'Republic Act No. 11861 — Expanded Solo Parents Welfare Act',
        factual_summary:
          'According to Republic Act No. 11861 statutory records amending RA 8972, the enacted statute grants monthly cash subsidies to minimum-wage solo parents, parental leave, VAT discounts on basic infant supplies, and educational scholarship priority.',
        status_badge: 'Completed',
        suggested_context_tag: null,
        context_note:
          'Lapsed into law on June 4, 2022 under Article VI, Section 27(1) of the 1987 Constitution.',
        timeline: 'Enacted 2022 · Nationwide',
        record_date: '2022-06-04',
        source_id: 'src-ra11861-lawphil',
        source_url: 'https://lawphil.net/statutes/repacts/ra2022/ra_11861_2022.html',
        archive_url:
          'https://web.archive.org/web/20230123174607/https://lawphil.net/statutes/repacts/ra2022/ra_11861_2022.html',
        editorial_status: 'published',
        verified_by: 'Editorial Desk Manila',
        verified_at: '2026-11-27',
      },
    ],
  },
  {
    id: 'cand-nat-sen-2',
    slug: 'heidi-mendoza',
    ballot_number: 2,
    full_name: 'Heidi L. Mendoza',
    ballot_name: '2. MENDOZA, HEIDI (IND)',
    party_or_coalition: 'Independent',
    office_sought: 'Senator',
    scope: 'national',
    candidate_type: 'challenger',
    is_active_campaign_pinned: false,
    last_verified_at: '2026-09-28',
    verified_by_desk: 'Editorial Desk Manila',
    summary_metrics: {
      promises_total: 2,
      promises_completed: 0,
      projects_active: 0,
      projects_completed: 0,
      coa_flags_count: 0,
    },
    dossier_items: [
      {
        id: 'item-mendoza-1',
        candidate_id: 'cand-nat-sen-2',
        section_type: 'challenger_record',
        title: '2025 Senatorial Platform — Participatory Public Budget Audits & Governance Reform',
        factual_summary:
          'According to GMA News Eleksyon 2025 candidate filings, Heidi Mendoza ran as an independent senatorial contender campaigning on citizens participatory audits, budget transparency, and anti-corruption enforcement, finishing 21st nationwide with over 8.7 million votes.',
        status_badge: 'Candidate-Submitted',
        suggested_context_tag: null,
        context_note:
          'First-time electoral candidate in 2025; no prior legislative voting record exists.',
        record_date: '2025-05-12',
        source_id: 'src-gma-heidi-2025',
        source_url: 'https://www.gmanetwork.com/news/eleksyon/2025/candidates/heidi-mendoza/',
        archive_url:
          'https://web.archive.org/web/20260410230207/https://www.gmanetwork.com/news/eleksyon/2025/candidates/heidi-mendoza/',
        editorial_status: 'published',
        verified_by: 'Editorial Desk Manila',
        verified_at: '2026-09-28',
      },
    ],
    challenger_records: [
      {
        id: 'chal-mendoza-t1',
        tier: 1,
        category: 'PRC / IBP License',
        label: 'Certified Public Accountant (CPA) & Former COA Commissioner (2011–2015)',
        summary:
          'Public service records confirm Heidi Mendoza is a licensed Certified Public Accountant who served as Commissioner of the Commission on Audit (COA) from 2011 to 2015 and OIC Chairperson in early 2015.',
        verification_status: 'Public-Record Baseline',
        source_url: 'https://en.wikipedia.org/wiki/Heidi_Mendoza',
        archive_url:
          'https://web.archive.org/web/20260928174017/https://en.wikipedia.org/wiki/Heidi_Mendoza',
      },
      {
        id: 'chal-mendoza-t2',
        tier: 2,
        category: 'Candidate-Submitted Platform / Bio',
        label: 'Former Under-Secretary-General, UN Office of Internal Oversight Services (2015–2019)',
        summary:
          'Verified international public oversight appointment heading the United Nations Office of Internal Oversight Services (OIOS) from 2015 to 2019.',
        verification_status: 'Verified Affiliation',
        verified_affiliation_org: 'United Nations Office of Internal Oversight Services (OIOS)',
        source_url: 'https://en.wikipedia.org/wiki/Heidi_Mendoza',
        archive_url:
          'https://web.archive.org/web/20260928174017/https://en.wikipedia.org/wiki/Heidi_Mendoza',
      },
    ],
  },
  {
    id: 'cand-prov-gov-1',
    slug: 'gwendolyn-garcia',
    ballot_number: 1,
    full_name: 'Gov. Gwendolyn F. Garcia',
    ballot_name: '1. GARCIA, GWEN (1CEBU)',
    party_or_coalition: 'One Cebu Party',
    office_sought: 'Governor',
    scope: 'local',
    candidate_type: 'incumbent',
    province: 'Cebu',
    is_active_campaign_pinned: false,
    last_verified_at: '2025-12-04',
    verified_by_desk: 'Cebu Regional Desk',
    summary_metrics: {
      promises_total: 1,
      promises_completed: 1,
      projects_active: 0,
      projects_completed: 1,
      coa_flags_count: 1,
    },
    dossier_items: [
      {
        id: 'item-garcia-4',
        candidate_id: 'cand-prov-gov-1',
        section_type: 'promise',
        title: 'Memorandum No. 36-2025 — Trust Funds for Provincial Flagship Programs',
        factual_summary:
          'According to SunStar Cebu June 2025 Capitol reporting, outgoing Gov. Garcia issued Memorandum 36-2025 citing Section 309(b) of RA 7160 and COA Circular 92-382 to establish dedicated trust funds for continuing provincial programs including Suroy-Suroy Sugbo.',
        status_badge: 'Completed',
        suggested_context_tag: 'Multi-Year Rollout',
        context_note:
          'Directed to Provincial Treasurer Roy Salubre ahead of the June 30, 2025 gubernatorial turnover.',
        record_date: '2025-06-17',
        source_id: 'src-gwen-trustfunds-2025',
        source_url:
          'https://www.sunstar.com.ph/cebu/gwen-creates-trust-funds-secures-flagship-programs',
        archive_url:
          'https://web.archive.org/web/20250617150912/https://www.sunstar.com.ph/cebu/gwen-creates-trust-funds-secures-flagship-programs',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2025-12-04',
      },
      {
        id: 'item-garcia-1',
        candidate_id: 'cand-prov-gov-1',
        section_type: 'project',
        title: 'Cebu Provincial Roads Concreting & District Hospital Modernization',
        factual_summary:
          'According to Cebu Provincial Government policy announcements reported by The Freeman, Gov. Garcia prioritized concreting provincial and barangay roads alongside upgrading province-operated district hospitals in Carcar, Danao, Balamban, and Bogo.',
        status_badge: 'Completed',
        suggested_context_tag: 'Multi-Year Rollout',
        context_note:
          'Implemented across multi-year provincial capital outlays through June 2025.',
        timeline: '2022–2025',
        record_date: '2022-05-17',
        source_id: 'src-philstar-gwen-projects',
        source_url:
          'https://www.philstar.com/the-freeman/cebu-news/2022/05/17/2181649/gov-plans-more-roads-upgrade-hospitals',
        archive_url:
          'https://web.archive.org/web/20220518025359/https://www.philstar.com/the-freeman/cebu-news/2022/05/17/2181649/gov-plans-more-roads-upgrade-hospitals',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2025-12-04',
      },
      {
        id: 'item-garcia-2',
        candidate_id: 'cand-prov-gov-1',
        section_type: 'audit_controversy',
        title: 'COA CY 2024 Audit Observation on ₱50M+ Unused Provincial Facilities',
        factual_summary:
          'According to the COA 2024 Annual Audit Report cited by The Freeman, three completed Cebu Provincial projects totaling over ₱50M remained unutilized: the Cebu Provincial Skills Training Center in Naga City, Bahay Pag-asa for CICL in Inayagan, and Cebu Provincial Dormitory.',
        status_badge: 'COA Flagged',
        suggested_context_tag: 'COA Compliance Ongoing',
        context_note:
          'COA recommended operational turnover and utilization plans for the completed structures.',
        budget_php: '₱50,000,000',
        record_date: '2025-12-03',
        source_id: 'src-coa-cebu-idle-2024',
        source_url:
          'https://www.philstar.com/the-freeman/cebu-news/2025/12/03/2491587/coa-flags-p50m-unused-facilities',
        archive_url:
          'https://web.archive.org/web/20251204083739/https://www.philstar.com/the-freeman/cebu-news/2025/12/03/2491587/coa-flags-p50m-unused-facilities',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2025-12-04',
      },
      {
        id: 'item-garcia-3',
        candidate_id: 'cand-prov-gov-1',
        section_type: 'audit_controversy',
        title: 'Office of the Ombudsman Rulings on Mananga River Desilting Special Permit',
        factual_summary:
          'In a July 16, 2025 decision reported by Philstar, the Office of the Ombudsman found Garcia administratively liable for simple misconduct and conduct prejudicial to the best interest of the service, imposing a fine equivalent to six months basic salary; separately, the Ombudsman dismissed criminal graft charges.',
        status_badge: 'Cleared',
        suggested_context_tag: 'Cleared / Lifted',
        context_note:
          'Criminal complaint under RA 3019 Section 3(e) was dismissed for lack of probable cause on August 29, 2025 (approved September 10, 2025), while administrative penalty was converted to a salary fine.',
        record_date: '2025-09-10',
        source_id: 'src-omb-gwen-admin-2025',
        source_url:
          'https://www.philstar.com/nation/2025/08/14/2465471/six-months-pay-fined-ex-governor-gwen-garcia-misconduct',
        archive_url:
          'https://web.archive.org/web/20250815145745/https://www.philstar.com/nation/2025/08/14/2465471/six-months-pay-fined-ex-governor-gwen-garcia-misconduct',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2025-12-04',
        official_response: {
          id: 'resp-garcia-1',
          submitted_by: 'Office of the Ombudsman (Visayas)',
          role_or_counsel: '25-Page Resolution Approved Sept 10, 2025',
          submitted_at: '2025-09-12',
          summary:
            'Office of the Ombudsman dismissed criminal graft charges (RA 3019 Sec. 3(e)) against Gwendolyn Garcia and Shalom Construction Inc., finding no probable cause for criminal indictment over Mananga River desilting.',
          clearance_document_url:
            'https://www.sunstar.com.ph/cebu/ombudsman-clears-ex-guv-garcia-of-criminal-charges',
          archive_url:
            'https://web.archive.org/web/20260512222744/https://www.sunstar.com.ph/cebu/ombudsman-clears-ex-guv-garcia-of-criminal-charges',
          verified_within_48h: true,
        },
      },
    ],
  },
  {
    id: 'cand-prov-gov-2',
    slug: 'pamela-baricuatro',
    ballot_number: 2,
    full_name: 'Gov. Pamela S. Baricuatro',
    ballot_name: '2. BARICUATRO, PAM (PDP-LABAN)',
    party_or_coalition: 'PDP-Laban',
    office_sought: 'Governor',
    scope: 'local',
    candidate_type: 'challenger',
    province: 'Cebu',
    is_active_campaign_pinned: false,
    last_verified_at: '2026-08-25',
    verified_by_desk: 'Cebu Regional Desk',
    summary_metrics: {
      promises_total: 2,
      promises_completed: 2,
      projects_active: 0,
      projects_completed: 1,
      coa_flags_count: 0,
    },
    dossier_items: [
      {
        id: 'item-baricuatro-1',
        candidate_id: 'cand-prov-gov-2',
        section_type: 'challenger_record',
        title: '₱80M Emergency Provincial Hospital Release & Executive Order No. 43 (FOI)',
        factual_summary:
          'According to The Freeman and SunStar Cebu reports, upon assuming office as Governor after her May 2025 challenger victory, Baricuatro ordered ₱80M in emergency medicine and medical supply releases for 16 provincial and district hospitals and issued Executive Order No. 43 (S. 2026) mandating LGU FOI transparency.',
        status_badge: 'Completed',
        suggested_context_tag: null,
        context_note:
          'Assumed office on June 30, 2025 after defeating incumbent Governor Garcia; evaluated on 2025 challenger public registries and initial executive issuances.',
        budget_php: '₱80,000,000',
        record_date: '2025-07-03',
        source_id: 'src-pam-hospital-2025',
        source_url:
          'https://www.philstar.com/the-freeman/cebu-news/2025/07/03/2455206/baricuatro-eyes-health-system-overhaul-pam-oks-p80-million-hospital-fund',
        archive_url:
          'https://web.archive.org/web/20250729151133/https://www.philstar.com/the-freeman/cebu-news/2025/07/03/2455206/baricuatro-eyes-health-system-overhaul-pam-oks-p80-million-hospital-fund',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-08-25',
      },
      {
        id: 'item-baricuatro-2',
        candidate_id: 'cand-prov-gov-2',
        section_type: 'audit_controversy',
        title: '2025 Campaign Clarification on Simply Share Foundation Inc. DSWD Licensing',
        factual_summary:
          'According to SunStar Cebu April 2025 reporting, Baricuatro addressed campaign questions regarding Simply Share Foundation Inc. (founded 2015), stating the non-profit relied on personal funds and in-kind donations and obtained its DSWD License to Operate in January 2025.',
        status_badge: 'Cleared',
        suggested_context_tag: 'Cleared / Lifted',
        context_note:
          'Publicly clarified during the April 2025 campaign period; no adverse COA or court ruling filed.',
        record_date: '2025-04-01',
        source_id: 'src-pam-foundation-2025',
        source_url: 'https://www.sunstar.com.ph/cebu/baricuatro-denies-scamming-allegations',
        archive_url:
          'https://web.archive.org/web/20250903203407/https://www.sunstar.com.ph/cebu/baricuatro-denies-scamming-allegations',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-08-25',
      },
    ],
    challenger_records: [
      {
        id: 'chal-baricuatro-t1',
        tier: 1,
        category: 'COMELEC COC',
        label: 'COMELEC May 13, 2025 Gubernatorial Proclamation (1,107,924 Votes)',
        summary:
          'Official May 2025 provincial canvass proclaimed Pamela S. Baricuatro as 28th Governor of Cebu with 1,107,924 votes, assuming office June 30, 2025.',
        verification_status: 'Public-Record Baseline',
        source_url: 'https://en.wikipedia.org/wiki/Pam_Baricuatro',
        archive_url:
          'https://web.archive.org/web/20251218135524/https://en.wikipedia.org/wiki/Pam_Baricuatro',
      },
      {
        id: 'chal-baricuatro-t2',
        tier: 2,
        category: 'Candidate-Submitted Platform / Bio',
        label: 'Executive Order No. 43 (S. 2026) — Provincial LGU Freedom of Information',
        summary:
          'Mandates provincial offices and Cebu local government units to proactively publish financial, procurement, and project documents on public portals.',
        verification_status: 'Verified Affiliation',
        verified_affiliation_org: 'Province of Cebu / Simply Share Foundation Inc.',
        source_url:
          'https://www.sunstar.com.ph/superbalita-cebu/baricuatro-gimanduan-ang-mga-lokalidad-pagpatuman-sa-foi',
        archive_url:
          'https://web.archive.org/web/20260825100904/https://www.sunstar.com.ph/superbalita-cebu/baricuatro-gimanduan-ang-mga-lokalidad-pagpatuman-sa-foi',
      },
    ],
  },
  {
    id: 'cand-dist-cebu1-1',
    slug: 'rhea-gullas',
    ballot_number: 1,
    full_name: 'Rep. Rhea Mae A. Gullas',
    ballot_name: '1. GULLAS, RHEA (LAKAS)',
    party_or_coalition: 'Lakas-CMD / Nacionalista',
    office_sought: 'District Representative',
    scope: 'local',
    candidate_type: 'incumbent',
    province: 'Cebu',
    congressional_district: 'Cebu 1st District',
    is_active_campaign_pinned: false,
    last_verified_at: '2026-04-16',
    verified_by_desk: 'Cebu Regional Desk',
    summary_metrics: {
      promises_total: 2,
      promises_completed: 0,
      projects_active: 1,
      projects_completed: 1,
      coa_flags_count: 0,
      bills_authored: 12,
    },
    dossier_items: [
      {
        id: 'item-gullas-rhea-1',
        candidate_id: 'cand-dist-cebu1-1',
        section_type: 'promise',
        title: 'House Bill No. 7034 — Schools Division of Cebu Province II',
        factual_summary:
          'According to SunStar Cebu March 2026 legislative coverage, Rep. Rhea Mae Gullas authored House Bill No. 7034 proposing a second DepEd Schools Division Office in Cebu Province, receiving formal endorsement from the Cebu Provincial Board.',
        status_badge: 'In Progress',
        suggested_context_tag: 'Multi-Year Rollout',
        context_note:
          'Endorsed by Cebu Provincial Board Resolution on March 23, 2026; pending House & Senate committee enactment.',
        record_date: '2026-03-23',
        source_id: 'src-rhea-hb7034',
        source_url: 'https://www.sunstar.com.ph/cebu/pb-backs-2nd-schools-division-office',
        archive_url:
          'https://web.archive.org/web/20260416030940/https://www.sunstar.com.ph/cebu/pb-backs-2nd-schools-division-office',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-04-16',
      },
      {
        id: 'item-gullas-rhea-3',
        candidate_id: 'cand-dist-cebu1-1',
        section_type: 'promise',
        title: 'House Bills No. 1070–1073 & National Road Conversion Bills (19th Congress)',
        factual_summary:
          'According to SunStar Cebu House legislative records, Rep. Gullas filed nine initial 19th Congress measures including HB 1070 (creating Cebu 8th District from Naga, Carcar, San Fernando, and Sibonga), HB 1072 (San Fernando Science & Math High School), HB 1073 (Metro Cebu LRT), and five national road conversion bills.',
        status_badge: 'In Progress',
        suggested_context_tag: 'Blocked in Committee',
        context_note:
          'Pending committee action in the House of Representatives alongside counterpart local bills.',
        record_date: '2022-08-04',
        source_id: 'src-rhea-hb1070-2022',
        source_url:
          'https://www.sunstar.com.ph/cebu/local-news/rhea-mae-gullas-elected-assistant-majority-leader',
        archive_url:
          'https://web.archive.org/web/20251206211139/https://www.sunstar.com.ph/cebu/local-news/rhea-mae-gullas-elected-assistant-majority-leader',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-04-16',
      },
      {
        id: 'item-gullas-rhea-2',
        candidate_id: 'cand-dist-cebu1-1',
        section_type: 'project',
        title: 'Cebu 1st District Scholarship, Dialysis Center & Upland Road Upgrades',
        factual_summary:
          'According to SunStar Cebu local governance reports, Talisay City and 1st District joint programs delivered the Talisay Dialysis Center, DepEd-screened Cream of the Crop college scholarships, and mountain barangay road improvements.',
        status_badge: 'Completed',
        suggested_context_tag: null,
        context_note:
          'Implemented across Talisay City and neighboring Cebu 1st District municipalities.',
        timeline: '2022–2025',
        record_date: '2023-10-11',
        source_id: 'src-talisay-projects',
        source_url:
          'https://www.sunstar.com.ph/cebu/local-news/talisays-report-card-infrastructure-scholarships-and-more',
        archive_url:
          'https://web.archive.org/web/20241011045824/https://www.sunstar.com.ph/cebu/local-news/talisays-report-card-infrastructure-scholarships-and-more',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-04-16',
      },
      {
        id: 'item-gullas-rhea-4',
        candidate_id: 'cand-dist-cebu1-1',
        section_type: 'project',
        title: 'DPWH Cebu 1st District Infrastructure & Flood-Control Allocations (2023–2025)',
        factual_summary:
          'According to Philippine Center for Investigative Journalism (PCIJ) data published by The Freeman on December 2, 2025, Cebu 1st District received ₱8.33 billion in DPWH allocable district infrastructure funds (₱2.76 billion per year) plus ₱5.62 billion in non-allocable public works between 2023 and 2025.',
        status_badge: 'In Progress',
        suggested_context_tag: 'Multi-Year Rollout',
        context_note:
          'Covers roads, flood-control systems, and district civil works programmed through GAA NEP allocations.',
        budget_php: '₱8,330,000,000',
        timeline: '2023–2025',
        record_date: '2025-12-02',
        source_id: 'src-cebu-dpwh-allocables-2025',
        source_url:
          'https://www.philstar.com/the-freeman/cebu-news/2025/12/02/2491352/cebu-lawmakers-83-billion-discretion',
        archive_url:
          'https://web.archive.org/web/20251201172413/https://www.philstar.com/the-freeman/cebu-news/2025/12/02/2491352/cebu-lawmakers-83-billion-discretion',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-04-16',
      },
    ],
  },
  {
    id: 'cand-dist-cebucity1-1',
    slug: 'rachel-del-mar',
    ballot_number: 1,
    full_name: 'Rep. Rachel Marguerite "Cutie" del Mar',
    ballot_name: '1. DEL MAR, CUTIE (NPC)',
    party_or_coalition: "Nationalist People's Coalition (NPC)",
    office_sought: 'District Representative',
    scope: 'local',
    candidate_type: 'incumbent',
    province: 'Cebu',
    congressional_district: 'Cebu City 1st District (North)',
    is_active_campaign_pinned: false,
    last_verified_at: '2025-12-02',
    verified_by_desk: 'Cebu Regional Desk',
    summary_metrics: {
      promises_total: 3,
      promises_completed: 0,
      projects_active: 2,
      projects_completed: 0,
      coa_flags_count: 0,
      bills_authored: 12,
    },
    dossier_items: [
      {
        id: 'item-delmar-1',
        candidate_id: 'cand-dist-cebucity1-1',
        section_type: 'promise',
        title: 'House Bill No. 11256 — Cebu Normal University Central Cebu City Campus',
        factual_summary:
          'According to The Freeman January 2025 House committee reporting, Rep. Rachel Marguerite del Mar authored House Bill No. 11256 establishing a Cebu Normal University campus in Central Cebu City, approved by the House Committee on Higher and Technical Education.',
        status_badge: 'In Progress',
        suggested_context_tag: null,
        context_note:
          'Approved at House committee level in January 2025 alongside companion CNU campus bills.',
        record_date: '2025-01-30',
        source_id: 'src-delmar-cnu',
        source_url:
          'https://www.philstar.com/the-freeman/cebu-news/2025/01/30/2417940/3-more-cnu-campuses-soon',
        archive_url:
          'https://web.archive.org/web/20250129185302/https://www.philstar.com/the-freeman/cebu-news/2025/01/30/2417940/3-more-cnu-campuses-soon',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2025-07-25',
      },
      {
        id: 'item-delmar-2',
        candidate_id: 'cand-dist-cebucity1-1',
        section_type: 'promise',
        title: 'Cebu City North District Mass Transit & Road Conversion Bills (19th Congress)',
        factual_summary:
          'According to SunStar Cebu House legislative tracking, Rep. del Mar filed 12 district measures since June 2022 including North District mass transit (LRT/MRT/subway) proposals; as of February 2024 those district bills remained pending in House committees.',
        status_badge: 'Stalled',
        suggested_context_tag: 'Blocked in Committee',
        context_note:
          'Referred to the House Committee on Transportation and respective technical committees.',
        record_date: '2024-02-20',
        source_id: 'src-delmar-bills',
        source_url:
          'https://www.sunstar.com.ph/cebu/cebu-city-reps-bills-still-pending-nearly-2-years-after-polls',
        archive_url:
          'https://web.archive.org/web/20250725053149/https://www.sunstar.com.ph/cebu/cebu-city-reps-bills-still-pending-nearly-2-years-after-polls',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2025-07-25',
      },
      {
        id: 'item-delmar-4',
        candidate_id: 'cand-dist-cebucity1-1',
        section_type: 'promise',
        title: 'House Bill No. 00961 — Mega Cebu Development Authority (MCDA) Creation',
        factual_summary:
          'According to SunStar Cebu legislative reporting, Rep. del Mar filed House Bill No. 00961 on June 30, 2022 proposing a metro-wide administrative and infrastructure coordinating body covering Cebu, Mandaue, Lapu-Lapu, four component cities, and six municipalities.',
        status_badge: 'In Progress',
        suggested_context_tag: 'Blocked in Committee',
        context_note:
          'Consolidated for committee review alongside counterpart Metro Cebu development authority bills.',
        record_date: '2022-08-24',
        source_id: 'src-delmar-mcda-2022',
        source_url:
          'https://www.sunstar.com.ph/cebu/local-news/explainer-special-coordinating-body-for-megametro-cebu-in-separate-bills-of-cutie-del-mar-edu-rama',
        archive_url:
          'https://web.archive.org/web/20240305152458/https://www.sunstar.com.ph/cebu/local-news/explainer-special-coordinating-body-for-megametro-cebu-in-separate-bills-of-cutie-del-mar-edu-rama',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2025-12-02',
      },
      {
        id: 'item-delmar-3',
        candidate_id: 'cand-dist-cebucity1-1',
        section_type: 'project',
        title: 'Osmeña Boulevard Skywalks Ownership Transfer & Cebu BRT Corridor Clearance',
        factual_summary:
          'According to SunStar Cebu reporting on DPWH and City Engineering coordination, DPWH formally transferred ownership of two Osmeña Boulevard skywalks (near Fuente Osmeña and CNU) to Cebu City in November 2023 pending COA clearance for Cebu BRT alignment.',
        status_badge: 'In Progress',
        suggested_context_tag: 'Pending Agency Clearance',
        context_note:
          'Demolition/redesign schedule awaited Commission on Audit (COA) property disposal clearance.',
        record_date: '2023-11-10',
        source_id: 'src-cebucity-skywalks',
        source_url:
          'https://www.sunstar.com.ph/cebu/dpwh-transfers-ownership-of-2-skywalks-to-cebu-city',
        archive_url:
          'https://web.archive.org/web/20231111042707/https://www.sunstar.com.ph/cebu/dpwh-transfers-ownership-of-2-skywalks-to-cebu-city',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2025-07-25',
      },
      {
        id: 'item-delmar-5',
        candidate_id: 'cand-dist-cebucity1-1',
        section_type: 'project',
        title: 'DPWH Cebu City 1st District (North) Infrastructure & Flood-Control Allocations (2023–2025)',
        factual_summary:
          'According to Philippine Center for Investigative Journalism (PCIJ) data published by The Freeman on December 2, 2025, Cebu City 1st District under Rep. del Mar was programmed with ₱4.19 billion in DPWH allocable district infrastructure funds plus ₱684 million in non-allocable works from 2023 to 2025.',
        status_badge: 'In Progress',
        suggested_context_tag: 'Multi-Year Rollout',
        context_note:
          'Encompasses North District road rehabilitation, flood-mitigation drainage, and streetlighting projects.',
        budget_php: '₱4,190,000,000',
        timeline: '2023–2025',
        record_date: '2025-12-02',
        source_id: 'src-cebu-dpwh-allocables-2025',
        source_url:
          'https://www.philstar.com/the-freeman/cebu-news/2025/12/02/2491352/cebu-lawmakers-83-billion-discretion',
        archive_url:
          'https://web.archive.org/web/20251201172413/https://www.philstar.com/the-freeman/cebu-news/2025/12/02/2491352/cebu-lawmakers-83-billion-discretion',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2025-12-02',
      },
    ],
  },
  {
    id: 'cand-mayor-cebucity-1',
    slug: 'raymond-alvin-garcia',
    ballot_number: 1,
    full_name: 'Mayor Raymond Alvin N. Garcia',
    ballot_name: '1. GARCIA, RAYMOND ALVIN (KUSUG)',
    party_or_coalition: 'KUSUG / Panaghiusa',
    office_sought: 'City/Municipal Mayor',
    scope: 'local',
    candidate_type: 'incumbent',
    province: 'Cebu',
    city_municipality: 'Cebu City',
    is_active_campaign_pinned: false,
    last_verified_at: '2026-11-15',
    verified_by_desk: 'Cebu Regional Desk',
    summary_metrics: {
      promises_total: 2,
      promises_completed: 1,
      projects_active: 1,
      projects_completed: 1,
      coa_flags_count: 1,
    },
    dossier_items: [
      {
        id: 'item-raymond-4',
        candidate_id: 'cand-mayor-cebucity-1',
        section_type: 'promise',
        title: 'FY 2025 Realistic Annual Budget Proposal (₱17.9B) — Cebu City Hall',
        factual_summary:
          'According to SunStar Cebu October 2024 budget coverage, Mayor Garcia submitted a ₱17.9 billion FY 2025 executive budget (₱16.1 billion General Fund Proper and ₱1.9 billion Special Accounts, including ₱2.4 billion personnel services and ₱1.1 billion senior citizen financial aid), reducing projected spending by 80 percent compared with the prior ₱100 billion proposal.',
        status_badge: 'Completed',
        suggested_context_tag: 'Budget Realignment',
        context_note:
          'City Council passed an adjusted ₱14.6B–₱14.9B budget ordinance in December 2024 aligned with actual cash collections.',
        budget_php: '₱17,900,000,000',
        timeline: 'FY 2025',
        record_date: '2024-10-21',
        source_id: 'src-raymond-budget-2025',
        source_url: 'https://www.sunstar.com.ph/cebu/raymond-submits-25-budget-80-less-than-24',
        archive_url:
          'https://web.archive.org/web/20241021204235/https://www.sunstar.com.ph/cebu/raymond-submits-25-budget-80-less-than-24',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-11-15',
      },
      {
        id: 'item-raymond-5',
        candidate_id: 'cand-mayor-cebucity-1',
        section_type: 'promise',
        title: '₱635M First Supplemental Budget (SB1) — Road Asphalting, Livelihood & Incentives',
        factual_summary:
          'According to SunStar Cebu March 2025 City Hall reporting, Mayor Garcia endorsed a ₱635 million Supplemental Budget No. 1 (with ₱52 million Council augmentation) covering road asphalting, livelihood support, and ₱35,000 Charter Day Service Excellence Incentives for regular and casual city employees.',
        status_badge: 'In Progress',
        suggested_context_tag: 'Budget Realignment',
        context_note:
          'Revised by the Cebu City Council to increase employee incentives while reducing initial road asphalting and livelihood lines.',
        budget_php: '₱635,000,000',
        timeline: '2025',
        record_date: '2025-03-10',
        source_id: 'src-raymond-sb1-2025',
        source_url:
          'https://www.sunstar.com.ph/superbalita-cebu/mayor-garcia-nagtuo-maaprobahan-ang-p635m-supplemental-budget-1',
        archive_url:
          'https://web.archive.org/web/20250310171753/https://www.sunstar.com.ph/superbalita-cebu/mayor-garcia-nagtuo-maaprobahan-ang-p635m-supplemental-budget-1',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-11-15',
      },
      {
        id: 'item-raymond-6',
        candidate_id: 'cand-mayor-cebucity-1',
        section_type: 'project',
        title: 'Cebu City Heritage Council (CCHC) Ordinance & Heritage District Conservation',
        factual_summary:
          'According to SunStar Cebu May 2025 governance reporting, Garcia authored the Cebu City ordinance creating the Cebu City Heritage Council (CCHC) and initiated heritage district zoning, height limits, and conservation guidelines across downtown Cebu heritage sites.',
        status_badge: 'In Progress',
        suggested_context_tag: 'Multi-Year Rollout',
        context_note:
          'Implementing guidelines on building height restrictions and historical facade materials coordinated with CCHC.',
        timeline: '2024–2025',
        record_date: '2025-05-03',
        source_id: 'src-raymond-heritage-2025',
        source_url: 'https://www.sunstar.com.ph/cebu/garcia-ready-to-act-on-cchc-guidelines',
        archive_url:
          'https://web.archive.org/web/20250503164937/https://www.sunstar.com.ph/cebu/garcia-ready-to-act-on-cchc-guidelines',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-11-15',
      },
      {
        id: 'item-raymond-7',
        candidate_id: 'cand-mayor-cebucity-1',
        section_type: 'project',
        title: '2024 Palarong Pambansa Hosting & ₱262M Budget Rationalization',
        factual_summary:
          'According to SunStar Cebu June 2024 City Hall reports, then-Acting Mayor Garcia capped Cebu City charges for hosting the July 2024 Palarong Pambansa at ₱262 million—down ₱143 million from the initial ₱405 million allocation—while overseeing sports venue and billeting preparations.',
        status_badge: 'Completed',
        suggested_context_tag: 'Budget Realignment',
        context_note:
          'Grandstand extension was deferred from immediate charging to keep event expenditures within ₱262M.',
        budget_php: '₱262,000,000',
        timeline: 'June–July 2024',
        record_date: '2024-06-03',
        source_id: 'src-raymond-palaro-2024',
        source_url:
          'https://www.sunstar.com.ph/superbalita-cebu/palaro-budget-gikunhoran-sa-p262m-gikan-sa-p405m',
        archive_url:
          'https://web.archive.org/web/20240603173843/https://www.sunstar.com.ph/superbalita-cebu/palaro-budget-gikunhoran-sa-p262m-gikan-sa-p405m',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-11-15',
      },
      {
        id: 'item-raymond-1',
        candidate_id: 'cand-mayor-cebucity-1',
        section_type: 'audit_controversy',
        title: 'Ombudsman Visayas Dismissal of 8 Assumption-of-Office Complaints (2024–2025)',
        factual_summary:
          'According to SunStar Cebu reporting on Office of the Ombudsman Visayas resolutions, eight separate complaints challenging Raymond Alvin Garcia’s succession to the Cebu City mayoralty were dismissed for lack of merit.',
        status_badge: 'Cleared',
        suggested_context_tag: 'Cleared / Lifted',
        context_note:
          'Confirmed lawful succession under the Local Government Code following the 2024 suspension and dismissal of former Mayor Michael Rama.',
        record_date: '2025-02-15',
        source_id: 'src-raymond-omb-dismiss',
        source_url: 'https://www.sunstar.com.ph/cebu/8th-case-vs-garcia-tossed',
        archive_url:
          'https://web.archive.org/web/20251125175835/https://www.sunstar.com.ph/cebu/8th-case-vs-garcia-tossed',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-11-15',
      },
      {
        id: 'item-raymond-2',
        candidate_id: 'cand-mayor-cebucity-1',
        section_type: 'audit_controversy',
        title: 'Ombudsman Administrative Ruling on 2024 Hotel Cockfight Derbies',
        factual_summary:
          'According to SunStar Cebu reporting on Office of the Ombudsman decisions, Garcia was found administratively liable for failing to object to unauthorized 2024 cockfight derbies at a Cebu City resort-casino and penalized with a six-month-pay fine after leaving office.',
        status_badge: 'COA Flagged',
        suggested_context_tag: null,
        context_note:
          'Garcia filed a motion for reconsideration contesting the Ombudsman administrative penalty.',
        record_date: '2026-10-30',
        source_id: 'src-raymond-omb-fine',
        source_url:
          'https://www.sunstar.com.ph/cebu/seares-raymond-garcias-p126m-p135m-fine-imposed-by-ombudsman-raises-question',
        archive_url:
          'https://web.archive.org/web/20261030051220/https://www.sunstar.com.ph/cebu/seares-raymond-garcias-p126m-p135m-fine-imposed-by-ombudsman-raises-question',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-11-15',
      },
      {
        id: 'item-raymond-3',
        candidate_id: 'cand-mayor-cebucity-1',
        section_type: 'audit_controversy',
        title: 'COA Review of ₱50M Confidential Funds Released in Dec 2024 & June 2025',
        factual_summary:
          'According to SunStar Cebu November 2026 reporting, the Cebu City Council requested COA audit reports on ₱40M (Dec 27, 2024) and ₱10M (June 27, 2025) in confidential funds released during Garcia’s term; Garcia stated liquidation papers were submitted to COA Manila.',
        status_badge: 'In Progress',
        suggested_context_tag: 'COA Compliance Ongoing',
        context_note:
          'Awaiting formal COA Manila post-audit report; no Notice of Disallowance reported as of November 2026.',
        budget_php: '₱50,000,000',
        record_date: '2026-11-12',
        source_id: 'src-raymond-coa-cif',
        source_url: 'https://www.sunstar.com.ph/cebu/garcia-coa-has-p50m-fund-documents',
        archive_url:
          'https://web.archive.org/web/20261115115357/https://www.sunstar.com.ph/cebu/garcia-coa-has-p50m-fund-documents',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-11-15',
        official_response: {
          id: 'resp-raymond-1',
          submitted_by: 'Raymond Alvin N. Garcia',
          role_or_counsel: 'Former Mayor, City of Cebu',
          submitted_at: '2026-11-12',
          summary:
            'Official public statement confirmed liquidation vouchers for the ₱50M confidential fund releases were transmitted to COA Manila with no Notice of Disallowance issued.',
          clearance_document_url: 'https://www.sunstar.com.ph/cebu/garcia-coa-has-p50m-fund-documents',
          archive_url:
            'https://web.archive.org/web/20261115115357/https://www.sunstar.com.ph/cebu/garcia-coa-has-p50m-fund-documents',
          verified_within_48h: true,
        },
      },
    ],
  },
  {
    id: 'cand-mayor-cebucity-2',
    slug: 'nestor-archival',
    ballot_number: 2,
    full_name: 'Mayor Nestor D. Archival Sr.',
    ballot_name: '2. ARCHIVAL, NESTOR (BOPK)',
    party_or_coalition: 'BOPK / Liberal Party',
    office_sought: 'City/Municipal Mayor',
    scope: 'local',
    candidate_type: 'challenger',
    province: 'Cebu',
    city_municipality: 'Cebu City',
    is_active_campaign_pinned: false,
    last_verified_at: '2026-10-03',
    verified_by_desk: 'Cebu Regional Desk',
    summary_metrics: {
      promises_total: 2,
      promises_completed: 1,
      projects_active: 1,
      projects_completed: 0,
      coa_flags_count: 0,
    },
    dossier_items: [
      {
        id: 'item-archival-1',
        candidate_id: 'cand-mayor-cebucity-2',
        section_type: 'challenger_record',
        title: 'Cebu City 2035 Sustainability Roadmap, Canal Clearing & Solar Infrastructure',
        factual_summary:
          'According to SunStar Cebu July 2026 City Hall coverage, Mayor Nestor Archival unveiled the Cebu City 2035 roadmap after winning the 2025 mayoral election, reporting ₱10.283B in revenue versus ₱11.404B in obligations as of June 30 alongside canal clearing and solar power programs.',
        status_badge: 'In Progress',
        suggested_context_tag: null,
        context_note:
          'Long-time Cebu City Councilor (1st District) who challenged and won the 2025 mayoral race with 256,197 votes.',
        record_date: '2026-07-07',
        source_id: 'src-archival-2035',
        source_url: 'https://www.sunstar.com.ph/cebu/archival-lays-out-his-cebu-city-2035-vision',
        archive_url:
          'https://web.archive.org/web/20260802224046/https://www.sunstar.com.ph/cebu/archival-lays-out-his-cebu-city-2035-vision',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-10-03',
      },
    ],
    challenger_records: [
      {
        id: 'chal-archival-t1',
        tier: 1,
        category: 'PRC / IBP License',
        label: 'Licensed Electrical Engineer (16th Place, PRC National Board Exam)',
        summary:
          'Public biography and PRC licensure history record Nestor Archival graduated in electrical engineering from the University of San Carlos and placed 16th in the national engineering board examination.',
        verification_status: 'Public-Record Baseline',
        source_url: 'https://en.wikipedia.org/wiki/Nestor_Archival',
        archive_url:
          'https://web.archive.org/web/20261003160840/https://en.wikipedia.org/wiki/Nestor_Archival',
      },
      {
        id: 'chal-archival-t2',
        tier: 2,
        category: 'Candidate-Submitted Platform / Bio',
        label: 'Multi-Term Cebu City Councilor & 2025 Mayoral Proclamation (256,197 Votes)',
        summary:
          'Served in the Cebu City Council (1995–1998, 2001–2010, 2013–2016, 2019–2025) under BOPK before winning the May 2025 mayoralty.',
        verification_status: 'Verified Affiliation',
        verified_affiliation_org: 'Bando Osmeña – Pundok Kauswagan (BOPK)',
        source_url: 'https://en.wikipedia.org/wiki/Nestor_Archival',
        archive_url:
          'https://web.archive.org/web/20261003160840/https://en.wikipedia.org/wiki/Nestor_Archival',
      },
    ],
  },
  {
    id: 'cand-mayor-talisay-1',
    slug: 'samsam-gullas',
    ballot_number: 1,
    full_name: 'Mayor Gerald Anthony "Samsam" Gullas Jr.',
    ballot_name: '1. GULLAS, SAMSAM (LAKAS)',
    party_or_coalition: 'Lakas-CMD / Alayon',
    office_sought: 'City/Municipal Mayor',
    scope: 'local',
    candidate_type: 'incumbent',
    province: 'Cebu',
    city_municipality: 'Talisay City',
    is_active_campaign_pinned: false,
    last_verified_at: '2026-10-09',
    verified_by_desk: 'Cebu Regional Desk',
    summary_metrics: {
      promises_total: 1,
      promises_completed: 0,
      projects_active: 0,
      projects_completed: 1,
      coa_flags_count: 1,
    },
    dossier_items: [
      {
        id: 'item-samsam-3',
        candidate_id: 'cand-mayor-talisay-1',
        section_type: 'promise',
        title: 'House Bill No. 5147 (Amending RA 10594) — Talisay City College State Conversion',
        factual_summary:
          'According to The Freeman House legislative coverage, during his tenure as Cebu 1st District Representative, Gullas filed HB 786 (substituted by House Bill No. 5147) and obtained House approval to amend Republic Act No. 10594 to operationalize Talisay City College conversion into a state college.',
        status_badge: 'In Progress',
        suggested_context_tag: 'Blocked in Committee',
        context_note:
          'Approved by the House of Representatives and transmitted to the Senate for counterpart enactment and CHED compliance.',
        record_date: '2017-05-28',
        source_id: 'src-samsam-hb5147-tcc',
        source_url:
          'https://www.philstar.com/the-freeman/cebu-news/2017/05/28/1704682/talisay-city-college-be-state-school',
        archive_url:
          'https://web.archive.org/web/20180917065756/https://www.philstar.com/the-freeman/cebu-news/2017/05/28/1704682/talisay-city-college-be-state-school',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-10-09',
      },
      {
        id: 'item-samsam-1',
        candidate_id: 'cand-mayor-talisay-1',
        section_type: 'project',
        title: 'Talisay City Dialysis Center, Barangay E-Libraries & Scholarship Program',
        factual_summary:
          'According to SunStar Cebu State of the City Address reporting, Talisay City completed free student e-learning hubs (Bulacao and Tabunok), DepEd-vetted college scholarships, road network upgrades, and the Talisay Dialysis Center.',
        status_badge: 'Completed',
        suggested_context_tag: null,
        context_note:
          'Scholarship selection administered independently by DepEd Talisay City Division.',
        timeline: '2019–2025',
        record_date: '2023-10-11',
        source_id: 'src-talisay-projects',
        source_url:
          'https://www.sunstar.com.ph/cebu/local-news/talisays-report-card-infrastructure-scholarships-and-more',
        archive_url:
          'https://web.archive.org/web/20241011045824/https://www.sunstar.com.ph/cebu/local-news/talisays-report-card-infrastructure-scholarships-and-more',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-10-09',
      },
      {
        id: 'item-samsam-2',
        candidate_id: 'cand-mayor-talisay-1',
        section_type: 'audit_controversy',
        title: 'COA CY 2025 Audit Observation on ₱139.51M LGU Over-Obligations',
        factual_summary:
          'According to the COA 2025 audit findings reported by SunStar Cebu, 21 Talisay City offices incurred ₱139.51M in over-obligations beyond specific allotments (including CSWDO ₱53.28M, Mayor’s Office ₱48.57M, and Talisay City College ₱31.66M).',
        status_badge: 'COA Flagged',
        suggested_context_tag: 'COA Compliance Ongoing',
        context_note:
          'During the COA exit conference, Mayor Gullas committed to tighter budget forecasting and earlier supplemental budget enactments.',
        budget_php: '₱139,510,000',
        record_date: '2026-10-09',
        source_id: 'src-coa-talisay-2025',
        source_url: 'https://www.sunstar.com.ph/cebu/tighten-budget-controls',
        archive_url:
          'https://web.archive.org/web/20261009014548/https://www.sunstar.com.ph/cebu/tighten-budget-controls',
        editorial_status: 'published',
        verified_by: 'Andrea M. Navarro',
        verified_at: '2026-10-09',
      },
    ],
  },
  {
    id: 'cand-nat-sen-99',
    slug: 'dummy-record',
    ballot_number: 99,
    full_name: 'Dummy Record (2026 Active Campaign)',
    ballot_name: '99. DUMMY RECORD (DEMO)',
    party_or_coalition: 'Dummy Record — Demo Coalition',
    office_sought: 'Senator',
    scope: 'national',
    candidate_type: 'incumbent',
    is_active_campaign_pinned: true,
    last_verified_at: '2026-12-16',
    verified_by_desk: 'Editorial Desk Manila (Dummy Record)',
    summary_metrics: {
      promises_total: 1,
      promises_completed: 0,
      projects_active: 0,
      projects_completed: 0,
      coa_flags_count: 0,
      bills_authored: 0,
    },
    dossier_items: [
      {
        id: 'item-dummy-record-1',
        candidate_id: 'cand-nat-sen-99',
        section_type: 'promise',
        title: 'Dummy Record — 2026 Active Campaign Test Entry',
        factual_summary:
          'According to COMELEC campaign calendar test records, this dummy record represents an active campaign dated November 16 to December 30, 2026 to verify active campaign pinning.',
        status_badge: 'In Progress',
        suggested_context_tag: null,
        context_note:
          'Dummy Record only — created to verify 2026 active campaign pinning behavior; not a real candidate.',
        timeline: 'Nov 16 – Dec 30, 2026',
        record_date: '2026-11-16',
        source_id: 'src-dummy-comelec-2026',
        source_url: 'https://comelec.gov.ph/',
        archive_url: 'https://web.archive.org/web/20261116000000/https://comelec.gov.ph/',
        editorial_status: 'published',
        verified_by: 'Editorial Desk Manila',
        verified_at: '2026-12-16',
      },
    ],
  },
];

export const MOCK_COMMUNITY_SUBMISSIONS: CommunitySubmission[] = [
  {
    id: 'sub-101',
    candidate_id: 'cand-prov-gov-2',
    candidate_name: 'Gov. Pamela S. Baricuatro',
    section_type: 'project',
    target_claim_title: 'Cebu Province Executive Order No. 43 (S. 2026) — Mandatory LGU FOI Implementation',
    summary:
      'SunStar Cebu August 25, 2026 report confirms Executive Order No. 43 (S. 2026) mandates Cebu municipalities and component cities to publish procurement and budget documents online.',
    source_url:
      'https://www.sunstar.com.ph/superbalita-cebu/baricuatro-gimanduan-ang-mga-lokalidad-pagpatuman-sa-foi',
    archive_url:
      'https://web.archive.org/web/20260825100904/https://www.sunstar.com.ph/superbalita-cebu/baricuatro-gimanduan-ang-mga-lokalidad-pagpatuman-sa-foi',
    submitted_at: '2026-08-26T09:15:00Z',
    status: 'pending_review',
  },
  {
    id: 'sub-102',
    candidate_id: 'cand-mayor-cebucity-1',
    candidate_name: 'Mayor Raymond Alvin N. Garcia',
    section_type: 'audit_controversy',
    target_claim_title: 'COA Review of ₱50M Confidential Funds Released in Dec 2024 & June 2025',
    summary:
      'Cebu City Council approved Councilor Paul Labra’s Nov 3, 2026 resolution requesting COA Manila audit verification for the ₱50M confidential fund releases.',
    source_url: 'https://www.sunstar.com.ph/cebu/garcia-coa-has-p50m-fund-documents',
    archive_url:
      'https://web.archive.org/web/20261115115357/https://www.sunstar.com.ph/cebu/garcia-coa-has-p50m-fund-documents',
    submitted_at: '2026-11-15T14:20:00Z',
    status: 'pending_review',
  },
];

export const MOCK_DONOR_LEDGER: DonorLedgerEntry[] = [
  {
    id: 'don-01',
    donor_name: 'Visayas Open Data & Civic Accountability Fellowship',
    category: 'Academic / Media Fellowship',
    amount_php: 450000,
    fiscal_year: '2026',
    purpose: 'Cebu Province public record digitization & human editor verification desk',
  },
  {
    id: 'don-02',
    donor_name: 'Ateneo–UP Public Integrity Research Consortium',
    category: 'Civic Tech Grant',
    amount_php: 320000,
    fiscal_year: '2026',
    purpose: 'Wayback Machine snapshot preservation & low-bandwidth mobile delivery research',
  },
  {
    id: 'don-03',
    donor_name: 'Cebu Citizenry Legal Transparency Endowment',
    category: 'Non-Partisan Foundation',
    amount_php: 185000,
    fiscal_year: '2026',
    purpose: 'RA 10175 compliance legal review & Official Response Channel operations',
  },
  {
    id: 'don-04',
    donor_name: 'Dr. Teresita P. Soriano',
    category: 'Individual (>₱10,000)',
    amount_php: 25000,
    fiscal_year: '2026',
    purpose: 'General operational support (zero editorial veto)',
  },
];

export const MOCK_CONTEXT_TAG_DEFINITIONS: ContextTagDefinition[] = [
  {
    tag: 'Blocked in Committee',
    definition:
      'A filed bill or local ordinance passed initial sponsorship or committee hearings but stalled due to committee-level referral holds, quorum gaps, or bicameral suspension.',
    example_trigger: 'Senate/House Legislative Tracker committee deferral notice or DBM fiscal clearance hold.',
  },
  {
    tag: 'Reallocated for Disaster Response',
    definition:
      'Capital outlay or infrastructure funds originally earmarked for a project were lawfully transferred via ordinance or executive order to calamity relief.',
    example_trigger: 'Sangguniang Panlalawigan / Panlungsod calamity realignment ordinance.',
  },
  {
    tag: 'Budget Realignment',
    definition:
      'Project scope or schedule shifted after annual General Appropriations Act (GAA) or local supplemental budget adjustments.',
    example_trigger: 'DBM Special Allotment Release Order (SARO) modification or LGU supplemental budget.',
  },
  {
    tag: 'Pending Agency Clearance',
    definition:
      'Physical civil works or equipment commissioning awaits regulatory inspection or interconnection approval from a separate national agency (e.g., DOH, DENR, DOE).',
    example_trigger: 'Written agency inspection schedule or deficiency memo cited in COA/LGU reports.',
  },
  {
    tag: 'Court TRO / Legal Stay',
    definition:
      'Implementation paused by a Temporary Restraining Order, Writ of Preliminary Injunction, or pending expropriation court docket.',
    example_trigger: 'Regional Trial Court, Court of Appeals, or Supreme Court docketed TRO.',
  },
  {
    tag: 'Multi-Year Rollout',
    definition:
      'Infrastructure or legislative program formally scheduled across multiple fiscal years rather than a single budget cycle.',
    example_trigger: 'Multi-Year Obligational Authority (MYOA) or Annual Investment Plan milestones.',
  },
  {
    tag: 'COA Compliance Ongoing',
    definition:
      'Audit observation or Notice of Suspension remains open while the LGU or agency submits post-audit liquidation documents within the statutory window.',
    example_trigger: 'COA Annual Audit Report Management Comment or partial NSSDC.',
  },
  {
    tag: 'Cleared / Lifted',
    definition:
      'Previously flagged audit observation, suspension, or administrative complaint was formally settled, lifted, or dismissed by the issuing body.',
    example_trigger: 'COA Notice of Settlement (NSSDC) or Ombudsman/court dismissal resolution.',
  },
];

export const AI_EXTRACTION_GOVERNANCE_RULES: string[] = [
  'Primary Source Rule: No claim, date, budget figure, or legal status may appear without an explicit verifiable primary source link.',
  'Neutral Attribution Rule (RA 10175): All findings—including Highlight-to-Explain definitions and plain-language incident summaries—are attributed neutrally to the issuing institution (e.g., "According to the COA 2025 Annual Audit Report...").',
  'Human & AI-Assisted Drafting: Accredited writers may author manual drafts directly or use Google Search grounding and live HTML/PDF extraction (with Wayback fallback); both paths enforce primary source validation and draft staging.',
  'Two-Writer Peer Verification (Defamation & Deletion Safeguard): Active COA Audit Flags, Ombudsman/court cases, audit controversies, and deleting existing published records disallow self-verification and require confirmation from at least one other accredited writer.',
  'Public "Editor" & "Reviewed by" Attribution: Every entry separates when an event occurred ("Occurred") from its latest edit ("Edited"), and displays both the authoring writer ("Editor") and second-writer verifier ("Reviewed by") using their chosen Pen Name or standardized desk name.',
  'Permanent Archiving: Every primary source link is paired with an Internet Archive Wayback Machine snapshot to prevent post-election link rot.',
];

