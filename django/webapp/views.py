# webapp/views.py
from django.shortcuts import render, redirect, get_object_or_404
from django.core.paginator import Paginator
from django.views.decorators.http import require_http_methods
from django.contrib import messages
from django.contrib.auth.hashers import make_password, check_password
from .models import User, Post
from django.middleware.csrf import get_token

# helper decorator
def login_required(view_func):
    def wrapper(request, *args, **kwargs):
        if request.session.get('user_id') is None:
            return redirect('login')
        return view_func(request, *args, **kwargs)
    return wrapper

def login_view(request):
    if request.method == 'POST':
        email = request.POST.get('email', '').strip()
        password = request.POST.get('password', '')
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            messages.error(request, 'Email tidak terdaftar')
            return redirect('login')
        if check_password(password, user.password):
            request.session['user_id'] = user.id
            request.session['user_name'] = user.name
            return redirect('blog_index')
        else:
            messages.error(request, 'Password salah')
            return redirect('login')
    # GET
    return render(request, 'index.html', {'csrf_token': get_token(request)})

def register_view(request):
    if request.method == 'POST':
        name = request.POST.get('name','').strip()
        email = request.POST.get('email','').strip()
        password = request.POST.get('password','')
        if User.objects.filter(email=email).exists():
            messages.error(request, 'Email sudah terdaftar')
            return redirect('register')
        hashed = make_password(password)
        user = User.objects.create(name=name, email=email, password=hashed)
        messages.success(request, 'Akun dibuat. Silakan login.')
        return redirect('login')
    return render(request, 'register.html')

@login_required
def logout_view(request):
    request.session.flush()
    return redirect('login')

@login_required
def blog_index(request):
    posts = Post.objects.order_by('-created_at').all()
    paginator = Paginator(posts, 6)  # 5 per page
    page_num = request.GET.get('page')
    page_obj = paginator.get_page(page_num)
    return render(request, 'blog/index.html', {'page_obj': page_obj, 'user_name': request.session.get('user_name')})

@login_required
def blog_detail(request, post_id):
    post = get_object_or_404(Post, id=post_id)
    return render(request, 'blog/detail.html', {'post': post, 'user_name': request.session.get('user_name')})

@login_required
def blog_create(request):
    if request.method == 'POST':
        title = request.POST.get('title','').strip()
        content = request.POST.get('content','').strip()
        image = request.FILES.get('image')
        user = User.objects.get(id=request.session.get('user_id'))
        Post.objects.create(title=title, content=content,image=image, author=user)
        return redirect('blog_index')
    return render(request, 'blog/form.html', {'action':'create', 'user_name': request.session.get('user_name')})

@login_required
def blog_edit(request, post_id):
    post = get_object_or_404(Post, id=post_id)
    # Optional: check ownership
    if request.method == 'POST':
        post.title = request.POST.get('title','').strip()
        post.content = request.POST.get('content','').strip()
        if request.FILES.get('image'):
            post.image = request.FILES['image']
        post.save()
        messages.success(request, 'Postingan berhasil diperbarui.')
        return redirect('blog_detail', post_id=post.id)
    return render(request, 'blog/form.html', {'action':'edit', 'post':post, 'user_name': request.session.get('user_name')})

@login_required
@require_http_methods(["POST"])
def blog_delete(request, post_id):
    post = get_object_or_404(Post, id=post_id)
    post.delete()
    return redirect('blog_index')
