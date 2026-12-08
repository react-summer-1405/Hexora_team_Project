
import {
  Calendar,
  BarChart2,
  CheckCircle,
  Users,
  Repeat,
  ArrowLeft,
  BookOpen,
} from "react-feather";

const icons = {
  calendar: Calendar,
  level: BarChart2,
  status: CheckCircle,
  students: Users,
  swap: Repeat,
  arrow: ArrowLeft,
  book: BookOpen,
};

export default function ComparisonIcon({ name, className = "" }) {
  const Icon = icons[name] || CheckCircle;

  return (
    <Icon
      className={className}
      size={20}
      strokeWidth={1.6}
      aria-hidden="true"
    />
  );
}
