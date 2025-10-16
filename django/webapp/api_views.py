from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.hashers import check_password
from rest_framework.pagination import PageNumberPagination
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User, Post
from .serializers import RegisterSerializer, UserSerializer, PostSerializer


# =========================================
# 🔹 REGISTER
# =========================================
@swagger_auto_schema(
    method='post',
    operation_description="Register a new user",
    request_body=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        required=['name', 'email', 'password'],
        properties={
            'name': openapi.Schema(type=openapi.TYPE_STRING, example="Agus Marsadualan"),
            'email': openapi.Schema(type=openapi.TYPE_STRING, example="agus@example.com"),
            'password': openapi.Schema(type=openapi.TYPE_STRING, example="123456"),
        },
    ),
    responses={201: openapi.Response('User registered successfully', UserSerializer)}
)
@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def register_api(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(
            {'message': 'User registered successfully', 'user': serializer.data},
            status=status.HTTP_201_CREATED
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# =========================================
# 🔹 LOGIN (Generate JWT)
# =========================================
@swagger_auto_schema(
    method='post',
    operation_description="Login user with email and password, return JWT token",
    request_body=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        required=['email', 'password'],
        properties={
            'email': openapi.Schema(type=openapi.TYPE_STRING, example="agus@example.com"),
            'password': openapi.Schema(type=openapi.TYPE_STRING, example="123456"),
        },
    ),
)
@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def login_api(request):
    email = request.data.get('email')
    password = request.data.get('password')

    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({'error': 'Email not registered'}, status=status.HTTP_400_BAD_REQUEST)

    if not check_password(password, user.password):
        return Response({'error': 'Invalid password'}, status=status.HTTP_400_BAD_REQUEST)

    # ✅ Generate JWT token (SimpleJWT)
    refresh = RefreshToken.for_user(user)
    access_token = str(refresh.access_token)

    serializer = UserSerializer(user)
    return Response({
        'message': 'Login successful',
        'token': access_token,
        'refresh': str(refresh),
        'user': serializer.data
    }, status=status.HTTP_200_OK)


# =========================================
# 🔹 GET USER PROFILE (/api/me/)
# =========================================
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_api(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


# =========================================
# 🔹 POST LIST & CREATE
# =========================================
@swagger_auto_schema(
    method='get',
    operation_description="Get list of posts",
    responses={200: openapi.Response('List of posts', PostSerializer(many=True))}
)
@swagger_auto_schema(
    method='post',
    operation_description="Create a new post (requires JWT token)",
    manual_parameters=[
        openapi.Parameter(
            'Authorization',
            openapi.IN_HEADER,
            description="JWT token (Bearer <token>)",
            type=openapi.TYPE_STRING
        )
    ],
)
@api_view(['GET', 'POST'])
@permission_classes([AllowAny])  # GET publik, POST butuh JWT (cek manual)
def post_list(request):
    if request.method == 'GET':
        posts = Post.objects.order_by('-created_at').all()
        paginator = PageNumberPagination()
        paginator.page_size = 6
        result_page = paginator.paginate_queryset(posts, request)
        serializer = PostSerializer(result_page, many=True)
        return paginator.get_paginated_response(serializer.data)

    elif request.method == 'POST':
        # 🔒 Wajib login untuk POST
        if not request.user or not request.user.is_authenticated:
            return Response(
                {'detail': 'Authentication credentials were not provided.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # 🔹 Langsung pakai user dari token
        serializer = PostSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(author=request.user)
            return Response(
                {"message": "Post created successfully", "data": serializer.data},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# =========================================
# 🔹 POST DETAIL (GET, PUT, DELETE)
# =========================================
@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([AllowAny])  # GET publik, lainnya butuh auth
def post_detail(request, pk):
    try:
        post = Post.objects.get(pk=pk)
    except Post.DoesNotExist:
        return Response({"error": "Post not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = PostSerializer(post)
        return Response(serializer.data)

    if not request.user or not request.user.is_authenticated:
        return Response({"detail": "Authentication required"}, status=status.HTTP_401_UNAUTHORIZED)

    if request.method == 'PUT':
        if post.author != request.user:
            return Response({"error": "Forbidden"}, status=status.HTTP_403_FORBIDDEN)
        serializer = PostSerializer(post, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save(author=request.user)
            return Response({"message": "Post updated", "data": serializer.data})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        if post.author != request.user:
            return Response({"error": "You are not allowed to delete this post"},
                            status=status.HTTP_403_FORBIDDEN)
        post.delete()
        return Response({"message": "Post deleted"}, status=status.HTTP_204_NO_CONTENT)
