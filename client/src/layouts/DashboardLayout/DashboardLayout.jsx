import { Outlet, Link, NavLink, useLocation } from "react-router-dom";
import { useState } from "react";

import { BsFillCartFill } from "react-icons/bs";
import { MdSpaceDashboard } from "react-icons/md";
import { BiCategoryAlt, BiLogOutCircle, BiStore } from "react-icons/bi";
import { FaUserFriends } from "react-icons/fa";
import { IoIosTime } from "react-icons/io";

import style from "layouts/DashboardLayout/dashboardLayout.module.scss";
import images from "assets/images/index";
import toastNotification from "handler/toast.handler";

const NAV = [
    { icon: MdSpaceDashboard, label: "Overview", path: "/dashboard" },
    { icon: BsFillCartFill, label: "Products", path: "/dashboard/product" },
    { icon: BiCategoryAlt, label: "Categories", path: "/dashboard/category" },
    { icon: FaUserFriends, label: "Customers", path: "/dashboard/customers" },
    { icon: IoIosTime, label: "Orders", path: "/dashboard/orders" },
];

const DashBoardLayout = () => {
    const { pathname } = useLocation();
    // Note: this is only a display check. The API still needs its own admin check.
    const [admin] = useState(() => localStorage.getItem("admin") === "true");

    const current =
        NAV.slice(1).find((item) => pathname.startsWith(item.path)) || NAV[0];

    const handleLogout = () => {
        localStorage.removeItem("admin");
        toastNotification("success", "Signed out", 1000);
    };

    if (!admin) {
        return (
            <section className={style.denied}>
                <h1>Admin access required</h1>
                <p>Sign in with an administrator account to manage the store.</p>
                <Link to="/signin">Sign in</Link>
            </section>
        );
    }

    return (
        <div className={style.shell}>
            <aside className={style.sidebar}>
                <div className={style.brand}>
                    <img src={images.dashboard.aside.dashBoard} alt="" />
                    <span>Tech Store</span>
                </div>

                <nav className={style.nav} aria-label="Admin">
                    {NAV.map(({ icon: Icon, label, path }) => (
                        <NavLink
                            key={path}
                            to={path}
                            end={path === "/dashboard"}
                            className={({ isActive }) =>
                                isActive ? `${style.link} ${style.active}` : style.link
                            }
                        >
                            <Icon aria-hidden="true" />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>

                <Link to="/" onClick={handleLogout} className={`${style.link} ${style.logout}`}>
                    <BiLogOutCircle aria-hidden="true" />
                    <span>Sign out</span>
                </Link>
            </aside>

            <div className={style.main}>
                <header className={style.header}>
                    <h1>{current.label}</h1>
                    <Link to="/" className={style.storeLink}>
                        <BiStore aria-hidden="true" />
                        View store
                    </Link>
                </header>

                <main className={style.content}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashBoardLayout;
