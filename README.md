# Tech Store — Kenyan Technology E-commerce

Tech Store is a full-stack technology shopping application built with the MERN stack. This project is being adapted for customers in Kenya, with an English-language interface and Kenya-focused store information.

## Technology stack

### Frontend
- React
- Axios
- Ant Design
- Formik and Yup
- React Router
- React Toastify
- Sass
- Swiper

### Backend
- Node.js
- Express
- bcrypt
- CORS
- dotenv
- Nodemon

### Database
- MongoDB
- Mongoose

## Local development

### Backend
```bash
cd server
npm install
npm start
```

The backend uses the `MONGODB_URL` and `PORT` environment variables.

### Frontend
Open another terminal:

```bash
cd client
npm install
npm start
```

The React development server normally runs at http://localhost:3000.

## Kenya localisation

The storefront branding and customer-facing store information are being localised for Kenya. Product prices, delivery coverage, payment methods and contact details should only be displayed as confirmed by the store operator.
