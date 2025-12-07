# Tasks Manager - React Frontend

A modern React frontend for the Django REST API-based Tasks Manager application with JWT authentication.

## 🚀 Features

- ✅ User Registration and Login
- ✅ JWT-based Authentication
- ✅ Task Management (Create, View)
- ✅ Admin Dashboard (View all tasks)
- ✅ Protected Routes
- ✅ Responsive Design
- ✅ Modern UI with Gradient Theme

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Django backend running on `http://localhost:8000`

## 🛠️ Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

## 🚀 Running the Application

1. Start the development server:
```bash
npm run dev
```

2. The app will be available at `http://localhost:3000`

## 📁 Project Structure

```
frontend/
├── src/
│   ├── api/
│   │   └── api.js              # API service functions
│   ├── components/
│   │   ├── Navbar.jsx          # Navigation component
│   │   ├── PrivateRoute.jsx    # Protected route wrapper
│   │   └── Loader.jsx          # Loading spinner
│   ├── context/
│   │   └── AuthContext.jsx     # Authentication context
│   ├── pages/
│   │   ├── Login.jsx           # Login page
│   │   ├── Register.jsx        # Registration page
│   │   ├── TaskList.jsx        # User's task list
│   │   ├── AddTask.jsx         # Add new task
│   │   └── AdminTaskList.jsx   # Admin task list
│   ├── styles/
│   │   └── global.css          # Global styles
│   ├── App.jsx                 # Main app component
│   └── index.js                # Entry point
├── package.json
├── vite.config.js
└── README.md
```

## 🔐 Authentication Flow

1. User registers or logs in
2. JWT token is stored in localStorage
3. Token is included in API requests via Authorization header
4. Protected routes check authentication status
5. Admin routes check both authentication and admin status

## 🔌 API Endpoints

The frontend communicates with the following Django endpoints:

- `POST /tasks_manager/register/` - Register a new user
- `POST /tasks_manager/login/` - Login and get JWT token
- `GET /tasks_manager/get_tasks/` - Get user's tasks
- `GET /tasks_manager/get_all_tasks/` - Get all tasks (admin only)
- `POST /tasks_manager/add_task/` - Create a new task

## ⚙️ Configuration

### Backend URL

The API base URL is configured in `src/api/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:8000/tasks_manager';
```

### CORS Setup

**Important:** You need to configure CORS in your Django backend to allow requests from the React frontend.

1. Install django-cors-headers:
```bash
pip install django-cors-headers
```

2. Add to `INSTALLED_APPS` in `settings.py`:
```python
INSTALLED_APPS = [
    ...
    'corsheaders',
    ...
]
```

3. Add to `MIDDLEWARE` in `settings.py`:
```python
MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.common.CommonMiddleware',
    ...
]
```

4. Configure CORS settings in `settings.py`:
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

CORS_ALLOW_CREDENTIALS = True
```

5. Enable JWT Authentication in `settings.py`:
```python
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
    ...
}
```

## 🎨 Styling

- Bootstrap 5 for components and grid system
- Custom CSS for gradient theme and animations
- Responsive design for mobile devices

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🔒 Security Notes

- JWT tokens are stored in localStorage (consider using httpOnly cookies for production)
- Admin status is checked on the frontend but should be verified on the backend
- Always validate user permissions on the backend

## 🐛 Troubleshooting

### CORS Errors
- Make sure django-cors-headers is installed and configured
- Check that CORS_ALLOWED_ORIGINS includes your frontend URL

### Authentication Issues
- Verify JWT authentication is enabled in Django settings
- Check that tokens are being stored in localStorage
- Ensure API endpoints are returning correct responses

### Admin Access
- Make sure the user has `is_staff=True` in Django admin
- Check that `get_all_tasks` endpoint has `IsAdminUser` permission

## 📄 License

This project is part of a practice Django application.


