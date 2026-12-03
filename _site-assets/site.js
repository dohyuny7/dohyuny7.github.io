/* Scroll progress bar with car marker — runs on every page. */
(function () {
  const fill = document.getElementById('progress-fill');
  const marker = document.getElementById('progress-marker');
  if (!fill || !marker) return;

  function update() {
    const scrollTop = window.scrollY;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const pct = height > 0 ? Math.min(100, Math.max(0, (scrollTop / height) * 100)) : 0;
    fill.style.width = pct + '%';
    marker.style.left = pct + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

function wireImageSkeleton(img) {
  const wrap = img.closest('.card-image');
  function mark() {
    img.classList.add('is-loaded');
    if (wrap) wrap.classList.add('is-loaded');
  }
  if (img.complete && img.naturalWidth > 0) {
    mark();
  } else {
    img.addEventListener('load', mark);
    img.addEventListener('error', mark);
  }
}

function wireAllImageSkeletons(root) {
  (root || document).querySelectorAll('img').forEach(wireImageSkeleton);
}

document.addEventListener('DOMContentLoaded', function () {
  wireAllImageSkeletons(document);
});

/* Renders a project's markdown file into #content.
   Expects a data-md attribute on the <main id="content"> element
   pointing at the markdown file, relative to the current page. */

(function () {
  const el = document.getElementById('content');
  if (!el) return;

  const src = el.getAttribute('data-md');
  if (!src) return;

  fetch(src)
    .then(function (res) {
      if (!res.ok) throw new Error('Could not load ' + src);
      return res.text();
    })
    .then(function (md) {
      el.innerHTML = marked.parse(md, { gfm: true, breaks: false });
      floatTaggedFigures(el);
      pairAdjacentImages(el);
      wireAllImageSkeletons(el);
      wireLightbox(el);
      document.title = deriveTitle(el) + ' \u2014 Dohyun Yang';
    })
    .catch(function (err) {
      el.innerHTML =
        '<div class="loading-state">Could not load this page\u2019s content (' +
        err.message +
        ').</div>';
      console.error(err);
    });

  // Two consecutive images render side by side rather than stacked
  // full-width. Markdown puts consecutive image lines (no blank line
  // between) into ONE <p> with multiple <img> children, so first split
  // those into individual <p> tags, then pair up neighbors.
  function pairAdjacentImages(root) {
    root.querySelectorAll('p').forEach(function (p) {
      const imgs = Array.from(p.children).filter(function (c) { return c.tagName === 'IMG'; });
      if (imgs.length > 1 && imgs.length === p.children.length) {
        imgs.forEach(function (img) {
          const wrapper = document.createElement('p');
          wrapper.appendChild(img);
          p.parentNode.insertBefore(wrapper, p);
        });
        p.remove();
      }
    });

    const isFig = function (p) {
      return p && p.tagName === 'P' && p.children.length === 1 &&
        p.children[0].tagName === 'IMG' && !p.classList.contains('fig-float');
    };
    Array.from(root.querySelectorAll('p')).forEach(function (p) {
      if (!isFig(p) || p.parentNode.classList.contains('img-pair')) return;
      const run = [p];
      while (run.length < 3 && isFig(run[run.length - 1].nextElementSibling)) {
        run.push(run[run.length - 1].nextElementSibling);
      }
      if (run.length < 2) return;
      const row = document.createElement('div');
      row.className = 'img-pair img-row-' + run.length;
      p.parentNode.insertBefore(row, p);
      run.forEach(function (q) { row.appendChild(q); });
    });
  }

  // ![alt](src "right") or "left" floats a figure beside the text that
  // follows it; add "narrow" for portrait photos.
  function floatTaggedFigures(root) {
    root.querySelectorAll('img[title]').forEach(function (img) {
      const words = img.title.split(/\s+/);
      const side = words.indexOf('left') >= 0 ? 'left' : words.indexOf('right') >= 0 ? 'right' : null;
      if (!side) return;
      img.removeAttribute('title');
      let p = img.parentElement;
      if (p.tagName !== 'P' || p.children.length > 1) {
        const wrap = document.createElement('p');
        p.parentNode.insertBefore(wrap, p);
        wrap.appendChild(img);
        if (!p.textContent.trim() && !p.children.length) p.remove();
        p = wrap;
      }
      p.classList.add('fig-float', 'fig-' + side);
      if (words.indexOf('narrow') >= 0) p.classList.add('fig-narrow');
      // "crop" shows a 4:3 window, "square" a 1:1 window; "y60" moves it 60% down.
      // The lightbox still opens the full photo.
      if (words.indexOf('crop') >= 0) p.classList.add('fig-crop');
      if (words.indexOf('square') >= 0) p.classList.add('fig-square');
      words.forEach(function (w) {
        if (/^y\d+$/.test(w)) img.style.objectPosition = '50% ' + w.slice(1) + '%';
      });
    });
  }

  // Click any figure to view it full size; click again or Esc to close.
  function wireLightbox(root) {
    const dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    const big = document.createElement('img');
    dialog.appendChild(big);
    document.body.appendChild(dialog);
    dialog.addEventListener('click', function () { dialog.close(); });
    root.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('click', function () {
        big.src = img.src;
        big.alt = img.alt;
        dialog.showModal();
      });
    });
  }

  function deriveTitle(root) {
    const h1 = root.querySelector('h1');
    return h1 ? h1.textContent.trim() : 'Project';
  }
})();
