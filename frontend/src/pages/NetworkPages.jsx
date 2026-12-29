import { useEffect, useState } from "react";
import Button from "../components/Button.jsx";
import ProfileCard from "../components/ProfileCard.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import TextField from "../components/TextField.jsx";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:7777" : window.location.origin);

async function readResponse(response) {
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Something went wrong.");
  return result;
}

function PageHeading({ eyebrow, title, description }) {
  return (
    <div className="page-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {description && <p className="muted">{description}</p>}
    </div>
  );
}

export function FeedPage() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  useEffect(() => {
    fetch(`${API_URL}/user/feed`, { credentials: "include" })
      .then(readResponse)
      .then((result) => setPeople(result.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  const sendRequest = async (person, status) => {
    setActionError("");
    try {
      await readResponse(
        await fetch(`${API_URL}/request/send/${status}/${person._id}`, {
          method: "POST",
          credentials: "include",
        }),
      );
      setPeople((current) => current.filter((item) => item._id !== person._id));
    } catch (err) {
      setActionError(err.message);
    }
  };
  return (
    <section className="content-wrap">
      <PageHeading
        eyebrow="Discover"
        title="Meet developers"
        description="Find people to learn from, build with, and keep in touch with."
      />
      {actionError && <StatusMessage tone="error">{actionError}</StatusMessage>}
      {loading ? (
        <StatusMessage>Loading developers...</StatusMessage>
      ) : error ? (
        <StatusMessage tone="error">{error}</StatusMessage>
      ) : people.length === 0 ? (
        <div className="empty-card">
          <h2>You're all caught up</h2>
          <p>There are no new profiles to show right now.</p>
        </div>
      ) : (
        <div className="card-grid">
          {people.map((person) => (
            <ProfileCard
              key={person._id}
              user={person}
              action={() => sendRequest(person, "interested")}
              actionLabel="Connect"
              secondaryAction={() => sendRequest(person, "ignored")}
              secondaryLabel="Pass"
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function ConnectionsPage() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`${API_URL}/user/connections`, { credentials: "include" })
      .then(readResponse)
      .then((result) => setPeople(result.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <section className="content-wrap">
      <PageHeading
        eyebrow="Your network"
        title="Connections"
        description="People you've connected with on Developer Network."
      />
      {loading ? (
        <StatusMessage>Loading connections...</StatusMessage>
      ) : error ? (
        <StatusMessage tone="error">{error}</StatusMessage>
      ) : people.length === 0 ? (
        <div className="empty-card">
          <h2>Your network starts here</h2>
          <p>
            Explore developers and send a connection request to get started.
          </p>
          <a className="button button-primary" href="/feed">
            Discover developers
          </a>
        </div>
      ) : (
        <div className="card-grid">
          {people.map((person) => (
            <ProfileCard
              key={person._id}
              user={person}
              action={() => {
                window.location.href = `/chat/${person._id}`;
              }}
              actionLabel="Message"
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  useEffect(() => {
    fetch(`${API_URL}/user/requests/received`, { credentials: "include" })
      .then(readResponse)
      .then((result) => setRequests(result.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  const review = async (request, status) => {
    setActionError("");
    try {
      await readResponse(
        await fetch(`${API_URL}/request/review/${status}/${request._id}`, {
          method: "POST",
          credentials: "include",
        }),
      );
      setRequests((current) =>
        current.filter((item) => item._id !== request._id),
      );
    } catch (err) {
      setActionError(err.message);
    }
  };
  return (
    <section className="content-wrap">
      <PageHeading
        eyebrow="Your network"
        title="Connection requests"
        description="Review people who'd like to connect."
      />
      {actionError && <StatusMessage tone="error">{actionError}</StatusMessage>}
      {loading ? (
        <StatusMessage>Loading requests...</StatusMessage>
      ) : error ? (
        <StatusMessage tone="error">{error}</StatusMessage>
      ) : requests.length === 0 ? (
        <div className="empty-card">
          <h2>No pending requests</h2>
          <p>New connection requests will show up here.</p>
        </div>
      ) : (
        <div className="card-grid">
          {requests.map((request) => (
            <ProfileCard
              key={request._id}
              user={request.fromUserId}
              action={() => review(request, "accepted")}
              actionLabel="Accept"
              secondaryAction={() => review(request, "rejected")}
              secondaryLabel="Decline"
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function ProfilePage() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    fetch(`${API_URL}/profile/view`, { credentials: "include" })
      .then(readResponse)
      .then((result) =>
        setForm({
          ...result.data,
          skills: (result.data.skills || []).join(", "),
        }),
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  const update = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const body = {
        ...form,
        age: form.age ? Number(form.age) : undefined,
        skills: form.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      };
      delete body._id;
      delete body.createdAt;
      delete body.updatedAt;
      delete body.__v;
      await readResponse(
        await fetch(`${API_URL}/profile/edit`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
      );
      setMessage("Your profile has been updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  const logout = async () => {
    await fetch(`${API_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });
    window.location.href = "/";
  };
  if (loading)
    return (
      <section className="content-wrap">
        <StatusMessage>Loading your profile...</StatusMessage>
      </section>
    );
  if (error && !form)
    return (
      <section className="content-wrap">
        <StatusMessage tone="error">{error}</StatusMessage>
      </section>
    );
  return (
    <section className="content-wrap narrow-wrap">
      <PageHeading
        eyebrow="Your account"
        title="Profile"
        description="Keep your details current so people know what you're working on."
      />
      <form className="profile-form" onSubmit={submit}>
        <div className="form-two">
          <TextField
            label="First name"
            value={form.firstName || ""}
            onChange={update("firstName")}
            required
            minLength="3"
          />
          <TextField
            label="Last name"
            value={form.lastName || ""}
            onChange={update("lastName")}
            required
            minLength="3"
          />
        </div>
        <TextField
          label="Email address"
          type="email"
          value={form.emailId || ""}
          onChange={update("emailId")}
          required
        />
        <div className="form-two">
          <TextField
            label="Photo URL"
            type="url"
            value={form.photoUrl || ""}
            onChange={update("photoUrl")}
          />
          <TextField
            label="Age"
            type="number"
            min="18"
            value={form.age || ""}
            onChange={update("age")}
          />
        </div>
        <label className="field">
          <span>About</span>
          <textarea
            rows="4"
            maxLength="400"
            value={form.about || ""}
            onChange={update("about")}
          />
        </label>
        <TextField
          label="Skills, separated by commas"
          value={form.skills || ""}
          onChange={update("skills")}
        />
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
        {message && <StatusMessage tone="success">{message}</StatusMessage>}
        <div className="profile-form-actions">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
          <Button kind="secondary" onClick={logout}>
            Log out
          </Button>
        </div>
      </form>
    </section>
  );
}


