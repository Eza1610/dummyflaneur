import { useState } from "react";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // ✅ Store REAL JWT token from backend
        localStorage.setItem("token", data.access);
        
        // ✅ Store refresh token for auto-renewal
        localStorage.setItem("refreshToken", data.refresh);
        
        // ✅ Store user email
        localStorage.setItem("userEmail", email);
        
        // Navigate to dashboard
        navigate("/dashboard");
      } else {
        alert(data.error || "Invalid credentials");
      }
    } catch (err) {
      alert("Network error. Check if backend is running on port 8000.");
      console.error(err);
    }
  };

  return (
    <div className="flex justify-content-center align-items-center h-screen">
      <Card title="Login" className="w-25">
        <div className="flex flex-column gap-3">
          <InputText
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Password
            placeholder="Password"
            feedback={false}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button label="Login" onClick={handleLogin} />
          <Button
            label="Create new account"
            className="p-button-text"
            onClick={() => navigate("/signup")}
          />
        </div>
      </Card>
    </div>
  );
};

export default Login;