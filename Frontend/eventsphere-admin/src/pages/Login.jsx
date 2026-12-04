
import { useNavigate } from "react-router-dom";
import AuthModal from "../components/AuthModal";

export default function Login() {
  const navigate = useNavigate();

  return (
    <AuthModal
      initialMode="login"
      onClose={() => navigate("/")}
    />
  );
}
