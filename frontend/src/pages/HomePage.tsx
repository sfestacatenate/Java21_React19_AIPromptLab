import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="main-container">
      <h1>AI Prompt Lab</h1>
      <p className="page-description">
        Benvenuto, {user?.nome}!
      </p>
    </div>
  );
}
