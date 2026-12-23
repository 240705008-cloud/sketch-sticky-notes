// Dokumen HTML untuk WebView editor halaman (contenteditable).
// Format HTML yang dihasilkan kompatibel dengan versi web/desktop.
// Warna mengikuti tema aktif (terang / gelap).
export function buildEditorHtml(c) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<style>
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  html, body { margin: 0; padding: 0; background: ${c.webScrollBg}; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    color: ${c.webText};
    background: ${c.webBg};
  }
  #editor {
    min-height: 100vh;
    padding: 14px 18px 170px;
    outline: none;
    font-size: 16px;
    line-height: 1.7;
    -webkit-user-select: text;
    user-select: text;
    word-wrap: break-word;
    overflow-wrap: anywhere;
    caret-color: ${c.webCaret};
  }
  #editor:empty::before {
    content: attr(data-placeholder);
    color: ${c.webPlaceholder};
    pointer-events: none;
  }
  #editor h2 {
    font-family: 'Segoe Print', 'Comic Sans MS', 'Caveat', cursive;
    font-size: 22px;
    margin: 16px 0 6px;
    color: ${c.webH2};
  }
  #editor h3 {
    font-family: 'Segoe Print', 'Comic Sans MS', 'Caveat', cursive;
    font-size: 18px;
    margin: 12px 0 4px;
    color: ${c.webH3};
  }
  #editor blockquote {
    border-left: 4px solid ${c.webQuoteBorder};
    margin: 10px 0;
    padding: 4px 12px;
    color: ${c.webQuoteText};
    font-style: italic;
    background: ${c.webQuoteBg};
    border-radius: 0 8px 8px 0;
  }
  #editor ul, #editor ol { padding-left: 24px; margin: 6px 0; }
  #editor .todo-list { list-style: none; padding-left: 2px; }
  #editor .todo-list li { display: flex; gap: 8px; align-items: flex-start; margin: 4px 0; }
  #editor .todo-list input[type="checkbox"] {
    width: 18px; height: 18px; margin-top: 5px;
    accent-color: ${c.webAccent}; flex: 0 0 auto;
  }
  #editor .todo-list li.done span { text-decoration: line-through; color: ${c.webDoneText}; }
  #editor a { color: ${c.webLink}; }
  ::selection { background: ${c.webAccent}55; }
</style>
</head>
<body>
<div id="editor" contenteditable="true" spellcheck="false" data-placeholder="Tulis catatanmu di sini..."></div>
<script>
(function () {
  var editor = document.getElementById('editor');
  var savedRange = null;

  function post(msg) {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify(msg));
    }
  }

  function currentHtml() {
    var html = editor.innerHTML;
    if (html === '<br>' || html === '<div><br></div>' || html === '<p><br></p>') return '';
    return html;
  }

  function sync() {
    post({ type: 'html', html: currentHtml() });
  }

  function saveSelection() {
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    var node = sel.anchorNode;
    if (node && (node === editor || editor.contains(node))) {
      try { savedRange = sel.getRangeAt(0).cloneRange(); } catch (e) {}
    }
  }

  function restoreSelection() {
    if (!savedRange) return;
    try {
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedRange);
    } catch (e) {}
  }

  document.addEventListener('selectionchange', saveSelection);

  editor.addEventListener('input', sync);

  editor.addEventListener('change', function (e) {
    var cb = e.target;
    if (cb && cb.type === 'checkbox') {
      var li = cb.closest('li');
      if (li) li.classList.toggle('done', cb.checked);
      if (cb.checked) cb.setAttribute('checked', ''); else cb.removeAttribute('checked');
      sync();
    }
  });

  editor.addEventListener('paste', function (e) {
    e.preventDefault();
    var text = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, text);
  });

  window.addEventListener('message', function (e) {
    var data;
    try { data = JSON.parse(e.data); } catch (err) { return; }
    if (!data || !data.type) return;

    if (data.type === 'setHtml') {
      editor.innerHTML = data.html || '';
      savedRange = null;
      return;
    }

    if (data.type === 'cmd') {
      editor.focus();
      restoreSelection();
      if (data.cmd === 'insertChecklist') {
        document.execCommand(
          'insertHTML',
          false,
          '<ul class="todo-list"><li><input type="checkbox" contenteditable="false"><span>Tugas baru</span></li></ul>'
        );
      } else {
        document.execCommand(data.cmd, false, data.value || null);
      }
      sync();
      saveSelection();
    }
  });

  function announceReady() {
    setTimeout(function () { post({ type: 'ready' }); }, 0);
  }
  if (document.readyState === 'complete') {
    announceReady();
  } else {
    window.addEventListener('load', announceReady);
  }
})();
</script>
</body>
</html>`;
}
