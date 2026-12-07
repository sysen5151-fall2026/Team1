'use strict';
// INT-A4 Model-Output Checker (Chapter 13, INT.3).
// Deterministic and independent of the language model: every number in the
// model's sentence must equal a value in the checked evidence (D02/D03 facts),
// and the sentence must not make claims the evidence cannot support.
// A rejected sentence is never shown to the buyer; the service substitutes the
// deterministic explanation built from the same facts.

const MAX_LENGTH = 400;
const BANNED = [
  /guarantee/i, /will (definitely |certainly )?sell/i, /certif/i, /apprais/i,
  /\bactual sale price/i, /\bsold for\b/i, /you should (buy|offer|pay)/i, /\bdeal of\b/i,
  /\b(this|your|the local) area\b/i, /\blocal(ly)?\b/i, /\bnear you\b/i, /\byour budget\b/i
];
// Words that state where the asking price sits; the sentence must use the true one and no other.
const POSITION = {
  'Below listing range': /\bbelow\b|\bunder the\b|\blower than\b|\bless than\b/i,
  'Within listing range': /\bwithin\b|\binside\b/i,
  'Above listing range': /\babove\b|\bover the\b|\bhigher than\b|\bmore than\b|\bexceed/i
};

function factsFrom(result) {
  if (!result || result.status !== 'supported' || !result.range) return null;
  return {
    matches: result.totalMatches,
    shown: result.matches.length,
    low: result.range.low,
    high: result.range.high,
    median: result.range.median,
    askingPrice: result.profile.askingPrice,
    year: result.profile.year,
    mileage: result.profile.mileage,
    make: result.profile.make,
    model: result.profile.model,
    classification: result.classification,
    source: result.query.source,
    version: result.query.version
  };
}

// Numbers as written: "$22,950", "22950", "22.95k", "25th".
function numbersIn(text) {
  const found = [];
  const pattern = /\$?\s?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?\s?(k\b|thousand\b)?/gi;
  let m;
  while ((m = pattern.exec(text))) {
    let value = Number(m[1].replace(/,/g, '') + (m[2] ? '.' + m[2] : ''));
    if (m[3]) value *= 1000;
    found.push({raw: m[0].trim(), value});
  }
  return found;
}

function allowedNumbers(f) {
  const values = [f.matches, f.shown, f.low, f.high, f.median, Math.round(f.median), f.askingPrice, f.year, f.mileage, 25, 50, 75];
  // Digits that belong to names, not prices: "F-150", "Mazda3", "bundled-2026-10-05".
  const nameDigits = (String(f.version) + ' ' + f.make + ' ' + f.model).match(/\d+/g) || [];
  return new Set([...values, ...nameDigits.map(Number)].filter(Number.isFinite));
}

function checkExplanation(text, result) {
  const f = factsFrom(result);
  const reasons = [];
  if (!f) return {passed: false, reasons: ['no supported evidence to check against']};
  if (typeof text !== 'string' || !text.trim()) return {passed: false, reasons: ['empty or non-text model output']};
  const t = text.trim();
  if (t.length > MAX_LENGTH) reasons.push('longer than ' + MAX_LENGTH + ' characters');
  const allowed = allowedNumbers(f);
  for (const n of numbersIn(t)) if (!allowed.has(n.value)) reasons.push('number not in evidence: ' + n.raw);
  for (const rule of BANNED) if (rule.test(t)) reasons.push('unsupported claim: ' + rule.source);
  if (!/[.!?]["')]?$/.test(t)) reasons.push('incomplete sentence');
  if (!/asking/i.test(t)) reasons.push('does not identify the figures as asking prices');
  if (!POSITION[f.classification].test(t)) reasons.push('does not state the result: ' + f.classification.toLowerCase());
  for (const [label, rule] of Object.entries(POSITION)) if (label !== f.classification && rule.test(t)) reasons.push('contradicts the result (' + f.classification.toLowerCase() + '): ' + t.match(rule)[0]);
  return {passed: reasons.length === 0, reasons};
}

function usd(n) { return '$' + Math.round(n).toLocaleString('en-US'); }

function deterministicExplanation(result) {
  const f = factsFrom(result);
  if (!f) return result && result.message ? result.message : '';
  return 'Based on ' + f.matches + ' historical asking-price listings, the middle half fall between ' +
    usd(f.low) + ' and ' + usd(f.high) + ' (median ' + usd(f.median) + '). Your asking price of ' +
    usd(f.askingPrice) + ' is ' + f.classification.toLowerCase() + '. These are asking prices, not sale prices.';
}

function modelPrompt(result) {
  const f = factsFrom(result);
  const position = f.classification.split(' ')[0].toLowerCase(); // below | within | above
  return 'Rewrite these facts as one short, complete sentence for a used-car buyer. Copy every number exactly. ' +
    'Say the asking price is ' + position + ' the range, and that the figures are historical asking prices, not sale prices. ' +
    'Do not mention budgets, areas or advice, and add nothing else.\n' +
    'Facts: the buyer\'s asking price is ' + usd(f.askingPrice) + '; it is ' + position + ' the middle half of ' + f.matches +
    ' comparable historical asking prices, which runs from ' + usd(f.low) + ' to ' + usd(f.high) + '.\nSentence:';
}

module.exports = {checkExplanation, deterministicExplanation, modelPrompt, factsFrom, numbersIn};
