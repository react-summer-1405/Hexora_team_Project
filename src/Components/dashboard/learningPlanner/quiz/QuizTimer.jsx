
import { Clock } from "react-feather";

const QuizTimer = ({ remainingTime }) => {
  return (
    <div
      className={`flex w-25 items-center gap-2 rounded-lg px-4 py-2 font-semibold ${
        remainingTime <= 60
          ? "bg-danger/10 text-danger"
          : "bg-primary/10 text-primary"
      }`}
    >
      <Clock size={18} className="shrink-0" />

      <span dir="ltr" className="tabular-nums">
        {String(Math.floor(remainingTime / 60)).padStart(2, "0")}:
        {String(remainingTime % 60).padStart(2, "0")}
      </span>
    </div>
  );
};

export default QuizTimer;
