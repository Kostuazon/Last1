// Centralized Database & Auth Engine using localStorage

const DB_USERS_KEY = 'mrh_users';
const DB_REPORTS_KEY = 'mrh_reports';
const SESSION_KEY = 'mrh_current_user';

function initDB() {
    if (!localStorage.getItem(DB_USERS_KEY)) {
        const defaultAdmin = {
            id: 1,
            firstName: 'City',
            lastName: 'Admin',
            username: 'admin',
            email: 'admin@makati.gov.ph',
            mobile: '8899-9057',
            password: 'iLove67Monster',
            role: 'admin'
        };
        localStorage.setItem(DB_USERS_KEY, JSON.stringify([defaultAdmin]));
    }
    if (!localStorage.getItem(DB_REPORTS_KEY)) {
        localStorage.setItem(DB_REPORTS_KEY, JSON.stringify([]));
    }
}

function getUsers() {
    return JSON.parse(localStorage.getItem(DB_USERS_KEY) || '[]');
}

function getReports() {
    return JSON.parse(localStorage.getItem(DB_REPORTS_KEY) || '[]');
}

function saveUsers(users) {
    localStorage.setItem(DB_USERS_KEY, JSON.stringify(users));
}

function saveReports(reports) {
    localStorage.setItem(DB_REPORTS_KEY, JSON.stringify(reports));
}

function getCurrentUser() {
    const u = localStorage.getItem(SESSION_KEY);
    return u ? JSON.parse(u) : null;
}

function setCurrentUser(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'index.html';
}

function login(username, password) {
    initDB();
    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        setCurrentUser(user);
        if (user.role === 'admin') {
            window.location.href = 'admin_dashboard.html';
        } else {
            window.location.href = 'dashboard.html';
        }
        return true;
    }
    return false;
}

function signup(data) {
    initDB();
    const users = getUsers();
    if (users.some(u => u.username === data.username || u.email === data.email)) {
        return { success: false, message: 'Username or email already exists.' };
    }
    const newUser = {
        id: Date.now(),
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.username,
        email: data.email,
        mobile: data.mobile,
        password: data.password,
        role: 'user'
    };
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    window.location.href = 'dashboard.html';
    return { success: true };
}

function createReport(data, imageFile, callback) {
    const user = getCurrentUser();
    if (!user) return;

    const processSave = (base64Img) => {
        const reports = getReports();
        const newReport = {
            id: reports.length + 1,
            userId: user.id,
            citizenName: `${user.firstName} ${user.lastName}`,
            citizenContact: user.mobile || user.email,
            issueType: data.issueType,
            location: data.location,
            description: data.description,
            image: base64Img || null,
            status: 'Pending',
            date: new Date().toISOString().split('T')[0]
        };
        reports.unshift(newReport);
        saveReports(reports);
        callback({ success: true });
    };

    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            processSave(e.target.result);
        };
        reader.readAsDataURL(imageFile);
    } else {
        processSave(null);
    }
}

function updateReportStatus(reportId, newStatus) {
    const reports = getReports();
    const report = reports.find(r => r.id === reportId);
    if (report) {
        report.status = newStatus;
        saveReports(reports);
        return true;
    }
    return false;
}

// Auto init on load
initDB();
