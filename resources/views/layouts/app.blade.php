<!doctype html>
<html lang="id" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="csrf-token" content="{{ csrf_token() }}">
<title>Rakitopia Scratch</title>
<link rel="icon" type="image/png" href="/icon.png">
<script>
  document.documentElement.dataset.theme = localStorage.getItem('theme') || 'light';
  document.documentElement.lang = localStorage.getItem('lang') || 'id';
</script>
<link rel="stylesheet" href="/css/app.css">
</head>
<body>
<header class="hd">
  <a class="brand" href="/"><img src="/logo.png" alt="Rakitopia"></a>

  <nav class="tabs" id="tabs">
    <i class="pill"></i>
    <a class="tab {{ request()->is('admin*') ? '' : 'on' }}" href="/">
      <svg viewBox="0 0 24 24"><line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.98 3.59C2.6 9.42 2 14.46 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.41-1.41A2 2 0 0 1 9.83 16h4.34a2 2 0 0 1 1.42.59L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.55-.6-6.58-.69-7.26A4 4 0 0 0 17.32 5z"/></svg>
      <span data-i18n="nav.studio"></span>
    </a>
    <a class="tab {{ request()->is('admin*') ? 'on' : '' }}" href="/admin">
      <svg viewBox="0 0 24 24"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg>
      <span data-i18n="nav.admin"></span>
    </a>
  </nav>

  <div class="tools">
    <div class="lg" id="lang">
      <i class="lg-pill"></i>
      <button data-l="id" aria-label="Bahasa Indonesia">
        <svg class="fl" viewBox="0 0 3 2"><rect width="3" height="1" fill="#e70011"/><rect y="1" width="3" height="1" fill="#fff"/></svg>ID
      </button>
      <button data-l="en" aria-label="English">
        <svg class="fl" viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice"><clipPath id="ukA"><path d="M0 0v30h60V0z"/></clipPath><clipPath id="ukB"><path d="M30 15h30v15zv15H0zH0V0zV0h30z"/></clipPath><g clip-path="url(#ukA)"><path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30m0-30L0 30" clip-path="url(#ukB)" stroke="#c8102e" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#c8102e" stroke-width="6"/></g></svg>EN
      </button>
    </div>

    <button id="theme" class="dn" role="switch" aria-checked="false" aria-label="Day / Night">
      <i class="sk sd"></i><i class="sk ss"></i><i class="sk sn"></i>
      <i class="st t1"></i><i class="st t2"></i><i class="st t3"></i><i class="st t4"></i><i class="st t5"></i><i class="st t6"></i><i class="st t7"></i><i class="st t8"></i><i class="sh"></i>
      <i class="c c1"></i><i class="c c2"></i><i class="c c3"></i><i class="c c4"></i><i class="bd b1"></i><i class="bd b2"></i>
      <span class="k"><span class="sun"><i class="ey e1"></i><i class="ey e2"></i><i class="sm"></i></span><span class="moon"><i></i><i></i><i></i><i></i></span></span>
      <i class="hl ha"></i><i class="pn1"></i><i class="pn2"></i><span class="hs"><i class="ch"></i><i class="ro"></i><i class="wn"></i><i class="dr"></i></span><span class="wm"><i class="tw"></i><i class="bl"></i></span><i class="hl hb"></i>
      <i class="ff f1"></i><i class="ff f2"></i><i class="ff f3"></i><i class="ff f4"></i>
    </button>
  </div>
</header>
<main>@yield('content')</main>
<div id="toast"></div>
<script src="/js/i18n.js"></script>
<script src="/js/ui.js"></script>
@stack('js')
</body>
</html>
