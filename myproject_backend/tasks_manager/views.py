from django.shortcuts import render
from django.http import HttpResponse
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from .serializers import UserSerializer, TaskSerializer
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from .models import CustomUser, Task
from .serializers import UserSerializer,TaskSerializer
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated, IsAdminUser


# user registration - No authentication required
@api_view(['POST'])
@authentication_classes([])  # Explicitly disable authentication
@permission_classes([AllowAny])  # Allow anyone to register
def register_user(request):
    serializer = UserSerializer(data= request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"status":"success","message":"User registered successfully."},status=status.HTTP_201_CREATED)
    else:
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

# user login - No authentication required (this is where you GET the token)
@api_view(['POST'])
@authentication_classes([])  # Explicitly disable authentication
@permission_classes([AllowAny])  # Allow anyone to login
def login_user(request):
    email = request.data.get('email')
    password = request.data.get('password')
    try:
        user = CustomUser.objects.get(email = email)
        if user.check_password(password):
            refresh = RefreshToken.for_user(user)
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'user': {
                    'id': user.id,
                    'email': user.email,
                    'username': user.username,
                    'is_staff': user.is_staff,
                    'is_superuser': user.is_superuser
                }
            })
        return Response({"status":"error","message":"Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)
    except CustomUser.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
    

# add task based on logged in user
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_task(request):
    serializer = TaskSerializer(data = request.data)
    if serializer.is_valid():
        serializer.save(user = request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# get all tasks of particular user
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_tasks(request):
    user = request.user
    status_filter = request.GET.get('status')
    search_query = request.GET.get('search')

    tasks = Task.objects.filter(user = user)
    if status_filter:
        tasks = tasks.filter(status__iexact = status_filter)
    if search_query:
        tasks = tasks.filter(title__icontains = search_query)
    serializer = TaskSerializer(tasks,many=True)
    return Response(serializer.data)


# get all tasks of all users to admin
@api_view(['GET'])
@permission_classes([IsAdminUser])
def get_all_tasks(request):
    tasks = Task.objects.all()
    serializer = TaskSerializer(tasks, many=True)
    return Response(serializer.data)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_task(request, task_id):
    try:
        task = Task.objects.get(id = task_id)
        # Check if user owns this task or is admin
        if task.user != request.user and not request.user.is_staff:
            return Response({"status":"error","message":"You don't have permission to update this task"},status=status.HTTP_403_FORBIDDEN)
    except Task.DoesNotExist:
        return Response({"status":"error","message":"Task not found"},status=status.HTTP_404_NOT_FOUND)
    serializer = TaskSerializer(task, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({"status":"success","message":"Task updated successfully.","data":serializer.data},status= status.HTTP_200_OK)
    return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_task(request,task_id):
    try:
        task = Task.objects.get(id = task_id)
        # Check if user owns this task or is admin
        if task.user != request.user and not request.user.is_staff:
            return Response({"status":"error","message":"You don't have permission to delete this task"},status=status.HTTP_403_FORBIDDEN)
        task.delete()
        return Response({"status":"success","message":"Task Deleted successfully."}, status= status.HTTP_200_OK)
    except Task.DoesNotExist:
        return Response({"status":"error","message":"Task not found"}, status=status.HTTP_404_NOT_FOUND)


# Get user profile
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_profile(request):
    user = request.user
    task_count = Task.objects.filter(user=user).count()
    return Response({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'is_staff': user.is_staff,
        'is_superuser': user.is_superuser,
        'task_count': task_count
    })


# Change password
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    user = request.user
    old_password = request.data.get('old_password')
    new_password = request.data.get('new_password')
    
    if not old_password or not new_password:
        return Response({"status":"error","message":"Both old_password and new_password are required"}, status=status.HTTP_400_BAD_REQUEST)
    
    if not user.check_password(old_password):
        return Response({"status":"error","message":"Invalid old password"}, status=status.HTTP_400_BAD_REQUEST)
    
    if len(new_password) < 8:
        return Response({"status":"error","message":"New password must be at least 8 characters long"}, status=status.HTTP_400_BAD_REQUEST)
    
    user.set_password(new_password)
    user.save()
    return Response({"status":"success","message":"Password changed successfully"}, status=status.HTTP_200_OK)
