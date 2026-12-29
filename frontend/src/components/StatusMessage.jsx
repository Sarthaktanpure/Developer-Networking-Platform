export default function StatusMessage({ children, tone = "neutral" }) {
  return (
    <p
      className={`status-message status-${tone}`}
      role={tone === "error" ? "alert" : "status"}
    >
      {children}
    </p>
  );
}

