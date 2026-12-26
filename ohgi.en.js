/* ohgi — English UI strings (optional locale file).
   Browser: load after ohgi.js, then it is Ohgi.enStrings.
   CommonJS: var en = require("./ohgi.en.js");
   Pass as options.strings: Ohgi.render(el, tree, { strings: en }) */
(function (global) {
  "use strict";
  var STRINGS_EN = {
    breakdown: "%s \u2014 breakdown", back: "\u2190 Back one level",
    backLabel: "Back one level", backShort: "Back", openNode: "Open %s",
    quickOpen: "Open part page", close: "Close", quickThumb: "Quick view",
    added: " (added)", removed: " (removed)",
    diffSummary: "Diff vs previous: %s added \u00b7 %s removed \u00b7 %s changed",
    removedPrev: "Removed (was %s)", changedNow: "Now %s (was %s)",
    markButton: "Mark", markCycle: "Cycle mark", markCurrent: " (now: %s)",
    markNone: "none", markTitle: "Cycle mark (none \u2192 flag \u2192 decided \u2192 rejected)",
    markTitleCurrent: ": now %s", decisions: "Decision list (%s)",
    exportCSV: "Export CSV", exportJSON: "Export JSON",
    missingNote: "%s missing (size is a placeholder)",
    missingUnpriced: "unpriced", missingUnweighed: "unweighed",
    missingUnknown: "unknown", missingIn: " (%s missing)",
    gaugeShare: "share %s", gaugeShareMissing: "share %s \u00b7 some missing",
    gaugeKnownLabel: "known share", gaugeApprox: "about %s",
    gaugeCaption: "Known so far: %s%s of about %s%s in all (sizes are placeholders) \u2014 about %s. The rest is not known yet, and is not counted in any total.",
    gaugeRingLabel: "%s: %s%s (share %s)",
    gaugeCoverageLabel: "The known share is about %s (sizes are placeholders)",
    markWords: { flag: "flag", decided: "decided", rejected: "rejected" }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = STRINGS_EN;
  if (global.Ohgi) global.Ohgi.enStrings = STRINGS_EN;
})(typeof window !== "undefined" ? window : this);
