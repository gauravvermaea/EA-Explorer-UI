/* EA Explorer UI prototype: the sample data (Protea Insurance, the tutorials' invented insurer).
   Everything here is invented. The prototype keeps changes in memory only: Reset demo data puts this back. */
(function (root) {
  "use strict";

  // ---------------------------------------------------------------- the metamodel: ArchiMate 4 types, by layer
  const TYPES = [
    // code, name, layer, attributes shown in the grid
    ["Driver", "Driver", "Motivation", ["Owner", "Pressure"]],
    ["Goal", "Goal", "Motivation", ["Owner", "Target date"]],
    ["Principle", "Principle", "Motivation", ["Rationale", "Implications"]],
    ["Requirement", "Requirement", "Motivation", ["Priority", "Status"]],
    ["Capability", "Capability", "Strategy", ["Level", "Maturity", "Importance"]],
    ["ValueStream", "Value Stream", "Strategy", ["Stage count", "Owner"]],
    ["BusinessActor", "Business Actor", "Business", ["Kind", "Headcount"]],
    ["BusinessProcess", "Business Process", "Business", ["Owner", "Volume per month"]],
    ["BusinessService", "Business Service", "Business", ["Channel", "SLA"]],
    ["BusinessObject", "Business Object", "Business", ["Classification", "Owner"]],
    ["ApplicationComponent", "Application Component", "Application", ["Vendor", "Lifecycle", "TIME", "Business fit", "Technical fit", "Annual cost (R)"]],
    ["ApplicationService", "Application Service", "Application", ["Consumers", "SLA"]],
    ["DataObject", "Data Object", "Application", ["Classification", "Master system"]],
    ["Node", "Node", "Technology", ["Hosting", "Region"]],
    ["SystemSoftware", "System Software", "Technology", ["Version", "Support ends"]],
    ["TechnologyService", "Technology Service", "Technology", ["Provider", "SLA"]],
    ["WorkPackage", "Work Package", "Implementation", ["Start", "End", "Budget (R)", "Status"]],
    ["Plateau", "Plateau", "Implementation", ["From", "To"]],
    ["Gap", "Gap", "Implementation", ["Severity"]],
    ["Risk", "Risk", "Motivation", ["Likelihood", "Impact", "Owner", "Mitigation"]],
  ];

  // ---------------------------------------------------------------- the Master Demo Model, filled in
  const E = {
    Driver: [
      ["Claims cost ratio above target", "Claims handling costs 14% of premium against 9% in the market", { Owner: "CFO", Pressure: "High" }],
      ["Customers expect digital self-service", "62% of new policyholders ask for WhatsApp or app service", { Owner: "Head of Customer", Pressure: "High" }],
      ["POPIA and FSCA conduct rules", "Personal data and treating-customers-fairly obligations", { Owner: "Chief Risk Officer", Pressure: "Medium" }],
      ["Core system end of support", "The policy administration system's vendor support ends in 2028", { Owner: "CIO", Pressure: "High" }],
    ],
    Goal: [
      ["Settle simple claims in one day", "80% of motor glass and minor claims settled within 24 hours", { Owner: "Head of Claims", "Target date": "2027-12-31" }],
      ["Cut claims cost ratio to 10%", "Through automation and fewer hand-offs", { Owner: "CFO", "Target date": "2028-06-30" }],
      ["Half of service on digital channels", "WhatsApp, app and web handle 50% of service contacts", { Owner: "Head of Customer", "Target date": "2027-12-31" }],
      ["Retire the legacy policy system", "Every product on the new platform", { Owner: "CIO", "Target date": "2028-09-30" }],
    ],
    Principle: [
      ["Reuse before buy before build", "Fewer systems to run and secure", { Rationale: "Each new system costs about R2m a year to run", Implications: "Every proposal shows the reuse options it considered" }],
      ["Data is an asset with an owner", "Every data object has a named owner", { Rationale: "POPIA accountability", Implications: "No data object without an owner in the repository" }],
      ["Cloud first, not cloud only", "New workloads go to the cloud unless a rule keeps them on premises", { Rationale: "Elastic cost and resilience", Implications: "On-premises hosting needs an architecture board dispensation" }],
      ["Digital channels share one service layer", "Every channel calls the same services", { Rationale: "One answer to the customer", Implications: "No channel-specific business logic" }],
    ],
    Requirement: [
      ["Lodge a claim on WhatsApp", "A customer lodges and tracks a claim in WhatsApp", { Priority: "Must", Status: "Approved" }],
      ["Straight-through glass claims", "Glass claims under R8,000 are settled without a person", { Priority: "Must", Status: "Approved" }],
      ["Single customer view", "Every channel sees the same customer and policies", { Priority: "Must", Status: "Approved" }],
      ["Fraud score on every claim", "Each claim gets a fraud score before payment", { Priority: "Should", Status: "Draft" }],
      ["Consent captured per channel", "POPIA consent recorded with time and channel", { Priority: "Must", Status: "Approved" }],
    ],
    Capability: [
      ["Customer Management", "Know and serve the customer", { Level: 1, Maturity: 2, Importance: "High" }],
      ["Customer Onboarding", "", { Level: 2, Maturity: 3, Importance: "Medium" }, "Customer Management"],
      ["Customer Communication", "", { Level: 2, Maturity: 2, Importance: "High" }, "Customer Management"],
      ["Product Management", "Design and price products", { Level: 1, Maturity: 3, Importance: "Medium" }],
      ["Product Design", "", { Level: 2, Maturity: 3, Importance: "Medium" }, "Product Management"],
      ["Pricing and Rating", "", { Level: 2, Maturity: 4, Importance: "High" }, "Product Management"],
      ["Policy Administration", "Issue and service policies", { Level: 1, Maturity: 2, Importance: "High" }],
      ["Policy Issuance", "", { Level: 2, Maturity: 2, Importance: "High" }, "Policy Administration"],
      ["Endorsements and Renewals", "", { Level: 2, Maturity: 3, Importance: "Medium" }, "Policy Administration"],
      ["Claims Management", "Handle claims from first notice to settlement", { Level: 1, Maturity: 1, Importance: "High" }],
      ["First Notice of Loss", "", { Level: 2, Maturity: 1, Importance: "High" }, "Claims Management"],
      ["Claims Assessment", "", { Level: 2, Maturity: 2, Importance: "High" }, "Claims Management"],
      ["Fraud Detection", "", { Level: 2, Maturity: 1, Importance: "High" }, "Claims Management"],
      ["Claims Settlement", "", { Level: 2, Maturity: 3, Importance: "High" }, "Claims Management"],
      ["Finance and Reporting", "Account, report and comply", { Level: 1, Maturity: 3, Importance: "Medium" }],
      ["Regulatory Reporting", "", { Level: 2, Maturity: 3, Importance: "High" }, "Finance and Reporting"],
      ["Broker Management", "Work with brokers and their commission", { Level: 1, Maturity: 2, Importance: "Medium" }],
      ["Data and Analytics", "Turn data into decisions", { Level: 1, Maturity: 2, Importance: "High" }],
    ],
    ValueStream: [
      ["Claim to Settlement", "From the loss to the money in the customer's account", { "Stage count": 5, Owner: "Head of Claims" }],
      ["Quote to Policy", "From the first question to a policy in force", { "Stage count": 4, Owner: "Head of Sales" }],
      ["Renew and Retain", "Keep the customer at renewal", { "Stage count": 3, Owner: "Head of Customer" }],
    ],
    BusinessActor: [
      ["Policyholder", "A customer with a policy", { Kind: "External", Headcount: "410,000" }],
      ["Broker", "An independent intermediary", { Kind: "External", Headcount: "1,250" }],
      ["Claims Team", "Assessors and handlers", { Kind: "Internal", Headcount: "180" }],
      ["Contact Centre", "Phone and chat agents", { Kind: "Internal", Headcount: "240" }],
      ["Underwriting Team", "Risk acceptance", { Kind: "Internal", Headcount: "65" }],
    ],
    BusinessProcess: [
      ["Lodge Claim", "Take the first notice of loss", { Owner: "Head of Claims", "Volume per month": "9,800" }],
      ["Assess Claim", "Validate cover and the loss", { Owner: "Head of Claims", "Volume per month": "9,500" }],
      ["Settle Claim", "Pay or repair", { Owner: "Head of Claims", "Volume per month": "8,700" }],
      ["Issue Policy", "Bind and issue a new policy", { Owner: "Head of Underwriting", "Volume per month": "6,200" }],
      ["Renew Policy", "Renew at anniversary", { Owner: "Head of Customer", "Volume per month": "21,000" }],
      ["Pay Commission", "Pay brokers monthly", { Owner: "CFO", "Volume per month": "1,250" }],
    ],
    BusinessService: [
      ["Claims Service", "Lodge, track and settle claims", { Channel: "All", SLA: "Respond in 2 hours" }],
      ["Policy Service", "Quotes, changes and documents", { Channel: "All", SLA: "Same day" }],
      ["Broker Service", "Quotes and commission for brokers", { Channel: "Broker portal", SLA: "Same day" }],
    ],
    BusinessObject: [
      ["Claim", "A request for payment under a policy", { Classification: "Confidential", Owner: "Head of Claims" }],
      ["Policy", "The contract of cover", { Classification: "Confidential", Owner: "Head of Underwriting" }],
      ["Customer", "A person or company we insure", { Classification: "Personal", Owner: "Head of Customer" }],
      ["Commission Statement", "A broker's monthly statement", { Classification: "Internal", Owner: "CFO" }],
    ],
    ApplicationComponent: [
      ["Guidewire ClaimCenter", "Claims system of record", { Vendor: "Guidewire", Lifecycle: "Active", TIME: "Invest", "Business fit": 8, "Technical fit": 8, "Annual cost (R)": 9200000 }],
      ["Legacy Policy Admin (PAS-90)", "Policy system since 1998", { Vendor: "In house", Lifecycle: "Retiring", TIME: "Migrate", "Business fit": 5, "Technical fit": 2, "Annual cost (R)": 6800000 }],
      ["Policy Platform (new)", "Cloud policy administration", { Vendor: "Duck Creek", Lifecycle: "Building", TIME: "Invest", "Business fit": 8, "Technical fit": 9, "Annual cost (R)": 7500000 }],
      ["Salesforce CRM", "Customer and broker relationships", { Vendor: "Salesforce", Lifecycle: "Active", TIME: "Invest", "Business fit": 7, "Technical fit": 8, "Annual cost (R)": 4100000 }],
      ["WhatsApp Channel", "WhatsApp Business conversations", { Vendor: "Meta via Clickatell", Lifecycle: "Building", TIME: "Invest", "Business fit": 8, "Technical fit": 7, "Annual cost (R)": 900000 }],
      ["Mobile App", "Protea customer app", { Vendor: "In house", Lifecycle: "Active", TIME: "Tolerate", "Business fit": 6, "Technical fit": 5, "Annual cost (R)": 1600000 }],
      ["Broker Portal", "Web portal for brokers", { Vendor: "In house", Lifecycle: "Active", TIME: "Tolerate", "Business fit": 6, "Technical fit": 4, "Annual cost (R)": 1200000 }],
      ["Commission Engine", "Calculates broker commission", { Vendor: "In house", Lifecycle: "Active", TIME: "Eliminate", "Business fit": 3, "Technical fit": 3, "Annual cost (R)": 1400000 }],
      ["SAP S/4HANA Finance", "General ledger and payments", { Vendor: "SAP", Lifecycle: "Active", TIME: "Invest", "Business fit": 7, "Technical fit": 7, "Annual cost (R)": 8300000 }],
      ["Fraud Analytics (FRISS)", "Fraud scoring", { Vendor: "FRISS", Lifecycle: "Planned", TIME: "Invest", "Business fit": 7, "Technical fit": 8, "Annual cost (R)": 2200000 }],
      ["Data Platform", "Lakehouse for reporting and analytics", { Vendor: "Databricks", Lifecycle: "Active", TIME: "Invest", "Business fit": 7, "Technical fit": 8, "Annual cost (R)": 3600000 }],
      ["Document Archive", "Scanned documents since 2005", { Vendor: "OpenText", Lifecycle: "Active", TIME: "Tolerate", "Business fit": 5, "Technical fit": 5, "Annual cost (R)": 1100000 }],
    ],
    ApplicationService: [
      ["Claims API", "Lodge, track and update claims", { Consumers: "WhatsApp, App, Portal", SLA: "99.9%" }],
      ["Policy API", "Read and change policies", { Consumers: "All channels", SLA: "99.9%" }],
      ["Customer API", "One customer view", { Consumers: "All channels", SLA: "99.9%" }],
      ["Payment Service", "Pay claims and refunds", { Consumers: "Claims, Finance", SLA: "99.5%" }],
      ["Fraud Scoring Service", "Score a claim for fraud", { Consumers: "Claims", SLA: "99.5%" }],
    ],
    DataObject: [
      ["Claim Record", "", { Classification: "Confidential", "Master system": "Guidewire ClaimCenter" }],
      ["Policy Record", "", { Classification: "Confidential", "Master system": "Legacy Policy Admin (PAS-90)" }],
      ["Customer Profile", "", { Classification: "Personal", "Master system": "Salesforce CRM" }],
      ["Consent Record", "", { Classification: "Personal", "Master system": "Salesforce CRM" }],
      ["GL Journal", "", { Classification: "Internal", "Master system": "SAP S/4HANA Finance" }],
    ],
    Node: [
      ["Azure South Africa North", "Primary cloud region", { Hosting: "Cloud", Region: "Johannesburg" }],
      ["Azure South Africa West", "Disaster recovery region", { Hosting: "Cloud", Region: "Cape Town" }],
      ["Midrand Data Centre", "On-premises data centre", { Hosting: "On premises", Region: "Midrand" }],
    ],
    SystemSoftware: [
      ["Kubernetes (AKS)", "", { Version: "1.31", "Support ends": "2027-10-31" }],
      ["Oracle Database 12c", "", { Version: "12.2", "Support ends": "2026-03-31" }],
      ["PostgreSQL", "", { Version: "16", "Support ends": "2028-11-09" }],
      ["IBM AIX", "", { Version: "7.2", "Support ends": "2027-04-30" }],
    ],
    TechnologyService: [
      ["API Gateway", "", { Provider: "Azure API Management", SLA: "99.95%" }],
      ["Identity Service", "", { Provider: "Entra ID", SLA: "99.99%" }],
      ["Event Streaming", "", { Provider: "Confluent Cloud", SLA: "99.9%" }],
    ],
    WorkPackage: [
      ["WhatsApp claims", "Lodge and track claims on WhatsApp", { Start: "2027-01-15", End: "2027-06-30", "Budget (R)": 4200000, Status: "In progress" }],
      ["Straight-through glass claims", "Rules and payment for small glass claims", { Start: "2027-03-01", End: "2027-09-30", "Budget (R)": 3100000, Status: "Planned" }],
      ["Fraud scoring", "FRISS scoring on every claim", { Start: "2027-05-01", End: "2027-11-30", "Budget (R)": 5600000, Status: "Planned" }],
      ["Policy migration wave 1", "Motor and home to the new platform", { Start: "2027-02-01", End: "2027-12-15", "Budget (R)": 18500000, Status: "In progress" }],
      ["Policy migration wave 2", "Commercial lines and decommission PAS-90", { Start: "2028-01-15", End: "2028-09-30", "Budget (R)": 14000000, Status: "Planned" }],
      ["Commission on SAP", "Replace the commission engine", { Start: "2027-08-01", End: "2028-03-31", "Budget (R)": 3900000, Status: "Planned" }],
    ],
    Plateau: [
      ["Baseline 2026", "The landscape today", { From: "2026-01-01", To: "2026-12-31" }],
      ["Transition 2027", "Digital claims, wave 1 migrated", { From: "2027-01-01", To: "2027-12-31" }],
      ["Target 2028", "One policy platform, automated claims", { From: "2028-01-01", To: "2028-12-31" }],
    ],
    Gap: [
      ["No digital first notice of loss", "Claims can only be lodged by phone or broker", { Severity: "High" }],
      ["No fraud scoring", "Fraud is found after payment", { Severity: "High" }],
      ["Two policy systems", "During migration every change is made twice", { Severity: "Medium" }],
    ],
    Risk: [
      ["Migration slips past vendor support", "PAS-90 runs unsupported if wave 2 slips", { Likelihood: "Medium", Impact: "High", Owner: "CIO", Mitigation: "Extended support quote held; wave 2 scope fixed" }],
      ["WhatsApp consent gaps", "Conversations started without POPIA consent", { Likelihood: "Low", Impact: "High", Owner: "Chief Risk Officer", Mitigation: "Consent is the first message of every flow" }],
      ["Fraud model false positives", "Good claims held for review", { Likelihood: "Medium", Impact: "Medium", Owner: "Head of Claims", Mitigation: "Threshold tuned in a 3-month pilot" }],
      ["Key-person dependency on PAS-90", "Two people know the COBOL batch", { Likelihood: "High", Impact: "High", Owner: "CIO", Mitigation: "Knowledge capture and a retained contract" }],
    ],
  };

  // relationships: [type, source name, target name]
  const R = [
    ["Influence", "Claims cost ratio above target", "Cut claims cost ratio to 10%"],
    ["Influence", "Customers expect digital self-service", "Half of service on digital channels"],
    ["Influence", "Customers expect digital self-service", "Settle simple claims in one day"],
    ["Influence", "Core system end of support", "Retire the legacy policy system"],
    ["Influence", "POPIA and FSCA conduct rules", "Consent captured per channel"],
    ["Realization", "Lodge a claim on WhatsApp", "Half of service on digital channels"],
    ["Realization", "Straight-through glass claims", "Settle simple claims in one day"],
    ["Realization", "Fraud score on every claim", "Cut claims cost ratio to 10%"],
    ["Realization", "Single customer view", "Half of service on digital channels"],
    ["Composition", "Customer Management", "Customer Onboarding"],
    ["Composition", "Customer Management", "Customer Communication"],
    ["Composition", "Product Management", "Product Design"],
    ["Composition", "Product Management", "Pricing and Rating"],
    ["Composition", "Policy Administration", "Policy Issuance"],
    ["Composition", "Policy Administration", "Endorsements and Renewals"],
    ["Composition", "Claims Management", "First Notice of Loss"],
    ["Composition", "Claims Management", "Claims Assessment"],
    ["Composition", "Claims Management", "Fraud Detection"],
    ["Composition", "Claims Management", "Claims Settlement"],
    ["Composition", "Finance and Reporting", "Regulatory Reporting"],
    ["Serving", "Claims Management", "Claim to Settlement"],
    ["Serving", "Policy Administration", "Quote to Policy"],
    ["Serving", "Customer Management", "Renew and Retain"],
    ["Realization", "Lodge Claim", "First Notice of Loss"],
    ["Realization", "Assess Claim", "Claims Assessment"],
    ["Realization", "Settle Claim", "Claims Settlement"],
    ["Realization", "Issue Policy", "Policy Issuance"],
    ["Realization", "Renew Policy", "Endorsements and Renewals"],
    ["Realization", "Pay Commission", "Broker Management"],
    ["Triggering", "Lodge Claim", "Assess Claim"],
    ["Triggering", "Assess Claim", "Settle Claim"],
    ["Assignment", "Claims Team", "Assess Claim"],
    ["Assignment", "Claims Team", "Settle Claim"],
    ["Assignment", "Contact Centre", "Lodge Claim"],
    ["Assignment", "Underwriting Team", "Issue Policy"],
    ["Serving", "Claims Service", "Policyholder"],
    ["Serving", "Policy Service", "Policyholder"],
    ["Serving", "Broker Service", "Broker"],
    ["Realization", "Lodge Claim", "Claims Service"],
    ["Realization", "Issue Policy", "Policy Service"],
    ["Access", "Lodge Claim", "Claim"],
    ["Access", "Assess Claim", "Claim"],
    ["Access", "Issue Policy", "Policy"],
    ["Access", "Pay Commission", "Commission Statement"],
    ["Serving", "Guidewire ClaimCenter", "Assess Claim"],
    ["Serving", "Guidewire ClaimCenter", "Settle Claim"],
    ["Serving", "WhatsApp Channel", "Lodge Claim"],
    ["Serving", "Mobile App", "Lodge Claim"],
    ["Serving", "Salesforce CRM", "Lodge Claim"],
    ["Serving", "Legacy Policy Admin (PAS-90)", "Issue Policy"],
    ["Serving", "Policy Platform (new)", "Issue Policy"],
    ["Serving", "Legacy Policy Admin (PAS-90)", "Renew Policy"],
    ["Serving", "Commission Engine", "Pay Commission"],
    ["Serving", "Broker Portal", "Broker"],
    ["Serving", "SAP S/4HANA Finance", "Settle Claim"],
    ["Serving", "Fraud Analytics (FRISS)", "Assess Claim"],
    ["Realization", "Guidewire ClaimCenter", "Claims API"],
    ["Realization", "Policy Platform (new)", "Policy API"],
    ["Realization", "Salesforce CRM", "Customer API"],
    ["Realization", "SAP S/4HANA Finance", "Payment Service"],
    ["Realization", "Fraud Analytics (FRISS)", "Fraud Scoring Service"],
    ["Serving", "Claims API", "WhatsApp Channel"],
    ["Serving", "Claims API", "Mobile App"],
    ["Serving", "Customer API", "WhatsApp Channel"],
    ["Serving", "Policy API", "Broker Portal"],
    ["Serving", "Payment Service", "Guidewire ClaimCenter"],
    ["Serving", "Fraud Scoring Service", "Guidewire ClaimCenter"],
    ["Access", "Guidewire ClaimCenter", "Claim Record"],
    ["Access", "Legacy Policy Admin (PAS-90)", "Policy Record"],
    ["Access", "Salesforce CRM", "Customer Profile"],
    ["Access", "Salesforce CRM", "Consent Record"],
    ["Access", "SAP S/4HANA Finance", "GL Journal"],
    ["Realization", "Claim Record", "Claim"],
    ["Realization", "Policy Record", "Policy"],
    ["Realization", "Customer Profile", "Customer"],
    ["Serving", "API Gateway", "Claims API"],
    ["Serving", "API Gateway", "Policy API"],
    ["Serving", "Identity Service", "WhatsApp Channel"],
    ["Serving", "Event Streaming", "Guidewire ClaimCenter"],
    ["Assignment", "Azure South Africa North", "Kubernetes (AKS)"],
    ["Assignment", "Midrand Data Centre", "IBM AIX"],
    ["Assignment", "Midrand Data Centre", "Oracle Database 12c"],
    ["Serving", "Kubernetes (AKS)", "Policy Platform (new)"],
    ["Serving", "Kubernetes (AKS)", "WhatsApp Channel"],
    ["Serving", "IBM AIX", "Legacy Policy Admin (PAS-90)"],
    ["Serving", "Oracle Database 12c", "Legacy Policy Admin (PAS-90)"],
    ["Serving", "PostgreSQL", "Policy Platform (new)"],
    ["Association", "Azure South Africa North", "Azure South Africa West"],
    ["Realization", "WhatsApp claims", "WhatsApp Channel"],
    ["Realization", "WhatsApp claims", "Lodge a claim on WhatsApp"],
    ["Realization", "Straight-through glass claims", "Straight-through glass claims"],
    ["Realization", "Fraud scoring", "Fraud Analytics (FRISS)"],
    ["Realization", "Policy migration wave 1", "Policy Platform (new)"],
    ["Realization", "Policy migration wave 2", "Policy Platform (new)"],
    ["Realization", "Commission on SAP", "SAP S/4HANA Finance"],
    ["Triggering", "Policy migration wave 1", "Policy migration wave 2"],
    ["Association", "WhatsApp claims", "Transition 2027"],
    ["Association", "Policy migration wave 1", "Transition 2027"],
    ["Association", "Policy migration wave 2", "Target 2028"],
    ["Association", "Fraud scoring", "Transition 2027"],
    ["Triggering", "Baseline 2026", "Transition 2027"],
    ["Triggering", "Transition 2027", "Target 2028"],
    ["Association", "No digital first notice of loss", "WhatsApp claims"],
    ["Association", "No fraud scoring", "Fraud scoring"],
    ["Association", "Two policy systems", "Policy migration wave 2"],
    ["Association", "Migration slips past vendor support", "Policy migration wave 2"],
    ["Association", "WhatsApp consent gaps", "WhatsApp Channel"],
    ["Association", "Fraud model false positives", "Fraud Analytics (FRISS)"],
    ["Association", "Key-person dependency on PAS-90", "Legacy Policy Admin (PAS-90)"],
    ["Association", "Reuse before buy before build", "Policy Platform (new)"],
    ["Association", "Data is an asset with an owner", "Customer Profile"],
  ];

  // ---------------------------------------------------------------- building the models
  let seq = 0;
  const id = (p) => `${p}-${(++seq).toString(36)}`;

  function build(name, pick, extraR) {
    // pick: type code -> list of entity names to keep (null: all), or a function
    const ents = [];
    const byName = {};
    for (const [code] of TYPES) {
      for (const row of E[code] || []) {
        const [n, desc, values, parent] = row;
        if (pick && !pick(code, n)) continue;
        const e = { id: id("e"), type: code, name: n, description: desc, values: { ...values }, parent: parent || null,
                    changedBy: "gaurav", changedAt: "2026-12-20", history: [{ at: "2026-11-02", by: "gaurav", what: "Created" }] };
        ents.push(e); byName[n] = e;
      }
    }
    const rels = [];
    for (const [t, s, d] of R.concat(extraR || [])) {
      if (byName[s] && byName[d] && byName[s] !== byName[d]) rels.push({ id: id("r"), type: t, source: byName[s].id, target: byName[d].id });
    }
    return { ents, rels };
  }

  const master = build("Master Demo Model");
  const claimsSet = new Set(["Claims Management", "First Notice of Loss", "Claims Assessment", "Fraud Detection", "Claims Settlement",
    "Claim to Settlement", "Policyholder", "Claims Team", "Contact Centre", "Lodge Claim", "Assess Claim", "Settle Claim",
    "Claims Service", "Claim", "Guidewire ClaimCenter", "Salesforce CRM", "Mobile App", "SAP S/4HANA Finance", "Claims API",
    "Payment Service", "Claim Record", "Customer Profile", "Settle simple claims in one day", "Claims cost ratio above target"]);
  const baseline = build("Claims baseline", (c, n) => claimsSet.has(n));
  const target = build("Claims target", (c, n) => claimsSet.has(n) || ["WhatsApp Channel", "Fraud Analytics (FRISS)", "Fraud Scoring Service",
    "Lodge a claim on WhatsApp", "Straight-through glass claims", "Fraud score on every claim", "WhatsApp claims", "Fraud scoring", "Customer API"].includes(n));
  // the target differs: the Mobile App is tolerated, ClaimCenter's cost goes up
  target.ents.find((e) => e.name === "Guidewire ClaimCenter").values["Annual cost (R)"] = 10400000;
  target.ents.find((e) => e.name === "First Notice of Loss").values.Maturity = 3;
  const cloudSet = (c) => ["Node", "SystemSoftware", "TechnologyService", "ApplicationComponent"].includes(c);
  const cloud = build("Cloud", (c) => cloudSet(c));
  const hr = build("HR", () => false);
  ["Workforce Planning and the Establishment", "Talent Acquisition", "Onboarding", "Learning and Development", "Performance Management",
   "Reward and Remuneration", "Payroll", "Employee Relations", "Health and Safety", "HR Analytics"].forEach((n, i) =>
    hr.ents.push({ id: id("e"), type: "Capability", name: n, description: "", values: { Level: 1, Maturity: 2 + (i % 3), Importance: i < 4 ? "High" : "Medium" },
                   parent: null, changedBy: "pack", changedAt: "2026-12-28", history: [{ at: "2026-12-28", by: "pack", what: "Installed from the HR starter pack" }] }));
  ["Global Human Capital Suite", "Payroll Bureau", "Learning Hub", "Recruitment Portal"].forEach((n) =>
    hr.ents.push({ id: id("e"), type: "ApplicationComponent", name: n, description: "", values: { Vendor: "Various", Lifecycle: "Active" },
                   parent: null, changedBy: "pack", changedAt: "2026-12-28", history: [] }));
  ["Hire to Retire"].forEach((n) => hr.ents.push({ id: id("e"), type: "ValueStream", name: n, description: "", values: { "Stage count": 6 }, parent: null, changedBy: "pack", changedAt: "2026-12-28", history: [] }));

  const models = [
    { id: "m-master", name: "Master Demo Model", kind: "project", level: "Strategic", locked: false, project: "p-master",
      description: "Protea Insurance's whole architecture, every layer filled in: the model every demo uses.", builtOn: "ArchiMate 4", owner: "Gaurav Verma", ...master,
      views: ["layered", "capabilities", "claims-flow"], uncommitted: [] },
    { id: "m-claims-base", name: "Claims Modernisation: Baseline", kind: "project", level: "Segment", locked: true, project: "p-claims",
      description: "Claims as they are in 2026 (tagged Baseline 2026, locked).", builtOn: "ArchiMate 4", owner: "Thandi Mokoena", ...baseline,
      views: ["layered"], uncommitted: [] },
    { id: "m-claims-target", name: "Claims Modernisation: Target", kind: "project", level: "Segment", locked: false, project: "p-claims",
      description: "Claims in 2028: WhatsApp, straight-through glass claims, fraud scoring.", builtOn: "ArchiMate 4", owner: "Thandi Mokoena", ...target,
      views: ["layered"], uncommitted: [] },
    { id: "m-cloud", name: "Cloud Migration Landscape", kind: "project", level: "Capability", locked: false, project: "p-cloud",
      description: "Applications and where they run: on premises in Midrand, or Azure.", builtOn: "ArchiMate 4", owner: "Sipho Ndlovu", ...cloud,
      views: ["layered"], uncommitted: [] },
    { id: "m-hr", name: "HR reference model (Soetdoring Group)", kind: "library", level: "Reference", locked: true, project: null,
      description: "From the HR starter pack: read-only. Copy it to start a model.", builtOn: "HR reference metamodel", owner: "Library", ...hr,
      views: [], uncommitted: [], pack: "HR starter pack" },
  ];

  // ---------------------------------------------------------------- projects
  const PHASES = [["P", "Preliminary"], ["A", "Architecture Vision"], ["B", "Business Architecture"], ["C", "Information Systems Architectures"],
    ["D", "Technology Architecture"], ["E", "Opportunities and Solutions"], ["F", "Migration Planning"], ["G", "Implementation Governance"],
    ["H", "Architecture Change Management"], ["R", "Requirements Management"]];
  const STEPS = {
    P: ["Scope the enterprise", "Confirm governance and support frameworks", "Define principles", "Tailor the framework"],
    A: ["Establish the project", "Identify stakeholders and concerns", "Confirm business goals and drivers", "Develop the vision", "Statement of Architecture Work"],
    B: ["Baseline business architecture", "Target business architecture", "Gap analysis", "Candidate roadmap components"],
    C: ["Baseline data and applications", "Target data and applications", "Gap analysis", "Candidate roadmap components"],
    D: ["Baseline technology", "Target technology", "Gap analysis", "Candidate roadmap components"],
    E: ["Consolidate gaps", "Identify work packages", "Define transition architectures"],
    F: ["Cost and benefit of work packages", "Finalise the roadmap", "Implementation and migration plan"],
    G: ["Architecture contracts", "Compliance reviews"],
    H: ["Monitor change", "Decide on change requests"],
    R: ["Collect requirements", "Prioritise", "Trace to the architecture"],
  };
  function phases(doneUpTo, current) {
    const order = PHASES.map((p) => p[0]);
    return PHASES.map(([code, name]) => {
      const i = order.indexOf(code), d = order.indexOf(doneUpTo), c = order.indexOf(current);
      return { code, name, steps: STEPS[code].map((s, j) => ({ name: s,
        status: i <= d ? "Done" : i === c ? (j === 0 ? "Done" : j === 1 ? "In progress" : "Not started") : (code === "R" ? (j === 0 ? "In progress" : "Not started") : "Not started") })) };
    });
  }

  const projects = [
    { id: "p-master", name: "Master Demo Project", template: "TOGAF ADM (full)", status: "In progress", lead: "Gaurav Verma", sponsor: "Naledi Dlamini (CEO)",
      start: "2026-09-01", end: "2028-09-30", budget: 63000000, icon: "🏛",
      description: "Protea Insurance's enterprise transformation: digital claims, one policy platform, fraud scoring. Every tab filled in: the project every demo uses.",
      models: ["m-master"], phases: phases("E", "F"),
      charter: { purpose: "Make Protea's claims digital and retire the 1998 policy system by September 2028.",
                 scope: "Claims, policy administration, customer channels, broker commission. Out of scope: life products.",
                 constraints: "R63m over two years; POPIA; vendor support on PAS-90 ends 2028.", criteria: "One-day glass claims; 50% digital service; PAS-90 switched off." },
      stakeholders: [
        { name: "Naledi Dlamini", role: "CEO", power: "High", interest: "High", concern: "Cost ratio and growth" },
        { name: "Pieter van der Merwe", role: "CFO", power: "High", interest: "High", concern: "R63m budget and the business case" },
        { name: "Thandi Mokoena", role: "Head of Claims", power: "Medium", interest: "High", concern: "Settlement times and staff" },
        { name: "Sipho Ndlovu", role: "CIO", power: "High", interest: "High", concern: "Migration risk and support end" },
        { name: "Ayesha Patel", role: "Chief Risk Officer", power: "High", interest: "Medium", concern: "POPIA and conduct" },
        { name: "Broker Council", role: "Brokers", power: "Medium", interest: "Medium", concern: "Commission and portal changes" },
        { name: "Contact Centre staff", role: "Staff", power: "Low", interest: "High", concern: "Jobs and new tools" },
      ],
      questions: [
        { q: "Which claims can be settled with no person involved?", a: "Glass and minor motor claims under R8,000: about 31% of volume.", status: "Answered", by: "Thandi Mokoena" },
        { q: "Can we switch PAS-90 off before vendor support ends?", a: "Yes if wave 2 starts by January 2028; the risk is tracked.", status: "Answered", by: "Sipho Ndlovu" },
        { q: "What does fraud scoring save each year?", a: "R18m to R26m, from the pilot's numbers.", status: "Answered", by: "Pieter van der Merwe" },
        { q: "Do brokers accept the new commission statements?", a: "", status: "Open", by: "Broker Council" },
      ],
      decisions: [
        { id: "AD-01", date: "2026-10-12", title: "Duck Creek as the new policy platform", outcome: "Approved", by: "Architecture board" },
        { id: "AD-02", date: "2026-11-03", title: "WhatsApp through Clickatell, not a direct Meta integration", outcome: "Approved", by: "Architecture board" },
        { id: "AD-03", date: "2026-11-24", title: "Dispensation: PAS-90 stays on premises until decommission", outcome: "Dispensation", by: "Architecture board" },
        { id: "AD-04", date: "2026-12-15", title: "Commission engine replaced by SAP, not rebuilt", outcome: "Approved", by: "Architecture board" },
      ],
      tasks: [
        { title: "Finish the migration plan (phase F)", who: "Gaurav Verma", due: "2027-01-20", status: "In progress" },
        { title: "Review the fraud pilot results", who: "Thandi Mokoena", due: "2027-01-10", status: "Not started" },
        { title: "Architecture contract for WhatsApp claims", who: "Sipho Ndlovu", due: "2027-01-31", status: "Not started" },
        { title: "Sign off the Statement of Architecture Work", who: "Naledi Dlamini", due: "2026-10-01", status: "Done" },
      ],
      signoff: [
        { what: "Statement of Architecture Work", who: "Naledi Dlamini", status: "Signed", date: "2026-10-01" },
        { what: "Architecture Vision", who: "Executive committee", status: "Signed", date: "2026-10-20" },
        { what: "Architecture Definition Document", who: "Architecture board", status: "Signed", date: "2026-12-15" },
        { what: "Implementation and Migration Plan", who: "Architecture board", status: "Waiting", date: "" },
      ],
      documents: ["Statement of Architecture Work.docx", "Architecture Vision.pptx", "Architecture Definition Document.docx", "Business case.xlsx", "Fraud pilot results.pdf"] },
    { id: "p-claims", name: "Claims Modernisation", template: "TOGAF ADM (segment)", status: "In progress", lead: "Thandi Mokoena", sponsor: "Thandi Mokoena",
      start: "2026-11-01", end: "2027-11-30", budget: 12900000, icon: "📋",
      description: "Digital first notice of loss and fraud scoring for the claims segment.",
      models: ["m-claims-base", "m-claims-target"], phases: phases("B", "C"),
      charter: { purpose: "Claims lodged digitally and scored for fraud.", scope: "Claims only.", constraints: "R12.9m.", criteria: "40% of claims lodged digitally." },
      stakeholders: [{ name: "Thandi Mokoena", role: "Head of Claims", power: "Medium", interest: "High", concern: "Settlement times" },
                     { name: "Ayesha Patel", role: "Chief Risk Officer", power: "High", interest: "Medium", concern: "Consent" }],
      questions: [{ q: "Which channel first: WhatsApp or the app?", a: "WhatsApp: customers already use it.", status: "Answered", by: "Thandi Mokoena" }],
      decisions: [], tasks: [{ title: "Gap analysis baseline to target", who: "Thandi Mokoena", due: "2027-01-15", status: "In progress" }],
      signoff: [{ what: "Statement of Architecture Work", who: "Thandi Mokoena", status: "Signed", date: "2026-11-10" }], documents: ["Claims SoAW.docx"] },
    { id: "p-cloud", name: "Cloud Migration 2027", template: "Agile architecture", status: "Starting", lead: "Sipho Ndlovu", sponsor: "Sipho Ndlovu",
      start: "2027-01-05", end: "2027-12-15", budget: 8700000, icon: "☁",
      description: "Move the remaining on-premises workloads to Azure South Africa.",
      models: ["m-cloud"], phases: phases("P", "A"),
      charter: { purpose: "Leave the Midrand data centre by 2028.", scope: "Every application but PAS-90.", constraints: "Data stays in South Africa.", criteria: "Midrand lease not renewed." },
      stakeholders: [{ name: "Sipho Ndlovu", role: "CIO", power: "High", interest: "High", concern: "Cost and risk" }],
      questions: [], decisions: [], tasks: [{ title: "Application hosting inventory", who: "Sipho Ndlovu", due: "2027-02-01", status: "Not started" }],
      signoff: [], documents: [] },
  ];

  const people = [
    { name: "Gaurav Verma", roles: ["Super Admin", "Architect"] },
    { name: "Thandi Mokoena", roles: ["Project Admin", "Architect"] },
    { name: "Sipho Ndlovu", roles: ["Model Admin"] },
  ];

  const notifications = [
    { what: "Thandi Mokoena asked you to review Claims Modernisation: Target", when: "Today 09:12", route: "#/model/m-claims-target" },
    { what: "Fraud pilot results uploaded to Master Demo Project", when: "Yesterday", route: "#/project/p-master/documents" },
    { what: "HR starter pack installed in the Model library", when: "Today 14:50", route: "#/library/m-hr" },
  ];

  root.EAX_DATA = { TYPES, PHASES, models, projects, people, notifications, version: "prototype 1" };
})(typeof window !== "undefined" ? window : globalThis);
