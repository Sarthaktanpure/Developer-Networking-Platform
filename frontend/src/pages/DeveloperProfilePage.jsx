import { useEffect, useState } from "react";
import StatusMessage from "../components/StatusMessage.jsx";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:7777" : window.location.origin);

export default function DeveloperProfilePage({ userId }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/user/profile/${encodeURIComponent(userId)}`, {
      credentials: "include",
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not load profile.");
        return result.data;
      })
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  if (loading) {
    return (
      <section className="content-wrap">
        <StatusMessage>Loading developer profile...</StatusMessage>
      </section>
    );
  }

  if (error || !profile) {
    return (
      <section className="content-wrap">
        <StatusMessage tone="error">{error || "Developer profile not found."}</StatusMessage>
        <a className="text-link profile-back-link" href="/feed">Back to discover developers</a>
      </section>
    );
  }

  const name = `${profile.firstName} ${profile.lastName}`;
  const details = [profile.age, profile.gender].filter(Boolean);

  return (
    <section className="content-wrap developer-profile-wrap">
      <a className="back-link" href="/feed">&larr; Back to discover</a>
      <article className="developer-profile-card">
        <img
          className="developer-profile-photo"
          src={profile.photoUrl || "https://geographyandyou.com/images/user-profile.png"}
          alt={`${name}'s profile`}
        />
        <div className="developer-profile-body">
          <p className="eyebrow">Developer profile</p>
          <h1>{name}</h1>
          {details.length > 0 && <p className="profile-details">{details.join(" · ")}</p>}
          <div className="profile-about">
            <h2>About</h2>
            <p>{profile.about && profile.about !== "Write about yourself" ? profile.about : "This developer has not added an introduction yet."}</p>
          </div>
          <div className="profile-skills-section">
            <h2>Skills</h2>
            {(profile.skills || []).length > 0 ? (
              <div className="skill-list">
                {profile.skills.map((skill) => <span className="skill" key={skill}>{skill}</span>)}
              </div>
            ) : <p>This developer has not added any skills yet.</p>}
          </div>
        </div>
      </article>
    </section>
  );
}
