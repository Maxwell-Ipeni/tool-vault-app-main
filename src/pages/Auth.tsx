import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Auth = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // When /auth is visited, redirect to /signin
    navigate("/signin", { replace: true });
  }, [navigate]);

  return null;
};

export default Auth;
