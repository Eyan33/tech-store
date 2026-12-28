// React
import { Outlet, Link } from "react-router-dom";
import { useEffect, useState } from "react";

// Icons
import { BsFillSunFill, BsFillBellFill, BsFillCartFill } from "react-icons/bs";
import { MdSpaceDashboard } from "react-icons/md";
import { BiCategoryAlt, BiLogOutCircle } from "react-icons/bi";
import { FaUserFriends } from "react-icons/fa";
import { IoIosTime } from "react-icons/io";

// Ant Design
import { Badge, Row, Col } from "antd";

// Libraries
import clsx from "clsx";

// Local
import style from "layouts/DashboardLayout/dashboardLayout.module.scss";
import images from "assets/images/index";
import toastNotification from "handler/toast.handler";

const data = [
    { icon: MdSpaceDashboard, des: "Overview", path: "/dashboard", title: "dashboard" },
    { icon: BsFillCartFill, des: "Products", path: "/dashboard/product", title: "product" },
    { icon: BiCategoryAlt, des: "Categories", path: "/dashboard/category", title: "category" },
    { icon: FaUserFriends, des: "Customers", path: "/dashboard/customers", title: "customers" },
    { icon: IoIosTime, des: "Orders", path: "/dashboard/orders", title: "orders" },
];

const DashBoardLayout = () => {
    const [type, setType] = useState(
        window.location.pathname === "/dashboard"
            ? "dashboard"
            : window.location.pathname.split("/").filter(Boolean).pop()
    );
    const [admin] = useState(JSON.parse(localStorage.getItem("admin")));

    const handleLogout = () => {
        localStorage.removeItem("admin");
        toastNotification("success", "Signed out successfully!", 1000);
    };

    useEffect(() => {
        if (admin === true) {
            toastNotification("success", "Signed in successfully!", 1000);
        } else {
            toastNotification("error", "Sign-in failed!", 1000);
        }
    }, [admin]);

    return (
        <>
            {admin === true ? (
                <main className={style.dashBoard}>
                    <Row>
                        <Col xl={5} className={style.sidebarColumn}>
                            <aside className={style.aside}>
                                <section className={style.aside__head}>
                                    <img src={images.dashboard.aside.dashBoard} alt="Tech Store" />
                                    <div className={style.brandText}>
                                        <span>Tech Store</span>
                                        <small>ADMINISTRATION</small>
                                    </div>
                                </section>

                                <div className={style.navCaption}>WORKSPACE</div>
                                <section className={style.aside__body}>
                                    <ul className={style.navList}>
                                        {data.map((item) => (
                                            <li key={item.title} className={style.navItem}>
                                                <Link
                                                    title={item.des}
                                                    to={item.path}
                                                    className={clsx(
                                                        style.navLink,
                                                        type === item.title && style.active
                                                    )}
                                                    onClick={() => setType(item.title)}
                                                >
                                                    <item.icon className={style.icon} />
                                                    <span>{item.des}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </section>

                                <section className={style.aside__logout}>
                                    <Link to="/" onClick={handleLogout}>
                                        <BiLogOutCircle className={style.icon} />
                                        <span>Sign out</span>
                                    </Link>
                                </section>
                            </aside>
                        </Col>

                        <Col xl={19} className={style.mainHeaderOutlet}>
                            <header className={style.header}>
                                <div className={style.pageIdentity}>
                                    <span className={style.pageEyebrow}>TECH STORE / ADMIN</span>
                                    <strong>Store management</strong>
                                </div>
                                <nav className={style.navHeader}>
                                    <section className={style.theme} aria-label="Appearance">
                                        <BsFillSunFill className={style.icon} />
                                    </section>
                                    <section className={style.noti} aria-label="Notifications">
                                        <Badge count={19} size="small">
                                            <BsFillBellFill className={style.icon} />
                                        </Badge>
                                    </section>
                                    <span className={style.headerDivider}></span>
                                    <section className={style.avatar}>
                                        <div className={style.avatar__head}>
                                            <img src={images.dashboard.header.avatar} alt="Administrator profile" />
                                        </div>
                                        <div className={style.avatarText}>
                                            <strong>Administrator</strong>
                                            <small>Store manager</small>
                                        </div>
                                    </section>
                                </nav>
                            </header>

                            <div className={style.dashboardContent}>
                                <Outlet />
                            </div>
                        </Col>
                    </Row>
                </main>
            ) : (
                <section className={style.checkAdmin}>
                    <section className={style.checkAdmin__head}>
                        <img src={images.dashboard.admin.admin} alt="" />
                    </section>
                    <section className={style.checkAdmin__body}>
                        <h1>You do not have permission to access the admin dashboard</h1>
                        <Link to="/signin">
                            <button>Sign in</button>
                        </Link>
                    </section>
                </section>
            )}
        </>
    );
};

export default DashBoardLayout;
