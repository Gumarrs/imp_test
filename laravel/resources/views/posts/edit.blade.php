@extends('layouts.app')

@section('content')
<div class="container mx-auto py-8 max-w-lg">
    <h1 class="text-2xl font-bold mb-4">Edit Post</h1>

    <form action="{{ route('posts.update', $post->id) }}" method="POST" enctype="multipart/form-data" class="space-y-4">
        @csrf
        @method('PUT')

        <div>
            <label class="block mb-1">Title</label>
            <input type="text" name="title" class="input input-bordered w-full" value="{{ $post->title }}" required>
        </div>
        <div>
            <label class="block mb-1">Content</label>
            <textarea name="content" rows="5" class="textarea textarea-bordered w-full" required>{{ $post->content }}</textarea>
        </div>
        <div>
            <label class="block mb-1">Image</label>
            @if($post->image)
                <img src="{{ asset('storage/'.$post->image) }}" class="w-32 mb-2">
            @endif
            <input type="file" name="image" class="file-input file-input-bordered w-full">
        </div>
        <button class="btn btn-primary">Update</button>
    </form>
</div>
@endsection
