// 🔥 Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyAn2MiKH9C3CXd_UBFvgy_8rxiENBsiJpc",
  authDomain: "rainweblogin-pagedatabase.firebaseapp.com",
  projectId: "rainweblogin-pagedatabase",
  storageBucket: "rainweblogin-pagedatabase.appspot.com",
  messagingSenderId: "205913357514",
  appId: "1:205913357514:web:d83813940596f85e3c4833",
  measurementId: "G-1LZD8HGKDP"
};

// Init Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

let isLogin = true;
let isForgotPassword = false;

// Toggle Login/Signup
function toggleForm() {
  isForgotPassword = false;
  isLogin = !isLogin;
  document.getElementById('form-title').textContent = isLogin ? 'Sign In' : 'Sign Up';
  document.getElementById('auth-btn').textContent = isLogin ? 'Login' : 'Register';
  document.getElementById('toggle-msg').textContent = isLogin ? "Don't have an account?" : "Already have an account?";
  document.getElementById('toggle-link').textContent = isLogin ? 'Sign up' : 'Login';
  document.getElementById('signup-name').style.display = isLogin ? 'none' : 'block';
  document.getElementById('password').style.display = 'block';
  document.getElementById('forgot-text').style.display = isLogin ? 'block' : 'none';
}

// Forgot Password
function toggleForgotPassword() {
  isForgotPassword = true;
  document.getElementById('form-title').textContent = "Reset Password";
  document.getElementById('signup-name').style.display = 'none';
  document.getElementById('password').style.display = 'none';
  document.getElementById('forgot-text').style.display = 'none';
  document.getElementById('toggle-msg').textContent = "Remember your password?";
  document.getElementById('toggle-link').textContent = "Login";
  document.getElementById('auth-btn').textContent = "Send Reset Link";
}

// Handle Login/Signup/Forgot
function handleAuth() {
  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  if (!email) return showMessage("❗ Please enter your email.");

  if (isForgotPassword) {
    auth.sendPasswordResetEmail(email)
      .then(() => showMessage("📩 Reset link sent to your email."))
      .catch(err => showMessage(formatError(err)));
    return;
  }

  if (isLogin) {
    if (!password) return showMessage("❗ Please enter your password.");
    auth.signInWithEmailAndPassword(email, password)
      .then(() => {
        window.location.href = "main.html"; // ✅ Redirect
      })
      .catch(err => showMessage(formatError(err)));
  } else {
    if (!name) return showMessage("❗ Please enter your full name.");
    if (!password) return showMessage("❗ Please enter your password.");
    auth.createUserWithEmailAndPassword(email, password)
      .then(userCredential => {
        const uid = userCredential.user.uid;
        return db.collection("users").doc(uid).set({
          name: name,
          email: email,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      })
      .then(() => {
        window.location.href = "index.html"; // ✅ Redirect
      })
      .catch(err => showMessage(formatError(err)));
  }
}

// Show message
function showMessage(msg) {
  const box = document.getElementById('message-box');
  box.style.display = 'block';
  box.textContent = msg;
}

// Error handler
function formatError(err) {
  if (err.code) {
    switch (err.code) {
      case "auth/wrong-password": return "❌ Wrong password!";
      case "auth/user-not-found": return "❌ Email not registered!";
      case "auth/email-already-in-use": return "❌ Email already registered!";
      case "auth/invalid-email": return "❌ Invalid email!";
      case "auth/weak-password": return "❌ Password should be at least 6 characters!";
    }
  }
  return "❌ " + err.message;
}

// Optional: Auth state listener (auto redirect if logged in)
auth.onAuthStateChanged(user => {
  if (user) {
    console.log("Logged in as:", user.email);
  }
});
