import Api_Client from "../../interceptor/interceptor";


const paymentPath = "/NewVersion/CoursePayment";

export const paymentStepOne = async (reserveId) => {
  const { data } = await Api_Client.patch(
    `${paymentPath}/StepOneToPay/${reserveId}`,
    { callbackUrl: `${window.location.origin}/dashboard/payments` }
  );
  return data;
};

export const paymentStepTwo = async (reserveId, authority) => {
  const { data } = await Api_Client.patch(
    `${paymentPath}/StepTwoToPay/${reserveId}`,
    { Authority: authority }
  );
  return data;
};