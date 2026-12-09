@extends('layouts.app')
@section('content')
<form class="pn login" method="post" action="/admin/login">
  @csrf
  <h3 data-i18n="a.login"></h3>
  <input type="text" name="user" data-ph="a.user" required autofocus>
  <input type="password" name="pass" data-ph="a.pass" required>
  @if (session('err'))<small class="err" data-i18n="a.bad"></small>@endif
  <button class="btn" data-i18n="a.login"></button>
</form>
@endsection
@push('js')<script>window.onLang=()=>{}</script>@endpush
