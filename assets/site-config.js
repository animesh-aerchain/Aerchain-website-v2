/* Aerchain site settings: the one place to set the contact inbox and the footer's legal links.
   contactEmail   Empty: the contact form stays in preview mode and says nothing is sent.
                  Set (for example "hello@aerchain.io"): the form opens the visitor's email app with their note
                  addressed to this inbox (an email hand-off), and the Ask Aiera panel drops its preview wording.
                  The live site should not launch with this empty.
   securityEmail  Optional. Security-pack requests go here; when empty they fall back to contactEmail.
   legal          Full URLs for the footer links. A link with no URL is left out of the footer.
   After a change: python3 build/stamp.py final2 --no-og (writes the static footers), then python3 build/release.py. */
window.AER_CONFIG = {
  contactEmail: "",
  securityEmail: "",
  legal: { terms: "", privacy: "", cookies: "", linkedin: "" }
};
