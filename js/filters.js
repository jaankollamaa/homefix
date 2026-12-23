// Searching and filtering records. Pure functions, so they are easy to test.

// True if every word of the query is found somewhere in the given texts.
// Capital letters are ignored, and an empty query matches everything.
export function matchesSearch(query, texts) {
  const haystack = texts.filter(Boolean).join(' ').toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

// The records of one appliance, or all of them when no appliance is chosen.
export function ofAppliance(records, applianceId) {
  return applianceId ? records.filter((record) => record.applianceId === applianceId) : records;
}
