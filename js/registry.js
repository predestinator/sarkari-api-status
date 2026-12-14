// The services this page checks. Tiers and sources follow my own inventory of
// Indian government APIs (September 2026), which went by official .gov.in, NIC,
// MeitY and NeGD pages only.
//
// kind "portal": a developer or sign-up page; any 2xx means it's up.
// kind "api": a real endpoint called without credentials. "gated" means the
// right answer from outside is a refusal (401/403): the door is there and locked.

export const TIERS = {
  "P-Open": {
    label: "Open",
    who: "Anyone",
    how: "Register on the portal and get an API key yourself, usually the same day.",
  },
  "P-Reg": {
    label: "Registered organisation",
    who: "Organisations with a use case",
    how: "Sign up as an organisation with a domain email and KYC documents (PAN, GST, authority letter), then subscribe to each API and wait for the publisher to approve it.",
  },
  "C-Auth": {
    label: "Citizen consent",
    who: "Apps acting for a signed-in citizen",
    how: "Your app needs partner credentials, and each citizen approves access through DigiLocker or Meri Pehchaan before you see their data.",
  },
  "B-Partner": {
    label: "Licensed partner",
    who: "Regulated intermediaries such as GSPs, ASPs and AUAs",
    how: "Become an accredited partner of that scheme first (for example a GST Suvidha Provider). The API is only issued to them.",
  },
  "G-Officer": {
    label: "Government only",
    who: "Government departments and officers",
    how: "Requested by a department through NIC, often on letterhead and over a government network. Not available to the public.",
  },
};

const D = "https://dev.napix.gov.in";

export const APIS = [
  { id: "apisetu", name: "API Setu marketplace", owner: "MeitY / NeGD", tier: "P-Reg", kind: "portal", url: "https://apisetu.gov.in/" },
  { id: "apisetu-docs", name: "API Setu documentation", owner: "MeitY / NeGD", tier: "P-Reg", kind: "portal", url: "https://docs.apisetu.gov.in/" },
  { id: "apisetu-signup", name: "API Setu partner sign-up", owner: "MeitY / NeGD", tier: "P-Reg", kind: "portal", url: "https://partners.apisetu.gov.in/signup" },
  { id: "apisetu-pan", name: "API Setu PAN verification", owner: "Income Tax Dept via API Setu", tier: "P-Reg", kind: "api", gated: true, url: "https://apisetu.gov.in/certificate/v3/pan/pancr" },
  { id: "ogd-portal", name: "data.gov.in portal", owner: "NIC / MeitY", tier: "P-Open", kind: "portal", url: "https://data.gov.in/" },
  { id: "ogd-pincode", name: "data.gov.in pincode directory API (sample key)", owner: "Department of Posts via OGD", tier: "P-Open", kind: "api", url: "https://api.data.gov.in/resource/5c2f62fe-5afa-4119-a499-fec9d604d5bd?api-key=579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b&format=json&limit=1" },
  { id: "ogd-nokey", name: "data.gov.in API without a key", owner: "NIC / MeitY", tier: "P-Open", kind: "api", gated: true, url: "https://api.data.gov.in/resource/5c2f62fe-5afa-4119-a499-fec9d604d5bd?format=json&limit=1" },
  { id: "napix", name: "NAPIX (NIC API exchange)", owner: "NIC", tier: "G-Officer", kind: "portal", url: "https://napix.gov.in/en/" },
  { id: "napix-parivahan", name: "NAPIX: Parivahan (777 APIs listed)", owner: "MoRTH / NIC", tier: "G-Officer", kind: "portal", url: D + "/nic/parivahan/" },
  { id: "napix-icjs", name: "NAPIX: ICJS (693 APIs listed)", owner: "MHA / NIC", tier: "G-Officer", kind: "portal", url: D + "/nic/icjs/" },
  { id: "napix-ecourts", name: "NAPIX: eCourts (160 APIs listed)", owner: "eCommittee SC / NIC", tier: "G-Officer", kind: "portal", url: D + "/nic/ecourts/" },
  { id: "napix-lgd", name: "NAPIX: Local Government Directory (142 APIs listed)", owner: "MoPR / NIC", tier: "G-Officer", kind: "portal", url: D + "/nic/lgd/" },
  { id: "napix-parivesh", name: "NAPIX: Parivesh (170 APIs listed)", owner: "MoEFCC / NIC", tier: "G-Officer", kind: "portal", url: D + "/nic/parivesh/" },
  { id: "gst-dev", name: "GST developer portal", owner: "GSTN", tier: "B-Partner", kind: "portal", url: "https://developer.gst.gov.in/" },
  { id: "einvoice-sandbox", name: "e-Invoice API sandbox", owner: "NIC / GSTN", tier: "B-Partner", kind: "portal", url: "https://einv-apisandbox.nic.in/api-overview.html" },
  { id: "ewaybill-docs", name: "e-Way Bill API docs", owner: "NIC / GSTN", tier: "B-Partner", kind: "portal", url: "https://docs.ewaybillgst.gov.in/" },
  { id: "itd-api", name: "Income Tax API specifications", owner: "Income Tax Dept", tier: "B-Partner", kind: "portal", url: "https://www.incometax.gov.in/iec/foportal/api-specifications" },
  { id: "digilocker-hub", name: "DigiLocker developer hub", owner: "MeitY / NeGD", tier: "C-Auth", kind: "portal", url: "https://apisetu.gov.in/digilocker" },
  { id: "meripehchaan", name: "Meri Pehchaan (national SSO)", owner: "MeitY / NeGD", tier: "C-Auth", kind: "portal", url: "https://meripehchaan.gov.in/" },
  { id: "abdm", name: "ABDM (health stack)", owner: "National Health Authority", tier: "C-Auth", kind: "portal", url: "https://abdm.gov.in/" },
  { id: "myscheme", name: "myScheme", owner: "MeitY / NeGD", tier: "P-Reg", kind: "portal", url: "https://www.myscheme.gov.in/" },
  { id: "umang", name: "UMANG web", owner: "MeitY / NeGD", tier: "C-Auth", kind: "portal", url: "https://web.umang.gov.in/" },
  { id: "pfms", name: "PFMS", owner: "Controller General of Accounts", tier: "G-Officer", kind: "portal", url: "https://pfms.nic.in/" },
  { id: "cowin-public", name: "CoWIN public API (states list)", owner: "MoHFW", tier: "P-Open", kind: "api", url: "https://cdn-api.co-vin.in/api/v2/admin/location/states" },
];
