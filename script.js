// 인트로 애니메이션을 사용할 수 있는지 확인
setTimeout(function () { document.documentElement.classList.remove('entering'); }, 4200);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!reducedMotion.matches && Element.prototype.animate) {
  document.documentElement.classList.add('entering');
}

document.addEventListener('DOMContentLoaded', function () {
  const page = document.documentElement;
  const stage = document.querySelector('.stage');
  const opening = document.querySelector('#opening');
  const name = document.querySelector('#replayIntro');
  const project = document.querySelector('.project');
  const hero = document.querySelector('.hero');
  const backButton = document.querySelector('#back');
  const storage = document.querySelector('#store');
  const film = storage.querySelector('video');
  const works = document.querySelectorAll('.work');
  const items = document.querySelectorAll('[data-i]');

  const titles = ['Melon', 'Emoticons', 'Wedding', 'Christmas Market'];
  const descriptions = [
    'Web redesign',
    'Character illustrations',
    'Wedding film editing',
    'Christmas market editorial card news'
  ];

  let current = null;
  let busy = false;

  // 1. 인트로
  function setupIntro() {
    if (!page.classList.contains('entering')) {
      opening.remove();
      name.disabled = true;
      name.removeAttribute('title');
      name.setAttribute('aria-label', 'siyeon p.');
      return;
    }

    const introTemplate = opening.cloneNode(true);

    name.addEventListener('click', function () {
      if (page.classList.contains('entering')) return;

      window.scrollTo(0, 0);
      const intro = introTemplate.cloneNode(true);

      stage.before(intro);
      page.classList.add('entering');
      showIntro(intro);
    });

    if (document.fonts) {
      document.fonts.load('700 64px Arial', 'siyeon p.').then(
        function () { showIntro(opening); },
        function () { showIntro(opening); }
      );
    } else {
      showIntro(opening);
    }
  }

  function showIntro(cover) {
    if (!page.classList.contains('entering')) {
      cover.remove();
      return;
    }

    const animations = [];
    let ended = false;

    function skipIntro(event) {
      if (['Escape', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        finishIntro();
      }
    }

    function finishIntro() {
      if (ended) return;

      ended = true;
      const focused = document.activeElement === cover;

      page.classList.remove('entering');
      animations.forEach(animation => animation.cancel());
      name.style.removeProperty('visibility');
      stage.inert = false;
      cover.remove();

      document.removeEventListener('keydown', skipIntro);
      window.removeEventListener('resize', finishIntro);

      if (focused) name.focus({ preventScroll: true });
    }

    function animate(element, frames, duration, delay = 0, easing = 'cubic-bezier(.22,.75,.22,1)') {
      const animation = element.animate(frames, {
        duration: duration,
        delay: delay,
        easing: easing,
        fill: 'both'
      });

      animations.push(animation);
      return animation;
    }

    setTimeout(finishIntro, 3600);

    try {
      stage.inert = true;
      cover.onclick = finishIntro;
      document.addEventListener('keydown', skipIntro);
      window.addEventListener('resize', finishIntro);

      // 모바일과 태블릿: 이름은 인트로에서만 표시
      if (window.matchMedia('(max-width: 1024px)').matches) {
        const introName = cover.querySelector('.mobile-intro-name');
        Array.from('Siyeon p.').forEach(function (letter, index) {
          const glyph = document.createElement('span');
          glyph.textContent = letter;
          introName.append(glyph);
          animate(glyph, [{ opacity: 0 }, { opacity: 1 }], 1, 180 + index * 110, 'steps(1,end)');
        });
        animate(cover, [{ opacity: 1 }, { opacity: 0 }], 250, 2500).onfinish = finishIntro;
        return;
      }

      // 이름을 한 글자씩 표시
      const stops = [0, 205, 315, 425, 535, 645, 755, 755, 865, 975];
      const letters = [];

      Array.from('siyeon p.').forEach(function (letter, index) {
        const span = document.createElement('span');
        span.className = letter === '.' ? 'glyph period' : 'glyph';
        span.textContent = letter;
        span.style.setProperty('--begin', stops[index] + 'ms');
        span.style.setProperty('--hold', (stops[index + 1] - stops[index]) + 'ms');
        letters.push(span);
      });

      name.replaceChildren(...letters);

      // 화면 가운데에서 왼쪽으로 이동
      const rect = name.getBoundingClientRect();
      const centerX = innerWidth / 2;
      const centerY = innerHeight / 2;
      const moveX = centerX - rect.left - rect.width / 2;
      const moveY = centerY - rect.top - rect.height;
      const scale = Math.min(innerWidth * .76 / rect.height, innerHeight * .34 / rect.width);

      const start = 'translate(calc(-50% + ' + moveX + 'px), calc(-50% + ' + moveY + 'px)) rotate(0deg) translateX(0%) scale(' + scale + ')';

      name.style.visibility = 'visible';

      letters.forEach(function (letter, index) {
        const color = letter.classList.contains('period') ? '#f00' : '#080808';

        animate(letter, [
          { color: 'transparent' },
          { color: color }
        ], 1, stops[index + 1], 'steps(1,end)');
      });

      const period = letters[letters.length - 1];

      animations.push(period.animate([
        { color: '#f00' },
        { color: '#080808' }
      ], {
        duration: 430,
        delay: 1825,
        fill: 'forwards'
      }));

      animate(name, [
        { transform: start },
        { transform: 'translate(-50%,-50%) rotate(-90deg) translateX(50%) scale(1)' }
      ], 800, 1680, 'cubic-bezier(.65,0,.18,1)');

      cover.querySelectorAll('span:not(.stroke)').forEach(function (element) {
        animate(element, [{ opacity: 1 }, { opacity: 0 }], 230, 1365);
      });

      // 작업물 순서대로 등장
      Array.from(stage.children).forEach(function (element) {
        if (element === name) return;

        if (element.classList.contains('work')) {
          const box = element.getBoundingClientRect();
          const transform = getComputedStyle(element).transform;
          const x = (centerX - box.left - box.width / 2) * .45;
          const y = (centerY - box.top - box.height / 2) * .45;
          const from = 'translate(' + x + 'px,' + y + 'px) scale(.74)';

          animate(element, [
            {
              opacity: 0,
              translate: '0 0',
              transform: from + ' ' + (transform === 'none' ? '' : transform)
            },
            { opacity: 1, transform: transform }
          ], 540, 1965 + Number(element.dataset.i) * 95);
        } else {
          animate(element, [{ opacity: 0 }, { opacity: 1 }], 430, 2265);
        }
      });

      animate(cover, [{ opacity: 1 }, { opacity: 0 }], 160, 2665).onfinish = finishIntro;

    } catch (error) {
      finishIntro();
    }
  }

  // 2. 작업물 마우스 오버
  function focusWork(index) {
    works.forEach(function (work) {
      work.classList.toggle('active', work.dataset.i === index);
    });
  }

  items.forEach(function (item) {
    if (item.classList.contains('work')) {
      item.onmouseenter = function () { focusWork(item.dataset.i); };
      item.onmouseleave = function () { focusWork(null); };
      item.onfocus = function () { focusWork(item.dataset.i); };
      item.onblur = function () { focusWork(null); };
    }

    item.onclick = function () {
      openProject(Number(item.dataset.i));
    };
  });

  // 3. 작업물 상세 페이지 전환
  function fly(from, to, art, done) {
    if (!Element.prototype.animate || reducedMotion.matches) {
      done();
      return;
    }

    const zoom = document.createElement('div');
    zoom.className = 'zoom';
    zoom.innerHTML = art.innerHTML;

    const style = getComputedStyle(art);

    Object.assign(zoom.style, {
      background: style.background,
      color: style.color,
      left: to.left + 'px',
      top: to.top + 'px',
      width: to.width + 'px',
      height: to.height + 'px',
      fontSize: style.fontSize,
      transformOrigin: '0 0',
      willChange: 'transform',
      contain: 'layout paint'
    });

    if (to.width > from.width) {
      zoom.style.fontSize = getComputedStyle(hero).fontSize;
    }

    document.body.append(zoom);

    const x = from.left - to.left;
    const y = from.top - to.top;
    const scaleX = from.width / to.width;
    const scaleY = from.height / to.height;
    const start = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scaleX + ',' + scaleY + ')';

    const animation = zoom.animate([
      { transform: start },
      { transform: 'translate3d(0,0,0) scale(1,1)' }
    ], {
      duration: 420,
      easing: 'cubic-bezier(.2,.75,.25,1)',
      fill: 'both'
    });

    animation.onfinish = function () {
      done();
      zoom.remove();
    };
  }

  function transitionDetail(openingDetail, art) {
    const thumbnail = art.parentElement;
    const animations = [];

    function finish() {
      stage.inert = openingDetail;
      project.classList.toggle('open', openingDetail);
      project.style.visibility = openingDetail ? 'visible' : 'hidden';
      project.style.removeProperty('pointer-events');

      animations.forEach(animation => animation.cancel());

      if (!openingDetail) {
        if (current === 2) {
          storage.append(film);
          film.load();
        }

        current = null;
        focusWork(null);
      }

      busy = false;

      if (openingDetail) {
        backButton.focus({ preventScroll: true });
      } else {
        thumbnail.focus({ preventScroll: true });
      }
    }

    if (!project.animate || reducedMotion.matches) {
      finish();
      return;
    }

    function play(element, frames, duration, delay = 0, easing = 'cubic-bezier(.22,.75,.22,1)') {
      animations.push(element.animate(frames, {
        duration: duration,
        delay: delay,
        easing: easing,
        fill: 'both'
      }));
    }

    stage.classList.remove('hidden');
    project.style.visibility = 'visible';
    project.style.pointerEvents = 'none';

    try {
      if (openingDetail) {
        play(thumbnail, [{ scale: '1' }, { scale: '1.16' }], 350);
        play(project, [{ opacity: 0 }, { opacity: 1 }], 320, 40, 'ease-in-out');

        let content = document.querySelector('#melFrame .mel-image');

        if (current === 1) content = document.querySelector('#emojiGallery');
        if (current === 2) content = hero;

        play(content, [
          { transform: 'translate3d(0,18px,0) scale(.96)' },
          { transform: 'translate3d(0,0,0) scale(1)' }
        ], 490);

      } else {
        play(project, [{ opacity: 1 }, { opacity: 0 }], 250, 0, 'ease-in-out');
        play(thumbnail, [{ scale: '1.08' }, { scale: '1' }], 320);
      }

      Promise.all(animations.map(animation => animation.finished)).then(finish, finish);

    } catch (error) {
      finish();
    }
  }

  function openProject(index) {
    if (busy || current !== null) return;

    busy = true;
    current = index;

    const art = document.querySelector('.work[data-i="' + index + '"] .art');
    const rect = art.getBoundingClientRect();
    const style = getComputedStyle(art);

    hero.innerHTML = art.innerHTML;
    hero.style.background = style.background;
    hero.style.color = style.color;

    project.querySelector(':scope > h1').textContent = titles[index];
    project.querySelector(':scope > p').textContent = descriptions[index];
    document.querySelector('#number').textContent = '0' + (index + 1) + ' / 04';

    project.classList.add('open');
    project.scrollTop = 0;
    project.style.visibility = 'hidden';

    hero.classList.toggle('film', index === 2);
    project.classList.toggle('melon', index === 0);
    project.classList.toggle('emotes', index === 1);

    if (index === 2) {
      hero.replaceChildren(film);
      film.load();
    }

    if (index !== 3) {
      transitionDetail(true, art);
      return;
    }

    const target = hero.getBoundingClientRect();
    stage.classList.add('hidden');

    fly(rect, target, art, function () {
      stage.inert = true;
      stage.classList.remove('hidden');
      project.style.visibility = 'visible';
      busy = false;
      backButton.focus();
    });
  }

  function closeProject() {
    if (busy || current === null) return;

    busy = true;
    const art = document.querySelector('.work[data-i="' + current + '"] .art');

    if (current === 2) film.pause();

    if (current !== 3) {
      transitionDetail(false, art);
      return;
    }

    const rect = hero.getBoundingClientRect();
    hero.innerHTML = art.innerHTML;

    stage.classList.add('hidden');
    project.classList.remove('open');

    fly(rect, art.getBoundingClientRect(), art, function () {
      stage.inert = false;
      stage.classList.remove('hidden');
      focusWork(null);
      current = null;
      busy = false;
      art.parentElement.focus({ preventScroll: true });
    });
  }

  backButton.onclick = closeProject;

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeProject();
  });

  // 4. 작업물 3D 마우스 효과
  function setupTilt() {
    const mouse = matchMedia('(hover:hover) and (pointer:fine)');

    if (!mouse.matches || reducedMotion.matches) return;

    works.forEach(function (work) {
      let frame = 0;

      function reset() {
        cancelAnimationFrame(frame);
        work.classList.remove('tilting');

        ['--rx', '--ry', '--rz'].forEach(function (property) {
          work.style.setProperty(property, '0deg');
        });
      }

      work.addEventListener('pointermove', function (event) {
        if (busy || current !== null) return;

        const rect = work.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
        const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));

        cancelAnimationFrame(frame);

        frame = requestAnimationFrame(function () {
          work.classList.add('tilting');
          work.style.setProperty('--rx', -y * 9 + 'deg');
          work.style.setProperty('--ry', x * 12 + 'deg');
          work.style.setProperty('--rz', x * 3 + 'deg');
        });
      });

      work.addEventListener('pointerleave', reset);
      work.addEventListener('click', reset, true);
    });
  }

  // 5. About
  const aboutButton = document.querySelector('#aboutToggle');
  const aboutCopy = document.querySelector('#aboutCopy');
  const hover = matchMedia('(hover:hover) and (pointer:fine)');
  let pinned = false;

  function showAbout(show) {
    stage.classList.toggle('about-open', show);
    aboutButton.setAttribute('aria-expanded', String(show));
    aboutCopy.setAttribute('aria-hidden', String(!show));
  }

  aboutButton.addEventListener('pointerenter', function () {
    if (hover.matches) showAbout(true);
  });

  aboutButton.addEventListener('pointerleave', function () {
    if (hover.matches && !pinned) showAbout(false);
  });

  aboutButton.addEventListener('click', function () {
    pinned = !pinned;
    showAbout(pinned);
  });

  aboutButton.addEventListener('blur', function () {
    if (!pinned && !aboutButton.matches(':hover')) showAbout(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      pinned = false;
      showAbout(false);
    }
  });

  document.addEventListener('pointerdown', function (event) {
    if (pinned && !aboutButton.contains(event.target) &&
      !aboutCopy.contains(event.target) && !event.target.closest('.contact')) {
      pinned = false;
      showAbout(false);
    }
  });

  // 6. 이메일 연락처
  const email = document.querySelector('#gmailCompose');
  const mailBox = document.querySelector('#otherMail');

  email.addEventListener('click', function () {
    mailBox.hidden = false;
  });

  mailBox.querySelector('button').addEventListener('click', function () {
    mailBox.hidden = true;
    email.focus();
  });

  document.addEventListener('click', function (event) {
    if (!email.contains(event.target) && !mailBox.contains(event.target)) {
      mailBox.hidden = true;
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !mailBox.hidden) {
      mailBox.hidden = true;
      email.focus();
    }
  });

  // 7. 멜론 사이트 주소 (완성 후 입력)
  const melonURL = '';
  const visit = document.querySelector('#melVisit');

  if (melonURL.startsWith('https://') || melonURL.startsWith('http://')) {
    visit.href = melonURL;
    visit.hidden = false;
  }

  setupTilt();
  setupIntro();
});
