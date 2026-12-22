// The message under one input. No message, nothing to show
function FieldError({ message }) {
  if (!message) return null;
  return <p className="field-error" role="alert">{message}</p>;
}

export default FieldError;