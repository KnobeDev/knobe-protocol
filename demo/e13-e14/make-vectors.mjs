// Builds the five interpretation vectors for E13 and E14 (issue #22) and
// the three for the CRLF fallback (issue #32), in the shape of the existing
// interpretation set: a two-line frontmatter (title, spec_version), a body
// that states the expected result, and one payload block sealed by
// knobe-core.js's seal().
//
//   node demo/e13-e14/make-vectors.mjs     (from the repository root)
//
// Writes each file to test-vectors/interpretation/ and to its mirror under
// site/test-vectors/interpretation/. Output is deterministic.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { seal, canonicalize, normalizeBody, sha256Hex } from "../../knobe-core.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT_DIRS = ["test-vectors/interpretation", "site/test-vectors/interpretation"];

const BEGIN = "-----BEGIN KNOBE B64-----";
const END = "-----END KNOBE B64-----";

function b64Wrapped(str, width = 76) {
  const b64 = Buffer.from(str, "utf8").toString("base64");
  const lines = [];
  for (let i = 0; i < b64.length; i += width) lines.push(b64.slice(i, i + width));
  return lines.join("\n");
}

function basePayload(title, summary, created = "2026-11-23") {
  return {
    attribution: { sources: [{ author: "Joshua Hori", contribution: "Test vector author" }] },
    content_type: "original",
    created_date: created,
    license: "CC0 1.0",
    privacy_level: "public",
    quarantine_status: "quarantine",
    spec_version: "1.0",
    summary,
    title,
  };
}

// frontmatter: lines between the delimiters. body: the body text.
// sealBody: whether the payload seals a body_hash. preamble: text placed
// above the opening delimiter after sealing. opening: the bytes of line 1
// (default `---`), for a leading BOM or trailing CRs. created: the sealed
// created_date. eol: the line ending the finished file is saved with
// (default LF); every LF in it becomes this.
async function build({ title, summary, frontmatter, body, sealBody, preamble = "", opening = "---", created, eol = "\n" }) {
  const payload = basePayload(title, summary, created);
  if (sealBody) payload.body_hash = await sha256Hex(normalizeBody(body));
  const { payload: sealed } = await seal(payload);
  const text = preamble
    + [opening, ...frontmatter, "---"].join("\n") + "\n\n"
    + body + "\n\n"
    + BEGIN + "\n" + b64Wrapped(canonicalize(sealed)) + "\n" + END + "\n";
  return eol === "\n" ? text : text.replaceAll("\n", eol);
}

// A complete, separately sealed payload block in CRLF form: BEGIN, data and
// END, each line ending in CR LF except the last, which the caller ends.
async function crlfFormBlock() {
  const { payload: sealed } = await seal(basePayload(
    "Quoted Block",
    "A complete payload block quoted in CRLF form inside another file's body. There it is body content, not that file's payload block.",
    "2026-12-06",
  ));
  return [BEGIN, ...b64Wrapped(canonicalize(sealed)).split("\n"), END].join("\r\n") + "\r";
}

const RULED_BODY = (title, lead, expected) => [
  `# ${title}`,
  "",
  lead,
  "",
  "---",
  "",
  "The two horizontal rules in this body are ordinary Markdown. They are not",
  "frontmatter delimiters, and the body_hash sealed in the payload covers them.",
  "",
  "---",
  "",
  expected,
].join("\n");

