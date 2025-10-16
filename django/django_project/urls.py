# django_project/urls.py
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

# Swagger imports
from rest_framework import permissions
from drf_yasg.views import get_schema_view
from drf_yasg import openapi

# ✅ Schema configuration
schema_view = get_schema_view(
    openapi.Info(
        title="Post Management API",
        default_version='v1',
        description=(
            "Dokumentasi API untuk proyek Next.js + Django.\n\n"
            "Berisi endpoint autentikasi dan manajemen postingan.\n\n"
            "**Respon Standar:**\n"
            "- 200: Request sukses.\n"
            "- 201: Data berhasil dibuat.\n"
            "- 400: Request tidak valid (validasi gagal).\n"
            "- 401: Tidak memiliki otorisasi.\n"
            "- 404: Data tidak ditemukan.\n"
            "- 500: Error pada server."
        ),
        contact=openapi.Contact(email="agus@example.com"),
        license=openapi.License(name="MIT License"),
    ),
    public=True,
    permission_classes=(permissions.AllowAny,),
)

# ✅ URL patterns
urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('webapp.urls')),  # tetap mempertahankan webapp routes

    # Swagger documentation
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
]

# ✅ Media file settings
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
