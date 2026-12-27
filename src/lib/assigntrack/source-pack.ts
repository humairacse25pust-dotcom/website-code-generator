// Course deliverables shown in the "ER Diagram & SQL" and "PHP & XAMPP Pack" pages:
// the MySQL schema, every file of the PHP 8 + Bootstrap 5 project, and the XAMPP setup steps.

export interface SourceFile {
  path: string;
  folder: string;
  name: string;
  language: "sql" | "php" | "css" | "js";
  description: string;
  content: string;
}

export interface SetupStep {
  title: string;
  detail: string;
}

export const SQL_SCHEMA = `-- ============================================================
-- Student Task & Assignment Management System
-- Database: student_task_management
-- Engine: InnoDB | Charset: utf8mb4_unicode_ci
-- ============================================================

CREATE DATABASE IF NOT EXISTS student_task_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_task_management;

-- Drop child table first to satisfy foreign key constraints
DROP TABLE IF EXISTS assignments;
DROP TABLE IF EXISTS users;

-- ------------------------------------------------------------
-- Table 1: users
-- Stores registered student accounts and hashed credentials
-- ------------------------------------------------------------
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  student_id VARCHAR(40) NOT NULL DEFAULT 'Not assigned',
  department VARCHAR(120) NOT NULL DEFAULT 'Computer Science & Engineering',
  semester VARCHAR(40) NOT NULL DEFAULT '1st Semester',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Table 2: assignments
-- One-to-Many child table linked to users(id)
-- ON DELETE CASCADE removes a user's tasks if account is deleted
-- ------------------------------------------------------------
CREATE TABLE assignments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  subject VARCHAR(100) NOT NULL,
  description TEXT NULL,
  deadline DATETIME NOT NULL,
  status ENUM('Pending', 'In Progress', 'Completed') NOT NULL DEFAULT 'Pending',
  priority ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_assignments_user_deadline (user_id, deadline),
  INDEX idx_assignments_status (status),
  INDEX idx_assignments_subject (subject),
  CONSTRAINT fk_assignments_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Sample Data
-- Note: For live login with your own bcrypt hash, register a new account
-- via auth/register.php, or replace the placeholder below with the output of:
-- php -r "echo password_hash('Student@123', PASSWORD_DEFAULT);"
-- ------------------------------------------------------------
INSERT INTO users (full_name, email, student_id, department, semester, password_hash)
VALUES (
  'Nazmul Hossen',
  'demo@university.edu',
  'CSE-2023-0418',
  'Computer Science & Engineering',
  '6th Semester',
  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
);

SET @demo_user_id = LAST_INSERT_ID();

INSERT INTO assignments (user_id, title, subject, description, deadline, status, priority)
VALUES
  (@demo_user_id, 'REST API Authentication Module', 'Web Engineering',
   'Implement session-based registration, login, CSRF tokens, and prepared statement CRUD endpoints using PHP 8 and MySQL.',
   DATE_ADD(NOW(), INTERVAL 1 DAY), 'In Progress', 'High'),
  (@demo_user_id, 'ER Diagram & 3NF Normalization Report', 'Database Systems',
   'Design normalized relational tables with primary keys, foreign key constraints, and export SQL from phpMyAdmin.',
   DATE_ADD(NOW(), INTERVAL 3 DAY), 'Pending', 'High'),
  (@demo_user_id, 'Responsive Dashboard Grid Layout', 'Web Engineering',
   'Build mobile-first sidebar navigation, KPI summary cards, and JS form validation using Bootstrap 5.',
   DATE_SUB(NOW(), INTERVAL 2 DAY), 'Completed', 'Medium'),
  (@demo_user_id, 'Dijkstra Shortest Path Implementation', 'Algorithms',
   'Implement graph traversal with a min-priority queue in C++ and analyze time complexity.',
   DATE_SUB(NOW(), INTERVAL 1 DAY), 'Pending', 'High'),
  (@demo_user_id, 'CPU Scheduling Simulation Lab', 'Operating Systems',
   'Compare Round Robin, FCFS, and Shortest Job First scheduling algorithms with waiting time charts.',
   DATE_ADD(NOW(), INTERVAL 6 DAY), 'In Progress', 'Medium'),
  (@demo_user_id, 'SRS Document & Use Case Modeling', 'Software Engineering',
   'Draft functional and non-functional requirements and actor use-case diagram.',
   DATE_ADD(NOW(), INTERVAL 9 DAY), 'Pending', 'Low');
`;

