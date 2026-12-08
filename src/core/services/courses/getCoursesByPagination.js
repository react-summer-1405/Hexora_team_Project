import Api_Client from "../../interceptor/interceptor";

const getCoursesByPagination = async (params, signal, requestOptions) => {
  const { data } = await Api_Client.get("/Home/GetCoursesWithPagination", {
    ...requestOptions,
    params,
    signal,
  });
  return data;
};

export default getCoursesByPagination;
