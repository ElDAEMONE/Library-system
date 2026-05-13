# 📚 Library Management System — User Management & Notifications Module

**SLIIT SE2030 Group Project | Your component: User Management + Notifications**

---

## 🗂️ Project Structure

```
library-user-management/
├── backend/                        ← Spring Boot (Java)
│   ├── pom.xml                     ← Maven dependencies
│   └── src/main/java/com/library/usermanagement/
│       ├── UsermanagementApplication.java   ← Main class (entry point)
│       ├── model/
│       │   ├── User.java            ← User entity (DB table)
│       │   └── Notification.java    ← Notification entity
│       ├── repository/
│       │   ├── UserRepository.java          ← DB queries for users
│       │   └── NotificationRepository.java  ← DB queries for notifs
│       ├── dto/                     ← Data Transfer Objects (request/response shapes)
│       │   ├── LoginRequest.java
│       │   ├── RegisterRequest.java
│       │   ├── UpdateUserRequest.java
│       │   ├── AuthResponse.java
│       │   ├── UserResponse.java
│       │   └── ApiResponse.java
│       ├── service/
│       │   ├── UserService.java         ← User CRUD logic
│       │   ├── NotificationService.java ← Notification logic
│       │   └── AuthService.java         ← Login / Register logic
│       ├── controller/
│       │   ├── AuthController.java      ← /api/auth/* (public)
│       │   ├── UserController.java      ← /api/users/* (logged-in users)
│       │   └── AdminController.java     ← /api/admin/* (admins only)
│       ├── security/
│       │   ├── JwtUtils.java            ← Generate & validate JWT tokens
│       │   ├── JwtAuthFilter.java       ← Intercept requests & set auth
│       │   └── UserDetailsServiceImpl.java ← Load user from DB for Spring Security
│       └── config/
│           └── SecurityConfig.java      ← Security rules & CORS
│
└── frontend/                       ← React App
    ├── package.json
    └── src/
        ├── App.js                   ← All routes defined here
        ├── index.js                 ← React entry point
        ├── context/
        │   └── AuthContext.js       ← Global login state (user, token)
        ├── services/
        │   └── api.js               ← All API calls to backend
        ├── styles/
        │   └── global.css           ← All CSS styles
        ├── pages/
        │   ├── LoginPage.js         ← /login
        │   ├── RegisterPage.js      ← /register
        │   ├── UserDashboard.js     ← /dashboard  (normal users)
        │   ├── AdminDashboard.js    ← /admin/dashboard  (admins only)
        │   └── ProfilePage.js       ← /profile  (edit own profile)
        └── components/
            ├── common/
            │   ├── Navbar.js        ← Top nav bar + notification bell
            │   └── PrivateRoute.js  ← Route guards
            └── admin/
                ├── UserFormModal.js        ← Create / Edit user popup
                ├── ConfirmDeleteModal.js   ← Delete confirmation popup
                └── SendNotificationModal.js ← Send/broadcast notification popup
```

---

## ✅ Prerequisites — Install These First

Before you start, make sure you have these installed on your computer:

| Tool | Version | Download |
|------|---------|----------|
| Java JDK | 17 or higher | https://adoptium.net |
| Maven | 3.8+ | https://maven.apache.org/download.cgi |
| Node.js | 18 or higher | https://nodejs.org |
| MySQL | 8.0+ | https://dev.mysql.com/downloads/mysql |
| Git | Latest | https://git-scm.com |
| VS Code | Latest | https://code.visualstudio.com (optional) |
| IntelliJ IDEA | Community | https://www.jetbrains.com/idea/download (optional) |

### Check if they are installed (open terminal / cmd):
```bash
java -version       # Should show 17.x.x
mvn -version        # Should show 3.x.x
node -version       # Should show 18.x.x or higher
npm -version        # Should show 9.x.x or higher
mysql --version     # Should show 8.x.x
git --version       # Should show any version
```

---

## 🚀 STEP-BY-STEP SETUP GUIDE

---

### STEP 1 — Clone the project to your branch

