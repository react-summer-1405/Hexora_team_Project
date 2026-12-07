import { useProfile } from "../../../hooks/dashboard/userProfile";
import { useApiText } from "../../hooks/useLocale";

export default function BioHeader() {
  const { data: profile } = useProfile();
  const apiText = useApiText();

  return (
    <div className="flex w-[424px]  flex-col justify-center p-6 text-start md:w-1/2">
      <p className="text-base font-medium text-text-dark">
        {apiText(profile?.userAbout) || ""}
      </p>
    </div>
  );
}
