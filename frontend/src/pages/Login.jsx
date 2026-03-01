import { useRef } from "react";
import { Link } from "react-router-dom";
// import cx from "classnames";
import classes from "./Login.module.css";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../constants";
import { toast, Toaster } from "react-hot-toast";
import { useEffect } from "react";

function Login() {
  const formRef = useRef(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
  }, [token, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const form = formRef.current;
    const email = form.email.value;
    const password = form.password.value;

    const user = {
      email,
      password,
    };

    try {
      const res = await fetch(`${API_BASE_URL}/users/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(user),
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        toast.success("Login successful! Redirecting to dashboard...");
        navigate("/dashboard");
      } else {
        toast.error(data.message || "Login failed. Please check your credentials and try again.");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred during login. Please try again.");
    }
  };

  return (
    <div className={classes.container}>
      <Toaster />
      <div className={classes.card}>
        <h1 className={classes.title}>Login to your account</h1>
        <form ref={formRef} className={classes.form}>
          <div className={classes.formGroup}>
            <label className={classes.label}>Email:</label>
            <input type="email" name="email" required className={classes.input} />
          </div>
          <div className={classes.formGroup}>
            <label className={classes.label}>Password:</label>
            <input type="password" name="password" required className={classes.input} />
          </div>
          <button type="submit" onClick={handleLogin} className={classes.button}>
            Login
          </button>
        </form>
        <p className={classes.footer}>
          Don't have an account?{" "}
          <Link to="/register" className={classes.link}>
            Register here.
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;

