$(document).ready(function () {
  $('[data-bind]').each(function () {
    let key = $(this).attr('data-bind');
    $(this).text(SITE[key]);
  });

  $('[data-src]').each(function () {
    let key = $(this).attr('data-src');
    $(this).attr('src', SITE[key]);
  });

  $('[data-link="email"]').attr('href', 'mailto:' + SITE.email).text(SITE.email);
  $('[data-link="github"]').attr('href', SITE.github).text(SITE.github.replace('https://', ''));
  $('#pdfBtn').attr('href', SITE.portfolioPdf);
  $('#year').text(new Date().getFullYear());

  let lineNo = 0;
  let charNo = 0;
  let isDeleting = false;
  let wait = 0;

  setInterval(function () {
    if (wait > 0) {
      wait = wait - 1;
      return;
    }
    let text = SITE.typed[lineNo];
    if (isDeleting == false) {
      charNo = charNo + 1;
      if (charNo == text.length) {
        isDeleting = true;
        wait = 15;
      }
    } else {
      charNo = charNo - 1;
      if (charNo == 0) {
        isDeleting = false;
        lineNo = lineNo + 1;
        if (lineNo == SITE.typed.length) {
          lineNo = 0;
        }
      }
    }
    $('#typed').text(text.substring(0, charNo));
  }, 100);

  setInterval(function () {
    $('.caret').toggleClass('off');
  }, 500);

  for (let i = 0; i < SKILLS.length; i++) {
    let s = SKILLS[i];
    let card = $('<li class="skill"></li>').appendTo('#skillGrid');
    let logo = $('<div class="logo"></div>').appendTo(card);
    $('<b></b>').text(s.name).appendTo(card);
    $('<div class="bar"><i></i></div>').appendTo(card);
    $('<span class="pct">0%</span>').appendTo(card);
    $('<img>').attr({ src: s.logo, alt: s.name + ' 로고' })
      .on('error', function () {
        $(this).replaceWith('<span class="fallback">' + s.name.charAt(0) + '</span>');
      })
      .appendTo(logo);
    card.attr('data-level', s.level);
  }

  let skillsPlayed = false;

  let playSkills = function () {
    skillsPlayed = true;
    $('.skill').each(function () {
      let level = Number($(this).attr('data-level'));
      let pct = $(this).find('.pct');
      $(this).find('.bar i').animate({ width: level + '%' }, 1300);
      let n = 0;
      let timer = setInterval(function () {
        n = n + 1;
        pct.text(n + '%');
        if (n >= level) { clearInterval(timer); }
      }, 1300 / level);
    });
  };

  let total = SITE.portfolioPages;
  let currentPage = 1;

  let pageSrc = function (n) {
    let num = n < 10 ? '0' + n : '' + n;
    return SITE.portfolioDir + 'page-' + num + '.' + SITE.portfolioExt;
  };

  $('#pfTotal').text(total);

  for (let i = 1; i <= total; i++) {
    $('<button type="button" class="pf-thumb"><img alt=""></button>')
      .find('img').attr('src', pageSrc(i)).end()
      .click(function () { showPage(i); })
      .appendTo('#pfThumbs');
  }

  let showPage = function (num) {
    currentPage = num;
    if (currentPage < 1) { currentPage = total; }
    if (currentPage > total) { currentPage = 1; }
    $('#pfImg').css('opacity', 0.15).attr('src', pageSrc(currentPage));
    $('#pfCur').text(currentPage);
    $('.pf-thumb').removeClass('active');
    let thumb = $('.pf-thumb').eq(currentPage - 1).addClass('active');
    let box = $('#pfThumbs');
    box.animate({ scrollLeft: box.scrollLeft() + thumb.position().left - box.width() / 2 + thumb.width() / 2 }, 300);
  };

  $('#pfImg').on('load', function () {
    $('#pfStatus').hide();
    $(this).animate({ opacity: 1 }, 300);
  });

  $('#pfImg').on('error', function () {
    $('#pfStatus').show().html('이미지를 찾을 수 없어요.<br>' + pageSrc(currentPage) + ' 파일이 있는지 확인해 주세요.');
  });

  $('#pfPrev').click(function () { showPage(currentPage - 1); });
  $('#pfNext').click(function () { showPage(currentPage + 1); });

  let startX = 0;

  $('#pfViewer').on('touchstart', function (event) {
    startX = event.originalEvent.touches[0].clientX;
  }).on('touchend', function (event) {
    let diff = event.originalEvent.changedTouches[0].clientX - startX;
    if (diff < -50) { showPage(currentPage + 1); }
    if (diff > 50) { showPage(currentPage - 1); }
  });

  $('#pfViewer').click(function () { openLightbox(pageSrc(currentPage)); });

  showPage(1);

  let openLightbox = function (src) {
    $('#lbImg').attr('src', src);
    $('#lightbox').fadeIn(300);
  };

  let closeLightbox = function () {
    $('#lightbox').fadeOut(200);
  };

  $('#lbClose').click(closeLightbox);

  $('#lightbox').click(function (event) {
    if (event.target == this) { closeLightbox(); }
  });

  $(document).keydown(function (event) {
    if (event.key == 'Escape') { closeLightbox(); }
  });

  $('#contactForm').submit(function () {
    if ($('#cHoney').val() != '') { return false; }
    let name = $('#cName').val();
    let mail = $('#cMail').val();
    let text = $('#cMsg').val();
    let subject = '[포트폴리오 문의] ' + name + '님의 메시지';
    let body = text + '\n\n- ' + name + ' (' + mail + ')';
    location.href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    $('#formMsg').text('메일 앱이 열리면 “보내기”를 눌러 주세요.');
    return false;
  });

  let typeInto = function (box, text) {
    let i = 0;
    box.text('');
    let timer = setInterval(function () {
      i++;
      box.text(text.substring(0, i));
      if (i >= text.length) { clearInterval(timer); }
    }, 45);
  };

  let sections = ['about', 'skills', 'portfolio', 'contact'];

  let onScroll = function () {
    let top = $(window).scrollTop();
    let bottom = top + $(window).height();
    let current = 'about';
    for (let i = 0; i < sections.length; i++) {
      let sectionTop = $('#' + sections[i]).offset().top;
      if (sectionTop - top <= $(window).height() * 0.35) { current = sections[i]; }
    }
    if (bottom >= $(document).height() - 4) { current = 'contact'; }
    $('.menu a').removeClass('active');
    $('.menu a[data-nav="' + current + '"]').addClass('active');
    $('.reveal').each(function () {
      if ($(this).hasClass('in') == false && $(this).offset().top < bottom - 60) {
        $(this).addClass('in').animate({ opacity: 1 }, 800);
      }
    });
    if (skillsPlayed == false && $('#skillGrid').offset().top < bottom - 80) {
      playSkills();
    }
  };

  $(window).scroll(onScroll);
  $(window).resize(onScroll);
  onScroll();

  $('.menu a').click(function () {
    let target = $($(this).attr('href'));
    $('html, body').animate({ scrollTop: target.offset().top - 20 }, 500);
    return false;
  });

  $(window).scrollTop(0);

  let entered = false;

  typeInto($('#introText'), SITE.introTalk);

  let enterSite = function () {
    if (entered == true) { return; }
    entered = true;
    $('#intro').fadeOut(500, function () {
      $('body').removeClass('locked');
    });
  };

  let opened = false;

  $('#introDoor').click(function () {
    if (opened == true) { return; }
    opened = true;
    let door = $('#introDoor');
    let ch = $('.intro-walker');
    let stage = $('.intro-stage');
    $('#intro').addClass('open');
    setTimeout(function () {
      let dx = (door.offset().left + door.width() / 2) - (ch.offset().left + ch.width() / 2);
      ch.addClass('walk').css('transform', 'translateX(' + dx + 'px) scale(0.3)');
    }, 500);
    setTimeout(function () {
      let ox = door.offset().left + door.width() / 2 - stage.offset().left;
      let oy = door.offset().top + door.height() / 2 - stage.offset().top;
      stage.css('transform-origin', ox + 'px ' + oy + 'px').addClass('zoom');
    }, 1400);
    setTimeout(enterSite, 2100);
  });

  $('#introSkip').click(enterSite);
});
