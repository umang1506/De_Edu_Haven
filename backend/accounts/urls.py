from django.urls import path
from .views import RegisterView, LoginView, MeView, AvatarUploadView, UserDetailView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('me/', MeView.as_view(), name='me'),
    path('me/avatar/', AvatarUploadView.as_view(), name='avatar-upload'),
    path('users/<int:pk>/', UserDetailView.as_view(), name='user-detail'),
]
