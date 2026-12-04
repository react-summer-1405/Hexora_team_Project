 export const routes = {
    home: () => "/",
    courses: () => "/courses",
    courseDetail: (id) => `/courses/${id}`,

    blogs: () => "/blogs",
    blogDetail: (id) => `/blogs/${id}`,

    contact: () => "/contactUs",

    login: () => "/auth/login",
    verification: () => "/auth/verification",
    forgetPassword: () => "/auth/forget-password",
    resetPassword: () => "/auth/reset-password",
    register: () => "/auth/register",
    registerVerification: () => "/auth/register-verification",
    registerInfo: () => "/auth/register-info",

    dashboard: () => "/dashboard",
    myCourses: () => "/dashboard/my-courses",
    myReserve: () => "/dashboard/my-reserve",
    payments: () => "/dashboard/payments",
    favoriteCourses: () => "/dashboard/my-FavoriteCourses",
    favoriteBlogs: () => "/dashboard/my-FavoriteBlogs",
    profile: () => "/dashboard/profile",
    schedule: () => "/dashboard/schedule",
  };
