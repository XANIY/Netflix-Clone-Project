import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import logo from "../../assets/logo.png";
// import { login, signup } from "../../firebase"; // your firebase helpers
import netflix_spinner from "../../assets/netflix_spinner.gif";
import { toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const [signState, setSignState] = useState("Sign In");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const user_auth = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      if (signState === "Sign In") {
        // Ensure login returns a promise that resolves on success
        const res = await login(email, password);
        // If your firebase.login returns the user object, you can inspect it
        console.log("Firebase login result:", res);
        toast.success("Logged in successfully");
        navigate("/", { replace: true }); // navigate to home
      } else {
        await signup(name, email, password);
        toast.success("Account created successfully");
        setSignState("Sign In");
      }
    } catch (error) {
      console.error("Auth error:", error);
      toast.error(error?.message || "Authentication error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="login-spinner">
        <img src={netflix_spinner} alt="Loading..." />
      </div>
    );
  }

  return (
    <div className="login">
      <img src={logo} alt="Netflix Logo" className="login-logo" />

      <div className="login-form">
        <h1>{signState}</h1>

        <form onSubmit={user_auth}>
          {signState === "Sign Up" && (
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {signState}
          </button>
        </form>

        <div className="form-help">
          <div className="remember">
            <input type="checkbox" id="remember" />
            <label htmlFor="remember">Remember me</label>
          </div>
          <p>Need Help?</p>
        </div>

        <div className="form-switch">
          {signState === "Sign In" ? (
            <p>
              New to Netflix?{" "}
              <span onClick={() => setSignState("Sign Up")}>Sign Up Now</span>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <span onClick={() => setSignState("Sign In")}>Sign In Now</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
