@extends('layouts.app')
@section('content')
<div class="bar">
  <h2>{{ $game->title }}</h2>
  <a class="btn" href="/" style="margin-left:auto" data-i18n="nav.studio"></a>
</div>
<div id="stage" class="stage"></div>
@endsection
@push('js')
<script src="/vendor/three.min.js"></script>
<script src="/js/audio.js"></script>
<script src="/js/game3d.js"></script>
<script>
const v = QB.run(document.getElementById('stage'), {{ \Illuminate\Support\Js::from($game->config) }}, {{ \Illuminate\Support\Js::from($assets) }}, { splash: true, title: {{ \Illuminate\Support\Js::from($game->title) }} });
window.onLang = () => v.refresh();
</script>
@endpush