const VECTORS = [
  {
    file: "frontmatter-no-spec-version.knobe.md",
    title: "Frontmatter Without Spec Version",
    summary: "Pins that a frontmatter block which does not declare spec_version makes the file nonconforming without affecting integrity.",
    frontmatter: ['title: "Frontmatter Without Spec Version"'],
    body: [
      "# Frontmatter Without Spec Version",
      "",
      "The YAML frontmatter above declares a title but no spec_version, which spec §3.1 and §10 require. The sealed payload declares 1.0 and stays authoritative for verification. Integrity is unaffected; only conformance changes. Expected status: verified, body_verified: omitted, conformance: invalid, with one issue saying the frontmatter does not declare spec_version.",
    ].join("\n"),
    sealBody: false,
  },
  {
    file: "body-after-preamble.knobe.md",
    title: "Body After Preamble",
    summary: "Pins that frontmatter must begin on line 1: with a line of text above the opening delimiter the file has no frontmatter, and a sealed body_hash makes it unreadable.",
    preamble: "Forwarded note: please read the file below before class.\n",
    frontmatter: ['title: "Body After Preamble"', 'spec_version: "1.0"'],
    body: RULED_BODY(
      "Body After Preamble",
      "A line of text sits above this file's opening delimiter, so line 1 is not `---` and the file has no frontmatter. A verifier must not search further down for a `---` pair: the opening delimiter is line 1 and nowhere else.",
      "The payload seals a body_hash, and with no frontmatter there is no closing delimiter to locate the body from. Expected status: unreadable, body_verified: omitted, conformance: invalid.",
    ),
    sealBody: true,
  },
  {
    file: "body-horizontal-rules.knobe.md",
    title: "Body Horizontal Rules",
    summary: "Positive control: horizontal rules in the body are ordinary content and the body verifies.",
    frontmatter: ['title: "Body Horizontal Rules"', 'spec_version: "1.0"'],
    body: RULED_BODY(
      "Body Horizontal Rules",
      "The frontmatter begins on line 1 and closes at the next line that is exactly `---`. Every later `---` line is body content.",
      "Expected status: verified, body_verified: yes, conformance: valid.",
    ),
    sealBody: true,
  },
  {
    file: "leading-bom-body-hash.knobe.md",
    title: "Leading BOM With Body Hash",
    summary: "Pins that one leading UTF-8 byte-order mark is skipped when locating the body, as it is when checking for frontmatter, so a sealed body_hash still verifies.",
    opening: "﻿---",
    frontmatter: ['title: "Leading BOM With Body Hash"', 'spec_version: "1.0"'],
    body: RULED_BODY(
      "Leading BOM With Body Hash",
      "This file begins with a UTF-8 byte-order mark (EF BB BF) before the opening `---`, as some editors save files. A verifier skips one leading byte-order mark both when it checks that frontmatter exists and when it locates the body.",
      "The body after the closing delimiter is unchanged since sealing. Expected status: verified, body_verified: yes, conformance: valid.",
    ),
    sealBody: true,
  },
  {
    file: "opening-delimiter-trailing-cr.knobe.md",
    title: "Opening Delimiter Trailing CR",
    summary: "Pins that trailing carriage returns on the opening delimiter line are ignored when locating the body, as they are when checking for frontmatter, so a sealed body_hash still verifies.",
    opening: "---\r\r",
    frontmatter: ['title: "Opening Delimiter Trailing CR"', 'spec_version: "1.0"'],
    body: RULED_BODY(
      "Opening Delimiter Trailing CR",
      "Line 1 of this file is `---` followed by two carriage returns and then a line feed. A delimiter line is `---` once its trailing carriage returns are removed, both when a verifier checks that frontmatter exists and when it locates the body.",
      "The body after the closing delimiter is unchanged since sealing. Expected status: verified, body_verified: yes, conformance: valid.",
    ),
    sealBody: true,
  },
  {
    file: "crlf-whole-file.knobe.md",
    title: "CRLF Whole File",
    summary: "Pins that a file saved with CRLF line endings throughout verifies: when no BEGIN marker line ends in a bare LF, a BEGIN marker line ending in CRLF is recognized and the body is located from it.",
    frontmatter: ['title: "CRLF Whole File"', 'spec_version: "1.0"'],
    body: [
      "# CRLF Whole File",
      "",
      "Every line of this file ends in CR LF, as a Windows checkout with `core.autocrlf` or an editor set to CRLF saves it. No line is the BEGIN marker followed by a bare LF, so a verifier recognizes the BEGIN marker line ending in CR LF and locates the body from it.",
      "",
      "The body hash normalizes line endings (spec §6, step 2), so the body sealed with LF line endings still matches. Expected status: verified, body_verified: yes, conformance: valid.",
    ].join("\n"),
    sealBody: true,
    created: "2026-12-06",
    eol: "\r\n",
  },
  {
    file: "cr-only-line-endings.knobe.md",
    title: "CR Only Line Endings",
    summary: "Control: a file that uses CR alone as its line ending is unreadable. Lines are found by LF, so it has no BEGIN marker line.",
    frontmatter: ['title: "CR Only Line Endings"', 'spec_version: "1.0"'],
    body: [
      "# CR Only Line Endings",
      "",
      "Every line of this file ends in a lone CR, with no LF anywhere. Lines are found by LF, and a CR that is not followed by LF is not a line ending when a verifier looks for delimiters and markers. So this file has no BEGIN marker line and no payload block.",
      "",
      "Expected status: unreadable, body_verified: omitted, conformance: invalid.",
    ].join("\n"),
    sealBody: true,
    created: "2026-12-06",
    eol: "\r",
  },
  {
    file: "crlf-block-in-lf-body.knobe.md",
    title: "CRLF Block In LF Body",
    summary: "Pins that in a file whose BEGIN marker line ends in a bare LF, a complete payload block written with CRLF line endings is ordinary body content: not a payload block, not counted, and no multi-block warning.",
    frontmatter: ['title: "CRLF Block In LF Body"', 'spec_version: "1.0"'],
    body: [
      "# CRLF Block In LF Body",
      "",
      "This file uses LF line endings, and its payload block is the last thing in it. The block quoted below is complete (BEGIN marker, data and END marker), and each of its lines ends in CR LF.",
      "",
      await crlfFormBlock(),
      "",
      "Because this file has a BEGIN marker line ending in a bare LF, a marker line ending in CR LF is ordinary text. The quoted block is not a payload block, does not count toward the block count and raises no multi-block warning. The sealed body_hash covers it like any other body text.",
      "",
      "Expected status: verified, body_verified: yes, conformance: valid.",
    ].join("\n"),
    sealBody: true,
    created: "2026-12-06",
  },
];

for (const v of VECTORS) {
  const text = await build(v);
  for (const d of OUT_DIRS) writeFileSync(join(ROOT, d, v.file), text);
  console.log(v.file);
}
