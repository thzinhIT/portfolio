import test from "node:test";
import assert from "node:assert/strict";
import {
  ALL_CASE_SLUGS,
  V3_CASE_STUDIES,
  getCaseStudyDetail,
  getNextCaseStudy,
  getPrevCaseStudy,
  isCaseStudySlug,
  parseCaseSlugFromSearch,
} from "./v3-case-studies.ts";

test("exports all 5 portfolio case studies in order with valid metrics and inspector data", () => {
  assert.deepEqual(ALL_CASE_SLUGS, [
    "youmed",
    "doctor-workspace",
    "y360",
    "kcb-portal",
    "ecommerce-ai",
  ]);
  assert.equal(V3_CASE_STUDIES.length, 5);

  V3_CASE_STUDIES.forEach((study, idx) => {
    assert.equal(study.index, idx + 1);
    assert.equal(study.slug, ALL_CASE_SLUGS[idx]);
    assert.equal(study.metrics.length, 4);
    assert.equal(study.metrics.filter((m) => m.isKey).length, 1);
    assert.ok(study.inspector.length >= 4);
    assert.ok(study.deliverables.length >= 4);
    assert.equal(study.diagramNodes.length, 4);
    assert.ok(study.stack.length >= 4);
    assert.ok(study.figLabel.length > 0);
    assert.ok(study.shortTitle.length > 0);
    assert.ok(study.title.length > 0);
    assert.ok(study.lede.length > 0);
    assert.ok(study.goal.length > 0);
    assert.ok(study.challenge.length > 0);
    assert.ok(study.result.length > 0);
    assert.ok(study.metricsFootnote.length > 0);
  });
});

test("includes exact authentic metrics, positions, and swatches for each project", () => {
  const youmed = getCaseStudyDetail("youmed");
  assert.equal(youmed?.metricsPosition, "top");
  assert.deepEqual(
    youmed?.metrics.find((m) => m.isKey),
    { label: "First Contentful Paint", value: "< 1.1s", isKey: true },
  );
  assert.equal(youmed?.liveUrl, "https://youmed.vn/");

  const doctor = getCaseStudyDetail("doctor-workspace");
  assert.equal(doctor?.metricsPosition, "bottom");
  assert.deepEqual(doctor?.metrics, [
    { label: "Integrated Clinical Tools", value: "9" },
    { label: "Queue Switch Reload", value: "0ms", isKey: true },
    { label: "Smart Booking Flow", value: "3 Steps" },
    { label: "Enterprise Uptime SLA", value: "99.9%" },
  ]);
  assert.equal(doctor?.liveUrl, "https://app.doctorworkspace.com/");
  assert.deepEqual(doctor?.swatches, [
    { name: "Clinical White", hex: "#F6F4F1", role: "Primary Canvas", light: true },
    { name: "Night Void", hex: "#040306", role: "Primary Ink", light: false },
    { name: "Console Slate", hex: "#0E1525", role: "Dark Surface", light: false },
    { name: "Clean Blue", hex: "#2A4FFB", role: "Clinical Accent", light: false },
  ]);

  const y360 = getCaseStudyDetail("y360");
  assert.equal(y360?.metricsPosition, "top");
  assert.deepEqual(
    y360?.metrics.find((m) => m.isKey),
    { label: "Consult Channel", value: "2-WAY", isKey: true },
  );
  assert.equal(y360?.liveUrl, "https://y360.vn/");

  const kcb = getCaseStudyDetail("kcb-portal");
  assert.equal(kcb?.metricsPosition, "top");
  assert.deepEqual(
    kcb?.metrics.find((m) => m.isKey),
    { label: "Coverage", value: "63+ Provinces", isKey: true },
  );
  assert.equal(kcb?.liveUrl, "https://thongtinkcb.gov.vn/");

  const ecom = getCaseStudyDetail("ecommerce-ai");
  assert.equal(ecom?.metricsPosition, "top");
  assert.deepEqual(
    ecom?.metrics.find((m) => m.isKey),
    { label: "Visual Search", value: "Gemini Vision", isKey: true },
  );
  assert.deepEqual(ecom?.swatches, [
    { name: "Void", hex: "#040306", role: "Deep Canvas", light: false },
    { name: "Midnight", hex: "#140C23", role: "Surface Panel", light: false },
    { name: "Lavender", hex: "#B4A1FB", role: "AI Accent", light: true },
    { name: "Canvas", hex: "#EDECF1", role: "Primary Ink", light: true },
  ]);
});

test("getCaseStudyDetail resolves valid slugs and returns null safely for invalid input", () => {
  assert.equal(getCaseStudyDetail("youmed")?.index, 1);
  assert.equal(getCaseStudyDetail("ecommerce-ai")?.index, 5);
  assert.equal(getCaseStudyDetail("non-existent"), null);
  assert.equal(getCaseStudyDetail(""), null);
  assert.equal(getCaseStudyDetail(null), null);
  assert.equal(getCaseStudyDetail(undefined), null);
  assert.equal(isCaseStudySlug("y360"), true);
  assert.equal(isCaseStudySlug("bad"), false);
});

test("getNextCaseStudy and getPrevCaseStudy wrap around cleanly", () => {
  assert.equal(getNextCaseStudy("youmed").slug, "doctor-workspace");
  assert.equal(getNextCaseStudy("ecommerce-ai").slug, "youmed");
  assert.equal(getPrevCaseStudy("youmed").slug, "ecommerce-ai");
  assert.equal(getPrevCaseStudy("kcb-portal").slug, "y360");
});

test("parseCaseSlugFromSearch handles valid, invalid, empty, and malformed search strings", () => {
  assert.equal(parseCaseSlugFromSearch("?case=doctor-workspace"), "doctor-workspace");
  assert.equal(parseCaseSlugFromSearch("case=youmed"), "youmed");
  assert.equal(parseCaseSlugFromSearch("?foo=1&case=y360&bar=2"), "y360");
  assert.equal(parseCaseSlugFromSearch("?case=unknown"), null);
  assert.equal(parseCaseSlugFromSearch("?case="), null);
  assert.equal(parseCaseSlugFromSearch(""), null);
  assert.equal(parseCaseSlugFromSearch("%%%bad%%%"), null);
});
