@extends('layouts.app')

@section('content')
<div class="container mx-auto py-8 max-w-lg">
    <h1 class="text-2xl font-bold mb-4">Create New Post</h1>

    <form action="{{ route('posts.store') }}" method="POST" enctype="multipart/form-data" class="space-y-4">
        @csrf
        <div>
            <label class="block mb-1">Title</label>
            <input type="text" name="title" class="input input-bordered w-full" required>
        </div>
        <div>
            <label class="block mb-1">Content</label>
            <textarea name="content" rows="5" class="textarea textarea-bordered w-full" required></textarea>
        </div>
        <div>
            <label class="block mb-1">Image</label>
            <input type="file" name="image" class="file-input file-input-bordered w-full">
        </div>
        <button class="btn btn-primary">Save</button>
    </form>
</div>
@endsection
