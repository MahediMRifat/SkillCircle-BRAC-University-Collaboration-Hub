import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/CreateProject.css"; // ✅ new CSS file for styling

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

export default function CreateProject() {
  const navigate = useNavigate();
  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [githubLink, setGithubLink] = useState("");
  const [otherLinks, setOtherLinks] = useState("");
  const [photo, setPhoto] = useState(null);

  const [visibility, setVisibility] = useState("public");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setSaving(true);

    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("description", description);
      fd.append("githubLink", githubLink);

      if (otherLinks.trim()) {
        for (const link of otherLinks
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)) {
          fd.append("otherLinks[]", link);
        }
      }

      fd.append("visibility", visibility);
      if (photo) fd.append("photo", photo);

      const r = await fetch(`${API}/api/projects/create`, {
        method: "POST",
        headers: { ...authHeaders },
        body: fd,
      });

      const d = await r.json();
      if (!r.ok || !d?.success)
        throw new Error(d?.message || "Failed to create project");

      navigate(`/project/${d.project._id}`);
    } catch (e2) {
      setErr(e2.message || "Error creating project");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="create-project-page">
      <div className="card create-project-card">
        <h2 className="title">🚀 Create a New Project</h2>
        {err && <div className="error-message">{err}</div>}

        <form onSubmit={submit} className="form-grid">
          <label>
            <span>Title</span>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>

          <label>
            <span>Description</span>
            <textarea
              className="input"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <div className="two-col">
            <label>
              <span>GitHub Link</span>
              <input
                className="input"
                value={githubLink}
                onChange={(e) => setGithubLink(e.target.value)}
                placeholder="https://github.com/your/repo"
              />
            </label>

            <label>
              <span>Other Links</span>
              <input
                className="input"
                value={otherLinks}
                onChange={(e) => setOtherLinks(e.target.value)}
                placeholder="https://demo, https://docs"
              />
            </label>
          </div>

          <label>
            <span>Visibility</span>
            <select
              className="input"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
            >
              <option value="public">🌍 Public</option>
              <option value="group-only">👥 Group-only</option>
              <option value="draft">📝 Draft</option>
            </select>
          </label>

          <label>
            <span>Cover Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            />
          </label>

          <div className="actions">
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? "Creating…" : "Create Project"}
            </button>
            <button
              className="btn-secondary"
              type="button"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
