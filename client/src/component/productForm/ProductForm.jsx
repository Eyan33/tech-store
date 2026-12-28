// Library
import { clsx } from 'clsx';

// Local
import style from './productForm.module.scss';

// Icon
import { RiDeleteBack2Fill } from 'react-icons/ri';

// Antd
import { Row, Col } from 'antd';

// React
import { useState, memo, useEffect, useRef } from 'react';

// Api
import categoryApi from "api/modules/category.api";
import productApi from "api/modules/product.api";


import toastNotification from 'handler/toast.handler';
const ProductForm = ({ getApi, onClose, isEdit, setIsEdit, productEdit, setProductEdit, brandProductEdit, setBrandProductEdit, productField, setProductField, labelField, setLabelField }) => {
    const [category, setCategory] = useState([]);
    const [selectBrand, setSelectBrand] = useState('');
    const [selectType, setSelectType] = useState('');
    const [image, setImage] = useState('');
    let formData = useRef();
    const handleChange = (e) => {
        console.log(e.target.value)
        const result = category.find((item, index) => item.name === e.target.value);
        (result?.brand !== undefined && result?.brand !== null) ? setBrandProductEdit(result.brand) : setBrandProductEdit([]);
        (result?.field !== undefined && result?.field !== null) ? setLabelField(result.field) : setLabelField([]);
        setProductEdit({ ...productEdit, type: e.target.value });
        setSelectType(e.target.value);
    }
    const handleChangeBrand = (e) => {
        setProductEdit({ ...productEdit, brand: e.target.value });
        setSelectBrand(e.target.value);
    }
    const handleClickBack = () => {
        onClose();
        setIsEdit(false);
    }
    const convertBase64 = async (file) => {
        return new Promise((resolve, reject) => {
            const fileReader = new FileReader();
            fileReader.readAsDataURL(file);
            fileReader.onload = () => {
                resolve(fileReader.result);
            };
            fileReader.onerror = (error) => {
                reject(error);
            };
        });
    }
    const handleChangeFile = async (e) => {
        const file = e.target.files[0];
        if (file !== undefined) {
            const convertFile = await convertBase64(file);
            const imgBase64 = convertFile.slice(convertFile.indexOf(",") + 1);
            setImage(imgBase64);
        }
    }
    const submitForm = (type) => {
        const resultForm = new FormData(formData.current);
        let objField = {};
        let objNote = {};
        var index = 0;
        for (const [key, value] of resultForm) {
            if (index === 2) {
                objNote = { ...objNote, [key]: value }
            }
            if (index === 3) {
                objNote = { ...objNote, [key]: value }
            }
            if (index >= 8) {
                if (value === '') {
                    objField = { ...objField, [key]: productField[key] }
                }
                else {
                    objField = { ...objField, [key]: value }
                }
            }
            index += 1;
        }

        const values = {
            name: productEdit.name,
            price: productEdit.price,
            discount: productEdit.discount,
            quantity: productEdit.quantity,
            publish: productEdit.publish,
            brand: selectBrand || objNote.brand,
            type: selectType || objNote.type,
            information: objField,
        }
        if (image) {
            values.img = image;
        }
        if (type === "update") {
            handleEdit(productEdit._id, values);
        }
        else {
            handleCreate(values);
        }
    }
    const handleCreate = async (values) => {
        try {
            await productApi.create(values);
            getApi();
            toastNotification('success', 'Product added successfully!', 1000);
            onClose();
        }
        catch (err) {
            console.log(err);
        }
    }
    const handleEdit = async (id, data) => {
        try {
            await productApi.update(id, data);
            getApi();
            toastNotification('success', 'Product updated successfully!', 1000);
            onClose();
        }
        catch (err) {
            console.log(err);
        }
    }
    const getApiCategory = async () => {
        try {
            const response = await categoryApi.getAll();
            setCategory(response.category);
        }
        catch (err) {
            console.log(err);
        }
    }
    useEffect(() => {
        getApiCategory();
    }, []);
    return (
        <div>
            <main className={clsx(style.productAdd)}>
                <section className={clsx(style.productAdd__head)}>
                    <div className={clsx(style.productAdd__head__name)}>
                        {
                            !isEdit ?
                                <>
                                    <h1>Add Product</h1>
                                    <p>Add Product tại đây</p>
                                </>
                                :
                                <>
                                    <h1>Edit Product</h1>
                                    <p>Edit Product tại đây</p>
                                </>
                        }
                    </div>
                    <div className={clsx(style.productAdd__head__exit)}>
                        <RiDeleteBack2Fill className={clsx(style.icon)} onClick={handleClickBack} />
                    </div>
                </section>
                <section className={clsx(style.productAdd__body)}>
                    <form className={clsx(style.form, style.formAdd)} ref={formData}>
                        <Row gutter={[20, 20]}>
                            <Col xl={24}>
                                <section className={clsx(style.formGroup)}>
                                    <label htmlFor="file">Choose Image</label>
                                    <input
                                        type="file"
                                        name="file"
                                        onChange={handleChangeFile}
                                        autoComplete="off"
                                    />
                                    <div>
                                        {
                                            productEdit && productEdit.img &&
                                            <img src={`data:image/png;base64,${productEdit.img}`} alt="img" />
                                        }
                                    </div>
                                </section>
                            </Col>
                            <Col xl={24}>
                                <section className={clsx(style.formGroup)}>
                                    <label htmlFor="file">Product Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={productEdit?.name || ''}
                                        onChange={e => setProductEdit(() => ({ ...productEdit, name: e.target.value }))}
                                        placeholder="Enter product name"
                                        autoComplete="off"
                                    />
                                </section>
                            </Col>
                            <Col xl={12}>
                                <section className={clsx(style.formGroup)}>
                                    <label htmlFor="type">Product Type</label>
                                    <select name="type" onChange={handleChange} value={productEdit?.type || ''}>
                                        <option value="">Product Type</option>
                                        {
                                            (category.length > 0) && category.map((item, index) => {
                                                return (<option key={index} value={item.name}>{item.name}</option>)
                                            })
                                        }
                                    </select>
                                </section>
                            </Col>
                            <Col xl={12}>
                                <section className={clsx(style.formGroup)}>
                                    <label htmlFor="brand">Product Brand</label>
                                    <select name="brand" onChange={handleChangeBrand} value={productEdit?.brand || ''}>
                                        <option value="" >Product Brand</option>
                                        {
                                            (brandProductEdit?.length > 0) && brandProductEdit.map((item, index) => {
                                                return (<option key={index} value={item}>{item}</option>)

                                            })
                                        }
                                    </select>
                                </section>
                            </Col>
                            <Col xl={12}>
                                <section className={clsx(style.formGroup)}>
                                    <label htmlFor="price">Product Price</label>
                                    <input
                                        type="text"
                                        name="price"
                                        value={productEdit?.price || ''}
                                        onChange={e => setProductEdit(() => ({ ...productEdit, price: e.target.value }))}
                                        placeholder="Enter product price"
                                        autoComplete="off"
                                    />

                                </section>
                            </Col>
                            <Col xl={12}>
                                <section className={clsx(style.formGroup)}>
                                    <label htmlFor="quantity">Product Quantity</label>
                                    <input
                                        type="text"
                                        name="quantity"
                                        value={productEdit?.quantity || ''}
                                        onChange={e => setProductEdit(() => ({ ...productEdit, quantity: e.target.value }))}
                                        placeholder="Product Quantity"
                                        autoComplete="off"

                                    />
                                </section>
                            </Col>
                            <Col xl={12}>
                                <section className={clsx(style.formGroup)}>
                                    <label htmlFor="publish">Published</label>
                                    <input
                                        type="text"
                                        name="publish"
                                        value={productEdit?.publish || ''}
                                        onChange={e => setProductEdit(() => ({ ...productEdit, publish: e.target.value }))}
                                        placeholder="Published"
                                        autoComplete="off"

                                    />
                                </section>
                            </Col>
                            <Col xl={12}>
                                <section className={clsx(style.formGroup)}>
                                    <label htmlFor="discount">Discount Percentage</label>
                                    <input
                                        type="text"
                                        name="discount"
                                        value={productEdit?.discount || ''}
                                        onChange={e => setProductEdit(() => ({ ...productEdit, discount: e.target.value }))}
                                        placeholder="Enter discount percentage"
                                        autoComplete="off"

                                    />
                                </section>
                            </Col>

                            {

                                labelField.length > 0 &&
                                labelField.map((item, index) => {
                                    return (
                                        <Col xl={12} key={index}>
                                            <section className={clsx(style.formGroup)} >
                                                <label htmlFor="information">{item}</label>
                                                <input
                                                    type="text"
                                                    placeholder={productField[item] || item}
                                                    name={item}
                                                    autoComplete="off"
                                                />
                                            </section>
                                        </Col>
                                    )
                                })
                            }

                        </Row>
                    </form>
                </section>
                <section className={clsx(style.productAdd__foot)}>
                    <div className={clsx(style.productAdd__foot__cancel)}>
                        <button onClick={handleClickBack}>Back</button>
                    </div>
                    <div className={clsx(style.productAdd__foot__add)}>
                        {
                            !isEdit ? <button type="button" onClick={() => submitForm("create")}>Add</button> :
                                <button type="button" onClick={() => submitForm("update")}>Save Changes</button>
                        }

                    </div>
                </section>
            </main>
        </div>
    )
}

export default memo(ProductForm);