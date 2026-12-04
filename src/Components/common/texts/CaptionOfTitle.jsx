
import useLocale from "../../hooks/useLocale";

const CaptionOfTitle = ({content , className}) => {
  const { t } = useLocale();
  return (
    <h4
      className={`w-73 text-sm lg:text-base font-medium text-text-muted text-center ${className}`}
    >
      {t(content)}
    </h4>
  )
}

export default CaptionOfTitle