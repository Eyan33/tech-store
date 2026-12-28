// Library
import clsx from 'clsx';

// Local
import style from './categoryForm.module.scss';

// Icon
import { RiDeleteBack2Fill } from 'react-icons/ri';

// Antd
import { Row, Col } from 'antd';

// React
import { useContext, useState } from 'react';

// Api
import categoryApi from 'api/modules/category.api';

// Module
import toastNotification from 'handler/toast.handler';
import { UpdateCategory } from 'pages/dashboard/category/Category';

const CategoryAdd = ({ cateEdit, cateBrand, cateField, setCateBrand, setCateField, setCateEdit, isEdit, setIsEdit, onClose }) => {
    const updateCategory = useContext(UpdateCategory);
    const [brand, setBrand] = useState('');
    const [field, setField] = useState('');
    const [image, setImage] = useState('');
    const handleClickBack = () => {
        setIsEdit(false);
        onClose();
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
    const handleChange = async (e) => {
        const file = e.target.files[0];
        if (file !== undefined) {
            const convertFile = await convertBase64(file);
            const imgBase64 = convertFile.slice(convertFile.indexOf(",") + 1);
            setImage(imgBase64);
        }
    }
    const handleEdit = async (id, values) => {
        try {
            await categoryApi.update(id, values);
            updateCategory();
            toastNotification('success', 'Category updated successfully!', 1000);
            onClose();
        }
        catch (err) {
            console.log(err);
        }
    }
    const handleCreate = async (values) => {
        try {
            await categoryApi.create(values);
            updateCategory();
            toastNotification('success', 'Category added successfully!', 1000);
            onClose();
        }
        catch (err) {
            console.log(err);
        }
        
    }
    const submitForm = (type) => {
        const values = {
            name: cateEdit.name,
            brand: cateBrand,
            field: cateField,
        }
        if (image) {
            values.img = image;
        }
        if (type === "edit") {
            handleEdit(cateEdit._id, values);
        }
        else {
            handleCreate(values);
        }
    }

    const deleteBrand = (value) => {
        setCateBrand(cateBrand.filter((item, index) => index !== value));

    }
    const deleteField = (value) => {
        setCateField(cateField.filter((item, index) => index !== value));

    }
    return (
        <main className={clsx(style.categoryAdd)}>
            <section className={clsx(style.categoryAdd__head)}>
                <div className={clsx(style.categoryAdd__head__name)}>
                    {
                        isEdit ?
                            <>
                                <h1>Edit Category</h1>
                                <p>Edit Category tại đây</p>
                            </>
                            :
                            <>
                                <h1>Add Category</h1>
                                <p>Add Category tại đây</p>
                            </>
                    }

                </div>
                <div className={clsx(style.categoryAdd__head__exit)}>
                    <RiDeleteBack2Fill className={clsx(style.icon)} onClick={handleClickBack} />
                </div>
            </section>
            <section className={clsx(style.categoryAdd__body)}>
                <form className={clsx(style.form, style.formAdd)}>
                    <Row gutter={[20, 20]}>
                        <Col xl={24}>
                            <section className={clsx(style.formGroup)}>
                                <label htmlFor="file">Choose Image</label>
                                <input
                                    type="file"
                                    name="file"
                                    onChange={handleChange}
                                />
                                <div>
                                    {
                                        cateEdit && cateEdit.img &&
                                        <img src={`data:image/png;base64,${cateEdit.img}`} alt="img" />
                                    }
                                </div>
                            </section>
                        </Col>
                        <Col xl={24}>
                            <section className={clsx(style.formGroup)}>
                                <label htmlFor="file">Category Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={cateEdit?.name || ''}
                                    onChange={(e) => setCateEdit(() => ({ ...cateEdit, name: e.target.value }))}
                                    placeholder={"Nhap ten danh muc"}
                                    autoComplete="off"

                                />
                            </section>
                        </Col>

                        <Col xl={12}>
                            <section className={clsx(style.formGroup)}>
                                <label htmlFor="brand">Category Brand</label>
                                <input
                                    type="text"
                                    name="brand"
                                    placeholder="Enter category brand"
                                    value={brand}
                                    onChange={(e) => setBrand(e.target.value)}
                                    onKeyUp={(e) => e.keyCode === 13 && setCateBrand(() => [...cateBrand, e.target.value])}
                                />
                                <div className={clsx(style.child)} >

                                    {
                                        cateBrand.map((item, index) => {
                                            return (
                                                <div key={index}>
                                                    <p>{item}</p>
                                                    <p className={clsx(style.icon)} onClick={() => deleteBrand(index)}>x</p>
                                                </div>
                                            )
                                        })
                                    }
                                </div>

                            </section>
                        </Col>
                        <Col xl={12}>
                            <section className={clsx(style.formGroup)}>
                                <label htmlFor="field">Product Information</label>
                                <input
                                    type="text"
                                    name="field"
                                    placeholder="Enter category information"
                                    value={field}
                                    onChange={(e) => setField(e.target.value)}
                                    onKeyUp={(e) => e.keyCode === 13 && setCateField(() => [...cateField, e.target.value])}
                                />
                                <div className={clsx(style.child)}  >
                                    {
                                        cateField.map((item, index) => {
                                            return (
                                                <div key={index}>
                                                    <p>{item}</p>
                                                    <span className={clsx(style.icon)} onClick={() => deleteField(index)}>x</span>
                                                </div>
                                            )
                                        })
                                    }
                                </div>
                            </section>
                        </Col>
                    </Row>
                </form>
            </section>
            <section className={clsx(style.categoryAdd__foot)}>
                <div className={clsx(style.categoryAdd__foot__cancel)}>
                    <button onClick={handleClickBack}>Back</button>
                </div>
                <div className={clsx(style.categoryAdd__foot__add)}>
                    {
                        isEdit ? <button type="button" onClick={() => submitForm("edit")}>Save Changes</button> :
                            <button type="button" onClick={() => submitForm("create")}>Add</button>

                    }
                </div>
            </section>
        </main>
    )
}

export default CategoryAdd;