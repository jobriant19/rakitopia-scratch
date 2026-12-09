@extends('layouts.app')
@section('content')
<div class="bar">
  <label class="nm" for="title">
    <svg class="ic" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>
    <input type="text" id="title" data-ph="s.title" maxlength="80">
  </label>
  <button class="btn g bi" id="save"><svg class="ic" viewBox="0 0 24 24"><path d="M5 3h11l4 4v13a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M8 3v5h7V3M7 21v-7h10v7"/></svg><span data-i18n="s.save"></span></button>
  <button class="btn v bi" id="def"><svg class="ic" viewBox="0 0 24 24"><path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5"/></svg><span data-i18n="s.def"></span></button>
  <button class="btn o bi" id="new"><svg class="ic" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M12 11v6M9 14h6"/></svg><span data-i18n="s.new"></span></button>
  <button class="btn bi" id="run"><svg class="ic" viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg><span data-i18n="s.run"></span></button>
  <button class="btn r bi" id="stop" style="display:none"><svg class="ic" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg><span data-i18n="s.stop"></span></button>
  <a class="btn" id="play" target="_blank" data-i18n="s.play" style="display:none"></a>
</div>
<div class="grid">
  <aside class="pn" id="palp">
    <h3 class="ttl"><i class="bh"><svg class="ic" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/></svg></i><span data-i18n="s.blocks"></span></h3>
    <div id="pal"></div>
    <small class="mut tip"><i class="wi"><svg class="ic" viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg></i><span data-i18n="s.hint"></span></small>
  </aside>
  <section class="pn">
    <div class="zones">
      @foreach (['start', 'key', 'collect', 'hit'] as $z)
        <div class="zone" id="z-{{ $z }}">
          <div class="hat h-{{ $z }}"><i class="hi"></i><span data-i18n="ev.{{ $z }}"></span><em class="zs"></em><b class="cnt"></b></div>
          <div class="stack"></div>
        </div>
      @endforeach
    </div>
  </section>
  <div class="pn">
    <h3 class="ttl"><span data-i18n="s.stage"></span><span id="gname" class="gn" hidden><svg class="ic" viewBox="0 0 24 24"><path d="M17.3 5H6.7a4 4 0 00-4 3.6C2.6 9.4 2 14.5 2 16a3 3 0 003 3c1 0 1.5-.5 2-1l1.4-1.4a2 2 0 011.4-.6h4.4a2 2 0 011.4.6L17 18c.5.5 1 1 2 1a3 3 0 003-3c0-1.5-.6-6.6-.7-7.3A4 4 0 0017.3 5z"/><path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/></svg><span></span></span></h3>
    <div id="stage" class="stage"></div>
    <small class="mut tip"><i class="wi"><svg class="ic" viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg></i><span data-i18n="s.tip"></span></small>
  </div>
</div>
@endsection
@push('js')
<script>window.DATA = {{ \Illuminate\Support\Js::from(['assets' => $assets, 'games' => $games]) }};</script>
<script src="/vendor/three.min.js"></script>
<script src="/js/audio.js"></script>
<script src="/js/game3d.js"></script>
<script src="/js/icons.js"></script>
<script src="/js/studio.js"></script>
@endpush
