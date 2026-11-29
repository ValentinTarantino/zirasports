import assert from "node:assert/strict";
import test from "node:test";
import { legacySectionRedirects, sectionContentPrefixes, siteSections } from "../src/lib/site-sections.ts";

test("las secciones activas son Liga Argentina, Liga Española y Selección Argentina", () => {
  assert.deepEqual(
    siteSections.map((section) => section.label),
    ["Liga Argentina", "Liga Española", "Selección Argentina"],
  );
  assert.deepEqual(
    siteSections.map((section) => section.slug),
    ["liga-argentina", "liga-espanola", "seleccion"],
  );
});

test("cada sección activa tiene contenido y una ruta propia", () => {
  for (const section of siteSections) {
    assert.equal(section.href, `/${section.slug}`);
    assert.equal(sectionContentPrefixes[section.slug], `section.${section.slug}`);
  }
});

test("las rutas eliminadas redirigen sin romper enlaces anteriores", () => {
  assert.deepEqual(legacySectionRedirects, {
    masculino: "/liga-argentina",
    femenino: "/liga-espanola",
    f1: "/",
  });
});
