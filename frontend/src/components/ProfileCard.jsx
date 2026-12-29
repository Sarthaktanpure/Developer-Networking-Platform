import Button from "./Button.jsx";

export default function ProfileCard({
  user,
  action,
  actionLabel,
  secondaryAction,
  secondaryLabel,
}) {
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const profileUrl = `/developers/${user._id}`;
  return (
    <article className="profile-card">
      <a className="profile-card-avatar-link" href={profileUrl} aria-label={`View ${name}'s profile`}>
        <img
          className="avatar"
          src={
            user.photoUrl || "https://geographyandyou.com/images/user-profile.png"
          }
          alt=""
        />
      </a>
      <div className="profile-card-content">
        <h2><a href={profileUrl}>{name}</a></h2>
        {user.about && user.about !== "Write about yourself" && (
          <p className="muted">{user.about}</p>
        )}
        {(user.skills || []).length > 0 && (
          <div className="skill-list">
            {user.skills.map((skill) => (
              <span className="skill" key={skill}>
                {skill}
              </span>
            ))}
          </div>
        )}
        {action && (
          <div className="card-actions">
            <Button onClick={() => action(user)}>{actionLabel}</Button>
            {secondaryAction && (
              <Button kind="secondary" onClick={() => secondaryAction(user)}>
                {secondaryLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

