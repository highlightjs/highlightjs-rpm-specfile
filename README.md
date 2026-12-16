# Highlight.js RPM spec files

A [Highlight.js](https://highlightjs.org/) grammar for [RPM](https://rpm.org/) spec files.

## In a browser

Load the browser build of Highlight.js, then load `dist/rpm-specfile.js`. The
language registers itself, so no extra `registerLanguage` call is needed.

```html
<link rel="stylesheet" href="/path/to/styles/default.min.css">
<script src="/path/to/highlight.min.js"></script>
<script src="/path/to/highlightjs-rpm-specfile/dist/rpm-specfile.js"></script>
<script>hljs.highlightAll();</script>
```

Label the code block as `language-rpm-specfile`:

```html
<pre><code class="language-rpm-specfile">Name: example</code></pre>
```

## In Node.js

Install `highlight.js` and copy `rpm-specfile.js` alongside your script. Use the
existing CommonJS entry point to register the language:

```javascript
const hljs = require('highlight.js');
const registerRpmSpecfile = require('./rpm-specfile.js');

registerRpmSpecfile(hljs);
console.log(hljs.highlight('Name: example', { language: 'rpm-specfile' }).value);
```

To register the grammar under a different name, use its `definer` export:
`hljs.registerLanguage('othername', registerRpmSpecfile.definer)`.

## Rebuild the browser file

From the repository root, run:

```sh
node tools/build-browser.js
```

This wraps the existing grammar in a script that registers it on load. The
build requires no additional dependencies.
