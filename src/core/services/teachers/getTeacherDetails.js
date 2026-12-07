import Api_Client from "../../interceptor/interceptor";
import { readTeacherDetails } from "../../utils/teacherDirectory";

const getTeacherDetails = async (teacherId, signal) => {
  const { data } = await Api_Client.get("/Home/GetTeacherDetails", {
    params: { TeacherId: teacherId },
    signal,
    timeout: 10000,
  });

  return readTeacherDetails(data, teacherId);
};

export default getTeacherDetails;
