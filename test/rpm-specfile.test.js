const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const hljs = require("highlight.js/lib/core");
const registerRpmSpecfile = require("../rpm-specfile");

const language = "rpm-specfile";

function register() {
  const instance = hljs.newInstance();
  registerRpmSpecfile(instance);
  return instance;
}

function markup(source, lang = language) {
  return register().highlight(source.join("\n"), { language: lang }).value;
}

test("the public entry registers all four aliases", () => {
  const instance = register();
  const grammar = instance.getLanguage(language);
  assert.ok(grammar);
  for (const alias of ["rpm", "spec", "rpm-spec", "specfile"]) {
    assert.strictEqual(instance.getLanguage(alias), grammar, alias);
    assert.equal(
      instance.highlight("Name: demo", { language: alias }).value,
      '<span class="hljs-type">Name:</span> demo',
      alias
    );
  }
});

test("apostrophes in summary text do not swallow the next directive", () => {
  assert.equal(
    markup(["Summary: Bob's example", "Requires(post): coreutils", "Version: 1.0"]),
    [
      '<span class="hljs-type">Summary:</span> Bob&#x27;s example',
      '<span class="hljs-type">Requires(post):</span> coreutils',
      '<span class="hljs-type">Version:</span> 1.0'
    ].join("\n")
  );
});

test("conditional directives highlight the whole name, not only if or elif", () => {
  const conditionals = [
    ["%ifarch", " x86_64"],
    ["%elifarch", " aarch64"],
    ["%ifnarch", " s390x"],
    ["%ifos", " linux"],
    ["%ifnos", " freebsd"],
    ["%elifos", " linux"],
    ["%else", ""],
    ["%endif", ""]
  ];
  assert.equal(
    markup(conditionals.map(([name, args]) => name + args)),
    conditionals.map(([name, args]) => `<span class="hljs-built_in">${name}</span>${args}`).join("\n")
  );
});

test("macro declarations and macro references keep distinct scopes", () => {
  assert.equal(
    markup(["%bcond_with tests", "%define value yes", "%global suffix preview",
      "%{_bindir}/demo", "%{?fedora}", "%{name}"]),
    [
      '<span class="hljs-built_in">%bcond_with</span> tests',
      '<span class="hljs-built_in">%define</span> value yes',
      '<span class="hljs-built_in">%global</span> suffix preview',
      '<span class="hljs-link">%{_bindir}</span>/demo',
      '<span class="hljs-symbol">%{?fedora}</span>',
      '<span class="hljs-link font-weight-bold">%{name}</span>'
    ].join("\n")
  );
});

test("the existing example still auto-detects as an RPM spec", () => {
  const source = readFileSync(join(__dirname, "../default.txt"), "utf8");
  const instance = register();
  const result = instance.highlightAuto(source, [language]);
  assert.equal(result.language, language);
  assert.match(result.value, /<span class="hljs-type">Name:<\/span>/);
});
