// Handy-Ansicht: dieselbe Grenze wie im CSS (@media (max-width: 600px)).
// Nur für Verhalten, das es nur auf dem Handy gibt (aufklappbare Kapitel, untere Leiste); das Aussehen regelt das CSS.
export const HANDY = typeof matchMedia === "function" ? matchMedia("(max-width: 600px)") : { matches: false, addEventListener() {} };