```bash
# 1. Clone your group's repository
git clone https://github.com/YOUR_GROUP_REPO_URL.git

# 2. Go into the project folder
cd your-repo-name

# 3. Check existing branches
git branch -a

# 4. Create YOUR branch (replace with your name or feature name)
git checkout -b feature/user-management

# 5. Create a folder for your module inside the project
mkdir user-management

# 6. Copy all files from this zip into the user-management folder
#    (or just place backend/ and frontend/ folders there)
```

> 💡 **Tip:** If your group already has a folder structure decided, place your backend and frontend files in the right place according to your group's plan.

---

### STEP 2 — Set up MySQL Database

Open MySQL Workbench or any MySQL tool, or use the terminal:

```bash
# Open MySQL terminal
mysql -u root -p

# Enter your MySQL root password when prompted
```

Then run this SQL:
```sql
-- Create the database (Spring Boot will create tables automatically)
CREATE DATABASE IF NOT EXISTS library_db;

-- Verify it was created
SHOW DATABASES;

-- Exit MySQL
EXIT;
```

> ✅ You don't need to create tables! Spring Boot will **automatically create all tables** when you first run the app.

---

### STEP 3 — Configure the Backend

Open the file:
```
backend/src/main/resources/application.properties
```

Find this line and **change the password** to your MySQL password:
```properties
spring.datasource.password=your_mysql_password
```

For example, if your MySQL password is `1234`:
```properties
spring.datasource.password=1234
```

If your MySQL username is not `root`, also change:
```properties
spring.datasource.username=root   ← change this too if needed
```

**Save the file.**

---

### STEP 4 — Run the Backend (Spring Boot)

Open a **terminal/command prompt** and navigate to the backend folder:

```bash
cd user-management/backend

# Download all dependencies and build the project
mvn clean install -DskipTests

# Run the Spring Boot application
mvn spring-boot:run
```

✅ **The backend is running when you see:**
```
Started UsermanagementApplication in X.XXX seconds
Tomcat started on port(s): 8080
```

> 🔴 **Common errors:**
> - `Access denied for user 'root'@'localhost'` → Wrong MySQL password in application.properties
> - `Port 8080 already in use` → Something else is using port 8080. Stop it or change the port.
> - `java.lang.ClassNotFoundException` → Run `mvn clean install` again

**Keep this terminal open.** The backend must keep running.

---

### STEP 5 — Run the Frontend (React)

Open a **NEW terminal** (keep the backend terminal open!) and navigate to the frontend folder:

```bash
cd user-management/frontend

# Install all npm packages
npm install

# Start the React development server
npm start
```

✅ **The frontend is running when your browser automatically opens:**
```
http://localhost:3000
```

You should see the **Library Management System login page.**

> 🔴 **Common errors:**
> - `npm: command not found` → Node.js is not installed properly
> - `Module not found` → Run `npm install` again
> - Browser shows blank page → Check the terminal for errors

---

### STEP 6 — Create Your First Admin User

Since it's a fresh database, you need to create an admin manually.

**Option A — Register and then promote via MySQL:**

1. Go to `http://localhost:3000/register`
2. Register a new account (e.g., your name + email)
3. Then open MySQL and run:

```sql
USE library_db;

-- Change the role of your user to ADMIN
UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';

-- Verify
SELECT id, first_name, last_name, email, role FROM users;
```

4. Log out and log back in — you'll now be redirected to the Admin Dashboard!

**Option B — Use Spring Boot data.sql (auto admin on startup):**

Create a file `backend/src/main/resources/data.sql` with:
```sql
-- This runs automatically on startup ONLY if no admin exists
INSERT INTO users (first_name, last_name, email, password, role, status, created_at, updated_at)
SELECT 'Admin', 'User', 'admin@library.lk',
       '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z3Gy',
       'ADMIN', 'ACTIVE', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@library.lk');
```
> The password above is BCrypt hash for `admin123`

Then add to `application.properties`:
```properties
spring.sql.init.mode=always
```

Admin credentials: `admin@library.lk` / `admin123`

---

## 🌐 API Endpoints Reference

### Public Endpoints (No login required)
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT token |

