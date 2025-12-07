from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('register/',views.register_user,name="register"),
    path('login/',views.login_user,name="login"),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('add_task/',views.add_task,name="addtask"),
    path('get_tasks/',views.get_tasks),
    path('get_all_tasks/',views.get_all_tasks),
    path('update_task/<int:task_id>/',views.update_task,name="updatetask"),
    path('delete_task/<int:task_id>/',views.delete_task,name="deletetask"),
    path('profile/',views.get_user_profile,name="profile"),
    path('change_password/',views.change_password,name="change_password")
]