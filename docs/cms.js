/* O. Abayomi & Associates — live content from chambers admin. */
(function () {
  'use strict';

  var cfg = window.OA_SUPABASE;
  if (!cfg || !cfg.url || !cfg.anonKey) return;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function telHref(raw) {
    var d = String(raw || '').replace(/[^\d+]/g, '');
    if (!d) return '#';
    if (d.charAt(0) !== '+') d = '+' + d.replace(/^0+/, '');
    return 'tel:' + d;
  }

  function waHref(digits, text) {
    var d = String(digits || '').replace(/\D/g, '');
    var url = 'https://wa.me/' + d;
    if (text) url += '?text=' + encodeURIComponent(text);
    return url;
  }

  function mapsHref(q) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q || '');
  }

  function setText(sel, val) {
    if (val == null) return;
    document.querySelectorAll(sel).forEach(function (el) { el.textContent = val; });
  }

  function setHtml(sel, html) {
    if (html == null) return;
    document.querySelectorAll(sel).forEach(function (el) { el.innerHTML = html; });
  }

  function heading(title, em, tail) {
    return esc(title || '') + '<br><em>' + esc(em || '') + '</em>' + esc(tail || '');
  }

  function headingMid(title, em, tail) {
    return esc(title || '') + '<br><em>' + esc(em || '') + '</em>' + esc(tail || '');
  }

  function addressHtml(text) {
    return esc(text || '').replace(/\n/g, '<br>');
  }

  function iconFor(name) {
    var map = { scale: 'i-scale', gavel: 'i-gavel', brief: 'i-brief' };
    return map[name] || 'i-scale';
  }

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function applyContacts(s) {
    document.querySelectorAll('[data-oa="hours"]').forEach(function (el) {
      el.textContent = s.hours_display || el.textContent;
    });
    document.querySelectorAll('[data-oa="city"]').forEach(function (el) {
      el.textContent = s.city_label || el.textContent;
    });
    function setLinkLabel(el, text) {
      if (!text) return;
      if (el.tagName === 'A') {
        var lastText = null;
        el.childNodes.forEach(function (n) {
          if (n.nodeType === 3 && n.textContent.trim()) lastText = n;
        });
        if (lastText) lastText.textContent = (el.querySelector('svg') ? ' ' : '') + text;
        else el.appendChild(document.createTextNode(text));
      } else {
        el.textContent = text;
      }
    }
    document.querySelectorAll('[data-oa="phone1"]').forEach(function (el) {
      setLinkLabel(el, s.phone_primary_display);
      if (el.tagName === 'A') el.setAttribute('href', telHref(s.phone_primary));
    });
    document.querySelectorAll('[data-oa="phone2"]').forEach(function (el) {
      setLinkLabel(el, s.phone_secondary_display);
      if (el.tagName === 'A') el.setAttribute('href', telHref(s.phone_secondary));
    });
    document.querySelectorAll('[data-oa="email"]').forEach(function (el) {
      setLinkLabel(el, s.email);
      if (el.tagName === 'A') el.setAttribute('href', 'mailto:' + (s.email || ''));
    });
    document.querySelectorAll('[data-oa="whatsapp"]').forEach(function (el) {
      if (el.tagName === 'A') el.setAttribute('href', waHref(s.whatsapp));
    });
    document.querySelectorAll('[data-oa="instagram"]').forEach(function (el) {
      if (el.tagName === 'A') el.setAttribute('href', s.instagram_url || el.getAttribute('href'));
    });
    document.querySelectorAll('[data-oa="igHandle"]').forEach(function (el) {
      el.textContent = s.instagram_handle || el.textContent;
    });
    document.querySelectorAll('[data-oa="address"]').forEach(function (el) {
      el.innerHTML = addressHtml(s.address_html);
    });
    document.querySelectorAll('[data-oa="addressShort"]').forEach(function (el) {
      el.textContent = s.address_short || el.textContent;
    });
    document.querySelectorAll('[data-oa="maps"]').forEach(function (el) {
      if (el.tagName === 'A') el.setAttribute('href', mapsHref(s.maps_query));
    });
    document.querySelectorAll('[data-oa="firmName"]').forEach(function (el) {
      el.textContent = s.firm_name || el.textContent;
    });
    document.querySelectorAll('[data-oa="firmShort"]').forEach(function (el) {
      el.textContent = s.firm_short || el.textContent;
    });
    document.querySelectorAll('[data-oa="principal"]').forEach(function (el) {
      el.textContent = s.principal_name || el.textContent;
    });
    document.querySelectorAll('[data-oa="established"]').forEach(function (el) {
      el.textContent = s.established || el.textContent;
    });

    var mobileCta = document.querySelector('.mobile-menu-cta');
    if (mobileCta) {
      mobileCta.setAttribute('href', telHref(s.phone_primary));
      mobileCta.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-phone"/></svg> Call ' + esc(s.phone_primary_display);
    }

    window.OA_HOURS = {
      openMin: Number(s.hours_open_min) || 540,
      closeMin: Number(s.hours_close_min) || 1020
    };
    window.OA_WHATSAPP = s.whatsapp || '2347039395019';
    window.OA_FIRM = s.firm_name || 'O. Abayomi & Associates';
    if (typeof window.OA_updateHours === 'function') window.OA_updateHours();
  }

  function applyCopy(c, s) {
    if (!c) return;
    var h = c.hero || {};
    setText('.hero-eyebrow', h.eyebrow);
    setHtml('.hero-title', heading(h.title, h.titleEm));
    setText('.hero-copy', h.copy);
    if (h.image) {
      document.querySelectorAll('.hero-visual img').forEach(function (img) {
        img.src = h.image;
      });
    }
    setText('.hero-vertical', h.vertical);
    setText('.hero-badge-label', h.badgeLabel);
    setText('.hero-badge-big', h.badgeBig);
    setText('.hero-badge-small', h.badgeSmall);

    var f = c.firm || {};
    var firmTitle = document.querySelector('.firm .section-title');
    if (firmTitle) firmTitle.innerHTML = headingMid(f.title, f.titleEm, f.titleTail);
    setText('.firm-lede', f.lede);
    var firmCopy = document.querySelector('.firm-copy');
    if (firmCopy && f.body) {
      var bodyP = firmCopy.querySelector('p:not(.firm-lede)');
      if (bodyP && !bodyP.closest('.firm-more')) bodyP.textContent = f.body;
    }
    var more = document.getElementById('firmMore');
    if (more && f.more) {
      more.innerHTML = String(f.more).split(/\n\n+/).map(function (p) {
        return '<p>' + esc(p) + '</p>';
      }).join('');
    }
    var quote = document.querySelector('.firm-quote');
    if (quote && f.quote) {
      quote.innerHTML = '&ldquo;' + esc(f.quote) + '&rdquo;<cite>' + esc(f.cite || s.firm_name || '') + '</cite>';
    }

    var p = c.practice || {};
    var pTitle = document.querySelector('.practice .section-title');
    if (pTitle) pTitle.innerHTML = heading(p.title, p.titleEm);
    var pLead = document.querySelector('.practice .section-lead');
    if (pLead) pLead.textContent = p.lead || pLead.textContent;
    setText('.practice-note', p.note);

    var a = c.approach || {};
    var aTitle = document.querySelector('.process .section-title');
    if (aTitle) aTitle.innerHTML = heading(a.title, a.titleEm);
    var aLead = document.querySelector('.process .section-lead');
    if (aLead) aLead.textContent = a.lead || aLead.textContent;
    var aQuote = document.querySelector('.process-quote p');
    if (aQuote && a.quote) aQuote.textContent = '\u201c' + a.quote + '\u201d';

    var ip = c.ip || {};
    var ipTitle = document.querySelector('.ip-title');
    if (ipTitle) ipTitle.innerHTML = heading(ip.title, ip.titleEm);
    setText('.ip-copy', ip.copy);
    if (ip.image) {
      document.querySelectorAll('.ip-visual img').forEach(function (img) { img.src = ip.image; });
    }

    var d = c.dispute || {};
    var dTitle = document.querySelector('.dispute .section-title');
    if (dTitle) dTitle.innerHTML = heading(d.title, d.titleEm);
    var dLead = document.querySelector('.dispute .section-lead');
    if (dLead) dLead.textContent = d.lead || dLead.textContent;

    var t = c.team || {};
    var tTitle = document.querySelector('.team .section-title');
    if (tTitle) tTitle.innerHTML = heading(t.title, t.titleEm);
    var tLead = document.querySelector('.team .section-lead');
    if (tLead) tLead.textContent = t.lead || tLead.textContent;
    var tNote = document.querySelector('.team-note p');
    if (tNote && t.note) tNote.textContent = t.note;
    var labels = document.querySelectorAll('.team-group-label');
    if (labels[0] && t.groupLead) labels[0].textContent = t.groupLead;
    if (labels[1] && t.groupSupport) labels[1].textContent = t.groupSupport;

    var g = c.gallery || {};
    var gTitle = document.querySelector('.archive .section-title');
    if (gTitle) gTitle.innerHTML = heading(g.title, g.titleEm);
    var gLead = document.querySelector('.archive .section-lead');
    if (gLead) gLead.textContent = g.lead || gLead.textContent;

    var tes = c.testimonials || {};
    var tesTitle = document.querySelector('.testimony .section-title');
    if (tesTitle) tesTitle.innerHTML = heading(tes.title, tes.titleEm);

    var n = c.notes || {};
    var nTitle = document.querySelector('.notes .section-title');
    if (nTitle) nTitle.innerHTML = heading(n.title, n.titleEm);
    var nLead = document.querySelector('.notes .section-lead');
    if (nLead) nLead.textContent = n.lead || nLead.textContent;

    var q = c.faq || {};
    var qTitle = document.querySelector('.faq .section-title');
    if (qTitle) qTitle.innerHTML = heading(q.title, q.titleEm);
    var qIntro = document.querySelector('.faq-side p.reveal, .faq-side p:not(.eyebrow)');
    if (qIntro && q.intro) qIntro.textContent = q.intro;

    var loc = c.location || {};
    var locTitle = document.querySelector('.location .section-title');
    if (locTitle) locTitle.innerHTML = heading(loc.title, loc.titleEm);
    if (loc.image) {
      document.querySelectorAll('.location-visual img').forEach(function (img) { img.src = loc.image; });
    }
    if (loc.pin) {
      var pin = document.querySelector('.location-pin');
      if (pin) pin.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-pin"/></svg>' + esc(loc.pin);
    }

    var ct = c.contact || {};
    var ctTitle = document.querySelector('.contact-title');
    if (ctTitle) ctTitle.innerHTML = heading(ct.title, ct.titleEm);
    setText('.contact-copy', ct.copy);

    var ft = c.footer || {};
    setText('.footer-tagline', ft.tagline);
    setText('.footer-copyright', ft.copyright);
    setText('.footer-disclaimer', ft.disclaimer);
    setText('.footer-logo', s.firm_name);
    setText('.footer-sub', s.firm_short);

    if (c.capacities) {
      var items = String(c.capacities).split('|').map(function (x) { return x.trim(); }).filter(Boolean);
      var doubled = items.concat(items);
      var track = document.querySelector('.capacities-track');
      if (track) {
        track.innerHTML = doubled.map(function (i) { return '<span>' + esc(i) + '</span>'; }).join('');
      }
    }
  }

  function renderPractices(rows) {
    var list = document.querySelector('.practice-list');
    if (!list || !rows) return;
    list.innerHTML = rows.filter(function (r) { return r.visible !== false; }).map(function (r, i) {
      return '<a class="practice-row reveal visible" href="#contact" aria-label="Discuss ' + esc(r.title) + ' with the firm">'
        + '<span class="practice-num">' + pad(i + 1) + '</span>'
        + '<div class="practice-info"><h3 class="practice-title">' + esc(r.title) + '</h3>'
        + '<p class="practice-desc">' + esc(r.description) + '</p></div>'
        + '<svg class="icon practice-arrow" aria-hidden="true"><use href="#i-arrow"/></svg></a>';
    }).join('');
  }

  function renderTags(rows) {
    var wrap = document.querySelector('.practice-tags');
    if (!wrap || !rows) return;
    wrap.innerHTML = rows.map(function (r) {
      return '<span class="tag">' + esc(r.label) + '</span>';
    }).join('');
  }

  function renderSteps(rows) {
    var grid = document.querySelector('.process-grid');
    if (!grid || !rows) return;
    grid.innerHTML = rows.map(function (r, i) {
      var delay = i ? ' reveal-delay-' + i : '';
      return '<div class="process-step reveal visible' + delay + '">'
        + '<span class="process-num">' + pad(i + 1) + '</span>'
        + '<h3>' + esc(r.title) + '</h3><p>' + esc(r.body) + '</p></div>';
    }).join('');
  }

  function renderIp(rows) {
    var list = document.querySelector('.ip-list');
    if (!list || !rows) return;
    list.innerHTML = rows.map(function (r) {
      return '<a class="ip-item" href="#contact">' + esc(r.label)
        + ' <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>';
    }).join('');
  }

  function renderDisputes(rows) {
    var grid = document.querySelector('.dispute-grid');
    if (!grid || !rows) return;
    grid.innerHTML = rows.map(function (r, i) {
      var delay = i ? ' reveal-delay-' + i : '';
      return '<article class="dispute-card reveal visible' + delay + '">'
        + '<span class="card-index">' + pad(i + 1) + '</span>'
        + '<span class="dispute-icon"><svg class="icon" aria-hidden="true"><use href="#' + iconFor(r.icon) + '"/></svg></span>'
        + '<h3>' + esc(r.title) + '</h3><p>' + esc(r.body) + '</p></article>';
    }).join('');
  }

  function teamCard(r, i, support) {
    var delay = i ? ' reveal-delay-' + i : '';
    var extra = support ? ' support' : '';
    return '<article class="team-card' + extra + ' reveal visible' + delay + '">'
      + '<div class="team-monogram" aria-hidden="true">' + esc(r.monogram || '') + '</div>'
      + '<h3 class="team-name">' + esc(r.name) + '</h3>'
      + '<p class="team-role">' + esc(r.role) + '</p>'
      + '<p class="team-bio">' + esc(r.bio) + '</p></article>';
  }

  function renderTeam(rows) {
    if (!rows) return;
    var grids = document.querySelectorAll('.team .team-grid');
    var lead = rows.filter(function (r) { return !r.is_support; });
    var support = rows.filter(function (r) { return r.is_support; });
    if (grids[0]) grids[0].innerHTML = lead.map(function (r, i) { return teamCard(r, i, false); }).join('');
    if (grids[1]) grids[1].innerHTML = support.map(function (r, i) { return teamCard(r, i, true); }).join('');
  }

  function renderStats(rows) {
    var grid = document.querySelector('.stats-grid');
    if (!grid || !rows) return;
    grid.innerHTML = rows.map(function (r, i) {
      var delay = i ? ' reveal-delay-' + i : '';
      return '<div class="stat reveal visible' + delay + '">'
        + '<span class="stat-num" data-count="' + esc(r.value) + '" data-suffix="' + esc(r.suffix || '') + '">0</span>'
        + '<span class="stat-label">' + esc(r.label) + '</span></div>';
    }).join('');
    if (typeof window.OA_runCounters === 'function') window.OA_runCounters(true);
  }

  function renderGallery(rows) {
    var grid = document.querySelector('.archive-grid');
    if (!grid || !rows) return;
    grid.innerHTML = rows.map(function (r) {
      return '<figure class="arc-item reveal visible" data-cat="' + esc(r.category) + '">'
        + '<img src="' + esc(r.image_url) + '" alt="' + esc(r.alt || r.caption) + '" loading="lazy">'
        + '<figcaption>' + esc(r.caption) + '</figcaption></figure>';
    }).join('');
    if (typeof window.OA_resetFilters === 'function') window.OA_resetFilters();
  }

  function renderTestimonials(rows) {
    var grid = document.querySelector('.testimony-grid');
    if (!grid || !rows) return;
    grid.innerHTML = rows.map(function (r, i) {
      var delay = i ? ' reveal-delay-' + i : '';
      return '<blockquote class="tq reveal visible' + delay + '">'
        + '<span class="tq-mark" aria-hidden="true">&ldquo;</span>'
        + '<p>' + esc(r.quote) + '</p>'
        + '<footer><span class="tq-name">' + esc(r.name) + '</span>'
        + '<span class="tq-role">' + esc(r.role) + '</span></footer></blockquote>';
    }).join('');
  }

  function renderNotes(rows) {
    var grid = document.querySelector('.notes-grid');
    if (!grid || !rows) return;
    grid.innerHTML = rows.map(function (r, i) {
      var delay = i ? ' reveal-delay-' + i : '';
      return '<article class="note reveal visible' + delay + '">'
        + '<div class="note-meta"><span class="note-cat">' + esc(r.category) + '</span><span>' + esc(r.read_time) + '</span></div>'
        + '<h3>' + esc(r.title) + '</h3><p>' + esc(r.excerpt) + '</p>'
        + '<a class="note-link" href="#contact">Discuss this note <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a></article>';
    }).join('');
  }

  function renderFaqs(rows) {
    var list = document.querySelector('.faq-list');
    if (!list || !rows) return;
    list.innerHTML = rows.map(function (r, i) {
      var id = 'faq' + (i + 1);
      return '<div class="faq-item">'
        + '<button class="faq-q" type="button" aria-expanded="false" aria-controls="' + id + '">'
        + esc(r.question)
        + '<span class="faq-icon"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg></span></button>'
        + '<div class="faq-a" id="' + id + '" role="region"><p>' + esc(r.answer) + '</p></div></div>';
    }).join('');
  }

  function paint(bundle) {
    if (!bundle || !bundle.settings) return;
    applyContacts(bundle.settings);
    applyCopy(bundle.settings.copy || {}, bundle.settings);
    renderPractices(bundle.practice_areas);
    renderTags(bundle.practice_tags);
    renderSteps(bundle.process_steps);
    renderIp(bundle.ip_items);
    renderDisputes(bundle.dispute_cards);
    renderTeam(bundle.team_members);
    renderStats(bundle.stats);
    renderGallery(bundle.gallery_items);
    renderTestimonials(bundle.testimonials);
    renderNotes(bundle.notes);
    renderFaqs(bundle.faqs);
  }

  function client() {
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    return window.supabase.createClient(cfg.url, cfg.anonKey);
  }

  var TABLES = [
    'firm_settings', 'practice_areas', 'practice_tags', 'process_steps',
    'ip_items', 'dispute_cards', 'team_members', 'stats', 'gallery_items',
    'testimonials', 'notes', 'faqs'
  ];

  async function fetchAll(sb) {
    var bundle = {};
    var results = await Promise.all([
      sb.from('firm_settings').select('*').eq('id', 1).maybeSingle(),
      sb.from('practice_areas').select('*').order('sort_order'),
      sb.from('practice_tags').select('*').order('sort_order'),
      sb.from('process_steps').select('*').order('sort_order'),
      sb.from('ip_items').select('*').order('sort_order'),
      sb.from('dispute_cards').select('*').order('sort_order'),
      sb.from('team_members').select('*').order('sort_order'),
      sb.from('stats').select('*').order('sort_order'),
      sb.from('gallery_items').select('*').order('sort_order'),
      sb.from('testimonials').select('*').order('sort_order'),
      sb.from('notes').select('*').order('sort_order'),
      sb.from('faqs').select('*').order('sort_order')
    ]);
    var keys = [
      'settings', 'practice_areas', 'practice_tags', 'process_steps',
      'ip_items', 'dispute_cards', 'team_members', 'stats', 'gallery_items',
      'testimonials', 'notes', 'faqs'
    ];
    results.forEach(function (res, i) {
      if (res.error) return;
      bundle[keys[i]] = keys[i] === 'settings' ? res.data : (res.data || []);
    });
    return bundle;
  }

  window.OA_saveEnquiry = function (payload) {
    var sb = client();
    if (!sb || !payload) return Promise.resolve();
    return sb.from('enquiries').insert({
      full_name: payload.full_name || '',
      phone: payload.phone || '',
      email: payload.email || '',
      service: payload.service || '',
      message: payload.message || ''
    });
  };

  async function boot() {
    var sb = client();
    if (!sb) return;
    try {
      var bundle = await fetchAll(sb);
      paint(bundle);
    } catch (err) {
      /* Keep the static HTML if the network is down. */
    }

    try {
      var channel = sb.channel('oa-live');
      TABLES.forEach(function (table) {
        channel = channel.on('postgres_changes', { event: '*', schema: 'public', table: table }, function () {
          fetchAll(sb).then(paint);
        });
      });
      channel.subscribe();
    } catch (err) { /* realtime optional */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
