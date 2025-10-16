from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views, api_views


urlpatterns = [
    # ==========================
    # 🌸 HTML VIEWS (Frontend)
    # ==========================
    path('', views.login_view, name='login'),
    path('register/', views.register_view, name='register'),
    path('logout/', views.logout_view, name='logout'),

    path('blog/', views.blog_index, name='blog_index'),
    path('blog/create/', views.blog_create, name='blog_create'),
    path('blog/<int:post_id>/', views.blog_detail, name='blog_detail'),
    path('blog/<int:post_id>/edit/', views.blog_edit, name='blog_edit'),
    path('blog/<int:post_id>/delete/', views.blog_delete, name='blog_delete'),

    # ==========================
    # 🧩 API ENDPOINTS (JSON)
    # ==========================
    path('api/register/', api_views.register_api, name='api_register'),
    path('api/login/', api_views.login_api, name='api_login'),
     path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # ✅ JWT Token endpoints
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # ✅ Info user login (GET)
    path('api/me/', api_views.me_api, name='api_me'),

    # ✅ Posts API
    path('api/posts/', api_views.post_list, name='api_post_list'),            # GET, POST
    path('api/posts/<int:pk>/', api_views.post_detail, name='api_post_detail'),  # GET, PUT, DELETE
]