### User Endpoints (Login required)
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/users/me` | Get my profile |
| PUT | `/api/users/me` | Update my profile |
| GET | `/api/users/me/notifications` | Get my notifications |
| GET | `/api/users/me/notifications/unread-count` | Count unread |
| PUT | `/api/users/me/notifications/{id}/read` | Mark one as read |
| PUT | `/api/users/me/notifications/read-all` | Mark all as read |

### Admin Endpoints (ADMIN role required)
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/admin/users` | Get ALL users |
| GET | `/api/admin/users/{id}` | Get single user |
| POST | `/api/admin/users` | Create new user |
| PUT | `/api/admin/users/{id}` | Update any user |
| DELETE | `/api/admin/users/{id}` | Delete a user |
| GET | `/api/admin/stats` | Dashboard statistics |
| POST | `/api/admin/notifications/send` | Send to specific user |
| POST | `/api/admin/notifications/broadcast` | Send to ALL users |

---

## 🔀 How to Push to Your Branch

After everything works locally, push to your Git branch:

```bash
# Make sure you're in the root of the cloned repo
cd your-repo-name

# Stage all your files
git add user-management/

# Commit with a clear message
git commit -m "feat: add user management and notifications module

- User CRUD (create, read, update, delete)
- JWT authentication with role-based access
- Admin dashboard with user management table
- Notification system with bell icon
- User self-profile editing
- React frontend with admin/user role routing"

# Push to your branch
git push origin feature/user-management

# Then create a Pull Request on GitHub to merge into main
```

---

## 🧪 Testing the Features

### Test as a Normal User:
1. Go to `http://localhost:3000/register` → register account
2. You're redirected to `/dashboard` (normal user dashboard)
3. Click **"My Profile"** → edit your details
4. See notification bell 🔔 in top right → check notifications

### Test as Admin:
1. Login with your admin account
2. You're redirected to `/admin/dashboard`
3. See all users in a table with search/filter
4. Click ✏️ to edit a user
5. Click 🗑️ to delete a user
6. Click 🔔 to send a notification to a specific user
7. Click **"Broadcast Notification to All"** to notify everyone
8. Check the stats cards at the top

---

## 💡 How the Code Works (Brief Explanation)

### Authentication Flow:
```
User logs in → AuthController → AuthService → Spring Security checks password
→ JwtUtils generates token → Token sent to React → React saves in localStorage
→ Every future request: React sends token in header → JwtAuthFilter validates it
→ Spring Security knows who the user is and their role
```

### Role-based Routing:
```
Login → role === 'ADMIN'?
  Yes → /admin/dashboard  (AdminDashboard.js, only ADMIN can access)
  No  → /dashboard        (UserDashboard.js, any logged-in user)
```

### Database Tables Created Automatically:
- `users` — stores all user accounts
- `notifications` — stores all notifications linked to users

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| CORS error in browser | Make sure backend is running on port 8080 |
| "401 Unauthorized" | Your JWT token expired, log in again |
| "403 Forbidden" | You're accessing an admin endpoint as a normal user |
| MySQL connection failed | Check username/password in application.properties |
| Port 3000 in use | Run `npx kill-port 3000` then `npm start` again |
| Port 8080 in use | Run `npx kill-port 8080` then `mvn spring-boot:run` again |
| `npm install` fails | Delete `node_modules` folder and run `npm install` again |

---

## 📞 Team Integration Notes

When your teammates connect their modules (Book Management, Borrowing, etc.) they should:

1. Use the **same MySQL database** (`library_db`)
2. Use the **same JWT token** from your `/api/auth/login` endpoint for authentication
3. Get the currently logged-in user's ID from the JWT token (your `UserDetailsServiceImpl` provides it)
4. Your `NotificationService.sendNotification()` can be called from any other module to notify users

**Example — Borrowing module sending a notification:**
```java
// In BorrowingService.java (your teammate's code)
@Autowired
private NotificationService notificationService;

// When a book is borrowed successfully:
notificationService.sendNotificationToUserId(
    userId,
    "Book Borrowed Successfully",
    "You borrowed 'Clean Code' by Robert Martin. Due date: 28 April 2026.",
    Notification.NotificationType.SUCCESS
);
```

---

*Built for SLIIT SE2030 Software Engineering — Year 2 Semester 1 (2026)*
