import { useApiData } from "../../Components/hooks/useLocale";
import { useEffect, useMemo, useState } from "react";
import ReservationFilter from "../../Components/dashboard/MyReserves/ReservationFilter";
import CoursePagination from "../../Components/dashboard/MyCoursesPage/CoursePagination";
import MyReserves from "../../Components/dashboard/MyReserves/MyReserves";
import { useDebounce } from "../../hooks/dashboard/myCourses/useDebounce";
import { getMyCoursesReserve } from "../../core/services/dashboard/reserve.api";

const itemsPerPage = 7;

const getReservationsList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
};

const parseDate = (value) => {
  if (!value) return null;

  const date = value?.toDate ? value.toDate() : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const getDateRange = (dateRange) => {
  if (!Array.isArray(dateRange) || dateRange.length !== 2) {
    return null;
  }

  const startDate = parseDate(dateRange[0]);
  const endDate = parseDate(dateRange[1]);

  if (!startDate || !endDate) return null;

  const start = new Date(
    Math.min(startDate.getTime(), endDate.getTime()),
  );

  const end = new Date(
    Math.max(startDate.getTime(), endDate.getTime()),
  );

  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);

  return {
    start: start.getTime(),
    end: end.getTime(),
  };
};

export default function MyReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState(null);
  const [dateRange, setDateRange] = useState([]);

  const debouncedSearchText = useDebounce(searchText, 400);

  // دریافت اطلاعات فقط یک بار
  useEffect(() => {
    const fetchReservations = async () => {
      try {
        setIsLoading(true);
        setIsError(false);

        const response = await getMyCoursesReserve();
        setReservations(getReservationsList(response));
      } catch (error) {
        console.error("خطا در دریافت رزروها:", error);
        setReservations([]);
        setIsError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReservations();
  }, []);

  // فیلتر کاملاً لوکال
  const localizedReservations = useApiData(reservations);
  const filteredReservations = useMemo(() => {
    const query = debouncedSearchText.trim().toLowerCase();
    const selectedDateRange = getDateRange(dateRange);

    return localizedReservations.filter((reservation) => {
      // جستجو بر اساس نام دوره و مدرس
      const courseName = (reservation.courseName || "").toLowerCase();
      const teacher = (reservation.teacher || "").toLowerCase();

      const matchesSearch =
        !query ||
        courseName.includes(query) ||
        teacher.includes(query);

      if (!matchesSearch) return false;

      // فیلتر وضعیت
      if (filterStatus === "approved" && !reservation.accept) {
        return false;
      }

      if (filterStatus === "unapproved" && reservation.accept) {
        return false;
      }

      // فیلتر تاریخ شروع دوره
      if (selectedDateRange) {
        const reservationDate = parseDate(reservation.startDate);

        if (!reservationDate) return false;

        const timestamp = reservationDate.getTime();

        if (
          timestamp < selectedDateRange.start ||
          timestamp > selectedDateRange.end
        ) {
          return false;
        }
      }

      return true;
    });
  }, [localizedReservations, debouncedSearchText, filterStatus, dateRange]);

  const totalCount = filteredReservations.length;
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  // اگر با فیلتر کردن، صفحه فعلی دیگر وجود نداشت
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    } else if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  // صفحه‌بندی روی اطلاعات فیلترشده
  const paginatedReservations = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;

    return filteredReservations.slice(
      startIndex,
      startIndex + itemsPerPage,
    );
  }, [filteredReservations, currentPage]);

  // بعد از لغو رزرو، آیتم از لیست اصلی حذف می‌شود
  const handleDeleteReservation = (deletedId) => {
    setReservations((previous) =>
      previous.filter(
        (item) =>
          (item.reserveId || item.id) !== deletedId,
      ),
    );
  };

  return (
    <div className="w-full rounded-[24px] p-6 text-start">
      <ReservationFilter
        searchText={searchText}
        setSearchText={setSearchText}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        dateRange={dateRange}
        setDateRange={setDateRange}
        setCurrentPage={setCurrentPage}
      />

      <MyReserves
        reservations={paginatedReservations}
        isLoading={isLoading}
        isError={isError}
        onDeleteSuccess={handleDeleteReservation}
      />

      <CoursePagination
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalCount={totalCount}
      />
    </div>
  );
}