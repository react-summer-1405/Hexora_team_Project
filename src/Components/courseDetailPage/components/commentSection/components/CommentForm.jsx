import useLocale from "../../../../hooks/useLocale";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import Button from "../../../../common/Button";
import sentIcon from "../../../../../assets/icons/details/sent.svg";
import EmojiPicker from "emoji-picker-react";
import { getEmojiPickerConfig } from "../../../../../core/i18n/emojiPicker";
import { createPortal } from "react-dom";
import smileIcon from "../../../../../assets/icons/smile.svg";
import { Loader, Send, X } from "react-feather";

const commentSchema = Yup.object({
  title: Yup.string().trim().required("عنوان را وارد کنید"),

  describe: Yup.string().trim().required("متن را وارد کنید"),
});

const CommentForm = ({
  onSubmit,
  isPending,
  toggle,
  isOpenSticker,
  initialValues = null,
}) => {
  const { t } = useLocale();
  return (
    <Formik
      initialValues={initialValues || { title: "", describe: "" }}
      validationSchema={commentSchema}
      enableReinitialize
      onSubmit={(values, { resetForm }) =>
        onSubmit(
          {
            title: values.title.trim(),
            describe: values.describe.trim(),
          },
          resetForm,
        )
      }
    >
      {({ errors, submitCount, setFieldValue, values }) => (
        <Form className="w-full rounded-[24px] border border-primary flex flex-row items-center gap-2 p-2">
          {isOpenSticker &&
            createPortal(
              <div className="fixed bottom-0 left-1/2 z-[200] w-[95vw] max-w-[800px] -translate-x-1/2">
                <button
                  type="button"
                  onClick={() => toggle(false)}
                  aria-label={t("بستن")}
                  className="absolute -top-10 end-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-bg-main text-text-dark shadow-md transition-all duration-200 hover:rotate-90"
                >
                  <X color="red" size={18} />
                </button>

                <EmojiPicker
                  {...getEmojiPickerConfig(t)}
                  onEmojiClick={(emojiData) => {
                    setFieldValue(
                      "describe",
                      values.describe + emojiData.emoji,
                    );
                  }}
                  width="100%"
                  height={450}
                />
              </div>,
              document.body,
            )}

          <Button
            type="submit"
            circle
            customStyle={`
    w-10 h-10 transition-all duration-200
    ${isPending ? "opacity-80 cursor-wait" : ""}
  `}
            content={
              isPending ? (
                <Loader size={19} className="animate-spin" />
              ) : (
                <Send size={19} />
              )
            }
            ariaLabel={t("ارسال نظر")}
            color="bg-primary"
            disabled={isPending}
          />

          <Button
            type="button"
            onClick={() => toggle(!isOpenSticker)}
            circle
            icon={smileIcon}
            color="bg-bg-main"
            disabled={isPending}
            customStyle="p-2 border border-border"
          />

          <div className="flex min-w-0 flex-1 flex-col text-sm font-medium">
            <Field
              name="title"
              placeholder={t("عنوان نظر خود را بنویسید")}
              className="border-b border-border h-9 w-full outline-none"
            />

            <Field
              name="describe"
              placeholder={t("متن نظر خود را بنویسید")}
              className="w-full h-9 outline-none"
            />

            {submitCount > 0 && (errors.title || errors.describe) && (
              <span className="text-xs text-red-500">
                {t(errors.title || errors.describe)}
              </span>
            )}
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default CommentForm;
