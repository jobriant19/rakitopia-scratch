@extends('layouts.app')
@section('content')
<div class="bar">
  <h2 id="gt"></h2>
  <a class="btn" href="/" style="margin-left:auto" data-i18n="nav.studio"></a>
</div>
<div id="stage" class="stage"></div>
@endsection
@push('js')
<script src="/vendor/three.min.js"></script>
<script src="/js/audio.js"></script>
<script src="/js/game3d.js"></script>
<script>
let sv = null;
try { sv = JSON.parse(localStorage.getItem('rakitopia.game')); } catch {}
if (!sv || !sv.config) {
  location.replace('/');
} else {
  const c = sv.config;
  if (!c.scripts || Array.isArray(c.scripts)) c.scripts = {};
  ['start', 'key', 'collect', 'hit'].forEach(z => c.scripts[z] = c.scripts[z] || []);
  const title = sv.title || 'Rakitopia';
  document.getElementById('gt').textContent = title;
  const v = QB.run(document.getElementById('stage'), c, [], { splash: true, title });
  window.onLang = () => v.refresh();
}
</script>
@endpush