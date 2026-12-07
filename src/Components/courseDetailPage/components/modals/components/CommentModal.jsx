import useLocale from "../../../../hooks/useLocale";
import Button from "../../../../common/Button";
import closeIcon from "../../../../../assets/icons/cancel-01.svg";
import commentIcon from "../../../../../assets/icons/details/comment-add.svg";
import { CommentRow } from "./CommentRow";
import { useState } from "react";
import { useCommentActions } from "../../../../hooks/useCommentActionCourse";
import CommentForm from "../../commentSection/components/CommentForm";

const CommentModal = ({
  isOpen,
  onClose,
  courseTitle,
  courseId,
  comments = [],
}) => {
  const { t } = useLocale();
  const [showForm, setShowForm] = useState(false);
  const { addComment } = useCommentActions(courseId);
  const [isOpenSticker, toggle] = useState(false);

  const handleAdd = (values, resetForm) =>
    addComment.mutate(values, {
      onSuccess: () => {
        resetForm();
        setShowForm(false);
      },
    });

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4 transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        onClick={() => {
          onClose();
          toggle(false);
        }}
        className="absolute inset-0 bg-black/40"
      ></div>

      <div
        className={`relative w-full max-w-212 h-full max-h-163 rounded-3xl md:rounded-[32px] z-50 bg-bg-main
        px-4 py-4 md:px-8 md:py-6 flex flex-col overflow-y-auto items-start justify-start gap-4
        origin-center transition-transform duration-300 ease-out ${
          isOpen ? "scale-100" : "scale-0"
        }`}
      >
        <div className="w-full flex flex-row justify-between items-start md:items-center gap-3">
          <div className="flex flex-col md:flex-row md:gap-3">
            <h5 className="text-lg md:text-2xl font-bold text-text-dark">
              {t("نظرات دانشجو ها و اساتید")}
            </h5>
            <span className="sm:block hidden text-sm md:text-lg font-bold text-text-muted">
              ( {courseTitle} )
            </span>
          </div>
          <button
            type="button"
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-danger px-3 text-sm font-medium text-danger transition duration-200 hover:bg-danger/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger active:scale-95 sm:px-4 md:text-lg"
            onClick={() => {
              onClose();
              toggle(false);
            }}
          >
            <img src={closeIcon} alt="" className="size-4 shrink-0 md:size-5" />
            <span>{t("بستن")}</span>
          </button>
        </div>

        <div
          className="w-full flex flex-col items-start gap-4
  max-md:order-last max-md:sticky max-md:-bottom-4 max-md:z-10 max-md:mt-auto
  max-md:flex-col-reverse max-md:items-stretch
  max-md:self-stretch max-md:w-auto
  max-md:-mx-4 max-md:-mb-4
  max-md:bg-bg-main max-md:px-4 max-md:pt-3 max-md:pb-4
  max-md:shadow-[0_-8px_16px_rgba(0,0,0,0.08)]"
        >
          <Button
            content={showForm ? t("انصراف") : t("نظر شما")}
            color="bg-primary "
            customStyle="mx-auto md:mx-0 px-20 md:px-5"
            icon={commentIcon}
            onClick={() => setShowForm((s) => !s)}
          />

          {showForm && (
            <div className="w-full max-md:max-h-[50vh] max-md:overflow-y-auto">
              <CommentForm
                onSubmit={handleAdd}
                isPending={addComment.isPending}
                toggle={toggle}
                isOpenSticker={isOpenSticker}
              />
            </div>
          )}
        </div>

        {comments.length === 0 && (
          <p className="text-base font-medium text-text-muted">
            {t("هنوز نظری ثبت نشده.")}
          </p>
        )}
        <div className="flex flex-col gap-10 w-full">
          {comments.map((comment) => (
            <CommentRow key={comment.id} {...comment} courseId={courseId} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CommentModal;
