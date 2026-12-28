// React
import { Outlet } from "react-router-dom";

// Icon
import { BsFillSunFill, BsFillBellFill, BsFillCartFill } from 'react-icons/bs';
import { MdSpaceDashboard } from 'react-icons/md';
import { BiCategoryAlt, BiLogOutCircle } from 'react-icons/bi';
import { FaUserFriends } from 'react-icons/fa';
import { IoIosTime } from 'react-icons/io';

// Antd
import { Badge } from 'antd';
import { Row, Col } from 'antd';

// Library
import clsx from 'clsx';

// React
import { Link } from "react-router-dom";
import { useState } from "react";
import { useEffect } from "react";

// Local
import style from 'layouts/DashboardLayout/dashboardLayout.module.scss';
import images from 'assets/images/index';

// Module
import toastNotification from "handler/toast.handler";

// Variables global
const data = [
    { 'icon': MdSpaceDashboard, des: 'Overview', path: "/dashboard", title: 'dashboard' },
    { 'icon': BsFillCartFill, des: 'Products', path: "/dashboard/product", title: 'product' },
    { 'icon': BiCategoryAlt, des: 'Categories', path: "/dashboard/category", title: 'category' },
    { 'icon': FaUserFriends, des: 'Customers', path: "/dashboard/customers", title: 'customers' },
    { 'icon': IoIosTime, des: 'Orders', path: "/dashboard/orders", title: 'orders' },
];

const DashBoardLayout = () => {
    const [type, setType] = useState(window.location.pathname.slice(window.location.pathname.lastIndexOf('/') + 1, window.location.pathname.length));
    const [admin, setAdmin] = useState(JSON.parse(localStorage.getItem("admin")));
    const handleLogout = () => {
        localStorage.removeItem("admin");
        toastNotification('success', 'Signed out successfully!', 1000);
    }
    const checkAdmin = () => {
        if (admin !== null && admin === true) {
            toastNotification('success', 'Signed in successfully!', 1000);
        }
        else {
            toastNotification('error', 'Sign-in failed!', 1000);
        }
    }
    useEffect(() => {
        checkAdmin();
    }, []);
    return (
        <>
            {
                admin === true ?
                    (
                        <main className={clsx(style.dashBoard)}>
                            <Row>
                                <Col xl={5}>
                                    <aside className={clsx(style.aside)}>
                                        <section className={clsx(style.aside__head)}>
                                            <img src={images.dashboard.aside.dashBoard} alt="alt" />
                                            <span>Administration</span>
                                        </section>
                                        <section className={clsx(style.aside__body)}>
                                            <ul className={clsx(style.navList)}>
                                                {
                                                    data.map((item, index) => {
                                                        return (
                                                            <li key={index} className={clsx(style.navItem)}>
                                                                <Link
                                                                    title={item.title}
                                                                    to={item.path}
                                                                    style=
                                                                    {
                                                                        type === item.title
                                                                            ?
                                                                            { backgroundColor: `#14e765`, border: '1px solid #14e765', boxShadow: "0 0 5px #14e765, 0 0 10px #14e765", }
                                                                            :
                                                                            {}
                                                                    }
                                                                    onClick={() => setType(item.title)}
                                                                >
                                                                    <item.icon className={clsx(style.icon)} />
                                                                    <span>{item.des}</span>
                                                                </Link>
                                                            </li>
                                                        )
                                                    })
                                                }
                                            </ul>
                                        </section>
                                        <section className={clsx(style.aside__logout)}>
                                            <Link to="/" onClick={handleLogout}>
                                                <BiLogOutCircle className={clsx(style.icon)} />
                                                <span>Sign out</span>
                                            </Link>
                                        </section>
                                    </aside>
                                </Col>
                                <Col xl={19} className={clsx(style.mainHeaderOutlet)}>
                                    <header className={clsx(style.header)}>
                                        <nav className={clsx(style.navHeader)}>
                                            <section className={clsx(style.theme)}>
                                                <BsFillSunFill className={clsx(style.icon)} />
                                            </section>
                                            <section className={clsx(style.noti)}>
                                                <section className={clsx(style.noti__head)}>
                                                    <Badge count={19} size="small">
                                                        <BsFillBellFill className={clsx(style.icon)} />
                                                    </Badge>
                                                </section>
                                                <section className={clsx(style.noti__body)}></section>
                                            </section>
                                            <section className={clsx(style.avatar)}>
                                                <section className={clsx(style.avatar__head)}>
                                                    <img src={images.dashboard.header.avatar} alt="alt" />
                                                </section>
                                                <section className={clsx(style.avatar__body)}></section>
                                            </section>
                                        </nav>
                                    </header>
                                    <Outlet />
                                </Col>
                            </Row>
                        </main>
                    )
                    :
                    (
                        <section className={clsx(style.checkAdmin)}>

                            <section className={clsx(style.checkAdmin__head)}>
                                <img src={images.dashboard.admin.admin} alt="" />
                            </section>
                            <section className={clsx(style.checkAdmin__body)}>
                                <h1>You do not have permission to access the admin dashboard</h1>
                                <Link to="/signin">
                                    <button>Sign in</button>
                                </Link>
                            </section>
                        </section>
                    )
            }
        </>
    )
}
export default DashBoardLayout;