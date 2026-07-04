// client/src/pages/RoutinePlanner.jsx
import React, { useEffect, useMemo, useState, useCallback } from "react";

const API = {
  myRoutine: "/api/routines/me",
  saveRoutine: "/api/routines/me",
  myProjects: "/api/projects/mine",
  freeSlots: (pid) => `/api/routines/project/${pid}/free-slots`,
};

const DAYS = ['sat','sun','mon','tue','wed','thu']; // show Friday note below
const LABELS = { sat:'Saturday', sun:'Sunday', mon:'Monday', tue:'Tuesday', wed:'Wednesday', thu:'Thursday', fri:'Friday' };

export default function RoutinePlanner() {
  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  const [slots, setSlots] = useState(['08:00','09:30','11:00','12:30','14:00','15:30']);
  const [grid, setGrid] = useState(null); // { sat: { '08:00': 'free'|'class' } ... }
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [common, setCommon] = useState(null);
  const [missing, setMissing] = useState([]);

  const loadRoutine = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const r = await fetch(API.myRoutine, { headers: authHeaders });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d?.success) {
        if (d.slots) setSlots(d.slots);
        if (d.routine?.grid) setGrid(d.routine.grid);
        else setGrid(null);
      } else {
        setErr(d?.message || "Failed to load routine");
      }
    } catch (e) {
      setErr(e.message || "Failed to load routine");
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  const loadProjects = useCallback(async () => {
    try {
      const r = await fetch(API.myProjects, { headers: authHeaders });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d?.success) {
        setProjects(d.projects || []);
      }
    } catch { /* ignore */ }
  }, [authHeaders]);

  useEffect(() => { loadRoutine(); loadProjects(); }, [loadRoutine, loadProjects]);

  const toggle = (day, time) => {
    setGrid((g) => {
      const next = g ? { ...g } : {};
      const row = next[day] ? { ...next[day] } : {};
      const cur = row[time] || 'class';
      row[time] = cur === 'free' ? 'class' : 'free';
      next[day] = row;
      return next;
    });
  };

  const save = async () => {
    if (!grid) return;
    setSaving(true);
    try {
      const r = await fetch(API.saveRoutine, {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ grid })
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d?.success) {
        alert("Routine saved.");
      } else {
        alert(d?.message || "Failed to save");
      }
    } catch {
      alert("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  const calcFree = async (pid) => {
    setProjectId(pid);
    setCommon(null);
    setMissing([]);
    if (!pid) return;
    try {
      const r = await fetch(API.freeSlots(pid), { headers: authHeaders });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d?.success) {
        setCommon(d.common || null);
        setMissing(d.missing || []);
      } else {
        alert(d?.message || "Failed to compute free slots");
      }
    } catch {
      alert("Network error");
    }
  };

  if (loading) return <div style={{ padding: 20 }}>Loading…</div>;
  if (err) return <div className="error-message" style={{ margin: 20 }}>{err}</div>;

  // First-time: if no routine set, create default grid (all 'class') for UX
  if (!grid) {
    const init = {};
    for (const d of DAYS) {
      init[d] = {};
      for (const t of slots) init[d][t] = 'class';
    }
    setGrid(init);
  }

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div className="panel">
        <h2 style={{ marginTop: 0 }}>🗓️ My Routine (8:00 – 17:00, 1.5h slots)</h2>
        <div style={{ color: "#6b7280", marginBottom: 12 }}>
          Saturday → Thursday: mark each slot as <b>Free</b> or <b>Class</b>. Friday is considered <b>fully free</b>.
        </div>

        {/* Grid */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "separate", borderSpacing: 0, width: "100%" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: "10px 8px" }}>Time</th>
                {DAYS.map(d => (
                  <th key={d} style={{ textAlign: "center", padding: "10px 8px" }}>
                    {LABELS[d]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map(time => (
                <tr key={time}>
                  <td style={{ padding: "8px", fontWeight: 600 }}>{time}</td>
                  {DAYS.map(d => {
                    const v = grid?.[d]?.[time] || 'class';
                    const on = v === 'free';
                    return (
                      <td key={`${d}-${time}`} style={{ padding: 6 }}>
                        <button
                          onClick={() => toggle(d, time)}
                          style={{
                            width: "100%",
                            minWidth: 90,
                            padding: "10px 8px",
                            borderRadius: 10,
                            border: `1px solid ${on ? "#22c55e" : "#e5e7eb"}`,
                            background: on ? "#e8fbe9" : "#fff",
                            color: on ? "#166534" : "#111827",
                            cursor: "pointer"
                          }}
                        >
                          {on ? "Free" : "Class"}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 12 }}>
          <button className="button" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save Routine"}
          </button>
        </div>
      </div>

      <div className="panel">
        <h3 style={{ marginTop: 0 }}>🤝 Common Free Slots (Project)</h3>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
          <select
            className="input"
            value={projectId}
            onChange={(e) => calcFree(e.target.value)}
            style={{ maxWidth: 420 }}
          >
            <option value="">Select one of your projects…</option>
            {projects.map(p => (
              <option key={p._id} value={p._id}>{p.title}</option>
            ))}
          </select>
          {projectId && (
            <button className="btn-secondary" onClick={() => calcFree(projectId)}>Refresh</button>
          )}
        </div>

        {!projectId && <div style={{ color: "#6b7280" }}>Pick a project to see common free slots among members who submitted their routine.</div>}

        {projectId && common && (
          <>
            <div style={{ color: "#6b7280", marginBottom: 8 }}>
              Friday is fully free for everyone.
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ borderCollapse: "separate", borderSpacing: 0, width: "100%" }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: "left", padding: "10px 8px" }}>Time</th>
                    {[...DAYS, 'fri'].map(d => (
                      <th key={d} style={{ textAlign: "center", padding: "10px 8px" }}>{LABELS[d]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {slots.map(time => (
                    <tr key={`c-${time}`}>
                      <td style={{ padding: "8px", fontWeight: 600 }}>{time}</td>
                      {[...DAYS, 'fri'].map(d => {
                        const on = common?.[d]?.[time] === 'free';
                        return (
                          <td key={`${d}-${time}`} style={{ padding: 6 }}>
                            <div
                              style={{
                                width: "100%",
                                minWidth: 90,
                                padding: "8px 8px",
                                borderRadius: 10,
                                border: `1px solid ${on ? "#22c55e" : "#e5e7eb"}`,
                                background: on ? "#e8fbe9" : "#fff",
                                color: on ? "#166534" : "#111827",
                                textAlign: "center",
                                fontWeight: 600
                              }}
                            >
                              {on ? "Free" : "Busy"}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {missing?.length > 0 && (
              <div style={{ marginTop: 12, color: "#b45309", background: "#fffbeb", border: "1px solid #fde68a", padding: 10, borderRadius: 10 }}>
                {missing.length} member{missing.length>1?'s':''} have not submitted a routine yet. Ask them to open <b>Routine</b> and save it.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
