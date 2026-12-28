// Lib
import { clsx } from 'clsx';

// Local
import style from './detail.module.scss';
import images from 'assets/images/index';

// React
import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';

// Api
import productApi from 'api/modules/product.api';
import cartApi from 'api/modules/cart.api';

// Antd
import { Row, Col } from 'antd';

// Icon
import { AiFillLike, AiFillSetting, AiFillDollarCircle, AiFillQuestionCircle } from 'react-icons/ai';
import { SiSpringsecurity } from 'react-icons/si';
import { FiRotateCw } from 'react-icons/fi';
import { FaHandSparkles, FaHandHoldingUsd } from 'react-icons/fa';

// Component
import SelectSpeed from 'component/selectSpeed/SelectSpeed';
import Comment from 'component/comment/Comment';

// Module
import toastNotification from 'handler/toast.handler';
import { QuantityCart } from 'layouts/AppLayout/AppLayout';

// Variables Global
const dataPolicy = [
  { icon: AiFillLike, title: 'Quality-assured products' },
  { icon: SiSpringsecurity, title: '100% genuine products' },
  { icon: FiRotateCw, title: '30-day returns' },
  { icon: AiFillSetting, title: 'Repairs for a fixed fee of 150,000 VND' },
  { icon: FaHandSparkles, title: 'Computer cleaning' },
  { icon: AiFillDollarCircle, title: 'Great prices' },
  { icon: AiFillQuestionCircle, title: 'Customer support' },
  { icon: FaHandHoldingUsd, title: '0% interest instalment plans' },
];

