
const ACCOUNTS_KEY = "accounts";
const ACTIVE_ACCOUNT_KEY = "activeAccountId";

const read = (key, fallback = null) => {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const getAccounts = () => read(ACCOUNTS_KEY, []);

export const getActiveAccountId = () =>
  read(ACTIVE_ACCOUNT_KEY, null);

export const getMyAccounts = () => ({
  accounts: getAccounts(),
  activeId: getActiveAccountId(),
});

// ذخیره یا به‌روزرسانی حساب بعد از ورود موفق
export const saveAccount = (session) => {
  if (!session?.id || !session?.token) {
    throw new Error("اطلاعات حساب معتبر نیست.");
  }

  const accounts = getAccounts();

  const newAccount = {
    ...session,
    id: session.id,
    phoneNumber: session.phoneNumber ?? "",
    roles: session.roles ?? [],
    profileImage: session.profileImage ?? null,
  };

  const index = accounts.findIndex(
    (account) => String(account.id) === String(session.id)
  );

  if (index >= 0) {
    accounts[index] = {
      ...accounts[index],
      ...newAccount,
    };
  } else {
    accounts.push(newAccount);
  }

  write(ACCOUNTS_KEY, accounts);
  write(ACTIVE_ACCOUNT_KEY, session.id);

  setActiveSessionData(newAccount);

  return newAccount;
};

// تنظیم اطلاعات حساب فعال برای سازگاری با پروژه فعلی
export const setActiveSessionData = (account) => {
  if (!account) return;

  write("token", account.token);
  write("userId", account.id);
  write("phoneNumber", account.phoneNumber ?? "");
  write("profileImage", account.profileImage ?? null);
};

// تعویض حساب
export const switchStoredAccount = (id) => {
  const account = getAccounts().find(
    (item) => String(item.id) === String(id)
  );

  if (!account?.token) {
    throw new Error("اطلاعات ورود این حساب پیدا نشد.");
  }

  write(ACTIVE_ACCOUNT_KEY, account.id);
  setActiveSessionData(account);

  return account;
};

// حذف حساب
export const deleteStoredAccount = (id) => {
  const accounts = getAccounts().filter(
    (account) => String(account.id) !== String(id)
  );

  write(ACCOUNTS_KEY, accounts);

  if (String(getActiveAccountId()) === String(id)) {
    localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
    [
      "token",
      "userId",
      "phoneNumber",
      "profileImage",
    ].forEach((key) => localStorage.removeItem(key));
  }

  return {
    accounts,
    activeId: getActiveAccountId(),
  };
};
