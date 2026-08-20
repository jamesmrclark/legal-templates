#!/usr/bin/env node
/**
 * Syncs template content from the repo root (../templates, ../docx-originals)
 * into site/content, and writes site/content/catalog.json.
 *
 * Re-run this after editing templates/*.md, docx-originals/*.docx, or the
 * copy fields (tagline/description/useCases/SEO) below, then commit the
 * regenerated content/ directory. Vercel builds only read from content/ —
 * it never reaches outside the site/ directory at build or request time.
 *
 * Usage: node scripts/sync-content.mjs   (from the site/ directory)
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = join(__dirname, "..");
const REPO_ROOT = join(SITE_ROOT, "..");

const TEMPLATES_SRC = join(REPO_ROOT, "templates");
const DOCX_SRC = join(REPO_ROOT, "docx-originals");
const CONTENT_DIR = join(SITE_ROOT, "content");
const CONTENT_TEMPLATES_DIR = join(CONTENT_DIR, "templates");
const CONTENT_DOWNLOADS_DIR = join(CONTENT_DIR, "downloads");

// Maps each template's directory slug (under templates/) to its source
// .docx stem (under docx-originals/), mirroring scripts/convert_docx.py's
// TEMPLATE_MAP in the repo root, plus the marketing copy shown on the site.
const TEMPLATES = [
  {
    slug: "advisor-agreement",
    docxStem: "advisor-agreement",
    title: "Advisor Agreement",
    category: "HR & People",
    tagline: "Clear equity-for-services terms for startup advisors",
    shortDescription:
      "Sets the services, equity compensation, IP assignment, and confidentiality terms for a startup's outside advisors.",
    longDescription:
      "This advisor agreement sets the terms for bringing on an advisor compensated with equity rather than cash, including the scope of services, the anticipated stock option grant and vesting schedule, and assignment of any resulting work product to the company. It also covers confidentiality of company information, independent contractor status, and disclosure requirements for advisors affiliated with a university or research institution.",
    useCases: [
      "Bringing on an industry expert or former operator as a startup advisor",
      "Formalizing equity-only compensation ahead of a board-approved stock option grant",
      "Engaging a technical advisor who may contribute to product direction or intellectual property",
      "Onboarding an academic or research-affiliated advisor subject to a university's own IP or conflict policies",
      "Putting a written agreement in place before a fundraising round or diligence process",
    ],
    seoTitle: "Startup Advisor Agreement Template (Free Download)",
    seoDescription:
      "Download a free, attorney-drafted advisor agreement template covering equity compensation, IP assignment, and confidentiality for startup advisors.",
  },
  {
    slug: "business-associate-agreement",
    docxStem: "business-associate-agreement-baa",
    title: "Business Associate Agreement (BAA)",
    category: "Privacy & Compliance",
    tagline: "The BAA your healthcare customers will require",
    shortDescription:
      "A HIPAA business associate agreement to attach to your services agreement when handling protected health information for customers.",
    longDescription:
      "This Business Associate Agreement (BAA) is an addendum you attach to an existing services agreement, setting the HIPAA terms for how your company may use, disclose, and safeguard protected health information (PHI) when a customer configures your product to process it. It covers breach notification timelines, subcontractor flow-down requirements, and procedures for returning or destroying PHI when the relationship ends, along with a provision addressing how de-identified data may be used to improve AI-powered features. It is written for SaaS platforms, cloud hosting providers, and other technology vendors that need HIPAA documentation before healthcare customers will sign on.",
    useCases: [
      "SaaS or cloud platforms offering a HIPAA-eligible tier to healthcare customers",
      "Health-tech and digital health companies processing patient data on behalf of clients",
      "Billing, claims-processing, or analytics vendors handling PHI for covered entities",
      "IT and support vendors that create, receive, or transmit PHI for a covered entity or business associate",
      "Companies building AI-powered features on top of data that may include PHI",
    ],
    seoTitle: "Free Business Associate Agreement (BAA) Template",
    seoDescription:
      "Download a free, attorney-drafted Business Associate Agreement (BAA) template for HIPAA compliance. Preview free, then download the Word file.",
  },
  {
    slug: "cookie-notice",
    docxStem: "cookie-notice",
    title: "Cookie Notice",
    category: "Privacy & Compliance",
    tagline: "Tell visitors how your site uses cookies, clearly",
    shortDescription:
      "A ready-to-use Cookie Notice that explains, in plain language, how your website and app use cookies, tracking pixels, and similar technologies.",
    longDescription:
      "A Cookie Notice tells visitors what cookies and similar tracking technologies your website (and app, if you have one) uses, why, and how they can control them. This attorney-drafted template lays out the standard cookie categories - essential, analytics, functionality, advertising, and social - in a clear table, plus related technologies like web beacons, browser storage, mobile SDKs, and session-replay tools, along with the opt-out options to offer visitors. It gives founders and small teams a solid starting point for the notice most websites need, ready to customize with your own cookie inventory and providers.",
    useCases: [
      "A startup adding a cookie banner that needs a linked notice to back it up",
      "A small business running analytics, ad pixels, or social media widgets on its site",
      "A company publishing a mobile app that relies on third-party SDKs",
      "A founder updating an outdated or missing cookie disclosure ahead of a privacy review",
      "A site using session-replay tools that wants to disclose it clearly to visitors",
    ],
    seoTitle: "Cookie Notice Template (Free Download)",
    seoDescription:
      "Free, attorney-drafted Cookie Notice template. Preview online, then download the Word file after a quick email signup.",
  },
  {
    slug: "dpa-us",
    docxStem: "data-processing-addendum-dpa",
    title: "Data Processing Addendum (U.S.)",
    category: "Privacy & Compliance",
    tagline: "Data processing terms built for U.S. law",
    shortDescription:
      "A data processing addendum (DPA) that sets out how a vendor handles, secures, and returns customer personal data under U.S. state privacy laws.",
    longDescription:
      "This Data Processing Addendum (DPA) is a vendor-side agreement that attaches to an existing customer contract and sets out how a service provider processes a customer's personal data under U.S. state privacy laws. It covers security measures and breach notification, subprocessor engagement and objection rights, data subject request handling, audit rights, and data return or deletion at the end of the relationship, plus a dedicated annex on the business, controller, processor, and service-provider roles used in state privacy laws. It also restricts the use of customer personal data to train AI or machine learning models and extends that restriction to subprocessors, including AI model providers, making it a practical fit for software companies and other startups that need to give their business customers a DPA.",
    useCases: [
      "SaaS or software companies that need a DPA to give business customers under U.S. state privacy laws",
      "Startups responding to a customer's security or procurement questionnaire that requires a signed DPA",
      "Vendors that engage subprocessors and need clear engagement, notice, and objection procedures",
      "Companies building AI features that want contractual limits on training models with customer data",
      "Businesses that need documented breach notification, audit, and data return or deletion commitments for enterprise deals",
    ],
    seoTitle: "Free U.S. Data Processing Addendum (DPA) Template",
    seoDescription:
      "Attorney-drafted DPA covering U.S. state privacy laws, security, subprocessors, and AI data use. Preview free online and download the free Word template.",
  },
  {
    slug: "dpa-global",
    docxStem: "data-processing-addendum-dpa-u-s-and-european-personal-data",
    title: "Data Processing Addendum (Global)",
    category: "Privacy & Compliance",
    tagline: "The DPA enterprise customers ask for",
    shortDescription:
      "An attorney-drafted DPA covering GDPR, UK GDPR, Swiss FADP, and US state privacy laws, including EU/UK/Swiss standard contractual clauses.",
    longDescription:
      "This Data Processing Addendum sets out how a service provider handles personal data on a customer's behalf, covering GDPR, UK GDPR, Swiss FADP, and US state privacy laws in a single document. It includes EU, UK, and Swiss standard contractual clauses for cross-border transfers, a subprocessor management process, a detailed security measures annex, and a clause addressing AI model training and automated decision-making. It's built for companies that need to attach a DPA to a customer agreement or respond to a procurement or security review.",
    useCases: [
      "Responding to a customer's request for a signed DPA before closing a deal",
      "Adding GDPR, UK GDPR, and CCPA-style data processing terms to a customer or vendor agreement",
      "Documenting EU, UK, and Swiss transfer safeguards (SCCs) for personal data moved outside those regions",
      "Providing a subprocessor list and security measures documentation for a customer's vendor security review",
      "Setting contract limits on using customer data to train AI models",
    ],
    seoTitle: "Free Data Processing Addendum (Global) Template",
    seoDescription:
      "Free, attorney-drafted Data Processing Addendum covering GDPR, UK, Swiss, and US privacy laws. Preview free, download in Word.",
  },
  {
    slug: "employee-offer-letter",
    docxStem: "employee-offer-letter",
    title: "Employee Offer Letter (California Exempt)",
    category: "HR & People",
    tagline: "Offer letters built for California exempt hires",
    shortDescription:
      "An attorney-drafted offer letter for California exempt hires, covering pay, at-will status, and a California-compliant arbitration agreement.",
    longDescription:
      "The Employee Offer Letter (California Exempt) is an attorney-drafted template for extending a full-time, salaried, overtime-exempt offer to a new hire in California. It sets out base compensation and payroll frequency, position and work location, standard business hours, and the company's discretionary vacation policy for exempt employees, along with at-will employment terms and a detailed arbitration agreement that carves out the claims California law does not allow to be arbitrated, such as PAGA and FEHA claims. The offer is also conditioned on a satisfactory reference check, verification of work authorization, and the employee's signature on a separate Confidential Information and Invention Assignment Agreement, attached as Exhibit A.",
    useCases: [
      "Extending a job offer to a new full-time exempt employee in California",
      "Making a startup's first California-based hire",
      "Standardizing offer letters for salaried, overtime-exempt roles",
      "Documenting at-will status alongside a California-compliant arbitration agreement",
      "Setting clear compensation, benefits, and work-location terms before onboarding",
    ],
    seoTitle: "Employee Offer Letter (California Exempt) Template",
    seoDescription:
      "Free California exempt employee offer letter template, attorney-drafted with at-will and arbitration terms. Download free in Word.",
  },
  {
    slug: "master-services-agreement",
    docxStem: "master-services-agreement-msa",
    title: "Master Services Agreement (MSA)",
    category: "Contracts",
    tagline: "The core contract for selling software",
    shortDescription:
      "A vendor-side MSA for software and platform companies, covering on-premise licensing, fees, IP ownership, warranty disclaimers, and liability caps.",
    longDescription:
      "A master services agreement for a software or platform company licensing its product to business customers. It is written from the vendor's side and built around an on-premise deployment model, where the customer installs and runs the platform within its own environment. Beyond the license grant, it covers fees and payment terms, data and IP ownership, warranty disclaimers, liability caps, confidentiality, and indemnification, and includes a sample order form plus a placeholder for customer-specific supplemental terms.",
    useCases: [
      "Software or platform companies licensing their product to business customers, including on-premise or self-hosted deployments",
      "Standardizing your core commercial terms once, then issuing a short order form for each new customer",
      "Platforms that process customer data and generate outputs, such as AI, analytics, or data-enrichment tools, and need clear ownership terms",
      "Vendors wanting attorney-drafted liability caps, indemnification, and confidentiality terms built from the company's side of the deal",
      "Founders preparing a standardized contract for enterprise or mid-market customers before finalizing pricing and order-form details",
    ],
    seoTitle: "Free Master Services Agreement (MSA) Template",
    seoDescription:
      "Download a free, attorney-drafted Master Services Agreement template for software and platform companies, covering fees, IP, and liability terms.",
  },
  {
    slug: "mutual-nda",
    docxStem: "mutual-non-disclosure-agreement-nda",
    title: "Mutual Non-Disclosure Agreement",
    category: "NDAs",
    tagline: "Confidentiality that protects both sides",
    shortDescription:
      "A two-way confidentiality agreement for two parties who will each share sensitive information while evaluating a potential business relationship.",
    longDescription:
      "A mutual, two-way NDA for founders, investors, and business partners who each need to share confidential information while exploring a deal, partnership, or investment. Both sides carry the same confidentiality obligations, with standard exceptions for information that's already public, independently developed, or rightfully received from someone else. The agreement runs for five years, confidentiality duties survive for seven years after that (indefinitely for trade secrets), and it includes a clause restricting use of the other party's confidential information to train AI or machine-learning tools.",
    useCases: [
      "Early-stage partnership, investment, or acquisition discussions where both sides share sensitive information",
      "Vendor, customer, or co-development conversations where confidentiality needs to run in both directions",
      "Sharing technical data, prototypes, or trade secrets you don't want used to train a counterparty's AI tools",
      "Any two-party discussion where each side needs the same confidentiality protections as the other",
    ],
    seoTitle: "Free Mutual NDA Template (Two-Way)",
    seoDescription:
      "Free, attorney-drafted mutual NDA template for two parties sharing confidential information. Download in Word format.",
  },
  {
    slug: "one-way-nda",
    docxStem: "one-way-non-disclosure-agreement-nda",
    title: "One-Way Non-Disclosure Agreement",
    category: "NDAs",
    tagline: "One-way protection for your confidential information",
    shortDescription:
      "A one-way confidentiality agreement that protects your company's confidential information when only you are the party disclosing it.",
    longDescription:
      "This one-way (unilateral) non-disclosure agreement is built for situations where your company is the only party sharing confidential information — for example, with an investor, prospective partner, vendor, or contractor who is evaluating a relationship with you. It spells out what counts as confidential, limits the recipient to using that information only for the agreed purpose, and requires anyone on the recipient's side who sees it to be bound by confidentiality obligations at least as strict as the agreement itself. It also includes modern protections against reverse engineering and against feeding your confidential information or technology into AI or machine-learning tools.",
    useCases: [
      "Pitching your company to investors, acquirers, or potential partners",
      "Sharing a prototype, product roadmap, or technical specs with a vendor",
      "Giving a contractor or freelancer access to proprietary materials before they're engaged",
      "Letting a prospective partner or vendor review your financials or business plans during early talks",
    ],
    seoTitle: "Free One-Way Non-Disclosure Agreement (NDA) Template",
    seoDescription:
      "Download this free, attorney-drafted one-way NDA template to protect confidential information you share with investors, vendors, or partners.",
  },
  {
    slug: "privacy-policy-us",
    docxStem: "privacy-policy-u-s-only",
    title: "Privacy Policy (U.S. Only)",
    category: "Privacy & Compliance",
    tagline: "U.S. state privacy rights, covered",
    shortDescription:
      "A U.S.-only privacy policy covering CCPA/CPRA-style state privacy rights, plus AI chatbot and cookie tracking disclosures.",
    longDescription:
      "A privacy policy built for businesses that operate only in the United States, with no EU or UK footprint. It covers what personal information you collect and why, how you use and share it, tracking and AI/chatbot disclosures, and a full state privacy rights notice with CCPA/CPRA-style rights plus add-on sections for California, Nevada, and Texas.",
    useCases: [
      "Publishing a privacy policy for a U.S.-only website, app, or online service",
      "Meeting CCPA/CPRA-style state privacy rights notice requirements, including opt-out and deletion rights",
      "Disclosing AI chatbot and generative AI data use, including AI model training opt-outs",
      "Covering state-specific add-ons for California (Shine the Light), Nevada, and Texas residents",
      "Honoring Global Privacy Control (GPC) opt-out signals for targeted advertising",
    ],
    seoTitle: "Free U.S. Privacy Policy Template (CCPA/CPRA)",
    seoDescription:
      "Free, attorney-drafted U.S. privacy policy template covering CCPA/CPRA-style state privacy rights and AI/chatbot data disclosures.",
  },
  {
    slug: "privacy-policy-gdpr",
    docxStem: "privacy-policy-gdpr-enhanced",
    title: "Privacy Policy (GDPR Enhanced)",
    category: "Privacy & Compliance",
    tagline: "One privacy policy for U.S. and EU users",
    shortDescription:
      "Privacy policy covering U.S. state privacy laws and a full GDPR/UK GDPR section, including EU/UK representatives and data subject rights.",
    longDescription:
      "This privacy policy template is built for companies with users in both the United States and Europe. Alongside the standard sections on what personal information is collected, how it's used, and how it's shared, it includes a U.S. state privacy rights section and a dedicated GDPR/UK GDPR section covering the controller's identity, EU and UK representative appointments, the legal basis for each use of personal information, and data subject rights. It's written for U.S.-based companies that are subject to GDPR but don't have an office or other established presence in the EEA or UK.",
    useCases: [
      "Publishing one privacy policy for a website or app used in both the U.S. and Europe",
      "Companies subject to GDPR without an office or establishment in the EEA or UK",
      "SaaS and online businesses meeting both CCPA/CPRA and GDPR/UK GDPR disclosure expectations",
      "Sites using AI chatbots or generative AI tools that need AI data-use and training-data disclosures",
    ],
    seoTitle: "Free U.S. & GDPR Privacy Policy Template",
    seoDescription:
      "Free privacy policy template covering GDPR, UK GDPR, and U.S. state privacy law, including EU/UK representative and data subject rights sections.",
  },
  {
    slug: "terms-of-use",
    docxStem: "terms-of-use",
    title: "Terms of Use",
    category: "Contracts",
    tagline: "Set the ground rules for your website",
    shortDescription:
      "Website terms of use covering accounts, permitted use, IP ownership, liability limits, and a choice of two arbitration clauses.",
    longDescription:
      "This Terms of Use template sets the ground rules for anyone accessing your website or web application, covering account creation and security, permitted and prohibited uses, intellectual property ownership, and your right to modify, suspend, or discontinue the site. It also includes warranty disclaimers, a liability cap, state consumer-notice provisions for California, Colorado, Connecticut, Virginia, and Nevada, and a full dispute-resolution section with a choice between a standard JAMS arbitration clause and an alternative clause allowing AI-assisted arbitration under human supervision. It's built for startup founders and small business operators who want a comprehensive starting point rather than drafting terms from scratch.",
    useCases: [
      "Publishing terms of use for a website, web app, or online service with user accounts",
      "Setting a liability cap and disclaiming warranties before launching to the public",
      "Adding a binding arbitration clause with class-action and jury-trial waivers",
      "Meeting state consumer-notice requirements for California, Colorado, Connecticut, Virginia, and Nevada users",
      "Choosing between traditional JAMS arbitration and an AI-assisted arbitration option",
    ],
    seoTitle: "Free Website Terms of Use Template with Arbitration",
    seoDescription:
      "Download a free, attorney-drafted Terms of Use template covering site access, IP rights, liability limits, and arbitration options.",
  },
];

function ensureDir(path) {
  if (!existsSync(path)) mkdirSync(path, { recursive: true });
}

function countWords(text) {
  const matches = text.match(/[A-Za-z0-9''-]+/g);
  return matches ? matches.length : 0;
}

function main() {
  if (!existsSync(TEMPLATES_SRC)) {
    console.error(`Missing ${TEMPLATES_SRC} — run this from a full repo checkout.`);
    process.exit(1);
  }

  ensureDir(CONTENT_TEMPLATES_DIR);
  ensureDir(CONTENT_DOWNLOADS_DIR);

  const catalog = [];
  let missing = 0;

  for (const t of TEMPLATES) {
    const mdSrc = join(TEMPLATES_SRC, t.slug, "template.md");
    if (!existsSync(mdSrc)) {
      console.warn(`  ! missing markdown for ${t.slug}: ${mdSrc}`);
      missing++;
      continue;
    }
    const mdDestDir = join(CONTENT_TEMPLATES_DIR, t.slug);
    ensureDir(mdDestDir);
    const markdown = readFileSync(mdSrc, "utf-8");
    writeFileSync(join(mdDestDir, "template.md"), markdown);

    const docxSrc = join(DOCX_SRC, `${t.docxStem}.docx`);
    let hasDocx = false;
    if (existsSync(docxSrc)) {
      copyFileSync(docxSrc, join(CONTENT_DOWNLOADS_DIR, `${t.slug}.docx`));
      hasDocx = true;
    } else {
      console.warn(`  ! missing docx for ${t.slug}: ${docxSrc}`);
    }

    const { docxStem: _docxStem, ...meta } = t;
    catalog.push({
      ...meta,
      wordCount: countWords(markdown),
      formats: hasDocx ? ["docx", "md"] : ["md"],
    });
  }

  writeFileSync(join(CONTENT_DIR, "catalog.json"), JSON.stringify(catalog, null, 2) + "\n");

  console.log(`Synced ${catalog.length}/${TEMPLATES.length} templates into content/.`);
  if (missing) {
    console.error(`${missing} template(s) had no source markdown — see warnings above.`);
    process.exit(1);
  }
}

main();
