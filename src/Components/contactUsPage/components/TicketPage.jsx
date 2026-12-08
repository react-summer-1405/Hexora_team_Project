import useLocale from "../../hooks/useLocale";
import { useState } from "react";
import { useSelector } from "react-redux";
import TicketList from "./TicketList";
import TicketHistory from "./TicketHistory";
import { setTypeItem } from "../../../core/localStorage/localStorage";

const TicketPage = () => {
  const { t } = useLocale();
  const [activeTab, setActiveTab] = useState("chat");
    const [isModalOpen, setIsModalOpen] = useState(false);


const [selectedTicketId, setSelectedTicketId] = useState(
  () => localStorage.getItem("activeTicketId") || ""
);

const myToken = useSelector((state) => state.auth.token);

const handleSelectTicket = (id) => {
  setTypeItem("activeTicketId", id);
  setSelectedTicketId(id);
  setActiveTab("chat");
};

  return (
    <div className="w-full space-y-5">
      <div className="flex w-full gap-2 border-b border-border" >
        <button
          onClick={() => setActiveTab("chat")}
          className={`border-b-2 px-4 py-3 text-sm font-medium transition cursor-pointer ${
            activeTab === "chat"
              ? "border-primary text-primary"
              : "border-transparent text-text-muted"
          }`}
        >
          {t("گفتگو با پشتیبانی")}
        </button>

{   myToken &&     <button
          onClick={() => setActiveTab("history")}

          className={` border-b-2 px-4 py-3 text-sm font-medium transition cursor-pointer ${
            activeTab === "history"
              ? "border-primary text-primary"
              : "border-transparent text-text-muted"
          }`}
        >
          {t("تیکت‌های من")}
        </button>}
      </div>

      {activeTab === "chat" ? (
        <TicketList selectedTicketId ={selectedTicketId } isModalOpen={isModalOpen} setIsModalOpen={setIsModalOpen}/>
      ) : (
        <TicketHistory onSelectTicket={handleSelectTicket} openNewTicket={setActiveTab}  isModalOpen={isModalOpen} setIsModalOpen={setIsModalOpen} />
      )}
    </div>
  );
};

export default TicketPage;
