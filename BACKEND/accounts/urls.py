from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import signup, login, TripViewSet, debug_create_trip  # ✅ Add debug_create_trip here

router = DefaultRouter()
router.register(r'trips', TripViewSet, basename='trip')

urlpatterns = [
    path('signup/', signup),
    path('login/', login),
    path('debug-create/', debug_create_trip, name='debug-create'),  # ✅ Add this line
    path('', include(router.urls)),  # This will create /api/trips/ (not /api/trips/trips/)
]