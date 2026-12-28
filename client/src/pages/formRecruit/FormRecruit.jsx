// Library
import { clsx } from 'clsx';

// Local
import style from './formRecruit.module.scss';
import images from 'assets/images/index';

// Antd
import { Row, Col } from 'antd';

// Validate
import { useFormik } from 'formik';
import * as Yup from 'yup';

// Component
import SelectSpeed from 'component/selectSpeed/SelectSpeed';

// React
import { useParams } from 'react-router-dom';
import {useState} from 'react';

// Api
import recruitApi from 'api/modules/recruit.api';

// Module
import toastNotification from 'handler/toast.handler';

const FormRecruit = () => {
    const position = useParams();
    const [dataRecruit, setDataRecruit] = useState({
        sex: '',
        level: '',
        position: position.position
    })
    const handleClick = () => {
        window.scrollTo({
            top: 600,
            behavior: "smooth"
        });
    }
    const formik = useFormik({
        initialValues: {
            name: '',
            birthDay: '',
            numberPhone: '',
            address: '',
            linkFb: '',
            exper: '',
        },
        validationSchema: Yup.object({
            name: Yup.string().required("Full name is required").min(4, "Full name must be at least 4 characters"),
            birthDay: Yup.string().required("Date of birth is required"),
            numberPhone: Yup.string().required("Phone number is required").matches(/((09|03|07|08|05)+([0-9]{8})\b)/g, "Invalid phone number format"),
            address: Yup.string().required("Address is required"),
            linkFb: Yup.string().required("Facebook profile URL is required"),
            exper: Yup.string().required("Experience is required"),
        }),
        onSubmit: async(values, {resetForm}) => {
            const data = {
                ...values,
                ...dataRecruit,
            }
            try {
                const response = await recruitApi.create(data);
                toastNotification('success', 'Your application has been received!', 1500);
                resetForm();
            }
            catch(err) {
                console.log(err);
            }
        }
    })
    return (
        <main className={clsx(style.main)}>
            <SelectSpeed />
            <section className={clsx(style.formRecruit)}>
                <section className={clsx(style.formRecruit__intro)}>
                    <Row gutter={[{ lg: 0 }, { lg: 0 }]} align={'middle'}>
                        <Col lg={12}>
                            <div className={clsx(style.formRecruit__intro__head)}>
                                <h1>Become Part of Huu Nhan</h1>
                                <p>Một môi trường không thể tốt hơn để bạn có thể phát triển. Đến với chúng tôi bạn sẽ đến với một môi trường thân thiện làm việc chuyên nghiệp. Đặc biệt hơn nữa là cùng với chúng tôi viết tiếp những hoài bão, sứ mệnh ở phía trước còn đang dang dỡ</p>
                                <div onClick={handleClick}>
                                    <button className={clsx(style.btnAnimation)}>
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                        <span>View Details</span>
                                    </button>
                                </div>
                            </div>
                        </Col>
                        <Col lg={12}>
                            <div className={clsx(style.formRecruit__intro__body)}>
                                <img src={images.recruit.formRecruit} alt="alt" />
                            </div>
                        </Col>
                    </Row>
                </section>
                <form className={clsx(style.formRecruit__form)} onSubmit={formik.handleSubmit}>
                    <Row gutter={[{ sm: 20, xs: 15 }, { sm: 20, xs: 15 }]}>
                        <Col md={24}>
                            <section className={clsx(style.formGroup)}>
                                <h1>Complete the Application Form</h1>
                            </section>
                        </Col>
                        <Col md={8} xs={24}>
                            <section className={clsx(style.formGroup)}>
                                <input
                                    type="text"
                                    name="name"
                                    value={formik.values.name}
                                    onChange={formik.handleChange}
                                    placeholder='Enter your full name (*)'
                                />
                                {formik.errors.name && <p className={clsx(style.errMsg)}>{formik.errors.name}</p>}
                            </section>
                        </Col>
                        <Col sm={8} xs={24}>
                            <section 
                                className={clsx(style.formGroup)}
                                onChange={(e) => setDataRecruit({...dataRecruit, sex: e.target.value})}
                            >
                                <select name="sex">
                                    <option value="">Gender</option>
                                    <option value="nam">Nam</option>
                                    <option value="nu">Female</option>
                                    <option value="khac">Other</option>
                                </select>
                            </section>
                        </Col>
                        <Col md={8} sm={16} xs={24}>
                            <section className={clsx(style.formGroup)}>
                                <input
                                    type="text"
                                    name="birthDay"
                                    placeholder='Enter your date of birth (*)'
                                    value={formik.values.birthDay}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.birthDay && <p className={clsx(style.errMsg)}>{formik.errors.birthDay}</p>}
                            </section>
                        </Col>
                        <Col md={8} sm={12} xs={24}>
                            <section className={clsx(style.formGroup)}>
                                <input
                                    type="text"
                                    name="numberPhone"
                                    placeholder='Enter your phone number (*)'
                                    value={formik.values.numberPhone}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.numberPhone && <p className={clsx(style.errMsg)}>{formik.errors.numberPhone}</p>}

                            </section>
                        </Col>
                        <Col md={16} sm={12} xs={24}>
                            <section className={clsx(style.formGroup)}>
                                <input
                                    type="text"
                                    name="address"
                                    placeholder='Enter your address (*)'
                                    value={formik.values.address}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.address && <p className={clsx(style.errMsg)}>{formik.errors.address}</p>}
                            </section>
                        </Col>
                        <Col md={8} sm={12} xs={24}>
                            <section 
                                className={clsx(style.formGroup)}
                                onChange={(e) => setDataRecruit({...dataRecruit, level: e.target.value})}
                            >
                                <select name="level">
                                    <option value="">Education Level</option>
                                    <option value="Dai hoc">University</option>
                                    <option value="Cao dang">College</option>
                                    <option value="Pho thong">High School</option>
                                </select>
                            </section>
                        </Col>
                        <Col md={16} sm={12} xs={24}>
                            <section className={clsx(style.formGroup)}>
                                <input
                                    type="text"
                                    name="linkFb"
                                    placeholder='Enter your Facebook profile URL (*)'
                                    value={formik.values.linkFb}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.linkFb && <p className={clsx(style.errMsg)}>{formik.errors.linkFb}</p>}
                            </section>
                        </Col>
                        <Col xs={24}>
                            <section className={clsx(style.formGroup)}>
                                <textarea
                                    name="exper"
                                    cols="30"
                                    rows="10"
                                    placeholder='Describe your experience for this position (*)'
                                    value={formik.values.exper}
                                    onChange={formik.handleChange}
                                >
                                </textarea>
                                {formik.errors.exper && <p className={clsx(style.errMsg)}>{formik.errors.exper}</p>}
                            </section>
                        </Col>
                        <Col xs={24}>
                            <section className={clsx(style.formGroup)}>
                                <input
                                    type="submit"
                                    name="submit"
                                    value="Submit Application"
                                />
                            </section>
                        </Col>
                    </Row>
                </form>
            </section>
        </main>
    )
}

export default FormRecruit;