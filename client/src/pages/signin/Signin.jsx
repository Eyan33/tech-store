// Validate
import { useFormik } from "formik";
import * as Yup from 'yup';

// Icon
import { FaUserAlt, FaLock, FaFacebook, FaGoogle } from 'react-icons/fa';

// React
import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";

// Local
import style from './signin.module.scss';

// Component
import SelectSpeed from "component/selectSpeed/SelectSpeed";

// Api
import userApi from "api/modules/user.api";

// Module
import toastNotification from "handler/toast.handler";
import { QuantityCart } from "layouts/AppLayout/AppLayout";

// Authentication with google and facebook
import { auth, fbProvider, ggProvider } from '../../firebase/config';
import { signInWithPopup } from 'firebase/auth';

const Signin = () => {
    const navi = useNavigate();
    const updateQuantityCart = useContext(QuantityCart);
    const formik = useFormik({
        initialValues: {
            username: '',
            password: '',
        },
        validationSchema: Yup.object({
            username: Yup.string().required("Username is required"),
            password: Yup.string().required("Password is required"),
        }),
        onSubmit: async (values, { resetForm }) => {
            try {
                const response = await userApi.signIn({ username: values.username, password: values.password });
                const isAdmin = response.admin === true;
                if (isAdmin) {
                    localStorage.setItem("admin", JSON.stringify(response.admin));
                }
                else {
                    localStorage.setItem("userName", JSON.stringify(response.username));
                    localStorage.setItem("idUser", JSON.stringify(response._id));
                }
                toastNotification('success', isAdmin ? 'Admin sign-in successful!' : 'Sign-in successful! Welcome back to the store.', 1500);
                setTimeout(() => {
                    resetForm();
                    updateQuantityCart();
                    navi(isAdmin ? '/dashboard' : '/');
                }, 1500);
            }
            catch (err) {
                if (err === "notUsername") {
                    toastNotification('error', 'Sign-in failed. Incorrect username. Please try again.', 1500);
                }
                else if (err === "notPassword") {
                    toastNotification('error', 'Sign-in failed. Incorrect password. Please try again.', 1500);
                }
                else {
                    toastNotification('error', 'Sign-in failed. Please try again.', 1500);
                }
                console.log(err);
            }
        }
    });

    const handleSocialLogin = async (provider, name) => {
        try {
            const credential = await signInWithPopup(auth, provider);
            const idToken = await credential.user.getIdToken();
            const response = await userApi.firebaseSignIn(idToken);

            ["admin", "idUser", "userName", "userAuth", "token"].forEach((key) => localStorage.removeItem(key));
            localStorage.setItem("token", response.token);
            localStorage.setItem("userName", JSON.stringify(response.username));
            localStorage.setItem("idUser", JSON.stringify(response._id));

            const isAdmin = response.admin === true;
            if (isAdmin) {
                localStorage.setItem("admin", "true");
            }

            updateQuantityCart();
            toastNotification("success", `${name} sign-in successful!`, 1200);
            navi(isAdmin ? "/dashboard" : "/");
        } catch (err) {
            const message = err?.msg || err?.message || "Please try again.";
            toastNotification("error", `Could not sign in with ${name}. ${message}`, 2500);
            console.error("Social sign-in failed:", message);
        }
    };

    const fields = [
        { name: 'username', label: 'Username', type: 'text', icon: FaUserAlt, autoComplete: 'username' },
        { name: 'password', label: 'Password', type: 'password', icon: FaLock, autoComplete: 'current-password' },
    ];

    return (
        <section className={style.signin}>
            <SelectSpeed />
            <form className={style.card} onSubmit={formik.handleSubmit} noValidate>
                <header className={style.head}>
                    <h1>Sign in</h1>
                    <p>to your Tech Store account</p>
                </header>

                <div className={style.body}>
                    {fields.map(({ name, label, type, icon: Icon, autoComplete }) => {
                        const error = formik.submitCount > 0 && formik.errors[name];
                        return (
                            <div className={style.field} key={name}>
                                <label htmlFor={name}>{label}</label>
                                <div className={style.control}>
                                    <Icon aria-hidden="true" />
                                    <input
                                        id={name}
                                        name={name}
                                        type={type}
                                        autoComplete={autoComplete}
                                        value={formik.values[name]}
                                        onChange={formik.handleChange}
                                        aria-invalid={Boolean(error)}
                                    />
                                </div>
                                {error && <p className={style.error}>{error}</p>}
                            </div>
                        );
                    })}

                    <button type="submit" className={style.submit} disabled={formik.isSubmitting}>
                        {formik.isSubmitting ? 'Signing in...' : 'Sign in'}
                    </button>

                    <p className={style.or}>or</p>

                    <div className={style.social}>
                        <button type="button" onClick={() => handleSocialLogin(ggProvider, 'Google')}>
                            <FaGoogle aria-hidden="true" color="#db4437" />
                            Google
                        </button>
                        <button type="button" onClick={() => handleSocialLogin(fbProvider, 'Facebook')}>
                            <FaFacebook aria-hidden="true" color="#1877f2" />
                            Facebook
                        </button>
                    </div>

                    <p className={style.signup}>
                        Don’t have an account? <Link to="/signup">Create one</Link>
                    </p>
                </div>
            </form>
        </section>
    );
};

export default Signin;