const Detail = () => {
  const id = useParams();
  const [product, setProduct] = useState({});
  const [keysInfor, setKeysInfor] = useState([]);
  const [valuesInfor, setValuesInfor] = useState([]);
  const [cart, setCart] = useState({});
  const updateQuantityCart = useContext(QuantityCart);
  const [userFacebook, setUserFacebook] = useState(null);

  const handlePercent = (price, discount) => {
    return price - (price * (discount / 100));
  }
  const getApi = async () => {
    try {
      const response = await productApi.getOne(id.id);
      setProduct(response);
      setKeysInfor(Object.keys(response.information));
      setValuesInfor(Object.values(response.information));
    }
    catch (err) {
      console.log(err);
    }
  }
  const getIdUserApi = async () => {
    if (JSON.parse(localStorage.getItem("idUser")) !== null) {
      try {
        const response = await cartApi.searchIdUser({
          idUser: JSON.parse(localStorage.getItem("idUser")),
        });
        setCart(response.cart);
      }
      catch (err) {
        console.log(err);
      }
    }
  }

  const totalCart = () => {
    let total = 0;
    cart.product.forEach((item, index) => {
      if (item.idRef.price === undefined) {
        total = Number(cart.total) + handlePercent(Number(product.price), Number(product.discount));
      }
      else {
        total += handlePercent(Number(item.idRef.price), Number(product.discount)) * Number(item.quantity);
      }
    });

    return String(total);
  }
  const updateCart = async () => {
    if (!(product.quantity < 0)) {
      const idCart = cart._id;
      const productCart = cart.product;
      const obj = {
        idRef: product._id,
        quantity: "1",
      }
      if (productCart.length === 0) {
        productCart.push(obj);
      }
      else {
        const check = productCart.every((item, index) => {
          return item.idRef._id !== product._id;
        });
        if (check === true) {
          productCart.push(obj);
        }
        else {
          productCart.forEach((item, index) => {
            if (item.idRef._id === product._id) {
              const quantity = Number(item.quantity) + 1;
              item.quantity = String(quantity);
            }
          });

        }
      }
      cart.product = productCart;
      cart.total = totalCart();

      try {
        const response = await cartApi.update(idCart, cart);
        getIdUserApi();
        toastNotification('success', "Product added to cart!", 1000);
        updateQuantityCart();
      }
      catch (err) {
        console.log(err);
      }
    }
  }
  const updateQuantityProduct = async () => {
    product.quantity = Number(product.quantity) - 1;
    if (product.quantity < 0) {
      toastNotification('error', "This product is currently out of stock!", 1000);
    }
    else {
      try {
        await productApi.update(product._id, { ...product, quantity: String(product.quantity) });
        getApi();
      }
      catch (err) {
        console.log(err);
      }
    }
  }
  const addProductToCart = () => {
    updateQuantityProduct();
    updateCart();
  }

  const checkLogin = () => {
    const userName = JSON.parse(localStorage.getItem("userName"));
    if (userName === null) {
      toastNotification('error', "Please sign in to continue shopping!", 1000);
    }
    else {
      addProductToCart();
    }
  }
  useEffect(() => {
    getApi();
    getIdUserApi();
  }, []);
  return (
    <main className={clsx(style.main)}>
      <SelectSpeed />
      <section className={clsx(style.detail)}>
        <Row gutter={[{ xl: 20, sm: 20, xs: 15 }, { xl: 20, md: 60, sm: 30, xs: 15 }]}>
          {
            product?.img &&
            (
              <>
                <Col xl={6} lg={12} md={8} xs={24}>
                  <div className={clsx(style.detail__img)}>
                    {
                      (product.img === undefined) ? (
                        <></>
                      ) :
                        (
                          <img src={`data:image/png;base64,${product?.img}`} alt="" />
                        )
                    }

                  </div>
                </Col>
                <Col xl={10} lg={12} md={16} xs={24}>
                  <div className={clsx(style.detail__infor)}>
                    <ul>
                      <li style={{ textAlign: 'initial' }}>{product?.name}</li>
                      <li>
                        <span>Brand | </span>
                        <span style={{ textTransform: 'capitalize' }}>{product?.brand}</span>
                      </li>
                      <li>Specifications</li>
                      {
                        keysInfor.length > 0 &&
                        keysInfor.map((item, index) => {
                          return (
                            <li key={index} style={{ textTransform: 'capitalize' }}>{`${item}: ${valuesInfor[index]}`}</li>
                          )
                        })
                      }
                      <li className={clsx(style.discount)}>
                        <span>{`Available: ${product?.quantity} units`}</span>
                        <span>{`Discount ${product?.discount}%`}</span>
                      </li>
                      <li>
                        <span>{`${Number(product?.price).toLocaleString()} đ`}</span>
                        <span>{`${handlePercent(Number(product?.price), Number(product?.discount)).toLocaleString()} đ`}</span>
                      </li>
                    </ul>
                    <section className={clsx(style.detail__infor__add)}>
                      <section onClick={checkLogin}>
                        <button className={clsx(style.btnAnimation)}>
                          <span></span>
                          <span></span>
                          <span></span>
                          <span>Add to cart</span>
                        </button>
                      </section>
                      <section >
                        <button className={clsx(style.btnAnimation)}>
                          <span></span>
                          <span></span>
                          <span></span>
                          <span>Mua ngay</span>
                        </button>
                      </section>
                    </section>
                  </div>
                </Col>
                <Col xl={8} md={24} xs={24}>
                  <div className={clsx(style.detail__policy)}>
                    <div className={clsx(style.detail__policy__head)}>
                      <img src={images.footer.logon} alt="img" />
                      <section>
                        <span>Huu Nhan Trading and Services Joint Stock Company</span>
                        <img src={images.detail.check} alt="img" />
                      </section>
                    </div>
                    <div className={clsx(style.detail__policy__body)}>
                      <div className={clsx(style.detail__policy__body__title)}>
                        <h1>Sales Policy</h1>
                      </div>
                      <div className={clsx(style.detail__policy__body__content)}>
                        <ul>
                          {
                            dataPolicy.map((item, index) => {
                              return (
                                <li key={index}>
                                  <item.icon className={clsx(style.icon)} />
                                  <span>{item.title}</span>
                                </li>
                              )
                            })
                          }
                        </ul>
                      </div>
                    </div>
                  </div>
                </Col>
              </>
            )
          }
        </Row>
        <Comment />
      </section>
    </main>
  )
};

export default Detail;