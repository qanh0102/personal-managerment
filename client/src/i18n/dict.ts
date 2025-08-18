export type Lang = "vi" | "en";

export const dict = {
  vi: {
    home: "Trang chủ",
    tasks: "Công việc",
    expenses: "Chi tiêu",

    overviewMonth: "Tổng quan tháng",
    totalIncome: "Tổng Thu",
    totalExpense: "Tổng Chi",
    balance: "Số dư",

    income: "Thu",
    expense: "Chi",

    login: "Đăng nhập",
    logout: "Đăng xuất",
    email: "Email",
    password: "Mật khẩu",
    signingIn: "Đang đăng nhập...",
    redirecting: "Đang chuyển trang…",
    checkingSession: "Đang kiểm tra đăng nhập…",

    categories: "Danh mục",
    addCategory: "Thêm danh mục",
    editCategory: "Sửa danh mục",
    name: "Tên",
    type: "Loại",
    cannotDeleteCategoryInUse: "Không thể xoá danh mục đang được dùng",
    deleteCategorySuccess: "Xoá danh mục thành công",
    createCategorySuccess: "Tạo danh mục thành công",
    updateCategorySuccess: "Cập nhật danh mục thành công",

    budgets: "Ngân sách",
    addBudget: "Thêm ngân sách",
    editBudget: "Sửa ngân sách",
    deleteBudgetSuccess: "Xóa ngân sách thành công",
    createBudgetSuccess: "Tạo ngân sách thành công",
    updateBudgetSuccess: "Cập nhật ngân sách thành công",
    cannotDeleteBudgetInUse: "Không thể xóa ngân sách đang được dùng",
    amount: "Số tiền",
    month: "Tháng",
  },
  en: {
    home: "Home",
    tasks: "Tasks",
    expenses: "Expenses",

    overviewMonth: "Monthly Overview",
    totalIncome: "Total Income",
    totalExpense: "Total Expense",
    balance: "Balance",

    income: "Income",
    expense: "Expense",

    login: "Login",
    logout: "Logout",
    email: "Email",
    password: "Password",
    signingIn: "Signing in...",
    redirecting: "Redirecting…",
    checkingSession: "Checking session…",

    categories: "Categories",
    addCategory: "Add category",
    editCategory: "Edit category",
    name: "Name",
    type: "Type",
    cannotDeleteCategoryInUse: "Cannot delete a category in use",
    deleteCategorySuccess: "Category deleted",
    createCategorySuccess: "Category created",
    updateCategorySuccess: "Category updated",

    budgets: "Budgets",
    addBudget: "Add budget",
    editBudget: "Edit budget",
    deleteBudgetSuccess: "Budget deleted",
    createBudgetSuccess: "Budget created",
    updateBudgetSuccess: "Budget updated",
    cannotDeleteBudgetInUse: "Cannot delete a budget in use",
    amount: "Amount",
    month: "Month",
  },
} as const;

export type DictKey = keyof typeof dict["vi"];
