<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use App\Models\Game;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MainController extends Controller
{
    private function guest(): bool
    {
        return session('admin') !== true;
    }

    // ---- Publik ----
    public function studio()
    {
        return view('studio', [
            'assets' => Asset::orderByDesc('id')->get(),
            'games' => Game::orderByDesc('id')->get(['id', 'title']),
        ]);
    }

    public function play(Game $game)
    {
        return view('play', ['game' => $game, 'assets' => Asset::all()]);
    }

    public function games() { return Game::orderByDesc('id')->get(['id', 'title']); }
    public function show(Game $game) { return $game; }

    public function save(Request $r)
    {
        $d = $r->validate([
            'id' => 'nullable|integer',
            'title' => 'required|string|max:80',
            'config' => 'required|string|max:200000',
        ]);
        $cfg = json_decode($d['config'], true);
        abort_if(!is_array($cfg), 422);

        // shortcut: anyone can save or overwrite any game by id, add an owner or login before the site is public.
        $g = !empty($d['id']) ? Game::findOrFail($d['id']) : new Game;
        $g->fill(['title' => $d['title'], 'config' => $cfg])->save();
        return $g;
    }

    // ---- Admin ----
    public function loginForm()
    {
        return session('admin') ? redirect('/admin') : view('login');
    }

    public function login(Request $r)
    {
        // shortcut: env() returns null after `php artisan config:cache`, move to a config/ file before caching config.
        $u = (string) env('ADMIN_USER');
        $p = (string) env('ADMIN_PASS');
        $ok = $u !== '' && $p !== ''
            && hash_equals($u, (string) $r->user)
            && hash_equals($p, (string) $r->pass);
        if (!$ok) return back()->with('err', 1);
        $r->session()->regenerate();
        session(['admin' => true]);
        return redirect('/admin');
    }

    public function logout()
    {
        session()->forget('admin');
        return redirect('/admin/login');
    }

    public function admin()
    {
        if ($this->guest()) return redirect('/admin/login');
        return view('admin', [
            // shortcut: newest 12 assets and 6 games only so the page never scrolls, add paging when more are needed.
            'assets' => Asset::orderByDesc('id')->take(12)->get(),
            'games' => Game::orderByDesc('id')->take(6)->get(),
        ]);
    }

    public function upload(Request $r)
    {
        if ($this->guest()) return redirect('/admin/login');
        $r->validate([
            'file' => 'required|file|mimes:png,jpg,jpeg,gif,webp,mp3,wav,ogg|max:5120',
            'name' => 'nullable|string|max:60',
        ]);
        $f = $r->file('file');
        Asset::create([
            'name' => $r->name ?: $f->getClientOriginalName(),
            'type' => str_starts_with((string) $f->getMimeType(), 'audio') ? 'sound' : 'image',
            'path' => $f->store('assets', 'public'),
        ]);
        return back();
    }

    public function removeAsset(Asset $asset)
    {
        if ($this->guest()) return redirect('/admin/login');
        Storage::disk('public')->delete($asset->path);
        $asset->delete();
        return back();
    }

    public function removeGame(Game $game)
    {
        if ($this->guest()) return redirect('/admin/login');
        $game->delete();
        return back();
    }
}
