<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', static fn(Request $request) => $request->user())
    ->middleware('auth:sanctum');

Route::post('/ai/chat', static function (Request $request) {
    $messages = $request->input('messages', []);
    $lastUserMessage = collect($messages)
        ->where('role', 'user')
        ->last();

    return \Prism\Prism\Facades\Prism::text()
        ->using('ollama', 'gemma2:2b')
        ->withPrompt($lastUserMessage['content'] ?? '')
        ->withClientOptions(['timeout' => 40])
        ->withProviderOptions([
            'top_p' => 0.9,
            'num_ctx' => 4096,
        ])
        ->asEventStreamResponse();
});
