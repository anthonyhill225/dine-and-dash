
const form = document.getElementById("adminLoginForm");

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Bootstrap-style validation
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    // Demo credentials 
    const DEMO_EMAIL = "admin@dinedash.com";
    const DEMO_PASS = "admin123";

    if (email === DEMO_EMAIL && password === DEMO_PASS) {
      localStorage.setItem("ff_admin_logged_in", "true");
      window.location.href = "admin.html";
    } else {
      alert("Incorrect login. Try: admin@feastflow.com / admin123");
    }
  });
}
