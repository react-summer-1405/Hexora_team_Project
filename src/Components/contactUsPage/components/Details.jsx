import phone from "../../../assets/icons/call.svg";
import mail from "../../../assets/icons/mail.svg";
import location from "../../../assets/icons/location.svg";
import clock from "../../../assets/icons/clock.svg";
import Button from "../../common/Button";
import useLocale from "../../hooks/useLocale";
const Details = () => {
  const { t } = useLocale();
      const detailsOfContact = [
    { icon: phone, header: "تلفن پشتیبانی", body: "۰۲۱-۱۲۳۴۵۶۷۸" },
    { icon: mail, header: "ایمیل", body: "info@academy.com" },
    { icon: location, header: "آدرس", body: "تهران، خیابان ولیعصر، پلاک ۰۰" },
    { icon: clock, header: "ساعت پاسخگویی", body: "شنبه تا پنجشنبه، ۹ تا ۱۸" },
  ];
  return (
        <div className=" lg:w-1/3 md:w-2/3 w-full flex flex-col items-center justify-center gap-3 cursor-default">
          {detailsOfContact.map((d) => (
            <div key={d.header} className="rounded-[16px] w-full py-3 border border-border flex flex-row justify-start items-center gap-3">
              <div className="ms-3 flex justify-center shrink-0 items-center rounded-full w-12 h-12 bg-bg-main border border-border">
                <img src={d.icon} className="w-8 h-8" />
              </div>
              <div className="flex min-w-0 flex-col items-start justify-start gap-2 pe-3 text-start">
                <span className=" text-text-muted">{t(d.header)}</span>
                <span dir="auto" className="wrap-anywhere font-semibold text-text-dark">{t(d.body)}</span>
              </div>
            </div>
          ))}
        </div>  )
}

export default Details