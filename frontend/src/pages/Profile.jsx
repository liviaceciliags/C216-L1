import { useState } from "react";
import { Link } from "react-router-dom";
import { Feedback, Field, StateField } from "../components/UI";
import { useAuth } from "../context/AuthContext";
import { roles } from "../lib/format";
import { request } from "../services/api";

export function Profile() {
  const { user, setUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      setUser(await request("/auth/me", { method: "PATCH", body: values }));
      setSuccess("Perfil atualizado.");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container narrow page">
      <span className="eyebrow">SEU CANTINHO NA FEIRA</span>
      <h1>Meu perfil</h1>
      <div className="profile-intro">
        <span className="avatar large">{user.name.charAt(0)}</span>
        <div>
          <h2>{user.name}</h2>
          <p>
            {roles[user.role]} · {user.email}
          </p>
        </div>
      </div>
      <form className="panel" onSubmit={save}>
        <Feedback error={error} success={success} />
        <Field
          label="Nome completo"
          name="name"
          defaultValue={user.name}
          required
          minLength={2}
          maxLength={100}
        />
        <div className="form-row">
          <Field
            label="Cidade"
            name="city"
            defaultValue={user.city}
            required
            minLength={2}
            maxLength={100}
          />
          <StateField defaultValue={user.state} />
        </div>
        <label className="field">
          <span>Sobre você</span>
          <textarea
            name="bio"
            defaultValue={user.bio}
            maxLength={500}
            rows={4}
          />
        </label>
        <button className="button" type="submit" disabled={busy}>
          {busy ? "Salvando…" : "Salvar perfil"}
        </button>
      </form>
      <div className="profile-links">
        <Link to="/orders" className="button secondary">
          {user.role === "courier" ? "Minhas entregas" : "Meus pedidos"}
        </Link>
        {user.role === "producer" && (
          <Link to="/producer" className="button secondary">
            Gerenciar produtos
          </Link>
        )}
        {user.role === "admin" && (
          <Link to="/admin" className="button secondary">
            Administrar a feira
          </Link>
        )}
      </div>
    </div>
  );
}
