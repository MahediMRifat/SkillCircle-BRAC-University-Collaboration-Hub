// client/src/App.js
import React from "react";
import { Routes, Route } from "react-router-dom";
import "./styles/theme.css";
import "./styles/components.css";

import "./styles/tokens.css";

import Layout from "./layout/Layout";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProfilePage from "./pages/ProfilePage";
import Dashboard from "./pages/Dashboard";
import ProjectsPage from "./pages/ProjectsPage";
import CreateProject from "./pages/CreateProject";
import ProjectDetails from "./pages/ProjectDetails";
import SkillMatches from "./pages/SkillMatches";
import Messages from "./pages/Messages";
import Discover from "./pages/Discover";
import Leaderboard from "./pages/Leaderboard";
import RoutinePlanner from "./pages/RoutinePlanner";
import Notifications from "./pages/Notifications"; // you already created this

import "./App.css";

export default function App() {
  return (
    <Routes>
      {/* Auth pages w/o sidebar */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Everything else uses the sidebar layout */}
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/:userId" element={<ProfilePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/create-project" element={<CreateProject />} />
        <Route path="/project/:projectId" element={<ProjectDetails />} />
        <Route path="/skill-matches" element={<SkillMatches />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/planner" element={<RoutinePlanner />} />
        <Route path="/notifications" element={<Notifications />} />
      </Route>
    </Routes>
  );
}
