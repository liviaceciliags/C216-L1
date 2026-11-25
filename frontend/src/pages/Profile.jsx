import { useState } from "react";
import { Link } from "react-router-dom";
import { PhotoPicker } from "../components/PhotoPicker";
import { Avatar } from "../components/ProductPhoto";
import { Feedback, Field, StateField } from "../components/UI";
import { useAuth } from "../context/AuthContext";
import { roles } from "../lib/format";
import { request } from "../services/api";

export function Profile() {
  const { user, setUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [photo, setPhoto] = useState(undefined);
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      setUser(await request("/auth/me", { method: "PATCH", body: values }));
      if (photo !== undefined) {
        try {
          setUser(
            await request(
              "/auth/me/photo",
              photo === null ? { method: "DELETE" } : { method: "POST", photo },
            ),
          );
          setPhoto(undefined);
        } catch (failure) {
          setError(
            `Os dados do perfil foram salvos, mas a foto não. ${failure.message}`,
          );
          return;
        }
      }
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
        <Avatar className="large" photoUrl={user.photo_url} name={user.name} />
        <div>
          <h2>{user.name}</h2>
          <p>
            {roles[user.role]} · {user.email}
          </p>
        </div>
      </div>
      <form className="panel" onSubmit={save}>
        <Feedback error={error} success={success} />
        <PhotoPicker
          label="Foto de perfil"
          currentUrl={user.photo_url}
          value={photo}
          onChange={setPhoto}
          disabled={busy}
          facing="user"
        />
        <p className="muted small-copy">Sua foto de perfil será pública.</p>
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