export const SOURCE_FILES: SourceFile[] = [
  {
    path: `database/student_task_management.sql`,
    folder: `database/`,
    name: `student_task_management.sql`,
    language: `sql`,
    description: `Complete normalized MySQL schema with PK/FK constraints, indexes, and sample seed data.`,
    content: SQL_SCHEMA,
  },
  {
    path: `index.php`,
    folder: `root`,
    name: `index.php`,
    language: `php`,
    description: `Application entry router sending guests to login and signed-in students to dashboard.`,
    content: `<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/session.php';

if (is_authenticated()) {
    header('Location: dashboard/index.php');
    exit;
}

header('Location: auth/login.php');
exit;
`,
  },
  {
    path: `config/database.php`,
    folder: `config/`,
    name: `database.php`,
    language: `php`,
    description: `PDO MySQL connection configured for UTF-8mb4, exception mode, and native prepared statements.`,
    content: `<?php
declare(strict_types=1);

/**
 * Database Connection Configuration (XAMPP default credentials)
 * Use environment variables when deploying to production.
 */
define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
define('DB_NAME', getenv('DB_NAME') ?: 'student_task_management');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: '');
define('DB_CHARSET', 'utf8mb4');

function get_db(): PDO
{
    static $pdo = null;

    if ($pdo === null) {
        $dsn = sprintf(
            'mysql:host=%s;dbname=%s;charset=%s',
            DB_HOST,
            DB_NAME,
            DB_CHARSET
        );

        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];

        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            error_log('Database connection failed: ' . $e->getMessage());
            http_response_code(500);
            exit('Unable to connect to the database. Please verify MySQL is running in XAMPP.');
        }
    }

    return $pdo;
}
`,
  },
  {
    path: `includes/session.php`,
    folder: `includes/`,
    name: `session.php`,
    language: `php`,
    description: `Hardened PHP session helper, auth guard, CSRF token validation, flash messages, and XSS escaper.`,
    content: `<?php
declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure'   => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on',
    ]);
    session_start();
}

/** Escape output safely to prevent Cross-Site Scripting (XSS). */
function e(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function is_authenticated(): bool
{
    return isset($_SESSION['user_id']) && is_int($_SESSION['user_id']);
}

function require_auth(): void
{
    if (!is_authenticated()) {
        set_flash('warning', 'Please sign in to access your workspace.');
        header('Location: ../auth/login.php');
        exit;
    }
}

function current_user_id(): int
{
    return (int) ($_SESSION['user_id'] ?? 0);
}

/** CSRF token generator & timing-safe validator. */
function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verify_csrf(?string $token): bool
{
    return is_string($token)
        && isset($_SESSION['csrf_token'])
        && hash_equals($_SESSION['csrf_token'], $token);
}

/** Flash notification helpers (one-time messages across redirects). */
function set_flash(string $type, string $message): void
{
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

function get_flash(): ?array
{
    if (empty($_SESSION['flash'])) {
        return null;
    }
    $flash = $_SESSION['flash'];
    unset($_SESSION['flash']);
    return $flash;
}
`,
  },
  {
    path: `includes/header.php`,
    folder: `includes/`,
    name: `header.php`,
    language: `php`,
    description: `Shared responsive Bootstrap 5 layout shell with navigation sidebar and flash alert slot.`,
    content: `<?php
declare(strict_types=1);
$pageTitle = $pageTitle ?? 'AssignTrack';
$activeNav = $activeNav ?? '';
$flash = get_flash();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($pageTitle) ?> — AssignTrack</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <link href="../assets/css/style.css" rel="stylesheet">
</head>
<body class="bg-light">
<div class="d-flex min-vh-100">
  <aside class="sidebar bg-white border-end d-none d-lg-flex flex-column p-3">
    <a href="../dashboard/index.php" class="text-decoration-none text-dark fw-bold fs-5 mb-4 px-2">
      AssignTrack
    </a>
    <nav class="nav flex-column gap-1 flex-grow-1">
      <a class="nav-link <?= $activeNav === 'dashboard' ? 'active' : '' ?>" href="../dashboard/index.php">Dashboard</a>
      <a class="nav-link <?= $activeNav === 'assignments' ? 'active' : '' ?>" href="../assignments/index.php">Assignments</a>
      <a class="nav-link <?= $activeNav === 'create' ? 'active' : '' ?>" href="../assignments/create.php">New Assignment</a>
      <a class="nav-link <?= $activeNav === 'profile' ? 'active' : '' ?>" href="../dashboard/profile.php">Profile</a>
    </nav>
    <div class="border-top pt-3 px-2">
      <div class="small fw-semibold text-truncate"><?= e($_SESSION['user_name'] ?? 'Student') ?></div>
      <div class="small text-muted text-truncate mb-2"><?= e($_SESSION['user_email'] ?? '') ?></div>
      <a href="../auth/logout.php" class="btn btn-outline-secondary btn-sm w-100">Log Out</a>
    </div>
  </aside>

  <div class="flex-grow-1 d-flex flex-column">
    <header class="navbar bg-white border-bottom px-3 px-lg-4">
      <button class="btn btn-outline-secondary btn-sm d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileSidebar">
        Menu
      </button>
      <span class="fw-semibold"><?= e($pageTitle) ?></span>
      <a href="../assignments/create.php" class="btn btn-primary btn-sm">+ New Assignment</a>
    </header>

    <main class="p-3 p-lg-4 flex-grow-1 container-fluid">
      <?php if ($flash): ?>
        <div class="alert alert-<?= e($flash['type']) ?> alert-dismissible fade show" role="alert" data-auto-dismiss="true">
          <?= e($flash['message']) ?>
          <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
      <?php endif; ?>
`,
  },
  {
    path: `includes/footer.php`,
    folder: `includes/`,
    name: `footer.php`,
    language: `php`,
    description: `Shared closing HTML layout with Bootstrap 5 JS bundle, mobile drawer, and app.js.`,
    content: `    </main>
  </div>
</div>

<div class="offcanvas offcanvas-start" tabindex="-1" id="mobileSidebar">
  <div class="offcanvas-header border-bottom">
    <h5 class="offcanvas-title fw-bold">AssignTrack</h5>
    <button type="button" class="btn-close" data-bs-dismiss="offcanvas"></button>
  </div>
  <div class="offcanvas-body d-flex flex-column">
    <nav class="nav flex-column gap-1 flex-grow-1">
      <a class="nav-link" href="../dashboard/index.php">Dashboard</a>
      <a class="nav-link" href="../assignments/index.php">Assignments</a>
      <a class="nav-link" href="../assignments/create.php">New Assignment</a>
      <a class="nav-link" href="../dashboard/profile.php">Profile</a>
    </nav>
    <a href="../auth/logout.php" class="btn btn-outline-secondary btn-sm w-100 mt-3">Log Out</a>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"><\/script>
<script src="../assets/js/app.js"><\/script>
</body>
</html>
`,
  },
  {
    path: `auth/register.php`,
    folder: `auth/`,
    name: `register.php`,
    language: `php`,
    description: `User registration using prepared statements, duplicate-email guard, and password_hash().`,
    content: `<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';

if (is_authenticated()) {
    header('Location: ../dashboard/index.php');
    exit;
}

$errors = [];
$values = ['full_name' => '', 'email' => '', 'student_id' => '', 'department' => '', 'semester' => '1st Semester'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf($_POST['csrf_token'] ?? null)) {
        $errors[] = 'Invalid form token. Please refresh and try again.';
    }

    $values['full_name']  = trim((string) ($_POST['full_name'] ?? ''));
    $values['email']      = strtolower(trim((string) ($_POST['email'] ?? '')));
    $values['student_id'] = trim((string) ($_POST['student_id'] ?? 'Not assigned'));
    $values['department'] = trim((string) ($_POST['department'] ?? 'Computer Science & Engineering'));
    $values['semester']   = trim((string) ($_POST['semester'] ?? '1st Semester'));
    $password             = (string) ($_POST['password'] ?? '');
    $confirm              = (string) ($_POST['confirm_password'] ?? '');

    if (mb_strlen($values['full_name']) < 2) {
        $errors[] = 'Full name must be at least 2 characters.';
    }
    if (!filter_var($values['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Please provide a valid email address.';
    }
    if (strlen($password) < 6) {
        $errors[] = 'Password must be at least 6 characters long.';
    }
    if ($password !== $confirm) {
        $errors[] = 'Passwords do not match.';
    }

    if (empty($errors)) {
        $pdo = get_db();
        $check = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
        $check->execute([':email' => $values['email']]);

        if ($check->fetch()) {
            $errors[] = 'An account with this email already exists.';
        } else {
            $hash = password_hash($password, PASSWORD_DEFAULT);
            $stmt = $pdo->prepare(
                'INSERT INTO users (full_name, email, student_id, department, semester, password_hash)
                 VALUES (:full_name, :email, :student_id, :department, :semester, :password_hash)'
            );
            $stmt->execute([
                ':full_name'     => $values['full_name'],
                ':email'         => $values['email'],
                ':student_id'    => $values['student_id'] ?: 'Not assigned',
                ':department'    => $values['department'] ?: 'General Studies',
                ':semester'      => $values['semester'],
                ':password_hash' => $hash,
            ]);

            session_regenerate_id(true);
            $_SESSION['user_id']    = (int) $pdo->lastInsertId();
            $_SESSION['user_name']  = $values['full_name'];
            $_SESSION['user_email'] = $values['email'];

            set_flash('success', 'Account created successfully.');
            header('Location: ../dashboard/index.php');
            exit;
        }
    }
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Register — AssignTrack</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light d-flex align-items-center min-vh-100 py-5">
  <div class="container" style="max-width: 500px;">
    <div class="card border shadow-sm">
      <div class="card-body p-4">
        <h1 class="h4 fw-bold mb-1">Create Student Account</h1>
        <p class="text-muted small mb-4">Register to manage your academic assignments.</p>

        <?php foreach ($errors as $error): ?>
          <div class="alert alert-danger py-2 small"><?= e($error) ?></div>
        <?php endforeach; ?>

        <form method="post" class="needs-validation" novalidate>
          <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
          <div class="mb-3">
            <label class="form-label small fw-medium">Full Name</label>
            <input type="text" name="full_name" class="form-control" value="<?= e($values['full_name']) ?>" required>
          </div>
          <div class="row g-2 mb-3">
            <div class="col-md-7">
              <label class="form-label small fw-medium">Email</label>
              <input type="email" name="email" class="form-control" value="<?= e($values['email']) ?>" required>
            </div>
            <div class="col-md-5">
              <label class="form-label small fw-medium">Student ID</label>
              <input type="text" name="student_id" class="form-control" value="<?= e($values['student_id']) ?>">
            </div>
          </div>
          <div class="row g-2 mb-3">
            <div class="col-md-7">
              <label class="form-label small fw-medium">Department</label>
              <input type="text" name="department" class="form-control" value="<?= e($values['department']) ?>">
            </div>
            <div class="col-md-5">
              <label class="form-label small fw-medium">Semester</label>
              <input type="text" name="semester" class="form-control" value="<?= e($values['semester']) ?>">
            </div>
          </div>
          <div class="row g-2 mb-4">
            <div class="col-md-6">
              <label class="form-label small fw-medium">Password</label>
              <input type="password" name="password" class="form-control" minlength="6" required>
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-medium">Confirm Password</label>
              <input type="password" name="confirm_password" class="form-control" minlength="6" required>
            </div>
          </div>
          <button type="submit" class="btn btn-primary w-100">Create Account</button>
        </form>
        <p class="small text-center text-muted mt-3 mb-0">
          Already registered? <a href="login.php">Sign in</a>
        </p>
      </div>
    </div>
  </div>
</body>
</html>
`,
  },
  {
    path: `auth/login.php`,
    folder: `auth/`,
    name: `login.php`,
    language: `php`,
    description: `Secure login using password_verify(), prepared SQL lookup, and session ID regeneration.`,
    content: `<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';

if (is_authenticated()) {
    header('Location: ../dashboard/index.php');
    exit;
}

$error = '';
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf($_POST['csrf_token'] ?? null)) {
        $error = 'Invalid session token. Please try again.';
    } else {
        $email    = strtolower(trim((string) ($_POST['email'] ?? '')));
        $password = (string) ($_POST['password'] ?? '');

        $pdo = get_db();
        $stmt = $pdo->prepare(
            'SELECT id, full_name, email, password_hash FROM users WHERE email = :email LIMIT 1'
        );
        $stmt->execute([':email' => $email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password_hash'])) {
            session_regenerate_id(true);
            $_SESSION['user_id']    = (int) $user['id'];
            $_SESSION['user_name']  = $user['full_name'];
            $_SESSION['user_email'] = $user['email'];
            set_flash('success', 'Welcome back, ' . $user['full_name'] . '.');
            header('Location: ../dashboard/index.php');
            exit;
        }

        $error = 'Invalid email address or password.';
    }
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sign In — AssignTrack</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light d-flex align-items-center min-vh-100 py-5">
  <div class="container" style="max-width: 420px;">
    <div class="card border shadow-sm">
      <div class="card-body p-4">
        <h1 class="h4 fw-bold mb-1">AssignTrack Sign In</h1>
        <p class="text-muted small mb-4">Access your personal assignment dashboard.</p>

        <?php if ($error): ?>
          <div class="alert alert-danger py-2 small"><?= e($error) ?></div>
        <?php endif; ?>

        <form method="post" novalidate>
          <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
          <div class="mb-3">
            <label class="form-label small fw-medium">Email</label>
            <input type="email" name="email" class="form-control" value="<?= e($email) ?>" required>
          </div>
          <div class="mb-4">
            <label class="form-label small fw-medium">Password</label>
            <input type="password" name="password" class="form-control" required>
          </div>
          <button type="submit" class="btn btn-primary w-100">Sign In</button>
        </form>
        <p class="small text-center text-muted mt-3 mb-0">
          New student? <a href="register.php">Create an account</a>
        </p>
      </div>
    </div>
  </div>
</body>
</html>
`,
  },
  {
    path: `auth/logout.php`,
    folder: `auth/`,
    name: `logout.php`,
    language: `php`,
    description: `Clears session variables, expires session cookie, and redirects to login.`,
    content: `<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/session.php';

$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
}
session_destroy();

header('Location: login.php');
exit;
`,
  },
  {
    path: `dashboard/index.php`,
    folder: `dashboard/`,
    name: `index.php`,
    language: `php`,
    description: `Student dashboard displaying total, pending, completed, and upcoming deadline queries.`,
    content: `<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';
require_auth();

$pdo = get_db();
$userId = current_user_id();

$statsStmt = $pdo->prepare(
    "SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN status <> 'Completed' THEN 1 ELSE 0 END) AS pending,
       SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed,
       SUM(CASE WHEN status <> 'Completed' AND deadline BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS due_soon
     FROM assignments
     WHERE user_id = :user_id"
);
$statsStmt->execute([':user_id' => $userId]);
$stats = $statsStmt->fetch() ?: ['total' => 0, 'pending' => 0, 'completed' => 0, 'due_soon' => 0];

$upcomingStmt = $pdo->prepare(
    "SELECT id, title, subject, deadline, status, priority
     FROM assignments
     WHERE user_id = :user_id AND status <> 'Completed'
     ORDER BY deadline ASC
     LIMIT 6"
);
$upcomingStmt->execute([':user_id' => $userId]);
$upcoming = $upcomingStmt->fetchAll();

$pageTitle = 'Dashboard';
$activeNav = 'dashboard';
require_once __DIR__ . '/../includes/header.php';
?>
<div class="row g-3 mb-4">
  <div class="col-6 col-lg-3"><div class="card border h-100"><div class="card-body"><div class="small text-muted">Total</div><div class="fs-3 fw-bold"><?= (int) $stats['total'] ?></div></div></div></div>
  <div class="col-6 col-lg-3"><div class="card border h-100"><div class="card-body"><div class="small text-muted">Pending</div><div class="fs-3 fw-bold text-warning-emphasis"><?= (int) $stats['pending'] ?></div></div></div></div>
  <div class="col-6 col-lg-3"><div class="card border h-100"><div class="card-body"><div class="small text-muted">Completed</div><div class="fs-3 fw-bold text-success"><?= (int) $stats['completed'] ?></div></div></div></div>
  <div class="col-6 col-lg-3"><div class="card border h-100"><div class="card-body"><div class="small text-muted">Upcoming (7 Days)</div><div class="fs-3 fw-bold"><?= (int) $stats['due_soon'] ?></div></div></div></div>
</div>

<div class="card border">
  <div class="card-header bg-white d-flex justify-content-between align-items-center">
    <span class="fw-semibold">Upcoming Deadlines</span>
    <a href="../assignments/index.php" class="small text-decoration-none">View all</a>
  </div>
  <div class="table-responsive">
    <table class="table table-hover align-middle mb-0">
      <thead class="table-light small text-muted">
        <tr><th>Title</th><th>Subject</th><th>Deadline</th><th>Status</th><th class="text-end">Action</th></tr>
      </thead>
      <tbody>
        <?php if (empty($upcoming)): ?>
          <tr><td colspan="5" class="text-center text-muted py-4">No pending deadlines.</td></tr>
        <?php else: foreach ($upcoming as $row): ?>
          <tr>
            <td class="fw-medium"><?= e($row['title']) ?></td>
            <td><?= e($row['subject']) ?></td>
            <td class="font-monospace small"><?= e(date('M j, Y g:i A', strtotime($row['deadline']))) ?></td>
            <td><?= e($row['status']) ?></td>
            <td class="text-end"><a href="../assignments/edit.php?id=<?= (int) $row['id'] ?>" class="btn btn-sm btn-outline-secondary">Edit</a></td>
          </tr>
        <?php endforeach; endif; ?>
      </tbody>
    </table>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
`,
  },
  {
    path: `dashboard/profile.php`,
    folder: `dashboard/`,
    name: `profile.php`,
    language: `php`,
    description: `View/update student profile details and securely change account password.`,
    content: `<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';
require_auth();

$pdo = get_db();
$userId = current_user_id();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && verify_csrf($_POST['csrf_token'] ?? null)) {
    $action = $_POST['action'] ?? '';

    if ($action === 'update_profile') {
        $fullName   = trim((string) ($_POST['full_name'] ?? ''));
        $email      = strtolower(trim((string) ($_POST['email'] ?? '')));
        $studentId  = trim((string) ($_POST['student_id'] ?? ''));
        $department = trim((string) ($_POST['department'] ?? ''));
        $semester   = trim((string) ($_POST['semester'] ?? ''));

        $stmt = $pdo->prepare(
            'UPDATE users SET full_name = :name, email = :email, student_id = :sid,
             department = :dept, semester = :sem WHERE id = :id'
        );
        $stmt->execute([
            ':name' => $fullName, ':email' => $email, ':sid' => $studentId,
            ':dept' => $department, ':sem' => $semester, ':id' => $userId,
        ]);
        $_SESSION['user_name'] = $fullName;
        $_SESSION['user_email'] = $email;
        set_flash('success', 'Profile details updated.');
        header('Location: profile.php');
        exit;
    }

    if ($action === 'change_password') {
        $current = (string) ($_POST['current_password'] ?? '');
        $next    = (string) ($_POST['new_password'] ?? '');

        $lookup = $pdo->prepare('SELECT password_hash FROM users WHERE id = :id LIMIT 1');
        $lookup->execute([':id' => $userId]);
        $row = $lookup->fetch();

        if (!$row || !password_verify($current, $row['password_hash'])) {
            set_flash('danger', 'Current password is incorrect.');
        } elseif (strlen($next) < 6) {
            set_flash('danger', 'New password must be at least 6 characters.');
        } else {
            $upd = $pdo->prepare('UPDATE users SET password_hash = :hash WHERE id = :id');
            $upd->execute([':hash' => password_hash($next, PASSWORD_DEFAULT), ':id' => $userId]);
            set_flash('success', 'Password changed successfully.');
        }
        header('Location: profile.php');
        exit;
    }
}

$stmt = $pdo->prepare('SELECT full_name, email, student_id, department, semester FROM users WHERE id = :id LIMIT 1');
$stmt->execute([':id' => $userId]);
$user = $stmt->fetch();

$pageTitle = 'Profile';
$activeNav = 'profile';
require_once __DIR__ . '/../includes/header.php';
?>
<div class="row g-4">
  <div class="col-lg-7">
    <div class="card border">
      <div class="card-header bg-white fw-semibold">Update Profile</div>
      <div class="card-body">
        <form method="post">
          <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
          <input type="hidden" name="action" value="update_profile">
          <div class="mb-3"><label class="form-label small">Full Name</label><input class="form-control" name="full_name" value="<?= e($user['full_name']) ?>" required></div>
          <div class="mb-3"><label class="form-label small">Email</label><input class="form-control" type="email" name="email" value="<?= e($user['email']) ?>" required></div>
          <div class="mb-3"><label class="form-label small">Student ID</label><input class="form-control" name="student_id" value="<?= e($user['student_id']) ?>"></div>
          <div class="mb-3"><label class="form-label small">Department</label><input class="form-control" name="department" value="<?= e($user['department']) ?>"></div>
          <div class="mb-3"><label class="form-label small">Semester</label><input class="form-control" name="semester" value="<?= e($user['semester']) ?>"></div>
          <button class="btn btn-primary">Save Changes</button>
        </form>
      </div>
    </div>
  </div>
  <div class="col-lg-5">
    <div class="card border">
      <div class="card-header bg-white fw-semibold">Change Password</div>
      <div class="card-body">
        <form method="post">
          <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
          <input type="hidden" name="action" value="change_password">
          <div class="mb-3"><label class="form-label small">Current Password</label><input class="form-control" type="password" name="current_password" required></div>
          <div class="mb-3"><label class="form-label small">New Password</label><input class="form-control" type="password" name="new_password" minlength="6" required></div>
          <button class="btn btn-dark">Update Password</button>
        </form>
      </div>
    </div>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
`,
  },
  {
    path: `assignments/index.php`,
    folder: `assignments/`,
    name: `index.php`,
    language: `php`,
    description: `Read, search, and filter all assignments owned by the currently signed-in student.`,
    content: `<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';
require_auth();

$pdo = get_db();
$userId = current_user_id();
$q = trim((string) ($_GET['q'] ?? ''));
$status = (string) ($_GET['status'] ?? '');

$sql = 'SELECT * FROM assignments WHERE user_id = :user_id';
$params = [':user_id' => $userId];

if ($q !== '') {
    $sql .= ' AND (title LIKE :q OR subject LIKE :q OR description LIKE :q)';
    $params[':q'] = '%' . $q . '%';
}
if (in_array($status, ['Pending', 'In Progress', 'Completed'], true)) {
    $sql .= ' AND status = :status';
    $params[':status'] = $status;
}
$sql .= ' ORDER BY deadline ASC';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll();

$pageTitle = 'Assignments';
$activeNav = 'assignments';
require_once __DIR__ . '/../includes/header.php';
?>
<form method="get" class="row g-2 mb-3">
  <div class="col-md-6"><input type="search" name="q" class="form-control" placeholder="Search title or subject..." value="<?= e($q) ?>"></div>
  <div class="col-md-3">
    <select name="status" class="form-select">
      <option value="">All Statuses</option>
      <?php foreach (['Pending', 'In Progress', 'Completed'] as $opt): ?>
        <option value="<?= e($opt) ?>" <?= $status === $opt ? 'selected' : '' ?>><?= e($opt) ?></option>
      <?php endforeach; ?>
    </select>
  </div>
  <div class="col-md-3 d-flex gap-2">
    <button class="btn btn-outline-primary flex-grow-1" type="submit">Filter</button>
    <a href="create.php" class="btn btn-primary">+ Add</a>
  </div>
</form>

<div class="card border">
  <div class="table-responsive">
    <table class="table table-hover align-middle mb-0">
      <thead class="table-light small text-muted">
        <tr><th>Title</th><th>Subject</th><th>Deadline</th><th>Status</th><th>Priority</th><th class="text-end">Actions</th></tr>
      </thead>
      <tbody>
        <?php if (empty($rows)): ?>
          <tr><td colspan="6" class="text-center text-muted py-4">No assignments found.</td></tr>
        <?php else: foreach ($rows as $row): ?>
          <tr>
            <td class="fw-medium"><?= e($row['title']) ?></td>
            <td><?= e($row['subject']) ?></td>
            <td class="font-monospace small"><?= e(date('M j, Y g:i A', strtotime($row['deadline']))) ?></td>
            <td><?= e($row['status']) ?></td>
            <td><?= e($row['priority']) ?></td>
            <td class="text-end text-nowrap">
              <a href="edit.php?id=<?= (int) $row['id'] ?>" class="btn btn-sm btn-outline-secondary">Edit</a>
              <form method="post" action="delete.php" class="d-inline" data-confirm-delete="true">
                <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
                <input type="hidden" name="id" value="<?= (int) $row['id'] ?>">
                <button type="submit" class="btn btn-sm btn-outline-danger">Delete</button>
              </form>
            </td>
          </tr>
        <?php endforeach; endif; ?>
      </tbody>
    </table>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
`,
  },
  {
    path: `assignments/create.php`,
    folder: `assignments/`,
    name: `create.php`,
    language: `php`,
    description: `Create new assignment with CSRF check, validation, and prepared INSERT statement.`,
    content: `<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';
require_auth();

$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf($_POST['csrf_token'] ?? null)) {
        $errors[] = 'Invalid form token.';
    }

    $title       = trim((string) ($_POST['title'] ?? ''));
    $subject     = trim((string) ($_POST['subject'] ?? ''));
    $description = trim((string) ($_POST['description'] ?? ''));
    $deadline    = str_replace('T', ' ', (string) ($_POST['deadline'] ?? ''));
    $status      = (string) ($_POST['status'] ?? 'Pending');
    $priority    = (string) ($_POST['priority'] ?? 'Medium');

    if (mb_strlen($title) < 3) $errors[] = 'Title must be at least 3 characters.';
    if ($subject === '') $errors[] = 'Subject is required.';
    if ($deadline === '') $errors[] = 'Deadline is required.';
    if (!in_array($status, ['Pending', 'In Progress', 'Completed'], true)) $status = 'Pending';
    if (!in_array($priority, ['Low', 'Medium', 'High'], true)) $priority = 'Medium';

    if (empty($errors)) {
        $pdo = get_db();
        $stmt = $pdo->prepare(
            'INSERT INTO assignments (user_id, title, subject, description, deadline, status, priority)
             VALUES (:user_id, :title, :subject, :description, :deadline, :status, :priority)'
        );
        $stmt->execute([
            ':user_id'     => current_user_id(),
            ':title'       => $title,
            ':subject'     => $subject,
            ':description' => $description,
            ':deadline'    => $deadline,
            ':status'      => $status,
            ':priority'    => $priority,
        ]);
        set_flash('success', 'Assignment added successfully.');
        header('Location: index.php');
        exit;
    }
}

$pageTitle = 'New Assignment';
$activeNav = 'create';
require_once __DIR__ . '/../includes/header.php';
?>
<div class="card border" style="max-width: 680px;">
  <div class="card-body p-4">
    <?php foreach ($errors as $error): ?>
      <div class="alert alert-danger py-2 small"><?= e($error) ?></div>
    <?php endforeach; ?>
    <form method="post" novalidate>
      <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
      <div class="mb-3"><label class="form-label small">Title</label><input name="title" class="form-control" required></div>
      <div class="row g-3 mb-3">
        <div class="col-md-6"><label class="form-label small">Subject</label><input name="subject" class="form-control" required></div>
        <div class="col-md-6"><label class="form-label small">Deadline</label><input type="datetime-local" name="deadline" class="form-control" required></div>
      </div>
      <div class="row g-3 mb-3">
        <div class="col-md-6"><label class="form-label small">Status</label><select name="status" class="form-select"><option>Pending</option><option>In Progress</option><option>Completed</option></select></div>
        <div class="col-md-6"><label class="form-label small">Priority</label><select name="priority" class="form-select"><option>Low</option><option selected>Medium</option><option>High</option></select></div>
      </div>
      <div class="mb-4"><label class="form-label small">Description</label><textarea name="description" rows="4" class="form-control"></textarea></div>
      <button class="btn btn-primary" type="submit">Save Assignment</button>
      <a href="index.php" class="btn btn-outline-secondary ms-2">Cancel</a>
    </form>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
`,
  },
  {
    path: `assignments/edit.php`,
    folder: `assignments/`,
    name: `edit.php`,
    language: `php`,
    description: `Update existing assignment enforcing AND user_id = :user_id ownership isolation.`,
    content: `<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';
require_auth();

$pdo = get_db();
$id = (int) ($_GET['id'] ?? 0);
$userId = current_user_id();

$stmt = $pdo->prepare('SELECT * FROM assignments WHERE id = :id AND user_id = :user_id LIMIT 1');
$stmt->execute([':id' => $id, ':user_id' => $userId]);
$item = $stmt->fetch();

if (!$item) {
    set_flash('danger', 'Assignment not found or access denied.');
    header('Location: index.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && verify_csrf($_POST['csrf_token'] ?? null)) {
    $upd = $pdo->prepare(
        'UPDATE assignments
         SET title = :title, subject = :subject, description = :description,
             deadline = :deadline, status = :status, priority = :priority
         WHERE id = :id AND user_id = :user_id'
    );
    $upd->execute([
        ':title'       => trim((string) $_POST['title']),
        ':subject'     => trim((string) $_POST['subject']),
        ':description' => trim((string) $_POST['description']),
        ':deadline'    => str_replace('T', ' ', (string) $_POST['deadline']),
        ':status'      => (string) $_POST['status'],
        ':priority'    => (string) $_POST['priority'],
        ':id'          => $id,
        ':user_id'     => $userId,
    ]);
    set_flash('success', 'Assignment updated successfully.');
    header('Location: index.php');
    exit;
}

$pageTitle = 'Edit Assignment';
$activeNav = 'assignments';
require_once __DIR__ . '/../includes/header.php';
?>
<div class="card border" style="max-width: 680px;">
  <div class="card-body p-4">
    <form method="post">
      <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>">
      <div class="mb-3"><label class="form-label small">Title</label><input name="title" class="form-control" value="<?= e($item['title']) ?>" required></div>
      <div class="row g-3 mb-3">
        <div class="col-md-6"><label class="form-label small">Subject</label><input name="subject" class="form-control" value="<?= e($item['subject']) ?>" required></div>
        <div class="col-md-6"><label class="form-label small">Deadline</label><input type="datetime-local" name="deadline" class="form-control" value="<?= e(date('Y-m-d\\TH:i', strtotime($item['deadline']))) ?>" required></div>
      </div>
      <div class="row g-3 mb-3">
        <div class="col-md-6">
          <label class="form-label small">Status</label>
          <select name="status" class="form-select">
            <?php foreach (['Pending', 'In Progress', 'Completed'] as $st): ?>
              <option <?= $item['status'] === $st ? 'selected' : '' ?>><?= e($st) ?></option>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="col-md-6">
          <label class="form-label small">Priority</label>
          <select name="priority" class="form-select">
            <?php foreach (['Low', 'Medium', 'High'] as $pr): ?>
              <option <?= $item['priority'] === $pr ? 'selected' : '' ?>><?= e($pr) ?></option>
            <?php endforeach; ?>
          </select>
        </div>
      </div>
      <div class="mb-4"><label class="form-label small">Description</label><textarea name="description" rows="4" class="form-control"><?= e($item['description']) ?></textarea></div>
      <button class="btn btn-primary" type="submit">Update Assignment</button>
      <a href="index.php" class="btn btn-outline-secondary ms-2">Cancel</a>
    </form>
  </div>
</div>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
`,
  },
  {
    path: `assignments/delete.php`,
    folder: `assignments/`,
    name: `delete.php`,
    language: `php`,
    description: `POST-only deletion protected by CSRF verification and user ownership check.`,
    content: `<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';
require_auth();

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !verify_csrf($_POST['csrf_token'] ?? null)) {
    set_flash('danger', 'Invalid delete request.');
    header('Location: index.php');
    exit;
}

$id = (int) ($_POST['id'] ?? 0);
$pdo = get_db();
$stmt = $pdo->prepare('DELETE FROM assignments WHERE id = :id AND user_id = :user_id');
$stmt->execute([':id' => $id, ':user_id' => current_user_id()]);

set_flash($stmt->rowCount() > 0 ? 'success' : 'warning',
    $stmt->rowCount() > 0 ? 'Assignment deleted.' : 'Assignment not found or unauthorized.'
);
header('Location: index.php');
exit;
`,
  },
  {
    path: `assets/css/style.css`,
    folder: `assets/css/`,
    name: `style.css`,
    language: `css`,
    description: `Custom responsive styling complementing Bootstrap 5 layout and typography.`,
    content: `/* AssignTrack — Clean Academic Stylesheet */
body {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  background-color: #f8fafc;
  color: #0f172a;
}

.sidebar {
  width: 248px;
  min-height: 100vh;
}

.sidebar .nav-link {
  color: #475569;
  font-size: 0.9rem;
  font-weight: 500;
  border-radius: 0.5rem;
  padding: 0.55rem 0.75rem;
}

.sidebar .nav-link:hover {
  background-color: #f1f5f9;
  color: #0f172a;
}

.sidebar .nav-link.active {
  background-color: #eff6ff;
  color: #1d4ed8;
}

.card {
  border-color: #e2e8f0;
  border-radius: 0.75rem;
}
`,
  },
  {
    path: `assets/js/app.js`,
    folder: `assets/js/`,
    name: `app.js`,
    language: `js`,
    description: `Client-side form validation, delete confirmations, and flash alert auto-dismiss.`,
    content: `// AssignTrack Client-Side Enhancements
document.addEventListener('DOMContentLoaded', () => {
  // Confirm before deleting any assignment record
  document.querySelectorAll('form[data-confirm-delete="true"]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      if (!window.confirm('Are you sure you want to permanently delete this assignment?')) {
        event.preventDefault();
      }
    });
  });

  // Auto-dismiss success flash alerts after 4 seconds
  document.querySelectorAll('.alert[data-auto-dismiss="true"]').forEach((alertEl) => {
    setTimeout(() => {
      const closeBtn = alertEl.querySelector('.btn-close');
      if (closeBtn) closeBtn.click();
    }, 4000);
  });

  // Bootstrap client-side validation feedback
  document.querySelectorAll('.needs-validation').forEach((form) => {
    form.addEventListener('submit', (event) => {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }
      form.classList.add('was-validated');
    });
  });
});
`,
  },
];

export const SETUP_STEPS: SetupStep[] = [
  {
    title: `01. Install and Start XAMPP`,
    detail: `Download XAMPP (PHP 8.1+ and MariaDB/MySQL). Open the XAMPP Control Panel and start both Apache and MySQL modules.`,
  },
  {
    title: `02. Create the Project Folder`,
    detail: `Inside C:\\xampp\\htdocs\\ (or /Applications/XAMPP/htdocs/ on macOS), create a folder named student-task-management/ and place each downloaded file into its matching subfolder.`,
  },
  {
    title: `03. Import the MySQL Database`,
    detail: `Open http://localhost/phpmyadmin in your browser, go to the Import tab, upload database/student_task_management.sql, and click Import to create tables and sample records.`,
  },
  {
    title: `04. Verify Database Credentials`,
    detail: `Check config/database.php. Default XAMPP uses host 127.0.0.1, database student_task_management, user root, and an empty password.`,
  },
  {
    title: `05. Launch in Browser`,
    detail: `Visit http://localhost/student-task-management/ to register a new student account, log in, and run full CRUD operations on MySQL.`,
  },
];
