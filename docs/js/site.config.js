/*
  IT Mechanic — edit this file to change what the site says.
  Reload the page after saving. You do not need to edit index.html.

  Confirmed and left off this site on purpose:
  - The Companies Register office address is a Lincoln street address.
    It is not shown here. Put a public street in `street` only if
    customers should visit that address.
  - No email is listed on the register. Leave `email` empty until you have one.
    Do not invent an address. When you add one, the contact block links it
    with mailto:.
  - Hours are not published. Leave `publishHours` false until you choose them.
    Do not copy hours from the Napier business of a similar name.
  - Analytics stay off until a real GA4 or GTM ID is set in `analyticsId`.
    Leave it empty until then. Do not paste a dummy ID such as G-XXXXXXXX.
    Phone clicks and the consultation form are tracked once a real ID
    is present.
  - The consultation form posts to `formEndpoint`. Leave it empty until
    you have a Microsoft Power Automate, Formspree, or other form URL.
*/

window.SITE = {
  name: "IT Mechanic",
  legalName: "IT Mech",
  companyNumber: "9422682",

  // Public location. You said Christchurch. The register's office is in Lincoln.
  city: "Christchurch",
  region: "Canterbury",
  country: "New Zealand",
  street: "",
  suburb: "",
  postcode: "",

  contactName: "Anton",
  phoneDisplay: "021 152 9543",
  phoneTel: "+64211529543",
  email: "",

  // Paste a real GA4 ID (G-XXXXXXXXXX) or GTM ID (GTM-XXXXXXX).
  // Leave empty until then. Empty means no analytics scripts load.
  analyticsId: "",

  // Paste the Microsoft Power Automate, Formspree, or other form POST URL.
  // Leave empty until then. The form still validates and shows a
  // confirmation that asks the visitor to call.
  formEndpoint: "https://forms.itmech.nz/",

  // Set publishHours to true after you fill open/close (24-hour "HH:MM").
  // Use null for a closed day.
  publishHours: false,
  hoursNote: "Call to arrange a time.",
  hours: [
    { day: "Monday", open: null, close: null },
    { day: "Tuesday", open: null, close: null },
    { day: "Wednesday", open: null, close: null },
    { day: "Thursday", open: null, close: null },
    { day: "Friday", open: null, close: null },
    { day: "Saturday", open: null, close: null },
    { day: "Sunday", open: null, close: null }
  ],

  services: [
    {
      title: "Managed services",
      text: "Ongoing support for the computers, networks, and accounts your business depends on, so they stay looked after and you can keep working."
    },
    {
      title: "IT support",
      text: "Help when something needs attention, from a single fault through to the day-to-day running of your systems."
    },
    {
      title: "Devices, networks, and accounts",
      text: "Help with the computers, networks, and accounts you rely on, and how they fit together."
    },
    {
      title: "Security",
      text: "A practical look at whether your devices, networks, and accounts are properly secure. A breach can be costly for a business of any size."
    },
    {
      title: "Hardware procurement",
      text: "Help choosing and buying computers and other hardware for a small business."
    }
  ],

  reasons: [
    {
      title: "Speak to a real person",
      text: "No call queues, ticket handoffs, or explaining your setup twice. You deal directly with the same person who supports your team and fixes the issue."
    },
    {
      title: "Built for small business",
      text: "Enterprise-grade Microsoft 365 and security, sized and priced for small and mid-sized Kiwi teams across New Zealand."
    },
    {
      title: "Practical advice, no hard sell",
      text: "Tell us what's slowing your team down or keeping you up at night, and you'll get a clear plan and honest pricing — not a sales pitch."
    }
  ]
};
