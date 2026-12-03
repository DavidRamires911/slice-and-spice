import PizzaSpinner from "./PizzaSpinner";

function Loader() {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-cream-100/50 backdrop-blur-sm">
      <PizzaSpinner size={64} />
    </div>
  );
}

export default Loader;
