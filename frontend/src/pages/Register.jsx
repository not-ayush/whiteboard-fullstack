import { useRef } from "react";
// import cx from "classnames";
import classes from "./Register.module.css";
import { useNavigate } from "react-router-dom";
import { toast, Toaster } from "react-hot-toast";
import { useEffect } from "react";
import { API_BASE_URL } from "../constants";

function Register() {
  const formRef = useRef(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
  }, [token, navigate]);
  const handleNewuser = async (e) => {
    e.preventDefault();
    const form = formRef.current;
    const name = form.name.value;
    const email = form.email.value;
    const password = form.password.value;

    const newUser = {
      name,
      email,
      password,
    };

    try {
      const res = await fetch(`${API_BASE_URL}/users/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newUser),
      });

      if (res.ok) {
        toast.success("Registration successful! Please log in.");
        navigate("/login");
      } else {
        const errorData = await res.json();
        toast.error(errorData.message || "Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred during registration. Please try again.");
    }
  };

  return (
    <div className={classes.container}>
      <Toaster />
      <div className={classes.card}>
        <h1 className={classes.title}>Make an Account</h1>
        <form ref={formRef} className={classes.form}>
          <div className={classes.formGroup}>
            <label className={classes.label}>Name:</label>
            <input type="text" name="name" required className={classes.input} />
          </div>
          <div className={classes.formGroup}>
            <label className={classes.label}>Email:</label>
            <input type="email" name="email" required className={classes.input} />
          </div>
          <div className={classes.formGroup}>
            <label className={classes.label}>Password:</label>
            <input type="password" name="password" required className={classes.input} />
          </div>
          <button type="submit" onClick={handleNewuser} className={classes.button}>
            Register
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;

