/*!
 * VTOS Cerberus Widget
 * Drop-in error/bug-report dialog for client applications.
 *
 * Usage:
 *   <script src="https://cerberus.vtos.co.za/widget.js"
 *           data-cerberus-key="ck_..."
 *           defer></script>
 *
 * Optional: data-cerberus-endpoint (defaults to https://cerberus.vtos.co.za/api/ingest/ticket)
 *           data-cerberus-position ("bottom-right" | "bottom-left", default "bottom-right")
 *
 * Programmatic API (after load):
 *   window.Cerberus.open()        // opens the report dialog
 *   window.Cerberus.report({ title, description, errorData })
 */
(function () {
  'use strict'
  if (window.Cerberus) return

  var script = document.currentScript ||
    Array.prototype.slice.call(document.getElementsByTagName('script')).pop()
  var apiKey = script && script.getAttribute('data-cerberus-key')

  // Endpoint resolution order:
  //   1. explicit data-cerberus-endpoint
  //   2. derived from the script tag's own src (so widget.js hosted at https://x.y/widget.js
  //      posts to https://x.y/api/ingest/ticket without further config)
  //   3. hard-coded fallback (production VTOS host)
  function deriveEndpoint() {
    try {
      if (!script || !script.src) return null
      var u = new URL(script.src, location.href)
      return u.origin + '/api/ingest/ticket'
    } catch (e) { return null }
  }
  var endpoint = (script && script.getAttribute('data-cerberus-endpoint'))
    || deriveEndpoint()
    || 'https://cerberus.vtos.co.za/api/ingest/ticket'
  var position = (script && script.getAttribute('data-cerberus-position')) || 'bottom-right'

  if (!apiKey) {
    console.warn('[Cerberus] data-cerberus-key missing — widget disabled.')
    return
  }

  var styles = '' +
    '.cer-fab{position:fixed;' + (position === 'bottom-left' ? 'left:20px;' : 'right:20px;') + 'bottom:20px;z-index:2147483646;background:linear-gradient(180deg,#f59e0b,#dc2626);color:#0a0a0b;border:0;border-radius:999px;padding:12px 18px;font:600 14px/1 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(220,38,38,.35)}' +
    '.cer-overlay{position:fixed;inset:0;background:rgba(10,10,11,.7);backdrop-filter:blur(6px);z-index:2147483647;display:flex;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif}' +
    '.cer-modal{background:#141417;color:#e7e5e4;border:1px solid #262629;border-radius:14px;width:min(500px,92vw);padding:24px;box-shadow:0 30px 80px rgba(0,0,0,.6)}' +
    '.cer-title{font:700 18px/1.2 "Cinzel",Georgia,serif;letter-spacing:.04em}' +
    '.cer-sub{color:#a1a1aa;font-size:12px;margin-top:4px}' +
    '.cer-label{display:block;font-size:12px;color:#a1a1aa;margin-top:14px;margin-bottom:4px}' +
    '.cer-input,.cer-area{width:100%;background:#0a0a0b;border:1px solid #262629;color:#e7e5e4;border-radius:8px;padding:10px 12px;font:400 14px Inter,system-ui,sans-serif;box-sizing:border-box}' +
    '.cer-area{min-height:110px;resize:vertical}' +
    '.cer-row{display:flex;gap:8px;margin-top:18px;justify-content:flex-end}' +
    '.cer-btn{border:0;border-radius:8px;padding:10px 16px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}' +
    '.cer-btn-primary{background:linear-gradient(180deg,#f59e0b,#dc2626);color:#0a0a0b}' +
    '.cer-btn-ghost{background:transparent;color:#e7e5e4;border:1px solid #262629}' +
    '.cer-ok{margin-top:12px;color:#34d399;font-size:13px}' +
    '.cer-err{margin-top:12px;color:#f87171;font-size:13px}' +
    '.cer-foot{margin-top:18px;font-size:11px;color:#71717a;text-align:center}'

  function injectStyles() {
    var s = document.createElement('style')
    s.id = 'cer-styles'
    s.appendChild(document.createTextNode(styles))
    document.head.appendChild(s)
  }

  function el(tag, attrs, children) {
    var e = document.createElement(tag)
    if (attrs) for (var k in attrs) {
      if (k === 'class') e.className = attrs[k]
      else if (k === 'html') e.innerHTML = attrs[k]
      else e.setAttribute(k, attrs[k])
    }
    if (children) children.forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c) })
    return e
  }

  function open(prefill) {
    prefill = prefill || {}
    var overlay = el('div', { class: 'cer-overlay' })
    var modal = el('div', { class: 'cer-modal' })

    var title = el('div', { class: 'cer-title' }, ['Report a bug'])
    var sub = el('div', { class: 'cer-sub' }, ['Cerberus will log this with our service desk.'])

    var nameInput = el('input', { class: 'cer-input', type: 'text', placeholder: 'Your name (optional)' })
    var emailInput = el('input', { class: 'cer-input', type: 'email', placeholder: 'Your email (optional)' })
    var titleInput = el('input', { class: 'cer-input', type: 'text', placeholder: 'What broke?', required: 'required' })
    if (prefill.title) titleInput.value = prefill.title
    var descArea = el('textarea', { class: 'cer-area', placeholder: 'Describe what you were doing and what you expected.' })
    if (prefill.description) descArea.value = prefill.description

    var status = el('div', {})

    var submit = el('button', { class: 'cer-btn cer-btn-primary', type: 'button' }, ['Send report'])
    var cancel = el('button', { class: 'cer-btn cer-btn-ghost', type: 'button' }, ['Cancel'])
    cancel.onclick = function () { document.body.removeChild(overlay) }

    submit.onclick = async function () {
      status.className = ''; status.textContent = ''
      if (!titleInput.value.trim()) { status.className = 'cer-err'; status.textContent = 'Please describe the problem.'; return }
      submit.disabled = true
      try {
        var payload = {
          title: titleInput.value.trim(),
          description: descArea.value.trim() || titleInput.value.trim(),
          reporterName: nameInput.value.trim() || undefined,
          reporterEmail: emailInput.value.trim() || undefined,
          pagePath: location.pathname + location.search,
          errorData: prefill.errorData || undefined,
        }
        var res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-cerberus-key': apiKey },
          body: JSON.stringify(payload),
        })
        if (!res.ok) {
          var msg = 'Could not send (' + res.status + ')'
          try { var j = await res.json(); if (j && j.statusMessage) msg = j.statusMessage } catch (e) {}
          throw new Error(msg)
        }
        var data = await res.json()
        status.className = 'cer-ok'
        status.textContent = 'Sent. Reference: ' + (data.reference || 'logged')
        setTimeout(function () { if (overlay.parentNode) document.body.removeChild(overlay) }, 1800)
      } catch (e) {
        status.className = 'cer-err'
        status.textContent = e.message || 'Send failed'
      } finally {
        submit.disabled = false
      }
    }

    modal.appendChild(title)
    modal.appendChild(sub)
    modal.appendChild(el('label', { class: 'cer-label' }, ['Title'])); modal.appendChild(titleInput)
    modal.appendChild(el('label', { class: 'cer-label' }, ['Description'])); modal.appendChild(descArea)
    modal.appendChild(el('label', { class: 'cer-label' }, ['Your name'])); modal.appendChild(nameInput)
    modal.appendChild(el('label', { class: 'cer-label' }, ['Your email'])); modal.appendChild(emailInput)
    modal.appendChild(status)
    var row = el('div', { class: 'cer-row' }); row.appendChild(cancel); row.appendChild(submit); modal.appendChild(row)
    modal.appendChild(el('div', { class: 'cer-foot' }, ['Powered by VTOS Cerberus']))

    overlay.appendChild(modal)
    overlay.addEventListener('click', function (ev) { if (ev.target === overlay) document.body.removeChild(overlay) })
    document.body.appendChild(overlay)
  }

  function mountFab() {
    var btn = el('button', { class: 'cer-fab', type: 'button' }, ['Report a bug'])
    btn.onclick = function () { open() }
    document.body.appendChild(btn)
  }

  window.Cerberus = {
    open: open,
    report: function (data) { open(data || {}) },
  }

  function init() { injectStyles(); mountFab() }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init)
  } else {
    init()
  }
})()
