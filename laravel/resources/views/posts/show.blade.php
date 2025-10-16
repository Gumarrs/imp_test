@extends('layouts.app')

@section('content')
<div class="max-w-3xl mx-auto py-8">
  <h1 class="text-3xl font-bold mb-2">{{ $post->title }}</h1>
  <p class="text-gray-500 mb-4">By {{ $post->author->name ?? '-' }} • {{ $post->created_at }}</p>
  @if($post->image)
    <img src="{{ asset('storage/'.$post->image) }}" class="rounded mb-4">
  @endif
  <p>{{ $post->content }}</p>
</div>
@endsection
