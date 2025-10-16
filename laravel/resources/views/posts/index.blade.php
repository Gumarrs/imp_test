@extends('layouts.app')

@section('content')
<div class="container mx-auto py-10 px-4">
  <div class="flex justify-between items-center mb-8">
    <h1 class="text-3xl font-bold text-gray-800">All Posts (Shared DB)</h1>
    <a href="{{ route('posts.create') }}" class="btn btn-primary">+ New Post</a>
  </div>

  {{-- Grid layout 3 kolom --}}
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
    @foreach($posts as $post)
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col">
        
        {{-- Gambar Post --}}
        @if($post->image)
          <figure class="aspect-[16/9] overflow-hidden">
            <img 
              src="{{ asset('storage/'.$post->image) }}" 
              alt="Post image" 
              class="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            >
          </figure>
        @else
          <div class="bg-gray-200 dark:bg-gray-700 aspect-[16/9] flex items-center justify-center text-gray-400 italic">
            No image
          </div>
        @endif

        {{-- Konten Card --}}
        <div class="p-5 flex flex-col flex-grow">
          <h2 class="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2 line-clamp-2">
            {{ $post->title }}
          </h2>
          <p class="text-gray-600 dark:text-gray-300 text-sm flex-grow line-clamp-3">
            {{ Str::limit($post->content, 120) }}
          </p>

          <p class="text-xs text-gray-500 mt-3">
            By <span class="font-medium">{{ $post->author->name ?? 'Unknown' }}</span>
          </p>

          <div class="mt-4 flex justify-between items-center">
            <a href="{{ route('posts.show', $post->id) }}" 
               class="btn btn-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all duration-200">
               View
            </a>
            <div class="flex gap-2">
              <a href="{{ route('posts.edit', $post->id) }}" class="btn btn-sm btn-outline btn-info">Edit</a>
              <form method="POST" action="{{ route('posts.destroy', $post->id) }}" onsubmit="return confirm('Hapus post ini?');">
                @csrf
                @method('DELETE')
                <button class="btn btn-sm btn-error text-white">Delete</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    @endforeach
  </div>

  {{-- Pagination --}}
  <div class="mt-10 flex justify-center">
    {{ $posts->links() }}
  </div>
</div>
@endsection
