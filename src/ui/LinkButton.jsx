import { Link, useNavigate } from "react-router-dom";

const className =
  "inline-flex items-center gap-1.5 text-sm font-medium text-terra-600 underline-offset-4 hover:text-terra-700 hover:underline";

function LinkButton({ children, to }) {
  const navigate = useNavigate();

  if (to === "-1")
    return (
      <button type="button" className={className} onClick={() => navigate(-1)}>
        {children}
      </button>
    );

  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  );
}

export default LinkButton;
