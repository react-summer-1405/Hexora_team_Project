import useLocale from "../../../../hooks/useLocale";
import { Slider } from "@heroui/react";
import { Field } from "formik";

const PriceRange = ({ names, min, max, step }) => {
  const { t, formatNumber } = useLocale();
  const [minName, maxName] = names;

  return (
    <Field name={minName}>
      {({ form }) => {
        const low = Number(form.values[minName]);
        const high = Number(form.values[maxName]);

        return (
          <Slider
            aria-label=  {t("بازه‌ی قیمت")}
            className="w-full min-w-0 flex flex-col gap-3"
            value={[low, high]}
            onChange={([nextLow, nextHigh]) => {
              form.setFieldValue(minName, nextLow);
              form.setFieldValue(maxName, nextHigh);
            }}
            minValue={min}
            maxValue={max}
            step={step}
          >
            <Slider.Track
              className="relative h-2 w-full min-w-0 rounded-full
  dark:bg-bg-lightDark bg-bg-lightGray"
            >
              {({ state }) => {
                const start = state.getThumbPercent(0) * 100;
                const end = state.getThumbPercent(1) * 100;
                const thumbLabels = ["حداقل قیمت", "حداکثر قیمت"];

                return (
                  <>
                    <div
                      className="absolute top-0 h-full rounded-full bg-primary"
                      style={{ insetInlineStart: `${start}%`, width: `${end - start}%` }}
                    />

                    {state.values.map((_, i) => (
                      <Slider.Thumb
                        key={i}
                        index={i}
                        aria-label={t(thumbLabels[i])}
                        className="relative top-1/2 h-5 w-5 rounded-full bg-white
              border-4 border-blue-500 shadow-md cursor-grab
              transition-transform duration-200
              data-[dragging=true]:scale-125 data-[dragging=true]:cursor-grabbing
              data-[focus-visible=true]:ring-2 data-[focus-visible=true]:ring-blue-300
              outline-none"
                      />
                    ))}
                  </>
                );
              }}
            </Slider.Track>

            <div className="flex justify-between text-sm font-medium text-text-dark">
              <span>{t("از")} {formatNumber(low)}</span>
              <span>{t("تا")} {formatNumber(high)}</span>
            </div>
          </Slider>
        );
      }}
    </Field>
  );
};

export default PriceRange;
