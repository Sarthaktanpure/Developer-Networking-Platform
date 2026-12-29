export default function Button({
  children,
  kind = "primary",
  type = "button",
  ...props
}) {
  return (
    <button className={`button button-${kind}`} type={type} {...props}>
      {children}
    </button>
  );
}

