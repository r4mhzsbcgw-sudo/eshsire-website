# Issue #25 editorial revision records

Each record is a separately authored procurement answer, method, stop condition,
evidence request and buyer worksheet. Records are keyed by existing slug, not
by a synonym/template rotation. The renderer only converts these authored
records into the existing queue format; it cannot invent missing entries.

Publication dates, slugs, statuses, approval flags and the editorial hold are
protected. A rewritten draft in this PR is not represented as newly approved.
Final factual/image/market validation remains a separate recorded decision.
