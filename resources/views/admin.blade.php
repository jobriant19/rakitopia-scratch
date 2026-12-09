@extends('layouts.app')
@section('content')
<div class="bar">
  <h2 data-i18n="a.title"></h2>
  <form method="post" action="/admin/logout" style="margin-left:auto">@csrf<button class="btn r" data-i18n="a.logout"></button></form>
</div>
<div class="adm">
  <div class="lc">
    <form class="pn" method="post" action="/admin/assets" enctype="multipart/form-data">
      @csrf
      <h3 data-i18n="a.upload"></h3>
      <input type="text" name="name" data-ph="a.name" maxlength="60">
      <input type="file" name="file" required accept="image/*,audio/*">
      <button class="btn g" data-i18n="a.add"></button>
      @if ($errors->any())<small class="err">{{ $errors->first() }}</small>@endif
    </form>
    <div class="pn">
      <h3 data-i18n="a.games"></h3>
      @forelse ($games as $g)
        <div class="row">
          <span>{{ $g->title }}</span>
          <a class="btn sm" href="/play/{{ $g->id }}" target="_blank" data-i18n="a.open"></a>
          <form method="post" action="/admin/games/{{ $g->id }}" onsubmit="return confirm(t('a.confirm'))">@csrf @method('DELETE')<button class="btn r sm">✕</button></form>
        </div>
      @empty
        <small class="mut" data-i18n="a.empty"></small>
      @endforelse
    </div>
  </div>
  <div class="pn">
    <h3 data-i18n="a.assets"></h3>
    <div class="assets">
      @forelse ($assets as $a)
        <div class="as">
          @if ($a->type === 'image')<img src="{{ $a->url }}" alt="">@else<div class="ic">🔊</div>@endif
          <small>{{ $a->name }}</small>
          <form method="post" action="/admin/assets/{{ $a->id }}" onsubmit="return confirm(t('a.confirm'))">@csrf @method('DELETE')<button class="btn r sm">✕</button></form>
        </div>
      @empty
        <small class="mut" data-i18n="a.empty"></small>
      @endforelse
    </div>
  </div>
</div>
@endsection
@push('js')<script>window.onLang=()=>{}</script>@endpush
